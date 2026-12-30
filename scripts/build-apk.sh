#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android/app/src/main"
BUILD_DIR="$ROOT_DIR/android/build"
DIST_DIR="$ROOT_DIR/dist"

# Auto-detect Android SDK
SDK_DIR="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/opt/android-sdk}}"
if [[ ! -d "$SDK_DIR" ]]; then
  echo "Error: Android SDK not found at $SDK_DIR" >&2
  exit 1
fi

BUILD_TOOLS_DIR="$(ls -d "$SDK_DIR"/build-tools/* | sort -V | tail -n 1)"
PLATFORM_DIR="$(ls -d "$SDK_DIR"/platforms/android-* | sort -V | tail -n 1)"
ANDROID_JAR="$PLATFORM_DIR/android.jar"

echo "Using build-tools: $BUILD_TOOLS_DIR"
echo "Using platform:    $PLATFORM_DIR"

rm -rf "$BUILD_DIR" "$ANDROID_DIR/assets/www"
mkdir -p "$BUILD_DIR/res_compiled" "$BUILD_DIR/gen" "$BUILD_DIR/obj" "$BUILD_DIR/dex" "$BUILD_DIR/apk_stage" "$DIST_DIR" "$ANDROID_DIR/assets/www"

# 1. Sync Web/PWA files into Android assets/www
cp -r "$ROOT_DIR/web/." "$ANDROID_DIR/assets/www/"

# 2. Compile Android resources with aapt2
"$BUILD_TOOLS_DIR/aapt2" compile --dir "$ANDROID_DIR/res" -o "$BUILD_DIR/res_compiled/resources.zip"

# 3. Link resources & assets into base APK + generate R.java
"$BUILD_TOOLS_DIR/aapt2" link \
  -I "$ANDROID_JAR" \
  --manifest "$ANDROID_DIR/AndroidManifest.xml" \
  --java "$BUILD_DIR/gen" \
  -A "$ANDROID_DIR/assets" \
  -o "$BUILD_DIR/app-unaligned.apk" \
  "$BUILD_DIR/res_compiled/resources.zip"

# 4. Compile Java sources
javac --release 11 \
  -classpath "$ANDROID_JAR" \
  -d "$BUILD_DIR/obj" \
  $(find "$ANDROID_DIR/java" "$BUILD_DIR/gen" -name "*.java")

# 5. Convert bytecode to Dalvik Executable (classes.dex)
"$BUILD_TOOLS_DIR/d8" \
  --lib "$ANDROID_JAR" \
  --min-api 24 \
  --output "$BUILD_DIR/dex" \
  $(find "$BUILD_DIR/obj" -name "*.class")

# 6. Inject classes.dex into APK
(cd "$BUILD_DIR/dex" && zip -q -u "$BUILD_DIR/app-unaligned.apk" classes.dex)

# 7. Align APK
"$BUILD_TOOLS_DIR/zipalign" -p -f 4 "$BUILD_DIR/app-unaligned.apk" "$BUILD_DIR/app-aligned.apk"

# 8. Sign APK (uses provided keystore or generates a local signing key)
KEYSTORE="${KEYSTORE_PATH:-$BUILD_DIR/release-debug.keystore}"
KEY_PASS="${KEYSTORE_PASS:-android123}"
KEY_ALIAS="${KEY_ALIAS:-tiktokshopmx}"

if [[ ! -f "$KEYSTORE" ]]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass "$KEY_PASS" \
    -keypass "$KEY_PASS" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=Calculadora TikTok Shop MX, OU=OpenSource, O=TikTokShopMX, L=CDMX, S=CDMX, C=MX" >/dev/null 2>&1
fi

OUT_APK="$DIST_DIR/calculadora-tiktok-shop-mx.apk"
"$BUILD_TOOLS_DIR/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "pass:$KEY_PASS" \
  --key-pass "pass:$KEY_PASS" \
  --out "$OUT_APK" \
  "$BUILD_DIR/app-aligned.apk"

# 9. Verify APK signature
"$BUILD_TOOLS_DIR/apksigner" verify --print-certs "$OUT_APK"

echo ""
echo "APK compilado y firmado correctamente:"
ls -lh "$OUT_APK"

# Calculadora TikTok Shop México (2026)

Calculadora gratuita, **100% offline** y de **código abierto** para vendedores de **TikTok Shop México**. Calcula al centavo cuánto te liquidará TikTok después de comisiones, tarifas de envío, tarifa fija por artículo y retenciones de ISR e IVA del SAT (2026), además de sugerirte el **precio de venta ideal** según tu costo y ganancia deseada.

---

## 3 formas de usarla (mismo código abierto)

1. **En la Web (sin instalar nada):** Abre la calculadora directo en tu navegador en **[harukadolfin.github.io/calculadora-tiktok-shop-mx](https://harukadolfin.github.io/calculadora-tiktok-shop-mx/)**. Ideal si prefieres probarla al instante sin descargar archivos.
2. **Como PWA en Android o iPhone:** Abre el enlace web en Chrome (Android) o Safari (iOS) y elige **"Agregar a pantalla de inicio"** / **"Instalar aplicación"**. Funciona sin internet.
3. **App nativa de Android (`.apk`):** Descarga `calculadora-tiktok-shop-mx.apk` desde **[Releases](https://github.com/Harukadolfin/calculadora-tiktok-shop-mx/releases/latest)** o compílalo tú mismo con `./scripts/build-apk.sh`.

> **Privacidad y confianza verificable:**
> - El APK de Android **NO solicita permiso de internet** (`AndroidManifest.xml` no declara `INTERNET`). Es técnicamente imposible que envíe tus datos fuera del teléfono.
> - La versión web no usa rastreadores, anuncios ni scripts de terceros.
> - Todos tus productos guardados se almacenan únicamente en el almacenamiento local de tu dispositivo (`localStorage`) y puedes exportarlos a CSV cuando quieras.

---

## Funciones principales

- **Selector de Régimen Fiscal (SAT 2026):**
  - **Asalariados / Sin RFC validado:** Retención de **20% ISR** y **16% IVA** (100% del IVA) sobre precio sin IVA.
  - **Plataformas Digitales (Persona Física con RFC válido):** Retención **2.5% ISR** (LIF 2026 Art. 25 fr. VI) y **8% IVA** (50% del IVA).
  - **Persona Moral (RFC válido):** Retención acreditable **2.5% ISR** y **8% IVA**.
  - **Personalizado:** Ajusta manualmente tus porcentajes de ISR e IVA.
  - Comparativa automática para ver cuánto más recibirías al validar RFC en Plataformas Digitales.
- **Modo "Tengo el precio":** Desglose idéntico al de TikTok Seller Center MX + barra visual y cálculo de ganancia neta real si ingresas el costo de tu producto.
- **Modo "Precio sugerido":** Ingresa el costo de tu producto y elige tu meta (**ganancia en $**, **margen en %** o **liquidación libre en $**) para obtener el precio mínimo exacto (considerando el tope de $40 del SFP) y opciones redondeadas (`$X5`, `$X9`).
- **Tarifas oficiales TikTok Shop México 2026:**
  - Comisión de plataforma: **6%** (IVA incluido) + opción de incentivo **0%** (60 días para nuevos vendedores).
  - Programa de Tarifa de Envío (**SFP**): **8%** con tope de **$40 MXN** por artículo (vigente desde el 22 de junio de 2026).
  - Tarifa por artículo vendido: **$6.00 MXN** fijos por pieza (vigente desde el 6 de julio de 2026).
  - Opcionales: comisión de afiliados, descuentos del vendedor, envío pagado por cliente, gastos propios de empaque/envío, productos exentos de IVA (0%) e Impuesto Cedular de Guanajuato (+2.5%).
- **Guardado local + Exportación CSV:** Guarda cálculos por producto, busca y filtra por régimen, recárgalos para editar o expórtalos a hoja de cálculo.

---

## Estructura del proyecto

```text
├── web/                  # Código fuente único (Web + PWA + activos del APK)
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icons/
├── android/              # Contenedor nativo Android (0 permisos de internet)
│   └── app/src/main/
│       ├── AndroidManifest.xml
│       ├── java/mx/tiktokshop/calculadora/MainActivity.java
│       └── res/
├── scripts/
│   └── build-apk.sh      # Compila y firma el APK usando el SDK de Android
└── .github/workflows/
    └── deploy-and-build.yml  # Publica Web en GitHub Pages y compila el APK
```

## Compilar el APK localmente

Requisitos: Java 17+ y Android SDK (`ANDROID_HOME` configurado).

```bash
./scripts/build-apk.sh
```

El archivo firmado se genera en `dist/calculadora-tiktok-shop-mx.apk`.

## Licencia

MIT — Uso libre para consultar, auditar, modificar y compartir.

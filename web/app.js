(function () {
  'use strict';

  const STORAGE_KEY = 'tiktok_shop_mx_calc_saved_v1';
  const THEME_KEY = 'tiktok_shop_mx_calc_theme_v1';

  const REGIMES = {
    asalariados: { label: 'Asalariados / Sin RFC', shortLabel: 'Asalariados', isr: 20, iva: 16 },
    plataformas: { label: 'Plataformas Digitales (RFC)', shortLabel: 'Plataformas', isr: 2.5, iva: 8 },
    moral: { label: 'Persona Moral (RFC)', shortLabel: 'P. Moral', isr: 2.5, iva: 8 },
    custom: { label: 'Personalizado', shortLabel: 'Manual', isr: 2.5, iva: 8 }
  };

  const state = {
    tab: 'calculator',
    mode: 'forward', // 'forward' | 'reverse'
    regime: 'asalariados',
    customIsr: 2.5,
    customIva: 8,
    name: '',
    price: 190,
    qty: 1,
    unitCost: 0,
    // Reverse mode fields
    revCost: 60,
    revGoal: 'profit', // 'profit' | 'margin' | 'payout'
    revTarget: 50,
    // Fees & extras
    useSfp: true,
    usePerItem: true,
    newSeller: false,
    commissionRate: 6,
    affiliateRate: 0,
    sellerDiscount: 0,
    buyerShipping: 0,
    ownShipping: 0,
    ivaExempt: false,
    guanajuato: false,
    advancedOpen: false,
    savedFilter: 'all',
    savedSearch: '',
    confirmClearAll: false
  };

  let savedItems = loadSaved();
  let lastSuggested = null;

  const $ = (id) => document.getElementById(id);

  const els = {
    views: {
      calculator: $('view-calculator'),
      saved: $('view-saved'),
      rates: $('view-rates')
    },
    btnTheme: $('btn-theme'),
    iconSun: $('icon-sun'),
    iconMoon: $('icon-moon'),
    headerSavedBtn: $('header-saved-btn'),
    headerSavedCount: $('header-saved-count'),
    navSavedDot: $('nav-saved-dot'),
    openRatesShortcut: $('open-rates-shortcut'),
    customTaxBox: $('custom-tax-box'),
    customBadgeText: $('custom-badge-text'),
    inputCustomIsr: $('input-custom-isr'),
    inputCustomIva: $('input-custom-iva'),
    regimeTipBox: $('regime-tip-box'),
    regimeTipText: $('regime-tip-text'),
    btnSimulateRfc: $('btn-simulate-rfc'),
    inputName: $('input-name'),
    modeForwardFields: $('mode-forward-fields'),
    modeReverseFields: $('mode-reverse-fields'),
    inputPrice: $('input-price'),
    qtyMinus: $('qty-minus'),
    qtyPlus: $('qty-plus'),
    qtyDisplay: $('qty-display'),
    inputCost: $('input-cost'),
    inputRevCost: $('input-rev-cost'),
    revQtyMinus: $('rev-qty-minus'),
    revQtyPlus: $('rev-qty-plus'),
    revQtyDisplay: $('rev-qty-display'),
    revTargetLabel: $('rev-target-label'),
    revTargetPrefix: $('rev-target-prefix'),
    revTargetSuffix: $('rev-target-suffix'),
    inputRevTarget: $('input-rev-target'),
    suggestExactPrice: $('suggest-exact-price'),
    suggestSfpNote: $('suggest-sfp-note'),
    suggestErrorMsg: $('suggest-error-msg'),
    suggestActionsRow: $('suggest-actions-row'),
    btnApplyExact: $('btn-apply-exact'),
    btnApplyRound5: $('btn-apply-round5'),
    btnApplyRound9: $('btn-apply-round9'),
    suggestRfcCompare: $('suggest-rfc-compare'),
    toggleAdvanced: $('toggle-advanced'),
    advancedPanel: $('advanced-panel'),
    advancedChevron: $('advanced-chevron'),
    advancedSummary: $('advanced-summary'),
    toggleSfp: $('toggle-sfp'),
    togglePerItem: $('toggle-per-item'),
    toggleNewSeller: $('toggle-new-seller'),
    inputCommissionRate: $('input-commission-rate'),
    inputAffiliate: $('input-affiliate'),
    inputDiscount: $('input-discount'),
    inputBuyerShipping: $('input-buyer-shipping'),
    inputOwnShipping: $('input-own-shipping'),
    toggleIvaExempt: $('toggle-iva-exempt'),
    toggleGuanajuato: $('toggle-guanajuato'),
    heroKicker: $('hero-kicker'),
    payoutPercentBadge: $('payout-percent-badge'),
    heroSettlement: $('hero-settlement'),
    heroDeductions: $('hero-deductions'),
    profitBox: $('profit-box'),
    profitDetail: $('profit-detail'),
    heroProfit: $('hero-profit'),
    heroMargin: $('hero-margin'),
    barSettlement: $('bar-settlement'),
    barFees: $('bar-fees'),
    barAffiliate: $('bar-affiliate'),
    barTaxes: $('bar-taxes'),
    legendSettlement: $('legend-settlement'),
    legendFees: $('legend-fees'),
    legendAffiliateWrap: $('legend-affiliate-wrap'),
    legendAffiliate: $('legend-affiliate'),
    legendTaxes: $('legend-taxes'),
    taxBasePill: $('tax-base-pill'),
    rowNetSales: $('row-net-sales'),
    rowDiscountWrap: $('row-discount-wrap'),
    rowSubtotalVal: $('row-subtotal-val'),
    rowDiscountVal: $('row-discount-val'),
    rowTotalFees: $('row-total-fees'),
    lblCommRate: $('lbl-comm-rate'),
    rowCommission: $('row-commission'),
    rowServiceTotal: $('row-service-total'),
    lblSfpCap: $('lbl-sfp-cap'),
    rowSfp: $('row-sfp'),
    lblPerItemQty: $('lbl-per-item-qty'),
    rowPerItem: $('row-per-item'),
    rowAffiliateWrap: $('row-affiliate-wrap'),
    lblAffRate: $('lbl-aff-rate'),
    rowAffiliate: $('row-affiliate'),
    rowTaxesTotal: $('row-taxes-total'),
    lblIsrRate: $('lbl-isr-rate'),
    rowIsr: $('row-isr'),
    lblIvaRate: $('lbl-iva-rate'),
    rowIva: $('row-iva'),
    rowGtoWrap: $('row-gto-wrap'),
    rowGto: $('row-gto'),
    rowFinalSettlement: $('row-final-settlement'),
    btnSave: $('btn-save'),
    btnCopy: $('btn-copy'),
    savedSearch: $('saved-search'),
    savedList: $('saved-list'),
    savedEmpty: $('saved-empty'),
    btnExportCsv: $('btn-export-csv'),
    btnClearAll: $('btn-clear-all'),
    btnGoCalc: $('btn-go-calc'),
    toast: $('toast')
  };

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function fmtMX(n) {
    const abs = Math.abs(n);
    const formatted = abs.toLocaleString('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return (n < 0 ? '-MX$' : 'MX$') + formatted;
  }

  function fmtRate(r) {
    return Number.isInteger(r) ? r + '%' : r.toFixed(1) + '%';
  }

  function parseNum(val) {
    const n = parseFloat(val);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  function getRatesFor(regimeKey) {
    if (regimeKey === 'custom') {
      return { isr: state.customIsr, iva: state.customIva };
    }
    const r = REGIMES[regimeKey] || REGIMES.asalariados;
    return { isr: r.isr, iva: r.iva };
  }

  function computeForward(opts) {
    const regimeKey = opts.regime || state.regime;
    const price = opts.price !== undefined ? opts.price : state.price;
    const unitCost = opts.unitCost !== undefined ? opts.unitCost : state.unitCost;
    const rates = getRatesFor(regimeKey);

    const grossSubtotal = round2(price * state.qty);
    const discount = Math.min(state.sellerDiscount, grossSubtotal);
    const netSales = round2(Math.max(0, grossSubtotal - discount));
    const unitNet = state.qty > 0 ? netSales / state.qty : 0;

    const activeCommRate = state.newSeller ? 0 : state.commissionRate;
    const commBase = netSales + state.buyerShipping;
    const commission = round2(commBase * (activeCommRate / 100));

    let sfpPerUnit = 0;
    let sfpCapped = false;
    if (state.useSfp && unitNet > 0) {
      const rawSfp = unitNet * 0.08;
      if (rawSfp > 40) {
        sfpPerUnit = 40;
        sfpCapped = true;
      } else {
        sfpPerUnit = rawSfp;
      }
    }
    const sfpFee = round2(sfpPerUnit * state.qty);
    const perItemFee = state.usePerItem && netSales > 0 ? round2(6 * state.qty) : 0;
    const serviceFees = round2(sfpFee + perItemFee);

    const affiliateFee = state.affiliateRate > 0 ? round2(netSales * (state.affiliateRate / 100)) : 0;

    const taxBase = state.ivaExempt ? netSales : netSales / 1.16;
    const isrAmount = round2(taxBase * (rates.isr / 100));
    const ivaAmount = state.ivaExempt ? 0 : round2(taxBase * (rates.iva / 100));
    const gtoAmount = state.guanajuato ? round2(taxBase * 0.025) : 0;
    const totalTaxes = round2(isrAmount + ivaAmount + gtoAmount);

    const tiktokFees = round2(commission + serviceFees);
    const totalDeductions = round2(tiktokFees + affiliateFee + totalTaxes);
    const settlement = round2(netSales - totalDeductions);

    const sellerCosts = round2(unitCost * state.qty + state.ownShipping);
    const netProfit = round2(settlement - sellerCosts);
    const marginPct = netSales > 0 ? (netProfit / netSales) * 100 : 0;
    const payoutPct = netSales > 0 ? (settlement / netSales) * 100 : 0;

    return {
      regimeKey,
      rates,
      price,
      unitCost,
      grossSubtotal,
      discount,
      netSales,
      activeCommRate,
      commission,
      sfpFee,
      sfpCapped,
      perItemFee,
      serviceFees,
      affiliateFee,
      taxBase: round2(taxBase),
      isrAmount,
      ivaAmount,
      gtoAmount,
      totalTaxes,
      tiktokFees,
      totalDeductions,
      settlement,
      sellerCosts,
      netProfit,
      marginPct,
      payoutPct
    };
  }

  /**
   * Exact piecewise solver for Suggested Unit Sale Price (handles SFP 8% cap at $40/item).
   */
  function solveSuggestedPrice(overrideRegime) {
    const regimeKey = overrideRegime || state.regime;
    const rates = getRatesFor(regimeKey);
    const Q = state.qty;
    const rc = (state.newSeller ? 0 : state.commissionRate) / 100;
    const ra = state.affiliateRate / 100;
    const tSum = (rates.isr + (state.ivaExempt ? 0 : rates.iva) + (state.guanajuato ? 2.5 : 0)) / 100;
    const rt = state.ivaExempt ? tSum : tSum / 1.16;

    const r0 = rc + ra + rt;
    const r1 = state.useSfp ? r0 + 0.08 : r0;
    const f0 = state.buyerShipping * rc + (state.usePerItem ? 6 * Q : 0);
    const sellerCosts = state.revCost * Q + state.ownShipping;

    let netSalesNeeded = null;
    let maxMarginPct = Math.max(0, (1 - r0) * 100);

    if (state.revGoal === 'profit' || state.revGoal === 'payout') {
      const targetSettlement = state.revGoal === 'payout'
        ? state.revTarget
        : sellerCosts + state.revTarget;

      if (targetSettlement <= 0) {
        return { ok: true, unitPrice: 0, sfpCapped: false };
      }

      if (!state.useSfp) {
        if (1 - r0 <= 0.001) {
          return { ok: false, reason: 'Las comisiones e impuestos superan el 100%.' };
        }
        netSalesNeeded = (targetSettlement + f0) / (1 - r0);
      } else {
        // Branch 1: uncapped SFP (unitNet <= 500 -> netSales <= 500 * Q)
        const n1 = (1 - r1 > 0.001) ? (targetSettlement + f0) / (1 - r1) : Infinity;
        if (n1 <= 500 * Q) {
          netSalesNeeded = n1;
        } else {
          // Branch 2: capped SFP ($40 * Q fixed)
          if (1 - r0 <= 0.001) {
            return { ok: false, reason: 'Las comisiones e impuestos superan el 100%.' };
          }
          netSalesNeeded = (targetSettlement + f0 + 40 * Q) / (1 - r0);
        }
      }
    } else {
      // Goal: target net margin % on netSales
      const M = state.revTarget / 100;
      if (1 - r0 - M <= 0.001) {
        return {
          ok: false,
          reason: `Con este régimen y tarifas, el margen neto máximo posible es ${Math.max(0, maxMarginPct - 0.1).toFixed(1)}%.`
        };
      }
      if (!state.useSfp) {
        netSalesNeeded = (sellerCosts + f0) / (1 - r0 - M);
      } else {
        const denom1 = 1 - r1 - M;
        const n1 = denom1 > 0.001 ? (sellerCosts + f0) / denom1 : Infinity;
        if (n1 <= 500 * Q) {
          netSalesNeeded = n1;
        } else {
          netSalesNeeded = (sellerCosts + f0 + 40 * Q) / (1 - r0 - M);
        }
      }
    }

    if (!Number.isFinite(netSalesNeeded) || netSalesNeeded < 0) {
      return { ok: false, reason: 'No se pudo calcular un precio válido con estos valores.' };
    }

    let unitPrice = Math.ceil(((netSalesNeeded + state.sellerDiscount) / Q) * 100) / 100;

    // Fine-tune centavo rounding so forward calculation meets or exceeds goal
    for (let i = 0; i < 6; i++) {
      const check = computeForward({
        regime: regimeKey,
        price: unitPrice,
        unitCost: state.revCost
      });
      const meets =
        state.revGoal === 'payout'
          ? check.settlement >= state.revTarget - 0.001
          : state.revGoal === 'profit'
            ? check.netProfit >= state.revTarget - 0.001
            : check.marginPct >= state.revTarget - 0.01;
      if (meets) break;
      unitPrice = round2(unitPrice + 0.01);
    }

    const finalCheck = computeForward({
      regime: regimeKey,
      price: unitPrice,
      unitCost: state.revCost
    });

    return {
      ok: true,
      unitPrice,
      sfpCapped: finalCheck.sfpCapped,
      check: finalCheck
    };
  }

  function nextMultipleOf5(p) {
    return Math.max(5, Math.ceil(p / 5) * 5);
  }

  function nextPriceEnding9(p) {
    const base = Math.ceil(p);
    const rem = base % 10;
    return rem <= 9 ? base + (9 - rem) : base + 9;
  }

  function getActiveResult() {
    if (state.mode === 'reverse') {
      const solved = solveSuggestedPrice();
      lastSuggested = solved;
      if (solved.ok) {
        return solved.check || computeForward({ price: solved.unitPrice, unitCost: state.revCost });
      }
      return computeForward({ price: 0, unitCost: state.revCost });
    }
    return computeForward({ price: state.price, unitCost: state.unitCost });
  }

  function renderCalculator() {
    const res = getActiveResult();

    // Regime cards
    document.querySelectorAll('.regime-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.regime === state.regime);
    });

    els.customTaxBox.classList.toggle('hidden', state.regime !== 'custom');
    els.customBadgeText.textContent = state.regime === 'custom'
      ? `ISR ${fmtRate(state.customIsr)} · IVA ${fmtRate(state.customIva)}`
      : 'Ajustar % manual';

    // Mode tabs & sections
    document.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === state.mode);
    });
    els.modeForwardFields.classList.toggle('hidden', state.mode !== 'forward');
    els.modeReverseFields.classList.toggle('hidden', state.mode !== 'reverse');

    // Sync Qty displays
    els.qtyDisplay.textContent = String(state.qty);
    els.revQtyDisplay.textContent = String(state.qty);

    // Reverse goal UI
    if (state.mode === 'reverse') {
      document.querySelectorAll('.goal-chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.goal === state.revGoal);
      });
      if (state.revGoal === 'profit') {
        els.revTargetLabel.textContent = 'Ganancia neta que quieres ganar ($ MXN)';
        els.revTargetPrefix.classList.remove('hidden');
        els.revTargetSuffix.classList.add('hidden');
        els.inputRevTarget.classList.add('has-prefix');
        els.inputRevTarget.classList.remove('has-suffix');
      } else if (state.revGoal === 'margin') {
        els.revTargetLabel.textContent = 'Margen neto deseado sobre el precio (%)';
        els.revTargetPrefix.classList.add('hidden');
        els.revTargetSuffix.classList.remove('hidden');
        els.inputRevTarget.classList.remove('has-prefix');
        els.inputRevTarget.classList.add('has-suffix');
      } else {
        els.revTargetLabel.textContent = 'Liquidación libre que quieres recibir ($ MXN)';
        els.revTargetPrefix.classList.remove('hidden');
        els.revTargetSuffix.classList.add('hidden');
        els.inputRevTarget.classList.add('has-prefix');
        els.inputRevTarget.classList.remove('has-suffix');
      }

      if (lastSuggested && lastSuggested.ok) {
        const p = lastSuggested.unitPrice;
        const p5 = nextMultipleOf5(p);
        const p9 = nextPriceEnding9(p);

        els.suggestExactPrice.textContent = fmtMX(p);
        els.suggestSfpNote.classList.toggle('hidden', !lastSuggested.sfpCapped);
        els.suggestErrorMsg.classList.add('hidden');
        els.suggestActionsRow.classList.remove('hidden');
        els.btnApplyRound5.textContent = `Usar $${p5}`;
        els.btnApplyRound5.dataset.val = String(p5);
        els.btnApplyRound9.textContent = `Usar $${p9}`;
        els.btnApplyRound9.dataset.val = String(p9);
        els.btnApplyExact.dataset.val = String(p);

        if (state.regime === 'asalariados' && p > 0) {
          const rfcSolved = solveSuggestedPrice('plataformas');
          if (rfcSolved.ok && rfcSolved.unitPrice < p) {
            const diff = round2(p - rfcSolved.unitPrice);
            els.suggestRfcCompare.innerHTML = `Con RFC en Plataformas podrías vender en <strong class="tabular-nums">${fmtMX(rfcSolved.unitPrice)}</strong> (<strong class="tabular-nums">${fmtMX(diff)}</strong> más barato) y ganar lo mismo.`;
            els.suggestRfcCompare.classList.remove('hidden');
          } else {
            els.suggestRfcCompare.classList.add('hidden');
          }
        } else {
          els.suggestRfcCompare.innerHTML = 'El desglose de abajo ya muestra exactamente este precio sugerido.';
          els.suggestRfcCompare.classList.remove('hidden');
        }
      } else {
        els.suggestExactPrice.textContent = '—';
        els.suggestSfpNote.classList.add('hidden');
        els.suggestActionsRow.classList.add('hidden');
        els.suggestRfcCompare.classList.add('hidden');
        els.suggestErrorMsg.textContent = (lastSuggested && lastSuggested.reason) || 'Ajusta tu meta.';
        els.suggestErrorMsg.classList.remove('hidden');
      }
    }

    // Regime tip banner
    if (state.regime === 'asalariados') {
      const withRfc = computeForward({ regime: 'plataformas', price: res.price, unitCost: res.unitCost });
      const diff = round2(withRfc.settlement - res.settlement);
      els.regimeTipBox.className = 'tip-banner tip-warning';
      els.regimeTipText.innerHTML = diff > 0
        ? `Sin RFC en Plataformas te retienen <strong>20% ISR + 16% IVA</strong>. Con RFC recibirías <strong class="tabular-nums">+${fmtMX(diff)}</strong> más (${fmtMX(withRfc.settlement)}).`
        : `Sin RFC validado en Plataformas se aplica retención máxima: <strong>20% ISR y 16% IVA</strong>.`;
      els.btnSimulateRfc.classList.remove('hidden');
    } else if (state.regime === 'plataformas') {
      els.regimeTipBox.className = 'tip-banner tip-success';
      els.regimeTipText.innerHTML = `<strong>RFC válido (2026):</strong> Retención reducida del <strong>2.5% ISR</strong> (LIF Art. 25) y <strong>8% IVA</strong> (50% del IVA).`;
      els.btnSimulateRfc.classList.add('hidden');
    } else if (state.regime === 'moral') {
      els.regimeTipBox.className = 'tip-banner tip-success';
      els.regimeTipText.innerHTML = `<strong>Persona Moral (2026):</strong> Retención acreditable del <strong>2.5% ISR</strong> y <strong>8% IVA</strong> en pagos provisionales.`;
      els.btnSimulateRfc.classList.add('hidden');
    } else {
      els.regimeTipBox.className = 'tip-banner tip-primary';
      els.regimeTipText.innerHTML = `Modo manual: aplicando <strong>${fmtRate(state.customIsr)} ISR</strong> y <strong>${fmtRate(state.customIva)} IVA</strong> sobre base sin IVA.`;
      els.btnSimulateRfc.classList.add('hidden');
    }

    // Advanced summary & toggles
    const parts = [];
    parts.push(state.newSeller ? 'Comisión 0% (nuevo)' : `Comisión ${fmtRate(state.commissionRate)}`);
    if (state.useSfp) parts.push('SFP 8%');
    if (state.usePerItem) parts.push('$6/art.');
    if (state.affiliateRate > 0) parts.push(`Afiliado ${fmtRate(state.affiliateRate)}`);
    if (state.ivaExempt) parts.push('Exento IVA');
    if (state.guanajuato) parts.push('Gto +2.5%');
    els.advancedSummary.textContent = parts.join(' · ');

    setToggleUI(els.toggleSfp, state.useSfp);
    setToggleUI(els.togglePerItem, state.usePerItem);
    setToggleUI(els.toggleNewSeller, state.newSeller);
    setToggleUI(els.toggleIvaExempt, state.ivaExempt);
    setToggleUI(els.toggleGuanajuato, state.guanajuato);
    els.inputCommissionRate.disabled = state.newSeller;

    // Hero numbers
    els.heroKicker.textContent = state.mode === 'reverse'
      ? `Liquidación con precio sugerido (${fmtMX(res.price)})`
      : 'Lo que te paga TikTok';
    els.heroSettlement.textContent = fmtMX(res.settlement);
    els.heroDeductions.textContent = '-' + fmtMX(res.totalDeductions);
    els.payoutPercentBadge.textContent = `${res.payoutPct.toFixed(1)}% del precio`;
    els.payoutPercentBadge.className = 'pill-badge tabular-nums ' + (
      res.settlement <= 0 ? 'pill-error' : res.payoutPct < 55 ? 'pill-warning' : 'pill-success'
    );

    // Profit panel
    if (res.sellerCosts > 0) {
      els.profitBox.classList.remove('hidden');
      els.profitDetail.textContent = `${fmtMX(res.settlement)} − ${fmtMX(res.sellerCosts)} costos`;
      els.heroProfit.textContent = (res.netProfit > 0 ? '+' : '') + fmtMX(res.netProfit);
      els.heroProfit.style.color = res.netProfit >= 0 ? 'var(--success)' : 'var(--error)';
      const roi = res.sellerCosts > 0 ? (res.netProfit / res.sellerCosts) * 100 : 0;
      els.heroMargin.textContent = `Margen ${res.marginPct.toFixed(1)}% · ROI ${roi.toFixed(0)}%`;
    } else {
      els.profitBox.classList.add('hidden');
    }

    // Stacked bar
    const denom = res.netSales > 0 ? res.netSales : 1;
    const pctSet = Math.max(0, (res.settlement / denom) * 100);
    const pctFee = Math.max(0, (res.tiktokFees / denom) * 100);
    const pctAff = Math.max(0, (res.affiliateFee / denom) * 100);
    const pctTax = Math.max(0, (res.totalTaxes / denom) * 100);
    const tot = pctSet + pctFee + pctAff + pctTax || 100;

    els.barSettlement.style.width = ((pctSet / tot) * 100).toFixed(2) + '%';
    els.barFees.style.width = ((pctFee / tot) * 100).toFixed(2) + '%';
    els.barAffiliate.style.width = ((pctAff / tot) * 100).toFixed(2) + '%';
    els.barTaxes.style.width = ((pctTax / tot) * 100).toFixed(2) + '%';

    els.legendSettlement.textContent = `${pctSet.toFixed(1)}%`;
    els.legendFees.textContent = `${pctFee.toFixed(1)}%`;
    els.legendTaxes.textContent = `${pctTax.toFixed(1)}%`;
    els.legendAffiliateWrap.classList.toggle('hidden', res.affiliateFee <= 0);
    els.legendAffiliate.textContent = `${pctAff.toFixed(1)}%`;

    // Breakdown rows
    els.taxBasePill.textContent = state.ivaExempt
      ? `Base exenta: ${fmtMX(res.taxBase)}`
      : `Base sin IVA: ${fmtMX(res.taxBase)}`;

    els.rowNetSales.textContent = fmtMX(res.netSales);
    els.rowDiscountWrap.classList.toggle('hidden', res.discount <= 0);
    els.rowSubtotalVal.textContent = fmtMX(res.grossSubtotal);
    els.rowDiscountVal.textContent = '-' + fmtMX(res.discount);

    els.rowTotalFees.textContent = '-' + fmtMX(res.totalDeductions);
    els.lblCommRate.textContent = fmtRate(res.activeCommRate);
    els.rowCommission.textContent = '-' + fmtMX(res.commission);

    els.rowServiceTotal.textContent = '-' + fmtMX(res.serviceFees);
    els.rowSfp.textContent = '-' + fmtMX(res.sfpFee);
    els.lblSfpCap.classList.toggle('hidden', !res.sfpCapped);

    els.lblPerItemQty.textContent = state.usePerItem ? `$6 × ${state.qty}` : 'desactivada';
    els.rowPerItem.textContent = '-' + fmtMX(res.perItemFee);

    els.rowAffiliateWrap.classList.toggle('hidden', res.affiliateFee <= 0);
    els.lblAffRate.textContent = fmtRate(state.affiliateRate);
    els.rowAffiliate.textContent = '-' + fmtMX(res.affiliateFee);

    els.rowTaxesTotal.textContent = '-' + fmtMX(res.totalTaxes);
    els.lblIsrRate.textContent = fmtRate(res.rates.isr);
    els.rowIsr.textContent = '-' + fmtMX(res.isrAmount);
    els.lblIvaRate.textContent = state.ivaExempt ? '0% exento' : fmtRate(res.rates.iva);
    els.rowIva.textContent = '-' + fmtMX(res.ivaAmount);

    els.rowGtoWrap.classList.toggle('hidden', !state.guanajuato);
    els.rowGto.textContent = '-' + fmtMX(res.gtoAmount);

    els.rowFinalSettlement.textContent = fmtMX(res.settlement);
    els.rowFinalSettlement.style.color = res.settlement >= 0 ? 'var(--success)' : 'var(--error)';
  }

  function setToggleUI(btn, checked) {
    btn.setAttribute('aria-checked', String(checked));
    btn.setAttribute('data-checked', String(checked));
  }

  function applySuggestedPrice(val) {
    const num = parseNum(val);
    if (num <= 0) return;
    state.price = num;
    state.unitCost = state.revCost;
    els.inputPrice.value = num;
    els.inputCost.value = state.revCost > 0 ? state.revCost : '';
    state.mode = 'forward';
    renderCalculator();
    showToast(`Precio aplicado: ${fmtMX(num)}`);
  }

  // ==================== LOCAL STORAGE ====================
  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistSaved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      showToast('No se pudo guardar localmente');
    }
    updateSavedBadges();
  }

  function updateSavedBadges() {
    const count = savedItems.length;
    els.headerSavedCount.textContent = String(count);
    els.navSavedDot.textContent = String(count);
    els.navSavedDot.classList.toggle('hidden', count === 0);
  }

  function saveCurrentCalculation() {
    const res = getActiveResult();
    if (res.price <= 0) {
      showToast('Ingresa un precio válido primero');
      return;
    }
    const productName = state.name.trim() || `Producto ${fmtMX(res.price)}`;
    const entry = {
      id: 'item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
      name: productName,
      snapshot: {
        regime: state.regime,
        customIsr: state.customIsr,
        customIva: state.customIva,
        price: res.price,
        qty: state.qty,
        unitCost: res.unitCost,
        useSfp: state.useSfp,
        usePerItem: state.usePerItem,
        newSeller: state.newSeller,
        commissionRate: state.commissionRate,
        affiliateRate: state.affiliateRate,
        sellerDiscount: state.sellerDiscount,
        buyerShipping: state.buyerShipping,
        ownShipping: state.ownShipping,
        ivaExempt: state.ivaExempt,
        guanajuato: state.guanajuato
      },
      result: {
        netSales: res.netSales,
        totalDeductions: res.totalDeductions,
        settlement: res.settlement,
        commission: res.commission,
        sfpFee: res.sfpFee,
        perItemFee: res.perItemFee,
        affiliateFee: res.affiliateFee,
        isrAmount: res.isrAmount,
        ivaAmount: res.ivaAmount,
        gtoAmount: res.gtoAmount,
        sellerCosts: res.sellerCosts,
        netProfit: res.netProfit,
        payoutPct: res.payoutPct
      }
    };
    savedItems.unshift(entry);
    persistSaved();
    renderSavedList();
    showToast('Guardado en tu dispositivo');
  }

  function loadIntoCalculator(id) {
    const item = savedItems.find((x) => x.id === id);
    if (!item) return;
    const s = item.snapshot;
    state.mode = 'forward';
    state.name = item.name;
    state.regime = s.regime;
    state.customIsr = s.customIsr ?? 2.5;
    state.customIva = s.customIva ?? 8;
    state.price = s.price;
    state.qty = s.qty || 1;
    state.unitCost = s.unitCost || 0;
    state.revCost = s.unitCost || 0;
    state.useSfp = s.useSfp !== false;
    state.usePerItem = s.usePerItem !== false;
    state.newSeller = Boolean(s.newSeller);
    state.commissionRate = s.commissionRate ?? 6;
    state.affiliateRate = s.affiliateRate || 0;
    state.sellerDiscount = s.sellerDiscount || 0;
    state.buyerShipping = s.buyerShipping || 0;
    state.ownShipping = s.ownShipping || 0;
    state.ivaExempt = Boolean(s.ivaExempt);
    state.guanajuato = Boolean(s.guanajuato);

    els.inputName.value = state.name;
    els.inputPrice.value = state.price;
    els.inputCost.value = state.unitCost > 0 ? state.unitCost : '';
    els.inputRevCost.value = state.revCost;
    els.inputCustomIsr.value = state.customIsr;
    els.inputCustomIva.value = state.customIva;
    els.inputCommissionRate.value = state.commissionRate;
    els.inputAffiliate.value = state.affiliateRate;
    els.inputDiscount.value = state.sellerDiscount;
    els.inputBuyerShipping.value = state.buyerShipping;
    els.inputOwnShipping.value = state.ownShipping;

    renderCalculator();
    switchTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Producto cargado');
  }

  function deleteSavedItem(id) {
    savedItems = savedItems.filter((x) => x.id !== id);
    persistSaved();
    renderSavedList();
    showToast('Eliminado');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatShortDate(iso) {
    try {
      return new Date(iso).toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  }

  function renderSavedList() {
    const hasAny = savedItems.length > 0;
    els.btnExportCsv.classList.toggle('hidden', !hasAny);
    els.btnClearAll.classList.toggle('hidden', !hasAny);

    const q = state.savedSearch.trim().toLowerCase();
    const filtered = savedItems.filter((item) => {
      const matchReg = state.savedFilter === 'all' || item.snapshot.regime === state.savedFilter;
      const matchTxt = !q || item.name.toLowerCase().includes(q);
      return matchReg && matchTxt;
    });

    if (filtered.length === 0) {
      els.savedList.innerHTML = '';
      els.savedEmpty.classList.remove('hidden');
      return;
    }

    els.savedEmpty.classList.add('hidden');
    els.savedList.innerHTML = filtered.map((item) => {
      const reg = REGIMES[item.snapshot.regime] || REGIMES.asalariados;
      const r = item.result;
      const badgeCls = item.snapshot.regime === 'asalariados' ? 'pill-error' : 'pill-success';
      const tags = [];
      if (item.snapshot.qty > 1) tags.push(`${item.snapshot.qty} pzas`);
      if (item.snapshot.useSfp) tags.push('SFP');
      if (item.snapshot.affiliateRate > 0) tags.push(`Afiliado ${item.snapshot.affiliateRate}%`);

      const profitRow = r.sellerCosts > 0
        ? `<div class="bd-row divider-top" style="padding-top:8px;">
             <span class="text-muted">Ganancia neta (costos ${fmtMX(r.sellerCosts)})</span>
             <strong class="tabular-nums" style="color:${r.netProfit >= 0 ? 'var(--success)' : 'var(--error)'}">${r.netProfit >= 0 ? '+' : ''}${fmtMX(r.netProfit)}</strong>
           </div>`
        : '';

      return `
        <article class="saved-card">
          <div class="section-head">
            <div style="min-width:0;">
              <strong style="font-size:14px; display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(item.name)}</strong>
              <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:5px;">
                <span class="pill-badge ${badgeCls}">${reg.shortLabel}</span>
                ${tags.map((t) => `<span class="pill-badge pill-muted">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
            <span class="text-muted tabular-nums" style="font-size:11.5px; flex-shrink:0;">${formatShortDate(item.createdAt)}</span>
          </div>

          <div class="saved-metrics tabular-nums">
            <div>
              <span class="text-muted" style="display:block;">Venta</span>
              <strong>${fmtMX(r.netSales)}</strong>
            </div>
            <div>
              <span class="text-muted" style="display:block;">Com. + SAT</span>
              <strong class="text-error">-${fmtMX(r.totalDeductions)}</strong>
            </div>
            <div style="text-align:right;">
              <span class="text-muted" style="display:block;">Liquidación</span>
              <strong class="text-success">${fmtMX(r.settlement)}</strong>
            </div>
          </div>

          ${profitRow}

          <div class="saved-actions">
            <button type="button" data-action="load" data-id="${item.id}" class="btn-secondary" style="flex:1; padding:9px 12px; font-size:12px;">Cargar y editar</button>
            <button type="button" data-action="delete" data-id="${item.id}" class="btn-danger-soft">Eliminar</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function buildCsv() {
    const headers = [
      'Fecha', 'Producto', 'Regimen Fiscal', 'Precio Unitario', 'Piezas', 'Ventas Netas',
      'Comision Plataforma', 'SFP', 'Tarifa por Articulo', 'Afiliado', 'ISR Retenido',
      'IVA Retenido', 'Total Descuentos', 'Liquidacion TikTok', 'Costos Propios', 'Ganancia Neta'
    ];
    const rows = savedItems.map((it) => {
      const r = it.result;
      const s = it.snapshot;
      const reg = (REGIMES[s.regime] || REGIMES.asalariados).label;
      return [
        new Date(it.createdAt).toLocaleString('es-MX'),
        '"' + String(it.name).replace(/"/g, '""') + '"',
        '"' + reg + '"',
        s.price, s.qty, r.netSales, r.commission, r.sfpFee, r.perItemFee,
        r.affiliateFee, r.isrAmount, r.ivaAmount, r.totalDeductions,
        r.settlement, r.sellerCosts, r.sellerCosts > 0 ? r.netProfit : ''
      ].join(',');
    });
    return '\uFEFF' + headers.join(',') + '\n' + rows.join('\n');
  }

  function exportCsv() {
    if (savedItems.length === 0) return;
    const csv = buildCsv();
    if (window.AndroidBridge && typeof window.AndroidBridge.shareText === 'function') {
      window.AndroidBridge.shareText('tiktok-shop-mx-calculos.csv', csv);
      showToast('Compartiendo CSV');
      return;
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tiktok-shop-mx-calculos.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('CSV descargado');
  }

  function copySummary() {
    const res = getActiveResult();
    const reg = REGIMES[state.regime] || REGIMES.asalariados;
    const name = state.name.trim() || 'Producto TikTok Shop';
    const lines = [
      `${name} (${state.qty} pza${state.qty > 1 ? 's' : ''})`,
      `Regimen: ${reg.label}`,
      `Precio unitario: ${fmtMX(res.price)}`,
      `Ventas netas: ${fmtMX(res.netSales)}`,
      `- Comision plataforma (${fmtRate(res.activeCommRate)}): -${fmtMX(res.commission)}`,
      `- SFP (8%): -${fmtMX(res.sfpFee)}`,
      `- Tarifa por articulo: -${fmtMX(res.perItemFee)}`,
      ...(res.affiliateFee > 0 ? [`- Afiliado (${fmtRate(state.affiliateRate)}): -${fmtMX(res.affiliateFee)}`] : []),
      `- ISR (${fmtRate(res.rates.isr)}): -${fmtMX(res.isrAmount)}`,
      `- IVA (${state.ivaExempt ? '0%' : fmtRate(res.rates.iva)}): -${fmtMX(res.ivaAmount)}`,
      ...(state.guanajuato ? [`- Impuesto Cedular Gto (2.5%): -${fmtMX(res.gtoAmount)}`] : []),
      `Liquidacion TikTok: ${fmtMX(res.settlement)} (${res.payoutPct.toFixed(1)}%)`
    ];
    if (res.sellerCosts > 0) {
      lines.push(`Ganancia neta real: ${res.netProfit >= 0 ? '+' : ''}${fmtMX(res.netProfit)} (Margen ${res.marginPct.toFixed(1)}%)`);
    }
    const text = lines.join('\n');

    if (window.AndroidBridge && typeof window.AndroidBridge.copyText === 'function') {
      window.AndroidBridge.copyText(text);
      showToast('Desglose copiado');
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Desglose copiado')).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Desglose copiado');
    } catch {
      showToast('No se pudo copiar');
    }
    document.body.removeChild(ta);
  }

  // ==================== THEME & NAVIGATION ====================
  function initTheme() {
    let savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch {}
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    els.iconSun.classList.toggle('hidden', theme !== 'dark');
    els.iconMoon.classList.toggle('hidden', theme === 'dark');
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  }

  function switchTab(tabName) {
    state.tab = tabName;
    Object.keys(els.views).forEach((k) => {
      els.views[k].classList.toggle('hidden', k !== tabName);
    });
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    if (tabName === 'saved') {
      state.confirmClearAll = false;
      els.btnClearAll.textContent = 'Borrar todo';
      renderSavedList();
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2100);
  }

  // ==================== EVENTS ====================
  els.btnTheme.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  document.querySelectorAll('.regime-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.regime = card.dataset.regime;
      renderCalculator();
    });
  });

  els.btnSimulateRfc.addEventListener('click', () => {
    state.regime = 'plataformas';
    renderCalculator();
    showToast('Simulando con RFC en Plataformas');
  });

  els.inputCustomIsr.addEventListener('input', (e) => { state.customIsr = parseNum(e.target.value); renderCalculator(); });
  els.inputCustomIva.addEventListener('input', (e) => { state.customIva = parseNum(e.target.value); renderCalculator(); });

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      renderCalculator();
    });
  });

  els.inputName.addEventListener('input', (e) => { state.name = e.target.value; });
  els.inputPrice.addEventListener('input', (e) => { state.price = parseNum(e.target.value); renderCalculator(); });
  els.inputCost.addEventListener('input', (e) => {
    state.unitCost = parseNum(e.target.value);
    state.revCost = state.unitCost;
    els.inputRevCost.value = state.revCost;
    renderCalculator();
  });

  function changeQty(delta) {
    state.qty = Math.max(1, state.qty + delta);
    renderCalculator();
  }

  els.qtyMinus.addEventListener('click', () => changeQty(-1));
  els.qtyPlus.addEventListener('click', () => changeQty(1));
  els.revQtyMinus.addEventListener('click', () => changeQty(-1));
  els.revQtyPlus.addEventListener('click', () => changeQty(1));

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = parseFloat(btn.dataset.preset);
      state.price = val;
      els.inputPrice.value = val;
      renderCalculator();
    });
  });

  // Reverse pricing events
  els.inputRevCost.addEventListener('input', (e) => {
    state.revCost = parseNum(e.target.value);
    state.unitCost = state.revCost;
    els.inputCost.value = state.revCost > 0 ? state.revCost : '';
    renderCalculator();
  });

  document.querySelectorAll('.goal-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.revGoal = chip.dataset.goal;
      if (state.revGoal === 'margin' && state.revTarget > 45) {
        state.revTarget = 20;
        els.inputRevTarget.value = 20;
      } else if (state.revGoal === 'payout' && state.revTarget < 50) {
        state.revTarget = 120;
        els.inputRevTarget.value = 120;
      }
      renderCalculator();
    });
  });

  els.inputRevTarget.addEventListener('input', (e) => {
    state.revTarget = parseNum(e.target.value);
    renderCalculator();
  });

  els.btnApplyExact.addEventListener('click', () => applySuggestedPrice(els.btnApplyExact.dataset.val));
  els.btnApplyRound5.addEventListener('click', () => applySuggestedPrice(els.btnApplyRound5.dataset.val));
  els.btnApplyRound9.addEventListener('click', () => applySuggestedPrice(els.btnApplyRound9.dataset.val));

  // Advanced panel
  els.toggleAdvanced.addEventListener('click', () => {
    state.advancedOpen = !state.advancedOpen;
    els.advancedPanel.classList.toggle('hidden', !state.advancedOpen);
    els.advancedChevron.classList.toggle('open', state.advancedOpen);
  });

  els.toggleSfp.addEventListener('click', () => { state.useSfp = !state.useSfp; renderCalculator(); });
  els.togglePerItem.addEventListener('click', () => { state.usePerItem = !state.usePerItem; renderCalculator(); });
  els.toggleNewSeller.addEventListener('click', () => { state.newSeller = !state.newSeller; renderCalculator(); });
  els.toggleIvaExempt.addEventListener('click', () => { state.ivaExempt = !state.ivaExempt; renderCalculator(); });
  els.toggleGuanajuato.addEventListener('click', () => { state.guanajuato = !state.guanajuato; renderCalculator(); });

  els.inputCommissionRate.addEventListener('input', (e) => { state.commissionRate = parseNum(e.target.value); renderCalculator(); });
  els.inputAffiliate.addEventListener('input', (e) => { state.affiliateRate = parseNum(e.target.value); renderCalculator(); });
  els.inputDiscount.addEventListener('input', (e) => { state.sellerDiscount = parseNum(e.target.value); renderCalculator(); });
  els.inputBuyerShipping.addEventListener('input', (e) => { state.buyerShipping = parseNum(e.target.value); renderCalculator(); });
  els.inputOwnShipping.addEventListener('input', (e) => { state.ownShipping = parseNum(e.target.value); renderCalculator(); });

  els.btnSave.addEventListener('click', saveCurrentCalculation);
  els.btnCopy.addEventListener('click', copySummary);

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  els.headerSavedBtn.addEventListener('click', () => switchTab('saved'));
  els.openRatesShortcut.addEventListener('click', () => switchTab('rates'));
  els.btnGoCalc.addEventListener('click', () => switchTab('calculator'));

  els.savedSearch.addEventListener('input', (e) => { state.savedSearch = e.target.value; renderSavedList(); });
  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.savedFilter = chip.dataset.filter;
      document.querySelectorAll('.filter-chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.filter === state.savedFilter);
      });
      renderSavedList();
    });
  });

  els.savedList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'load') loadIntoCalculator(btn.dataset.id);
    if (btn.dataset.action === 'delete') deleteSavedItem(btn.dataset.id);
  });

  els.btnExportCsv.addEventListener('click', exportCsv);
  els.btnClearAll.addEventListener('click', () => {
    if (!state.confirmClearAll) {
      state.confirmClearAll = true;
      els.btnClearAll.textContent = '¿Confirmar?';
      return;
    }
    savedItems = [];
    state.confirmClearAll = false;
    els.btnClearAll.textContent = 'Borrar todo';
    persistSaved();
    renderSavedList();
    showToast('Historial borrado');
  });

  // Register Service Worker only on http/https (PWA mode)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  initTheme();
  updateSavedBadges();
  renderCalculator();
})();

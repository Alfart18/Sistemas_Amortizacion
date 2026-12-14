export const CURRENCIES = {
  USD: { code: "USD", symbol: "$", label: "USD ($)", locale: "en-US" },
  PEN: { code: "PEN", symbol: "S/ ", label: "PEN (S/)", locale: "es-PE" },
  EUR: { code: "EUR", symbol: "€", label: "EUR (€)", locale: "es-ES" },
  MXN: { code: "MXN", symbol: "$", label: "MXN ($)", locale: "es-MX" },
  COP: { code: "COP", symbol: "$", label: "COP ($)", locale: "es-CO" },
};

export const SISTEMAS_INFO = [
  { id: "frances", label: "S. Francés", desc: "Cuota constante" },
  { id: "aleman", label: "S. Alemán", desc: "Amortización constante" },
  { id: "ingles", label: "S. Inglés", desc: "Intereses y capital al final" },
  { id: "flat", label: "S. Flat", desc: "Interés fijo sobre capital inicial" },
];

export function formatMoney(value, currencyCode = "USD") {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const num = Number(value) || 0;
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: "currency",
      currency: cfg.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${cfg.symbol}${num.toFixed(2)}`;
  }
}

function addMonthsLabel(startDateStr, offsetMonths) {
  if (!startDateStr) return null;
  const parts = String(startDateStr).split("-");
  if (parts.length < 2) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2] || 1);
  if (Number.isNaN(year) || Number.isNaN(month)) return null;
  const d = new Date(year, month + offsetMonths, day);
  return d.toLocaleDateString("es-ES", { month: "short", year: "numeric" });
}

function simularBase({
  sistema = "frances",
  P,
  n,
  r,
  abonoExtra = 0,
  mesesGracia = 0,
  tipoGracia = "parcial",
  seguroMensual = 0,
  fechaInicio = "",
}) {
  const g = Math.min(Math.max(0, Math.floor(Number(mesesGracia) || 0)), Math.max(0, n - 1));
  const extra = Math.max(0, Number(abonoExtra) || 0);
  const fee = Math.max(0, Number(seguroMensual) || 0);
  const nAmort = Math.max(1, n - g);

  const rows = [
    {
      period: 0,
      fecha: fechaInicio ? addMonthsLabel(fechaInicio, 0) : null,
      pago: 0,
      interest: 0,
      amortiza: 0,
      seguro: 0,
      saldo: P,
      esGracia: false,
    },
  ];

  let totalPago = 0;
  let totalInteres = 0;
  let totalAmortiza = 0;
  let totalSeguros = 0;
  let saldo = P;

  // 1. Periodos de gracia (si existen)
  for (let period = 1; period <= g; period++) {
    const interest = saldo * r;
    let amortiza = 0;
    let pagoBase = 0;

    if (tipoGracia === "total") {
      saldo += interest;
      pagoBase = 0;
    } else {
      // Gracia parcial: solo paga intereses
      pagoBase = interest;
    }

    const pago = pagoBase + fee;
    totalPago += pago;
    totalInteres += tipoGracia === "total" ? 0 : interest;
    totalSeguros += fee;

    rows.push({
      period,
      fecha: fechaInicio ? addMonthsLabel(fechaInicio, period) : null,
      pago,
      interest: tipoGracia === "total" ? 0 : interest,
      amortiza,
      seguro: fee,
      saldo,
      esGracia: true,
    });
  }

  // 2. Periodos de amortización
  const capitalPostGracia = saldo;
  const cuotaFrancesa =
    r === 0 ? capitalPostGracia / nAmort : (capitalPostGracia * r) / (1 - Math.pow(1 + r, -nAmort));
  const amortConstante = capitalPostGracia / nAmort;
  const interesFijoFlat = capitalPostGracia * r;

  for (let step = 1; step <= nAmort; step++) {
    if (saldo <= 0.005) break;
    const period = g + step;
    const isLast = step === nAmort;

    let interest = 0;
    let amortiza = 0;

    if (sistema === "aleman") {
      interest = saldo * r;
      amortiza = isLast ? saldo : Math.min(saldo, amortConstante + extra);
    } else if (sistema === "ingles") {
      interest = saldo * r;
      amortiza = isLast ? saldo : Math.min(saldo, extra);
    } else if (sistema === "flat") {
      interest = interesFijoFlat;
      amortiza = isLast ? saldo : Math.min(saldo, amortConstante + extra);
    } else {
      // Francés
      interest = saldo * r;
      const baseAmort = Math.max(0, cuotaFrancesa - interest);
      amortiza = isLast ? saldo : Math.min(saldo, baseAmort + extra);
    }

    const pago = interest + amortiza + fee;
    saldo = Math.max(0, saldo - amortiza);
    if (saldo < 0.01) saldo = 0;

    totalPago += pago;
    totalInteres += interest;
    totalAmortiza += amortiza;
    totalSeguros += fee;

    rows.push({
      period,
      fecha: fechaInicio ? addMonthsLabel(fechaInicio, period) : null,
      pago,
      interest,
      amortiza,
      seguro: fee,
      saldo,
      esGracia: false,
    });
  }

  const cuotasReales = rows.length - 1;
  const cuotaInicial = rows[1]?.pago || 0;
  const cuotaFinal = rows[rows.length - 1]?.pago || 0;

  return {
    rows,
    totalPago,
    totalInteres,
    totalAmortiza,
    totalSeguros,
    cuotaInicial,
    cuotaFinal,
    cuotasReales,
  };
}

export function calcularAmortizacion({
  sistema = "frances",
  prestamo,
  periodo,
  interes,
  tipoTasa = "mensual",
  abonoExtra = 0,
  mesesGracia = 0,
  tipoGracia = "parcial",
  seguroMensual = 0,
  fechaInicio = "",
}) {
  const P = Number(prestamo);
  const n = Math.floor(Number(periodo));
  const rawRate = Number(interes);
  const valido =
    P > 0 && n > 0 && n <= 600 && interes !== "" && !Number.isNaN(rawRate) && rawRate >= 0;

  if (!valido) {
    return {
      valido: false,
      rows: [{ period: 0, pago: 0, interest: 0, amortiza: 0, seguro: 0, saldo: P > 0 ? P : 0 }],
      totalPago: 0,
      totalInteres: 0,
      totalAmortiza: 0,
      totalSeguros: 0,
      cuotaInicial: 0,
      cuotaFinal: 0,
      tasaPeriodicaPct: 0,
      cuotasReales: 0,
      ahorroIntereses: 0,
      mesesAhorrados: 0,
    };
  }

  const tasaPeriodicaPct = tipoTasa === "anual" ? rawRate / 12 : rawRate;
  const r = tasaPeriodicaPct / 100;

  const actual = simularBase({
    sistema,
    P,
    n,
    r,
    abonoExtra,
    mesesGracia,
    tipoGracia,
    seguroMensual,
    fechaInicio,
  });

  let ahorroIntereses = 0;
  let mesesAhorrados = 0;
  if (Number(abonoExtra) > 0) {
    const sinAbono = simularBase({
      sistema,
      P,
      n,
      r,
      abonoExtra: 0,
      mesesGracia,
      tipoGracia,
      seguroMensual,
      fechaInicio,
    });
    ahorroIntereses = Math.max(0, sinAbono.totalInteres - actual.totalInteres);
    mesesAhorrados = Math.max(0, sinAbono.cuotasReales - actual.cuotasReales);
  }

  return {
    valido: true,
    ...actual,
    tasaPeriodicaPct,
    ahorroIntereses,
    mesesAhorrados,
  };
}

export function compararSistemas(params) {
  return SISTEMAS_INFO.map((s) => {
    const res = calcularAmortizacion({ ...params, sistema: s.id });
    return { ...s, ...res };
  });
}

export function exportarCsv({ rows, sistemaLabel, totalPago, totalInteres, totalAmortiza, totalSeguros }) {
  const hasDate = rows.some((r) => r.fecha);
  const header = hasDate
    ? ["Periodo", "Fecha", "Cuota", "Intereses", "Amortizacion", "Seguro/Comision", "Saldo"]
    : ["Periodo", "Cuota", "Intereses", "Amortizacion", "Seguro/Comision", "Saldo"];

  const lines = [
    header.join(","),
    ...rows.map((r) => {
      const base = [
        r.period,
        ...(hasDate ? [r.fecha || "-"] : []),
        r.pago.toFixed(2),
        r.interest.toFixed(2),
        r.amortiza.toFixed(2),
        (r.seguro || 0).toFixed(2),
        r.saldo.toFixed(2),
      ];
      return base.join(",");
    }),
    [
      "TOTAL",
      ...(hasDate ? [""] : []),
      totalPago.toFixed(2),
      totalInteres.toFixed(2),
      totalAmortiza.toFixed(2),
      (totalSeguros || 0).toFixed(2),
      "0.00",
    ].join(","),
  ];

  const csv = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `amortizacion-${sistemaLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function decodeShareParams() {
  try {
    const p = new URLSearchParams(window.location.search);
    if (!p.has("m") && !p.has("s")) return null;
    return {
      sistema: p.get("s") || "frances",
      prestamo: p.get("m") || "",
      interes: p.get("i") || "",
      periodo: p.get("n") || "",
      moneda: p.get("c") || "USD",
      tipoTasa: p.get("t") || "mensual",
      abonoExtra: p.get("a") || "",
      mesesGracia: p.get("g") || "",
      tipoGracia: p.get("gt") || "parcial",
      seguroMensual: p.get("f") || "",
      fechaInicio: p.get("d") || "",
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(state) {
  const p = new URLSearchParams();
  p.set("s", state.sistema);
  if (state.prestamo) p.set("m", state.prestamo);
  if (state.interes) p.set("i", state.interes);
  if (state.periodo) p.set("n", state.periodo);
  p.set("c", state.moneda);
  p.set("t", state.tipoTasa);
  if (state.abonoExtra) p.set("a", state.abonoExtra);
  if (state.mesesGracia) p.set("g", state.mesesGracia);
  if (state.mesesGracia) p.set("gt", state.tipoGracia);
  if (state.seguroMensual) p.set("f", state.seguroMensual);
  if (state.fechaInicio) p.set("d", state.fechaInicio);
  return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
}

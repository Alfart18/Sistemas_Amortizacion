export const CURRENCIES = {
  USD: { code: "USD", symbol: "$", label: "USD ($)", locale: "en-US" },
  PEN: { code: "PEN", symbol: "S/ ", label: "PEN (S/)", locale: "es-PE" },
  EUR: { code: "EUR", symbol: "€", label: "EUR (€)", locale: "es-ES" },
  MXN: { code: "MXN", symbol: "$", label: "MXN ($)", locale: "es-MX" },
  COP: { code: "COP", symbol: "$", label: "COP ($)", locale: "es-CO" },
};

export const SISTEMAS_INFO = [
  { id: "frances", label: "S. Francés", color: "success", desc: "Cuota constante" },
  { id: "aleman", label: "S. Alemán", color: "primary", desc: "Amortización constante" },
  { id: "ingles", label: "S. Inglés", color: "warning", desc: "Intereses periódicos y capital al final" },
  { id: "flat", label: "S. Flat", color: "danger", desc: "Interés fijo sobre capital original" },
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

export function calcularAmortizacion({
  sistema = "frances",
  prestamo,
  periodo,
  interes,
  tipoTasa = "mensual",
}) {
  const P = Number(prestamo);
  const n = Math.floor(Number(periodo));
  const rawRate = Number(interes);
  const valido =
    P > 0 && n > 0 && n <= 600 && interes !== "" && !Number.isNaN(rawRate) && rawRate >= 0;

  if (!valido) {
    return {
      valido: false,
      rows: [{ period: 0, pago: 0, interest: 0, amortiza: 0, saldo: P > 0 ? P : 0 }],
      totalPago: 0,
      totalInteres: 0,
      totalAmortiza: 0,
      cuotaInicial: 0,
      cuotaFinal: 0,
      tasaPeriodicaPct: 0,
    };
  }

  const tasaPeriodicaPct = tipoTasa === "anual" ? rawRate / 12 : rawRate;
  const r = tasaPeriodicaPct / 100;

  const rows = [{ period: 0, pago: 0, interest: 0, amortiza: 0, saldo: P }];
  let totalPago = 0;
  let totalInteres = 0;
  let totalAmortiza = 0;

  if (sistema === "aleman") {
    const amortizacionConstante = P / n;
    let saldo = P;
    for (let period = 1; period <= n; period++) {
      const interest = saldo * r;
      const amortiza = period === n ? saldo : amortizacionConstante;
      const pago = amortiza + interest;
      saldo = period === n ? 0 : Math.max(0, saldo - amortiza);
      totalPago += pago;
      totalInteres += interest;
      totalAmortiza += amortiza;
      rows.push({ period, pago, interest, amortiza, saldo });
    }
  } else if (sistema === "ingles") {
    const interesPeriodico = P * r;
    for (let period = 1; period <= n; period++) {
      const esUltimo = period === n;
      const amortiza = esUltimo ? P : 0;
      const pago = interesPeriodico + amortiza;
      const saldo = esUltimo ? 0 : P;
      totalPago += pago;
      totalInteres += interesPeriodico;
      totalAmortiza += amortiza;
      rows.push({ period, pago, interest: interesPeriodico, amortiza, saldo });
    }
  } else if (sistema === "flat") {
    const amortizacionFija = P / n;
    const interesFijo = P * r;
    let saldo = P;
    for (let period = 1; period <= n; period++) {
      const amortiza = period === n ? saldo : amortizacionFija;
      const pago = amortiza + interesFijo;
      saldo = period === n ? 0 : Math.max(0, saldo - amortiza);
      totalPago += pago;
      totalInteres += interesFijo;
      totalAmortiza += amortiza;
      rows.push({ period, pago, interest: interesFijo, amortiza, saldo });
    }
  } else {
    // Francés
    const cuota = r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));
    let saldo = P;
    for (let period = 1; period <= n; period++) {
      const interest = saldo * r;
      let amortiza = cuota - interest;
      let pago = cuota;
      if (period === n) {
        amortiza = saldo;
        pago = amortiza + interest;
        saldo = 0;
      } else {
        saldo = Math.max(0, saldo - amortiza);
      }
      totalPago += pago;
      totalInteres += interest;
      totalAmortiza += amortiza;
      rows.push({ period, pago, interest, amortiza, saldo });
    }
  }

  const cuotaInicial = rows[1]?.pago || 0;
  const cuotaFinal = rows[rows.length - 1]?.pago || 0;

  return {
    valido: true,
    rows,
    totalPago,
    totalInteres,
    totalAmortiza,
    cuotaInicial,
    cuotaFinal,
    tasaPeriodicaPct,
  };
}

export function compararSistemas({ prestamo, periodo, interes, tipoTasa }) {
  return SISTEMAS_INFO.map((s) => {
    const res = calcularAmortizacion({
      sistema: s.id,
      prestamo,
      periodo,
      interes,
      tipoTasa,
    });
    return {
      ...s,
      ...res,
    };
  });
}

export function exportarCsv({ rows, sistemaLabel, totalPago, totalInteres, totalAmortiza }) {
  const header = ["Periodo", "Cuota", "Intereses", "Amortizacion", "Saldo"];
  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [
        r.period,
        r.pago.toFixed(2),
        r.interest.toFixed(2),
        r.amortiza.toFixed(2),
        r.saldo.toFixed(2),
      ].join(",")
    ),
    [
      "TOTAL",
      totalPago.toFixed(2),
      totalInteres.toFixed(2),
      totalAmortiza.toFixed(2),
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

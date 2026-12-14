import "./App.css";
import { useState, useMemo, useEffect } from "react";
import Ingreso from "./components/Ingreso_Datos";
import TablaAleman from "./components/Tabla_Aleman";
import TablaFrances from "./components/Tabla_Frances";
import TablaIngles from "./components/Tabla_Ingles";
import TablaFlat from "./components/Tabla_Flat";
import GraficasAmortizacion from "./components/GraficasAmortizacion";
import {
  SISTEMAS_INFO,
  calcularAmortizacion,
  compararSistemas,
  exportarCsv,
  formatMoney,
  decodeShareParams,
  buildShareUrl,
} from "./utils/amortizacion";

function App() {
  const initialShared = useMemo(() => decodeShareParams(), []);

  const [prestamo, setPrestamo] = useState(initialShared?.prestamo || "");
  const [periodo, setPeriodo] = useState(initialShared?.periodo || "");
  const [interes, setInteres] = useState(initialShared?.interes || "");
  const [sistema, setSistema] = useState(initialShared?.sistema || "frances");
  const [moneda, setMoneda] = useState(initialShared?.moneda || "USD");
  const [tipoTasa, setTipoTasa] = useState(initialShared?.tipoTasa || "mensual");
  const [abonoExtra, setAbonoExtra] = useState(initialShared?.abonoExtra || "");
  const [mesesGracia, setMesesGracia] = useState(initialShared?.mesesGracia || "");
  const [tipoGracia, setTipoGracia] = useState(initialShared?.tipoGracia || "parcial");
  const [seguroMensual, setSeguroMensual] = useState(initialShared?.seguroMensual || "");
  const [fechaInicio, setFechaInicio] = useState(initialShared?.fechaInicio || "");
  const [verComparativa, setVerComparativa] = useState(true);
  const [copiado, setCopiado] = useState(false);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("amort-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("amort-theme", theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  const calculo = useMemo(
    () =>
      calcularAmortizacion({
        sistema,
        prestamo,
        periodo,
        interes,
        tipoTasa,
        abonoExtra,
        mesesGracia,
        tipoGracia,
        seguroMensual,
        fechaInicio,
      }),
    [sistema, prestamo, periodo, interes, tipoTasa, abonoExtra, mesesGracia, tipoGracia, seguroMensual, fechaInicio]
  );

  const comparativa = useMemo(() => {
    if (!calculo.valido) return [];
    const list = compararSistemas({
      prestamo,
      periodo,
      interes,
      tipoTasa,
      abonoExtra,
      mesesGracia,
      tipoGracia,
      seguroMensual,
      fechaInicio,
    });
    const minInteres = Math.min(...list.map((i) => i.totalInteres));
    return list.map((item) => ({
      ...item,
      esMasBarato: Math.abs(item.totalInteres - minInteres) < 0.01,
    }));
  }, [calculo.valido, prestamo, periodo, interes, tipoTasa, abonoExtra, mesesGracia, tipoGracia, seguroMensual, fechaInicio]);

  const sistemaActivo = SISTEMAS_INFO.find((s) => s.id === sistema) || SISTEMAS_INFO[0];

  const handleEjemplo = () => {
    setPrestamo("15000");
    setInteres(tipoTasa === "anual" ? "18" : "1.5");
    setPeriodo("18");
    setAbonoExtra("200");
    setFechaInicio(new Date().toISOString().slice(0, 10));
  };

  const handleLimpiar = () => {
    setPrestamo("");
    setInteres("");
    setPeriodo("");
    setAbonoExtra("");
    setMesesGracia("");
    setSeguroMensual("");
    setFechaInicio("");
  };

  const handleCopiarEnlace = async () => {
    const url = buildShareUrl({
      sistema,
      prestamo,
      interes,
      periodo,
      moneda,
      tipoTasa,
      abonoExtra,
      mesesGracia,
      tipoGracia,
      seguroMensual,
      fechaInicio,
    });
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      window.history.replaceState(null, "", url);
    }
  };

  const renderTabla = () => {
    const props = { calculo, moneda };
    switch (sistema) {
      case "aleman":
        return <TablaAleman {...props} />;
      case "ingles":
        return <TablaIngles {...props} />;
      case "flat":
        return <TablaFlat {...props} />;
      case "frances":
      default:
        return <TablaFrances {...props} />;
    }
  };

  return (
    <div className="app-wrapper">
      <Ingreso
        sistema={sistema}
        onSelectSistema={setSistema}
        prestamo={prestamo}
        interes={interes}
        periodo={periodo}
        moneda={moneda}
        tipoTasa={tipoTasa}
        abonoExtra={abonoExtra}
        mesesGracia={mesesGracia}
        tipoGracia={tipoGracia}
        seguroMensual={seguroMensual}
        fechaInicio={fechaInicio}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        onPrestamoChange={setPrestamo}
        onInteresChange={setInteres}
        onPeriodoChange={setPeriodo}
        onMonedaChange={setMoneda}
        onTipoTasaChange={setTipoTasa}
        onAbonoExtraChange={setAbonoExtra}
        onMesesGraciaChange={setMesesGracia}
        onTipoGraciaChange={setTipoGracia}
        onSeguroMensualChange={setSeguroMensual}
        onFechaInicioChange={setFechaInicio}
        onCargarEjemplo={handleEjemplo}
        onLimpiar={handleLimpiar}
      />

      {!calculo.valido ? (
        <div className="empty-card">
          <p>
            Ingresa el <strong>monto del préstamo</strong>, la <strong>tasa de interés</strong> y el{" "}
            <strong>número de periodos</strong> para ver las gráficas, el ahorro por abonos extra y
            el cronograma de pagos.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleEjemplo}
          >
            Probar con ejemplo ($15,000 · 18 meses · abono extra)
          </button>
        </div>
      ) : (
        <>
          {/* Banner de ahorro por abonos extra */}
          {Number(abonoExtra) > 0 && calculo.ahorroIntereses > 0 && (
            <div className="savings-banner">
              <div>
                <strong>Impacto de tu abono extra ({formatMoney(abonoExtra, moneda)}/mes):</strong>{" "}
                Ahorras <strong>{formatMoney(calculo.ahorroIntereses, moneda)}</strong> en intereses
                {calculo.mesesAhorrados > 0
                  ? ` y terminas ${calculo.mesesAhorrados} ${calculo.mesesAhorrados === 1 ? "mes" : "meses"} antes.`
                  : "."}
              </div>
              <span className="savings-badge">
                {calculo.cuotasReales} cuotas reales
              </span>
            </div>
          )}

          {/* Resumen KPI arriba */}
          <div className="resumen-grid">
            <div className="resumen-card">
              <span className="resumen-label">
                {sistema === "frances" && Number(abonoExtra) === 0 && Number(mesesGracia) === 0
                  ? "Cuota mensual"
                  : "Primera → Última cuota"}
              </span>
              <strong className="resumen-val">
                {sistema === "frances" && Number(abonoExtra) === 0 && Number(mesesGracia) === 0
                  ? formatMoney(calculo.cuotaInicial, moneda)
                  : `${formatMoney(calculo.cuotaInicial, moneda)} → ${formatMoney(calculo.cuotaFinal, moneda)}`}
              </strong>
            </div>
            <div className="resumen-card">
              <span className="resumen-label">Total de intereses</span>
              <strong className="resumen-val">
                {formatMoney(calculo.totalInteres, moneda)}
              </strong>
            </div>
            <div className="resumen-card">
              <span className="resumen-label">Total a pagar</span>
              <strong className="resumen-val">
                {formatMoney(calculo.totalPago, moneda)}
              </strong>
            </div>
          </div>

          {/* Gráficas interactivas */}
          <GraficasAmortizacion calculo={calculo} moneda={moneda} />

          {/* Barra de acciones */}
          <div className="tabla-toolbar no-print">
            <span className="tasa-nota">
              Tasa periódica: <strong>{calculo.tasaPeriodicaPct.toFixed(2)}%</strong>{" "}
              ({tipoTasa === "anual" ? "anual ÷ 12" : "mensual"})
            </span>
            <div className="toolbar-btns">
              <button
                type="button"
                className={`btn btn-sm ${verComparativa ? "btn-primary" : "btn-outline-primary"}`}
                onClick={() => setVerComparativa((v) => !v)}
              >
                {verComparativa ? "Ocultar comparativa" : "Comparar los 4 sistemas"}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={handleCopiarEnlace}
              >
                {copiado ? "✓ Enlace copiado" : "Compartir enlace"}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() =>
                  exportarCsv({
                    rows: calculo.rows,
                    sistemaLabel: sistemaActivo.label,
                    totalPago: calculo.totalPago,
                    totalInteres: calculo.totalInteres,
                    totalAmortiza: calculo.totalAmortiza,
                    totalSeguros: calculo.totalSeguros,
                  })
                }
              >
                Exportar CSV
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => window.print()}
              >
                Imprimir / PDF
              </button>
            </div>
          </div>

          {verComparativa && (
            <div className="comparativa-card">
              <h4>Comparativa directa entre los 4 sistemas (clic para cambiar)</h4>
              <div className="table-responsive">
                <table className="table table-sm table-bordered mb-0 comparativa-table">
                  <thead>
                    <tr>
                      <th>Sistema</th>
                      <th>1.ª Cuota</th>
                      <th>Última Cuota</th>
                      <th>Total Intereses</th>
                      <th>Total a Pagar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparativa.map((item) => (
                      <tr
                        key={item.id}
                        className={item.id === sistema ? "comp-row-active" : ""}
                        style={{ cursor: "pointer" }}
                        onClick={() => setSistema(item.id)}
                      >
                        <td>
                          <strong>{item.label}</strong>
                          {item.esMasBarato && (
                            <span className="cheapest-badge">Menor interés</span>
                          )}
                        </td>
                        <td>{formatMoney(item.cuotaInicial, moneda)}</td>
                        <td>{formatMoney(item.cuotaFinal, moneda)}</td>
                        <td>{formatMoney(item.totalInteres, moneda)}</td>
                        <td><strong>{formatMoney(item.totalPago, moneda)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="Tabla">{renderTabla()}</div>
        </>
      )}
    </div>
  );
}

export default App;

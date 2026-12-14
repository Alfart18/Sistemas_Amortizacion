import "./App.css";
import { useState, useMemo } from "react";
import Inputs from "./components/Ingreso_Datos";
import TablaAleman from "./components/Tabla_Aleman";
import TablaFrances from "./components/Tabla_Frances";
import TablaIngles from "./components/Tabla_Ingles";
import TablaFlat from "./components/Tabla_Flat";
import {
  SISTEMAS_INFO,
  calcularAmortizacion,
  compararSistemas,
  exportarCsv,
  formatMoney,
} from "./utils/amortizacion";

function App() {
  const [prestamo, setPrestamo] = useState("");
  const [periodo, setPeriodo] = useState("");
  const [interes, setInteres] = useState("");
  const [sistema, setSistema] = useState("frances");
  const [moneda, setMoneda] = useState("USD");
  const [tipoTasa, setTipoTasa] = useState("mensual");
  const [verComparativa, setVerComparativa] = useState(false);

  const calculo = useMemo(
    () =>
      calcularAmortizacion({
        sistema,
        prestamo,
        periodo,
        interes,
        tipoTasa,
      }),
    [sistema, prestamo, periodo, interes, tipoTasa]
  );

  const comparativa = useMemo(
    () =>
      calculo.valido
        ? compararSistemas({ prestamo, periodo, interes, tipoTasa })
        : [],
    [calculo.valido, prestamo, periodo, interes, tipoTasa]
  );

  const sistemaActivo = SISTEMAS_INFO.find((s) => s.id === sistema) || SISTEMAS_INFO[0];

  const handleEjemplo = () => {
    setPrestamo("10000");
    setInteres(tipoTasa === "anual" ? "18" : "1.5");
    setPeriodo("12");
  };

  const handleLimpiar = () => {
    setPrestamo("");
    setInteres("");
    setPeriodo("");
  };

  const renderTabla = () => {
    const props = { prestamo, periodo, interes, moneda, tipoTasa };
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
      <Inputs
        sistema={sistema}
        onSelectSistema={setSistema}
        prestamo={prestamo}
        interes={interes}
        periodo={periodo}
        moneda={moneda}
        tipoTasa={tipoTasa}
        onPrestamoChange={setPrestamo}
        onInteresChange={setInteres}
        onPeriodoChange={setPeriodo}
        onMonedaChange={setMoneda}
        onTipoTasaChange={setTipoTasa}
        onCargarEjemplo={handleEjemplo}
        onLimpiar={handleLimpiar}
      />

      {!calculo.valido ? (
        <div className="empty-card">
          <p>
            Ingresa el <strong>monto del préstamo</strong>, la <strong>tasa de interés</strong> y el{" "}
            <strong>número de periodos</strong> para calcular el cronograma de pagos.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleEjemplo}
          >
            Probar con ejemplo ($10,000 · 12 meses)
          </button>
        </div>
      ) : (
        <>
          {/* Resumen KPI arriba de la tabla */}
          <div className="resumen-grid">
            <div className="resumen-card">
              <span className="resumen-label">
                {sistema === "frances" ? "Cuota mensual" : "Primera / Última cuota"}
              </span>
              <strong className="resumen-val">
                {sistema === "frances"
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
              <span className="resumen-label">Total a pagar (Capital + Interés)</span>
              <strong className="resumen-val">
                {formatMoney(calculo.totalPago, moneda)}
              </strong>
            </div>
          </div>

          {/* Barra de herramientas sobre la tabla */}
          <div className="tabla-toolbar no-print">
            <span className="tasa-nota">
              Tasa periódica aplicada: <strong>{calculo.tasaPeriodicaPct.toFixed(2)}%</strong>{" "}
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
                onClick={() =>
                  exportarCsv({
                    rows: calculo.rows,
                    sistemaLabel: sistemaActivo.label,
                    totalPago: calculo.totalPago,
                    totalInteres: calculo.totalInteres,
                    totalAmortiza: calculo.totalAmortiza,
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
              <h4>Comparativa entre los 4 sistemas</h4>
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
                        className={item.id === sistema ? "table-active" : ""}
                        style={{ cursor: "pointer" }}
                        onClick={() => setSistema(item.id)}
                      >
                        <td><strong>{item.label}</strong></td>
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

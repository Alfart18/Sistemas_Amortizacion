import "./Ingreso_Datos.css";
import React from "react";
import TextField from "@mui/material/TextField";
import {
  FormatCurrency,
  FormatPercentage,
  FormatPeriods,
} from "./Formato";
import { CURRENCIES, SISTEMAS_INFO } from "../utils/amortizacion";

function Ingreso({
  sistema,
  onSelectSistema,
  prestamo,
  interes,
  periodo,
  moneda,
  tipoTasa,
  onPrestamoChange,
  onInteresChange,
  onPeriodoChange,
  onMonedaChange,
  onTipoTasaChange,
  onCargarEjemplo,
  onLimpiar,
}) {
  const activo = SISTEMAS_INFO.find((s) => s.id === sistema) || SISTEMAS_INFO[0];
  const currencyCfg = CURRENCIES[moneda] || CURRENCIES.USD;

  return (
    <div className="contenedor">
      <header className="header">
        <div className="header-inner">
          <div>
            <h2>Tabla de Amortización de Préstamos</h2>
            <p className="header-sub">
              Simulador financiero · Sistemas Francés, Alemán, Inglés y Flat
            </p>
          </div>
          <div className="header-actions no-print">
            <button
              type="button"
              className="btn btn-sm btn-light"
              onClick={onCargarEjemplo}
            >
              Probar ejemplo
            </button>
            {(prestamo || interes || periodo) && (
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                onClick={onLimpiar}
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="contenido no-print">
        <h1>Tipo de Amortización</h1>
        <p className="sistema-desc">
          Sistema activo: <strong>{activo.label}</strong> — {activo.desc}
        </p>
        <div className="sistemas-grid">
          {SISTEMAS_INFO.map((s, idx) => {
            const isActive = sistema === s.id;
            const btnClass = isActive
              ? `btn btn-${s.color}`
              : `btn btn-outline-${s.color}`;
            return (
              <button
                key={s.id}
                className={btnClass}
                type="button"
                id={`input${idx + 1}`}
                onClick={() => onSelectSistema(s.id)}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </main>

      <div className="campo-card">
        <div className="campo-head">
          <h3>Préstamo</h3>
          <select
            className="mini-select no-print"
            value={moneda}
            onChange={(e) => onMonedaChange(e.target.value)}
            aria-label="Moneda"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <TextField
          id="prestamo"
          size="small"
          value={prestamo}
          placeholder={`${currencyCfg.symbol}10,000`}
          variant="outlined"
          color="primary"
          onChange={(e) => onPrestamoChange(e.target.value)}
          InputProps={{
            inputComponent: FormatCurrency,
            inputProps: { prefix: currencyCfg.symbol },
          }}
        />
      </div>

      <div className="campo-card">
        <div className="campo-head">
          <h3>Tasa de Interés</h3>
          <select
            className="mini-select no-print"
            value={tipoTasa}
            onChange={(e) => onTipoTasaChange(e.target.value)}
            aria-label="Tipo de tasa"
          >
            <option value="mensual">Mensual</option>
            <option value="anual">Anual (÷12)</option>
          </select>
        </div>
        <TextField
          id="interes"
          size="small"
          value={interes}
          placeholder={tipoTasa === "anual" ? "18%" : "1.5%"}
          variant="outlined"
          color="primary"
          onChange={(e) => onInteresChange(e.target.value)}
          InputProps={{
            inputComponent: FormatPercentage,
          }}
        />
      </div>

      <div className="campo-card">
        <div className="campo-head">
          <h3>Periodos (meses)</h3>
        </div>
        <TextField
          id="periodo"
          size="small"
          value={periodo}
          placeholder="12"
          variant="outlined"
          color="primary"
          onChange={(e) => onPeriodoChange(e.target.value)}
          InputProps={{
            inputComponent: FormatPeriods,
          }}
        />
      </div>
    </div>
  );
}

export default Ingreso;

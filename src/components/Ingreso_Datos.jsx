import "./Ingreso_Datos.css";
import React, { useState } from "react";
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
  abonoExtra,
  mesesGracia,
  tipoGracia,
  seguroMensual,
  fechaInicio,
  theme,
  onToggleTheme,
  onPrestamoChange,
  onInteresChange,
  onPeriodoChange,
  onMonedaChange,
  onTipoTasaChange,
  onAbonoExtraChange,
  onMesesGraciaChange,
  onTipoGraciaChange,
  onSeguroMensualChange,
  onFechaInicioChange,
  onCargarEjemplo,
  onLimpiar,
}) {
  const [mostrarAvanzado, setMostrarAvanzado] = useState(
    Boolean(abonoExtra || mesesGracia || seguroMensual || fechaInicio)
  );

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
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={onToggleTheme}
              title="Cambiar entre modo claro y oscuro"
            >
              {theme === "light" ? "☾ Oscuro" : "☀ Claro"}
            </button>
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
            return (
              <button
                key={s.id}
                className={`sys-btn ${isActive ? "active" : ""}`}
                type="button"
                id={`input${idx + 1}`}
                onClick={() => onSelectSistema(s.id)}
              >
                <span className="sys-btn-title">{s.label}</span>
                <span className="sys-btn-sub">{s.desc}</span>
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
          onChange={(e) => onPeriodoChange(e.target.value)}
          InputProps={{
            inputComponent: FormatPeriods,
          }}
        />
      </div>

      {/* Opciones avanzadas (colapsables para mantener el formulario limpio) */}
      <div className="avanzado-bar no-print">
        <button
          type="button"
          className="avanzado-toggle"
          onClick={() => setMostrarAvanzado((v) => !v)}
        >
          <span>
            {mostrarAvanzado ? "▾ Ocultar opciones avanzadas" : "▸ Opciones avanzadas (Abono extra, Periodo de gracia, Seguro, Fecha)"}
          </span>
          {(abonoExtra || mesesGracia || seguroMensual || fechaInicio) && (
            <span className="avanzado-badge">Activas</span>
          )}
        </button>

        {mostrarAvanzado && (
          <div className="avanzado-grid">
            <div className="avanzado-field">
              <label>Abono extra mensual al capital</label>
              <TextField
                size="small"
                value={abonoExtra}
                placeholder={`${currencyCfg.symbol}0`}
                variant="outlined"
                onChange={(e) => onAbonoExtraChange(e.target.value)}
                InputProps={{
                  inputComponent: FormatCurrency,
                  inputProps: { prefix: currencyCfg.symbol },
                }}
              />
            </div>

            <div className="avanzado-field">
              <div className="campo-head">
                <label>Meses de gracia</label>
                <select
                  className="mini-select"
                  value={tipoGracia}
                  onChange={(e) => onTipoGraciaChange(e.target.value)}
                  aria-label="Tipo de gracia"
                >
                  <option value="parcial">Parcial (solo interés)</option>
                  <option value="total">Total (capitaliza)</option>
                </select>
              </div>
              <TextField
                size="small"
                value={mesesGracia}
                placeholder="0"
                variant="outlined"
                onChange={(e) => onMesesGraciaChange(e.target.value)}
                InputProps={{
                  inputComponent: FormatPeriods,
                }}
              />
            </div>

            <div className="avanzado-field">
              <label>Seguro / comisión mensual</label>
              <TextField
                size="small"
                value={seguroMensual}
                placeholder={`${currencyCfg.symbol}0`}
                variant="outlined"
                onChange={(e) => onSeguroMensualChange(e.target.value)}
                InputProps={{
                  inputComponent: FormatCurrency,
                  inputProps: { prefix: currencyCfg.symbol },
                }}
              />
            </div>

            <div className="avanzado-field">
              <label>Fecha de inicio del préstamo</label>
              <input
                type="date"
                className="date-input"
                value={fechaInicio}
                onChange={(e) => onFechaInicioChange(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Ingreso;

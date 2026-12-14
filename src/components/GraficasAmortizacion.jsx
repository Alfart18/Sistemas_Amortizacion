import React, { useState } from "react";
import { formatMoney } from "../utils/amortizacion";

export default function GraficasAmortizacion({ calculo, moneda }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!calculo?.valido) return null;

  const { rows, totalAmortiza, totalInteres, totalSeguros } = calculo;
  const totalReal = totalAmortiza + totalInteres + (totalSeguros || 0);
  const pctCapital = totalReal > 0 ? (totalAmortiza / totalReal) * 100 : 100;
  const pctInteres = totalReal > 0 ? (totalInteres / totalReal) * 100 : 0;
  const pctSeguros = totalReal > 0 ? ((totalSeguros || 0) / totalReal) * 100 : 0;

  // Donut SVG math
  const size = 166;
  const stroke = 20;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const capLen = (pctCapital / 100) * circ;
  const intLen = (pctInteres / 100) * circ;
  const segLen = (pctSeguros / 100) * circ;

  // Periodos (excluye periodo 0). Si hay muchos (>36), muestrear uniformemente para lectura limpia
  const periodos = rows.slice(1);
  const maxBars = 36;
  const step = periodos.length > maxBars ? Math.ceil(periodos.length / maxBars) : 1;
  const sampled = periodos.filter((_, i) => i % step === 0 || i === periodos.length - 1);

  const maxPago = Math.max(...sampled.map((x) => x.pago), 1);
  const chartH = 156;
  const chartW = 540;
  const barGap = 4;
  const barW = Math.max(6, (chartW - barGap * (sampled.length + 1)) / sampled.length);

  const hovered = hoveredIdx !== null ? sampled[hoveredIdx] : null;

  return (
    <div className="charts-grid">
      {/* 1. Donut: Composición total */}
      <section className="panel-card">
        <div className="panel-head">
          <h3>Composición del Pago Total</h3>
        </div>
        <div className="donut-layout">
          <div className="donut-svg-wrap">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth={stroke}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke="#1d4ed8"
                strokeWidth={stroke}
                strokeDasharray={`${capLen} ${circ - capLen}`}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
              {intLen > 0 && (
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth={stroke}
                  strokeDasharray={`${intLen} ${circ - intLen}`}
                  strokeDashoffset={-capLen}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
              )}
              {segLen > 0 && (
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth={stroke}
                  strokeDasharray={`${segLen} ${circ - segLen}`}
                  strokeDashoffset={-(capLen + intLen)}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
              )}
            </svg>
            <div className="donut-center">
              <span>Capital</span>
              <strong>{pctCapital.toFixed(0)}%</strong>
            </div>
          </div>

          <div className="donut-legend">
            <div className="legend-row">
              <span className="legend-dot" style={{ background: "#1d4ed8" }} />
              <div className="legend-text">
                <span>Capital prestado</span>
                <strong>{formatMoney(totalAmortiza, moneda)}</strong>
              </div>
              <span className="legend-pct">{pctCapital.toFixed(1)}%</span>
            </div>
            <div className="legend-row">
              <span className="legend-dot" style={{ background: "#d97706" }} />
              <div className="legend-text">
                <span>Intereses totales</span>
                <strong>{formatMoney(totalInteres, moneda)}</strong>
              </div>
              <span className="legend-pct">{pctInteres.toFixed(1)}%</span>
            </div>
            {totalSeguros > 0 && (
              <div className="legend-row">
                <span className="legend-dot" style={{ background: "#64748b" }} />
                <div className="legend-text">
                  <span>Seguros / comisiones</span>
                  <strong>{formatMoney(totalSeguros, moneda)}</strong>
                </div>
                <span className="legend-pct">{pctSeguros.toFixed(1)}%</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Barras apiladas: Capital vs Interés por cuota */}
      <section className="panel-card">
        <div className="panel-head">
          <h3>Evolución por Cuota (Capital vs. Interés)</h3>
          <span className="chart-hint">
            {hovered
              ? `Cuota #${hovered.period}${hovered.fecha ? ` (${hovered.fecha})` : ""}: Cap ${formatMoney(hovered.amortiza, moneda)} · Int ${formatMoney(hovered.interest, moneda)}`
              : "Pasa el cursor sobre una barra"}
          </span>
        </div>

        <div className="bars-svg-wrap">
          <svg
            viewBox={`0 0 ${chartW} ${chartH + 22}`}
            preserveAspectRatio="none"
            className="bars-svg"
          >
            {sampled.map((row, idx) => {
              const x = barGap + idx * (barW + barGap);
              const totalH = (row.pago / maxPago) * (chartH - 10);
              const intH = row.pago > 0 ? (row.interest / row.pago) * totalH : 0;
              const capH = Math.max(0, totalH - intH);
              const yCap = chartH - capH;
              const yInt = yCap - intH;
              const isHover = hoveredIdx === idx;

              return (
                <g
                  key={row.period}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{ cursor: "pointer", opacity: hoveredIdx === null || isHover ? 1 : 0.55 }}
                >
                  <rect
                    x={x}
                    y={yInt}
                    width={barW}
                    height={Math.max(0, intH)}
                    rx={2}
                    fill="#d97706"
                  />
                  <rect
                    x={x}
                    y={yCap}
                    width={barW}
                    height={Math.max(0, capH)}
                    rx={2}
                    fill="#1d4ed8"
                  />
                  {(idx === 0 || idx === sampled.length - 1 || idx % Math.ceil(sampled.length / 6) === 0) && (
                    <text
                      x={x + barW / 2}
                      y={chartH + 15}
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--text-muted)"
                    >
                      {row.period}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </section>
    </div>
  );
}

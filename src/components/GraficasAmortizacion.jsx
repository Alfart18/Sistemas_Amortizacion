import React, { useState } from "react";
import { Grid, Paper, Typography, Stack, Box, useTheme } from "@mui/material";
import { formatMoney } from "../utils/amortizacion";

export default function GraficasAmortizacion({ calculo, moneda }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const theme = useTheme();

  if (!calculo?.valido) return null;

  const { rows, totalAmortiza, totalInteres, totalSeguros } = calculo;
  const totalReal = totalAmortiza + totalInteres + (totalSeguros || 0);
  const pctCapital = totalReal > 0 ? (totalAmortiza / totalReal) * 100 : 100;
  const pctInteres = totalReal > 0 ? (totalInteres / totalReal) * 100 : 0;
  const pctSeguros = totalReal > 0 ? ((totalSeguros || 0) / totalReal) * 100 : 0;

  const capColor = theme.palette.primary.main;
  const intColor = theme.palette.warning.main;
  const segColor = theme.palette.text.secondary;

  const size = 160;
  const stroke = 20;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const capLen = (pctCapital / 100) * circ;
  const intLen = (pctInteres / 100) * circ;
  const segLen = (pctSeguros / 100) * circ;

  const periodos = rows.slice(1);
  const maxBars = 36;
  const step = periodos.length > maxBars ? Math.ceil(periodos.length / maxBars) : 1;
  const sampled = periodos.filter((_, i) => i % step === 0 || i === periodos.length - 1);

  const maxPago = Math.max(...sampled.map((x) => x.pago), 1);
  const chartH = 150;
  const chartW = 540;
  const barGap = 4;
  const barW = Math.max(6, (chartW - barGap * (sampled.length + 1)) / sampled.length);
  const hovered = hoveredIdx !== null ? sampled[hoveredIdx] : null;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={5}>
        <Paper sx={{ p: 2.5, height: "100%" }}>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            Composición del Pago Total
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5} alignItems="center" sx={{ mt: 1.5 }}>
            <Box sx={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={theme.palette.divider}
                  strokeWidth={stroke}
                />
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={capColor}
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
                    stroke={intColor}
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
                    stroke={segColor}
                    strokeWidth={stroke}
                    strokeDasharray={`${segLen} ${circ - segLen}`}
                    strokeDashoffset={-(capLen + intLen)}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  />
                )}
              </svg>
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Capital
                </Typography>
                <Typography variant="h6" fontWeight={700}>
                  {pctCapital.toFixed(0)}%
                </Typography>
              </Box>
            </Box>

            <Stack spacing={1.5} sx={{ width: "100%" }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 10, height: 10, borderRadius: 1, bgcolor: capColor }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Capital prestado
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {formatMoney(totalAmortiza, moneda)}
                    </Typography>
                  </Box>
                </Stack>
                <Typography variant="body2" fontWeight={600}>
                  {pctCapital.toFixed(1)}%
                </Typography>
              </Stack>

              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 10, height: 10, borderRadius: 1, bgcolor: intColor }} />
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Intereses totales
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {formatMoney(totalInteres, moneda)}
                    </Typography>
                  </Box>
                </Stack>
                <Typography variant="body2" fontWeight={600}>
                  {pctInteres.toFixed(1)}%
                </Typography>
              </Stack>

              {totalSeguros > 0 && (
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: 1, bgcolor: segColor }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Seguros / comisiones
                      </Typography>
                      <Typography variant="body2" fontWeight={700}>
                        {formatMoney(totalSeguros, moneda)}
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography variant="body2" fontWeight={600}>
                    {pctSeguros.toFixed(1)}%
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Stack>
        </Paper>
      </Grid>

      <Grid item xs={12} md={7}>
        <Paper sx={{ p: 2.5, height: "100%" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 1.5 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              Evolución por Cuota (Capital vs. Interés)
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {hovered
                ? `Cuota #${hovered.period}${hovered.fecha ? ` (${hovered.fecha})` : ""}: Cap ${formatMoney(hovered.amortiza, moneda)} · Int ${formatMoney(hovered.interest, moneda)}`
                : "Pasa el cursor sobre una barra"}
            </Typography>
          </Stack>

          <Box sx={{ width: "100%", height: 175 }}>
            <svg viewBox={`0 0 ${chartW} ${chartH + 22}`} preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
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
                    <rect x={x} y={yInt} width={barW} height={Math.max(0, intH)} rx={2} fill={intColor} />
                    <rect x={x} y={yCap} width={barW} height={Math.max(0, capH)} rx={2} fill={capColor} />
                    {(idx === 0 || idx === sampled.length - 1 || idx % Math.ceil(sampled.length / 6) === 0) && (
                      <text
                        x={x + barW / 2}
                        y={chartH + 15}
                        textAnchor="middle"
                        fontSize="10"
                        fill={theme.palette.text.secondary}
                      >
                        {row.period}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
}

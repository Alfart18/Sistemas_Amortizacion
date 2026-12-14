import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Box,
  Tooltip,
  useTheme,
} from "@mui/material";
import { formatMoney } from "../utils/amortizacion";

export default function TablaCronograma({ calculo, moneda = "USD", ariaLabel = "Tabla de Amortización" }) {
  const theme = useTheme();
  const { valido, rows, totalPago, totalInteres, totalAmortiza, totalSeguros } = calculo;
  const hasFecha = rows.some((r) => Boolean(r.fecha));
  const hasSeguro = (totalSeguros || 0) > 0;

  return (
    <TableContainer component={Paper} sx={{ overflowX: "auto" }}>
      <Table size="small" sx={{ minWidth: 680 }} aria-label={ariaLabel}>
        <TableHead>
          <TableRow
            sx={{
              bgcolor: theme.palette.mode === "dark" ? "#172554" : "#1565c0",
              "& th": {
                color: "#ffffff",
                fontWeight: 600,
                py: 1.5,
                whiteSpace: "nowrap",
              },
            }}
          >
            <TableCell align="center">Periodo</TableCell>
            {hasFecha && <TableCell align="center">Fecha</TableCell>}
            <TableCell align="right">Cuota</TableCell>
            <TableCell align="right">Intereses</TableCell>
            <TableCell align="right">Amortización</TableCell>
            {hasSeguro && <TableCell align="right">Seguro</TableCell>}
            <TableCell align="center">Capital / Interés</TableCell>
            <TableCell align="right">Saldo</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const baseSum = row.amortiza + row.interest;
            const capPct = baseSum > 0 ? (row.amortiza / baseSum) * 100 : 0;
            const intPct = baseSum > 0 ? (row.interest / baseSum) * 100 : 0;

            return (
              <TableRow
                key={row.period}
                hover
                sx={{
                  "&:nth-of-type(even)": {
                    bgcolor: theme.palette.action.hover,
                  },
                }}
              >
                <TableCell align="center">
                  {row.period}
                  {row.esGracia && (
                    <Chip label="Gracia" size="small" color="warning" sx={{ ml: 1, height: 20, fontSize: "0.7rem" }} />
                  )}
                </TableCell>
                {hasFecha && <TableCell align="center">{row.fecha || "—"}</TableCell>}
                <TableCell align="right">{formatMoney(row.pago, moneda)}</TableCell>
                <TableCell align="right">{formatMoney(row.interest, moneda)}</TableCell>
                <TableCell align="right">{formatMoney(row.amortiza, moneda)}</TableCell>
                {hasSeguro && <TableCell align="right">{formatMoney(row.seguro || 0, moneda)}</TableCell>}
                <TableCell align="center">
                  {row.period === 0 || baseSum === 0 ? (
                    "—"
                  ) : (
                    <Tooltip title={`Capital ${capPct.toFixed(0)}% · Interés ${intPct.toFixed(0)}%`}>
                      <Box
                        sx={{
                          width: 92,
                          height: 7,
                          borderRadius: 99,
                          bgcolor: "divider",
                          overflow: "hidden",
                          display: "inline-flex",
                          verticalAlign: "middle",
                        }}
                      >
                        <Box sx={{ width: `${capPct}%`, bgcolor: "primary.main", height: "100%" }} />
                        <Box sx={{ width: `${intPct}%`, bgcolor: "warning.main", height: "100%" }} />
                      </Box>
                    </Tooltip>
                  )}
                </TableCell>
                <TableCell align="right">{formatMoney(row.saldo, moneda)}</TableCell>
              </TableRow>
            );
          })}
          {valido && (
            <TableRow
              sx={{
                bgcolor: theme.palette.mode === "dark" ? "rgba(96, 165, 250, 0.14)" : "#eff6ff",
                "& td": { fontWeight: 700, py: 1.4 },
              }}
            >
              <TableCell align="center">TOTAL</TableCell>
              {hasFecha && <TableCell align="center">—</TableCell>}
              <TableCell align="right">{formatMoney(totalPago, moneda)}</TableCell>
              <TableCell align="right">{formatMoney(totalInteres, moneda)}</TableCell>
              <TableCell align="right">{formatMoney(totalAmortiza, moneda)}</TableCell>
              {hasSeguro && <TableCell align="right">{formatMoney(totalSeguros, moneda)}</TableCell>}
              <TableCell align="center">—</TableCell>
              <TableCell align="right">{formatMoney(0, moneda)}</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

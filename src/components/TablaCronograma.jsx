import React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { formatMoney } from "../utils/amortizacion";

export default function TablaCronograma({ calculo, moneda = "USD", ariaLabel = "Tabla de Amortización" }) {
  const { valido, rows, totalPago, totalInteres, totalAmortiza, totalSeguros } = calculo;
  const hasFecha = rows.some((r) => Boolean(r.fecha));
  const hasSeguro = (totalSeguros || 0) > 0;

  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 680 }} aria-label={ariaLabel}>
        <TableHead>
          <TableRow>
            <TableCell align="center"><b>Periodo</b></TableCell>
            {hasFecha && <TableCell align="center"><b>Fecha</b></TableCell>}
            <TableCell align="right"><b>Cuota</b></TableCell>
            <TableCell align="right"><b>Intereses</b></TableCell>
            <TableCell align="right"><b>Amortización</b></TableCell>
            {hasSeguro && <TableCell align="right"><b>Seguro</b></TableCell>}
            <TableCell align="center"><b>Capital / Interés</b></TableCell>
            <TableCell align="right"><b>Saldo</b></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const baseSum = row.amortiza + row.interest;
            const capPct = baseSum > 0 ? (row.amortiza / baseSum) * 100 : 0;
            const intPct = baseSum > 0 ? (row.interest / baseSum) * 100 : 0;

            return (
              <TableRow key={row.period}>
                <TableCell align="center">
                  <span>{row.period}</span>
                  {row.esGracia && <span className="gracia-tag">Gracia</span>}
                </TableCell>
                {hasFecha && <TableCell align="center">{row.fecha || "—"}</TableCell>}
                <TableCell align="right">{formatMoney(row.pago, moneda)}</TableCell>
                <TableCell align="right">{formatMoney(row.interest, moneda)}</TableCell>
                <TableCell align="right">{formatMoney(row.amortiza, moneda)}</TableCell>
                {hasSeguro && <TableCell align="right">{formatMoney(row.seguro || 0, moneda)}</TableCell>}
                <TableCell align="center">
                  {row.period === 0 || baseSum === 0 ? (
                    <span className="muted-dash">—</span>
                  ) : (
                    <div className="ratio-bar" title={`Capital ${capPct.toFixed(0)}% · Interés ${intPct.toFixed(0)}%`}>
                      <div className="ratio-cap" style={{ width: `${capPct}%` }} />
                      <div className="ratio-int" style={{ width: `${intPct}%` }} />
                    </div>
                  )}
                </TableCell>
                <TableCell align="right">{formatMoney(row.saldo, moneda)}</TableCell>
              </TableRow>
            );
          })}
          {valido && (
            <TableRow className="tabla-total-row">
              <TableCell align="center"><b>TOTAL</b></TableCell>
              {hasFecha && <TableCell align="center">—</TableCell>}
              <TableCell align="right"><b>{formatMoney(totalPago, moneda)}</b></TableCell>
              <TableCell align="right"><b>{formatMoney(totalInteres, moneda)}</b></TableCell>
              <TableCell align="right"><b>{formatMoney(totalAmortiza, moneda)}</b></TableCell>
              {hasSeguro && <TableCell align="right"><b>{formatMoney(totalSeguros, moneda)}</b></TableCell>}
              <TableCell align="center">—</TableCell>
              <TableCell align="right"><b>{formatMoney(0, moneda)}</b></TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

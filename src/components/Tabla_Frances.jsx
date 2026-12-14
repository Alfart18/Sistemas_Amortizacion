import React from "react";
import "./Tabla_Frances.css";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { calcularAmortizacion, formatMoney } from "../utils/amortizacion";

function TablaFrances({ prestamo, periodo, interes, moneda = "USD", tipoTasa = "mensual" }) {
  const { valido, rows, totalPago, totalInteres, totalAmortiza } = calcularAmortizacion({
    sistema: "frances",
    prestamo,
    periodo,
    interes,
    tipoTasa,
  });

  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="Tabla Sistema Francés">
        <TableHead>
          <TableRow>
            <TableCell align="center"><b>Periodo</b></TableCell>
            <TableCell align="center"><b>Cuota</b></TableCell>
            <TableCell align="center"><b>Intereses</b></TableCell>
            <TableCell align="center"><b>Amortización</b></TableCell>
            <TableCell align="center"><b>Saldo</b></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.period}>
              <TableCell align="center">{row.period}</TableCell>
              <TableCell align="center">{formatMoney(row.pago, moneda)}</TableCell>
              <TableCell align="center">{formatMoney(row.interest, moneda)}</TableCell>
              <TableCell align="center">{formatMoney(row.amortiza, moneda)}</TableCell>
              <TableCell align="center">{formatMoney(row.saldo, moneda)}</TableCell>
            </TableRow>
          ))}
          {valido && (
            <TableRow className="tabla-total-row">
              <TableCell align="center"><b>TOTAL</b></TableCell>
              <TableCell align="center"><b>{formatMoney(totalPago, moneda)}</b></TableCell>
              <TableCell align="center"><b>{formatMoney(totalInteres, moneda)}</b></TableCell>
              <TableCell align="center"><b>{formatMoney(totalAmortiza, moneda)}</b></TableCell>
              <TableCell align="center"><b>{formatMoney(0, moneda)}</b></TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default TablaFrances;

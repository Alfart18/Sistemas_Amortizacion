import React from "react";
import "./Tabla_Aleman.css";
import TablaCronograma from "./TablaCronograma";
import { calcularAmortizacion } from "../utils/amortizacion";

export default function TablaAleman({ calculo, prestamo, periodo, interes, moneda = "USD", tipoTasa = "mensual" }) {
  const data =
    calculo ||
    calcularAmortizacion({ sistema: "aleman", prestamo, periodo, interes, tipoTasa });
  return <TablaCronograma calculo={data} moneda={moneda} ariaLabel="Tabla Sistema Alemán" />;
}

import React from "react";
import "./Tabla_Frances.css";
import TablaCronograma from "./TablaCronograma";
import { calcularAmortizacion } from "../utils/amortizacion";

export default function TablaFrances({ calculo, prestamo, periodo, interes, moneda = "USD", tipoTasa = "mensual" }) {
  const data =
    calculo ||
    calcularAmortizacion({ sistema: "frances", prestamo, periodo, interes, tipoTasa });
  return <TablaCronograma calculo={data} moneda={moneda} ariaLabel="Tabla Sistema Francés" />;
}

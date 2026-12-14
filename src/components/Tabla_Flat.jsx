import React from "react";
import "./Tabla_Flat.css";
import TablaCronograma from "./TablaCronograma";
import { calcularAmortizacion } from "../utils/amortizacion";

export default function TablaFlat({ calculo, prestamo, periodo, interes, moneda = "USD", tipoTasa = "mensual" }) {
  const data =
    calculo ||
    calcularAmortizacion({ sistema: "flat", prestamo, periodo, interes, tipoTasa });
  return <TablaCronograma calculo={data} moneda={moneda} ariaLabel="Tabla Sistema Flat" />;
}

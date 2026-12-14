import React from "react";
import "./Tabla_Ingles.css";
import TablaCronograma from "./TablaCronograma";
import { calcularAmortizacion } from "../utils/amortizacion";

export default function TablaIngles({ calculo, prestamo, periodo, interes, moneda = "USD", tipoTasa = "mensual" }) {
  const data =
    calculo ||
    calcularAmortizacion({ sistema: "ingles", prestamo, periodo, interes, tipoTasa });
  return <TablaCronograma calculo={data} moneda={moneda} ariaLabel="Tabla Sistema Inglés" />;
}

# Sistemas de Amortización de Préstamos

Simulador financiero en React para calcular y comparar cronogramas de pagos bajo los cuatro sistemas de amortización más utilizados.

🌐 **Demo en vivo (GitHub Pages):** https://alfart18.github.io/Sistemas_Amortizacion/

---

## Sistemas incluidos

| Sistema | Cómo funciona |
| :--- | :--- |
| **Sistema Francés** | Cuota constante durante todo el plazo; los intereses decrecen y la amortización de capital crece en cada periodo. |
| **Sistema Alemán** | Amortización de capital constante (`P / n`); los intereses y la cuota disminuyen en cada periodo. |
| **Sistema Inglés (Americano)** | Se pagan únicamente intereses en cada periodo y el capital completo se devuelve en la última cuota. |
| **Sistema Flat** | Amortización constante más un interés fijo calculado siempre sobre el capital original. |

## Características

- Selector de moneda (**USD**, **PEN**, **EUR**, **MXN**, **COP**) y tipo de tasa (**Mensual** o **Anual ÷ 12**).
- Tarjetas de resumen inmediato: **Cuota**, **Total de intereses** y **Total a pagar**.
- **Comparativa directa entre los 4 sistemas** con los mismos parámetros.
- Botón de ejemplo rápido, exportación a **CSV (Excel)** e impresión limpia a **PDF**.

## Desarrollo local

```bash
npm install
npm start
```

Para generar la compilación de producción:

```bash
npm run build
```

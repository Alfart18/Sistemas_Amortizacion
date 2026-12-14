import React, { useState, useMemo, useEffect } from "react";
import {
  ThemeProvider,
  CssBaseline,
  Container,
  Grid,
  Paper,
  Typography,
  Stack,
  Button,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
} from "@mui/material";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import ShareIcon from "@mui/icons-material/Share";
import DownloadIcon from "@mui/icons-material/Download";
import PrintIcon from "@mui/icons-material/Print";
import SavingsIcon from "@mui/icons-material/Savings";
import { createAppTheme } from "./theme";
import Ingreso from "./components/Ingreso_Datos";
import TablaAleman from "./components/Tabla_Aleman";
import TablaFrances from "./components/Tabla_Frances";
import TablaIngles from "./components/Tabla_Ingles";
import TablaFlat from "./components/Tabla_Flat";
import GraficasAmortizacion from "./components/GraficasAmortizacion";
import {
  SISTEMAS_INFO,
  calcularAmortizacion,
  compararSistemas,
  exportarCsv,
  formatMoney,
  decodeShareParams,
  buildShareUrl,
} from "./utils/amortizacion";
import "./App.css";

const ROLE_BADGES = {
  frances: { label: "Cuota fija", color: "primary" },
  aleman: { label: "Menor interés total", color: "secondary" },
  ingles: { label: "Menor cuota inicial", color: "warning" },
  flat: { label: "Interés lineal", color: "default" },
};

function App() {
  const initialShared = useMemo(() => decodeShareParams(), []);

  const [prestamo, setPrestamo] = useState(initialShared?.prestamo ?? "10000");
  const [periodo, setPeriodo] = useState(initialShared?.periodo ?? "12");
  const [interes, setInteres] = useState(initialShared?.interes ?? "1.5");
  const [sistema, setSistema] = useState(initialShared?.sistema || "frances");
  const [moneda, setMoneda] = useState(initialShared?.moneda || "USD");
  const [tipoTasa, setTipoTasa] = useState(initialShared?.tipoTasa || "mensual");
  const [abonoExtra, setAbonoExtra] = useState(initialShared?.abonoExtra || "");
  const [mesesGracia, setMesesGracia] = useState(initialShared?.mesesGracia || "");
  const [tipoGracia, setTipoGracia] = useState(initialShared?.tipoGracia || "parcial");
  const [seguroMensual, setSeguroMensual] = useState(initialShared?.seguroMensual || "");
  const [fechaInicio, setFechaInicio] = useState(initialShared?.fechaInicio || "");
  const [verComparativa, setVerComparativa] = useState(true);
  const [copiado, setCopiado] = useState(false);

  const [themeMode, setThemeMode] = useState(() => {
    try {
      return localStorage.getItem("amort-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("amort-theme", themeMode);
    } catch {
      // Ignore
    }
  }, [themeMode]);

  const muiTheme = useMemo(() => createAppTheme(themeMode), [themeMode]);

  const calculo = useMemo(
    () =>
      calcularAmortizacion({
        sistema,
        prestamo,
        periodo,
        interes,
        tipoTasa,
        abonoExtra,
        mesesGracia,
        tipoGracia,
        seguroMensual,
        fechaInicio,
      }),
    [sistema, prestamo, periodo, interes, tipoTasa, abonoExtra, mesesGracia, tipoGracia, seguroMensual, fechaInicio]
  );

  const comparativa = useMemo(() => {
    if (!calculo.valido) return [];
    return compararSistemas({
      prestamo,
      periodo,
      interes,
      tipoTasa,
      abonoExtra,
      mesesGracia,
      tipoGracia,
      seguroMensual,
      fechaInicio,
    });
  }, [calculo.valido, prestamo, periodo, interes, tipoTasa, abonoExtra, mesesGracia, tipoGracia, seguroMensual, fechaInicio]);

  const sistemaActivo = SISTEMAS_INFO.find((s) => s.id === sistema) || SISTEMAS_INFO[0];

  const handleRestablecer = () => {
    setSistema("frances");
    setPrestamo("10000");
    setInteres("1.5");
    setPeriodo("12");
    setMoneda("USD");
    setTipoTasa("mensual");
    setAbonoExtra("");
    setMesesGracia("");
    setTipoGracia("parcial");
    setSeguroMensual("");
    setFechaInicio("");
  };

  const handleCopiarEnlace = async () => {
    const url = buildShareUrl({
      sistema,
      prestamo,
      interes,
      periodo,
      moneda,
      tipoTasa,
      abonoExtra,
      mesesGracia,
      tipoGracia,
      seguroMensual,
      fechaInicio,
    });
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      window.history.replaceState(null, "", url);
    }
  };

  const renderTabla = () => {
    const props = { calculo, moneda };
    switch (sistema) {
      case "aleman":
        return <TablaAleman {...props} />;
      case "ingles":
        return <TablaIngles {...props} />;
      case "flat":
        return <TablaFlat {...props} />;
      case "frances":
      default:
        return <TablaFrances {...props} />;
    }
  };

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, sm: 4 } }}>
        <Stack spacing={2.5}>
          <Ingreso
            sistema={sistema}
            onSelectSistema={setSistema}
            prestamo={prestamo}
            interes={interes}
            periodo={periodo}
            moneda={moneda}
            tipoTasa={tipoTasa}
            abonoExtra={abonoExtra}
            mesesGracia={mesesGracia}
            tipoGracia={tipoGracia}
            seguroMensual={seguroMensual}
            fechaInicio={fechaInicio}
            themeMode={themeMode}
            onToggleTheme={() => setThemeMode((m) => (m === "light" ? "dark" : "light"))}
            onPrestamoChange={setPrestamo}
            onInteresChange={setInteres}
            onPeriodoChange={setPeriodo}
            onMonedaChange={setMoneda}
            onTipoTasaChange={setTipoTasa}
            onAbonoExtraChange={setAbonoExtra}
            onMesesGraciaChange={setMesesGracia}
            onTipoGraciaChange={setTipoGracia}
            onSeguroMensualChange={setSeguroMensual}
            onFechaInicioChange={setFechaInicio}
            onRestablecer={handleRestablecer}
          />

          {!calculo.valido ? (
            <Paper sx={{ p: 4, textAlign: "center" }}>
              <Typography color="text.secondary">
                Ingresa un monto, tasa de interés y plazo válidos (mayor a 0) para calcular el cronograma.
              </Typography>
            </Paper>
          ) : (
            <>
              {Number(abonoExtra) > 0 && calculo.ahorroIntereses > 0 && (
                <Alert
                  severity="success"
                  icon={<SavingsIcon />}
                  action={
                    <Chip
                      label={`${calculo.cuotasReales} cuotas reales`}
                      color="success"
                      size="small"
                    />
                  }
                >
                  <strong>Impacto de tu abono extra ({formatMoney(abonoExtra, moneda)}/mes):</strong>{" "}
                  Ahorras <strong>{formatMoney(calculo.ahorroIntereses, moneda)}</strong> en intereses
                  {calculo.mesesAhorrados > 0
                    ? ` y terminas ${calculo.mesesAhorrados} ${calculo.mesesAhorrados === 1 ? "mes" : "meses"} antes.`
                    : "."}
                </Alert>
              )}

              {/* Tarjetas resumen */}
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2.2, textAlign: "center" }}>
                    <Typography variant="caption" color="text.secondary">
                      {sistema === "frances" && Number(abonoExtra) === 0 && Number(mesesGracia) === 0
                        ? "Cuota mensual"
                        : "Primera → Última cuota"}
                    </Typography>
                    <Typography variant="h6" fontWeight={700} sx={{ mt: 0.5 }}>
                      {sistema === "frances" && Number(abonoExtra) === 0 && Number(mesesGracia) === 0
                        ? formatMoney(calculo.cuotaInicial, moneda)
                        : `${formatMoney(calculo.cuotaInicial, moneda)} → ${formatMoney(calculo.cuotaFinal, moneda)}`}
                    </Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2.2, textAlign: "center" }}>
                    <Typography variant="caption" color="text.secondary">
                      Total de intereses
                    </Typography>
                    <Typography variant="h6" fontWeight={700} color="warning.main" sx={{ mt: 0.5 }}>
                      {formatMoney(calculo.totalInteres, moneda)}
                    </Typography>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2.2, textAlign: "center" }}>
                    <Typography variant="caption" color="text.secondary">
                      Total a pagar (Capital + Interés)
                    </Typography>
                    <Typography variant="h6" fontWeight={700} color="primary.main" sx={{ mt: 0.5 }}>
                      {formatMoney(calculo.totalPago, moneda)}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>

              <GraficasAmortizacion calculo={calculo} moneda={moneda} />

              {/* Barra de acciones */}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
                spacing={1.5}
                className="no-print"
              >
                <Typography variant="body2" color="text.secondary">
                  Tasa periódica aplicada: <strong>{calculo.tasaPeriodicaPct.toFixed(2)}%</strong>{" "}
                  ({tipoTasa === "anual" ? "anual ÷ 12" : "mensual"})
                </Typography>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button
                    size="small"
                    variant={verComparativa ? "contained" : "outlined"}
                    startIcon={<CompareArrowsIcon />}
                    onClick={() => setVerComparativa((v) => !v)}
                  >
                    {verComparativa ? "Ocultar comparativa" : "Comparar sistemas"}
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<ShareIcon />}
                    onClick={handleCopiarEnlace}
                  >
                    {copiado ? "¡Enlace copiado!" : "Compartir"}
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={() =>
                      exportarCsv({
                        rows: calculo.rows,
                        sistemaLabel: sistemaActivo.label,
                        totalPago: calculo.totalPago,
                        totalInteres: calculo.totalInteres,
                        totalAmortiza: calculo.totalAmortiza,
                        totalSeguros: calculo.totalSeguros,
                      })
                    }
                  >
                    CSV
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<PrintIcon />}
                    onClick={() => window.print()}
                  >
                    PDF
                  </Button>
                </Stack>
              </Stack>

              {verComparativa && (
                <TableContainer component={Paper}>
                  <Box sx={{ px: 2.5, pt: 2, pb: 1 }}>
                    <Typography variant="subtitle1" fontWeight={700}>
                      ¿Qué sistema te conviene? (Clic en una fila para cambiar)
                    </Typography>
                  </Box>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><b>Sistema</b></TableCell>
                        <TableCell align="right"><b>1.ª Cuota</b></TableCell>
                        <TableCell align="right"><b>Última Cuota</b></TableCell>
                        <TableCell align="right"><b>Total Intereses</b></TableCell>
                        <TableCell align="right"><b>Total a Pagar</b></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {comparativa.map((item) => {
                        const badge = ROLE_BADGES[item.id];
                        const selected = item.id === sistema;
                        return (
                          <TableRow
                            key={item.id}
                            hover
                            selected={selected}
                            onClick={() => setSistema(item.id)}
                            sx={{ cursor: "pointer" }}
                          >
                            <TableCell>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Typography variant="body2" fontWeight={700}>
                                  {item.label}
                                </Typography>
                                {badge && (
                                  <Chip
                                    label={badge.label}
                                    size="small"
                                    color={badge.color}
                                    variant={selected ? "filled" : "outlined"}
                                    sx={{ height: 22, fontSize: "0.72rem" }}
                                  />
                                )}
                              </Stack>
                            </TableCell>
                            <TableCell align="right">{formatMoney(item.cuotaInicial, moneda)}</TableCell>
                            <TableCell align="right">{formatMoney(item.cuotaFinal, moneda)}</TableCell>
                            <TableCell align="right">{formatMoney(item.totalInteres, moneda)}</TableCell>
                            <TableCell align="right">
                              <strong>{formatMoney(item.totalPago, moneda)}</strong>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {renderTabla()}
            </>
          )}
        </Stack>
      </Container>
    </ThemeProvider>
  );
}

export default App;

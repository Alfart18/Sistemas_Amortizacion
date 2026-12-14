import React from "react";
import {
  Paper,
  Grid,
  Stack,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  TextField,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  IconButton,
  Tooltip,
  Box,
} from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import TuneIcon from "@mui/icons-material/Tune";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import { FormatCurrency, FormatPercentage, FormatPeriods } from "./Formato";
import { CURRENCIES, SISTEMAS_INFO } from "../utils/amortizacion";

export default function Ingreso({
  sistema,
  onSelectSistema,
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
  themeMode,
  onToggleTheme,
  onPrestamoChange,
  onInteresChange,
  onPeriodoChange,
  onMonedaChange,
  onTipoTasaChange,
  onAbonoExtraChange,
  onMesesGraciaChange,
  onTipoGraciaChange,
  onSeguroMensualChange,
  onFechaInicioChange,
  onRestablecer,
}) {
  const currencyCfg = CURRENCIES[moneda] || CURRENCIES.USD;
  const hasAdvanced = Boolean(abonoExtra || mesesGracia || seguroMensual || fechaInicio);

  return (
    <Stack spacing={2.5}>
      {/* Encabezado limpio estilo Material */}
      <Paper
        sx={{
          p: { xs: 2.5, sm: 3 },
          bgcolor: (t) => (t.palette.mode === "dark" ? "#172554" : "#1565c0"),
          color: "#ffffff",
          borderColor: "transparent",
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          spacing={2}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                bgcolor: "rgba(255,255,255,0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AccountBalanceIcon />
            </Box>
            <Box>
              <Typography variant="h5" component="h1" sx={{ color: "#fff" }}>
                Sistemas de Amortización
              </Typography>
              <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.82)" }}>
                Simulador financiero · Francés, Alemán, Inglés y Flat
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} className="no-print">
            <Tooltip title="Restablecer valores iniciales">
              <IconButton
                onClick={onRestablecer}
                sx={{
                  color: "#fff",
                  bgcolor: "rgba(255,255,255,0.12)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.22)" },
                }}
                aria-label="Restablecer valores"
              >
                <RestartAltIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title={themeMode === "light" ? "Modo oscuro" : "Modo claro"}>
              <IconButton
                onClick={onToggleTheme}
                sx={{
                  color: "#fff",
                  bgcolor: "rgba(255,255,255,0.12)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.22)" },
                }}
                aria-label="Cambiar tema"
              >
                {themeMode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>
      </Paper>

      {/* Selector de sistema + inputs */}
      <Paper sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={2.5}>
          <Box className="no-print">
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Sistema de amortización
            </Typography>
            <ToggleButtonGroup
              exclusive
              fullWidth
              value={sistema}
              onChange={(_, val) => val && onSelectSistema(val)}
              color="primary"
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
                gap: 1,
                "& .MuiToggleButton-root": {
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: "10px !important",
                  py: 1.2,
                  px: 1.5,
                  flexDirection: "column",
                  alignItems: "center",
                },
              }}
            >
              {SISTEMAS_INFO.map((s) => (
                <ToggleButton key={s.id} value={s.id}>
                  <Typography variant="body2" fontWeight={700}>
                    {s.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {s.desc}
                  </Typography>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={1}>
                <TextField
                  select
                  label="Moneda"
                  size="small"
                  value={moneda}
                  onChange={(e) => onMonedaChange(e.target.value)}
                  sx={{ minWidth: 112 }}
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <MenuItem key={c.code} value={c.code}>
                      {c.label}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  fullWidth
                  id="prestamo"
                  label="Monto del préstamo"
                  size="small"
                  value={prestamo}
                  placeholder={`${currencyCfg.symbol}10,000`}
                  onChange={(e) => onPrestamoChange(e.target.value)}
                  InputProps={{
                    inputComponent: FormatCurrency,
                    inputProps: { prefix: currencyCfg.symbol },
                  }}
                />
              </Stack>
            </Grid>

            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={1}>
                <TextField
                  select
                  label="Tipo tasa"
                  size="small"
                  value={tipoTasa}
                  onChange={(e) => onTipoTasaChange(e.target.value)}
                  sx={{ minWidth: 125 }}
                >
                  <MenuItem value="mensual">Mensual</MenuItem>
                  <MenuItem value="anual">Anual (÷12)</MenuItem>
                </TextField>
                <TextField
                  fullWidth
                  id="interes"
                  label="Tasa de interés"
                  size="small"
                  value={interes}
                  placeholder={tipoTasa === "anual" ? "18%" : "1.5%"}
                  onChange={(e) => onInteresChange(e.target.value)}
                  InputProps={{
                    inputComponent: FormatPercentage,
                  }}
                />
              </Stack>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                id="periodo"
                label="Plazo (meses)"
                size="small"
                value={periodo}
                placeholder="12"
                onChange={(e) => onPeriodoChange(e.target.value)}
                InputProps={{
                  inputComponent: FormatPeriods,
                }}
              />
            </Grid>
          </Grid>

          {/* Opciones avanzadas en Accordion nativo de MUI */}
          <Accordion
            disableGutters
            elevation={0}
            className="no-print"
            sx={{
              bgcolor: "background.default",
              borderRadius: "10px !important",
              border: "1px solid",
              borderColor: "divider",
              "&::before": { display: "none" },
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" spacing={1} alignItems="center">
                <TuneIcon fontSize="small" color="primary" />
                <Typography variant="body2" fontWeight={600}>
                  Opciones avanzadas (Abono extra, Periodo de gracia, Seguro, Fecha)
                </Typography>
                {hasAdvanced && <Chip label="Activas" size="small" color="primary" />}
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="Abono extra mensual"
                    size="small"
                    value={abonoExtra}
                    placeholder={`${currencyCfg.symbol}0`}
                    onChange={(e) => onAbonoExtraChange(e.target.value)}
                    InputProps={{
                      inputComponent: FormatCurrency,
                      inputProps: { prefix: currencyCfg.symbol },
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      fullWidth
                      label="Meses gracia"
                      size="small"
                      value={mesesGracia}
                      placeholder="0"
                      onChange={(e) => onMesesGraciaChange(e.target.value)}
                      InputProps={{
                        inputComponent: FormatPeriods,
                      }}
                    />
                    <TextField
                      select
                      label="Tipo"
                      size="small"
                      value={tipoGracia}
                      onChange={(e) => onTipoGraciaChange(e.target.value)}
                      sx={{ minWidth: 105 }}
                    >
                      <MenuItem value="parcial">Parcial</MenuItem>
                      <MenuItem value="total">Total</MenuItem>
                    </TextField>
                  </Stack>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="Seguro / comisión mensual"
                    size="small"
                    value={seguroMensual}
                    placeholder={`${currencyCfg.symbol}0`}
                    onChange={(e) => onSeguroMensualChange(e.target.value)}
                    InputProps={{
                      inputComponent: FormatCurrency,
                      inputProps: { prefix: currencyCfg.symbol },
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    label="Fecha de inicio"
                    type="date"
                    size="small"
                    value={fechaInicio}
                    onChange={(e) => onFechaInicioChange(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Stack>
      </Paper>
    </Stack>
  );
}

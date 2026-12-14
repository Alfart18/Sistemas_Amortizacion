import React from "react";
import {
  Paper,
  Stack,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  TextField,
  MenuItem,
  Divider,
  Box,
} from "@mui/material";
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
}) {
  const currencyCfg = CURRENCIES[moneda] || CURRENCIES.USD;

  return (
    <Paper sx={{ p: 2.5, position: { lg: "sticky" }, top: { lg: 80 } }}>
      <Stack spacing={2.2}>
        <Box>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>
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
              gridTemplateColumns: "1fr 1fr",
              gap: 1,
              "& .MuiToggleButton-root": {
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "8px !important",
                py: 1,
                px: 1,
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "left",
              },
            }}
          >
            {SISTEMAS_INFO.map((s) => (
              <ToggleButton key={s.id} value={s.id}>
                <Typography variant="body2" fontWeight={700} lineHeight={1.2}>
                  {s.label}
                </Typography>
                <Typography variant="caption" color="text.secondary" lineHeight={1.2} sx={{ mt: 0.3 }}>
                  {s.desc}
                </Typography>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        <Divider />

        <Stack spacing={1.8}>
          <Typography variant="subtitle2" fontWeight={700}>
            Parámetros del préstamo
          </Typography>

          <Stack direction="row" spacing={1}>
            <TextField
              select
              label="Moneda"
              size="small"
              value={moneda}
              onChange={(e) => onMonedaChange(e.target.value)}
              sx={{ minWidth: 108 }}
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
              label="Monto"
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

          <Stack direction="row" spacing={1}>
            <TextField
              select
              label="Tasa"
              size="small"
              value={tipoTasa}
              onChange={(e) => onTipoTasaChange(e.target.value)}
              sx={{ minWidth: 120 }}
            >
              <MenuItem value="mensual">Mensual</MenuItem>
              <MenuItem value="anual">Anual (÷12)</MenuItem>
            </TextField>
            <TextField
              fullWidth
              id="interes"
              label="Interés (%)"
              size="small"
              value={interes}
              placeholder={tipoTasa === "anual" ? "18%" : "1.5%"}
              onChange={(e) => onInteresChange(e.target.value)}
              InputProps={{
                inputComponent: FormatPercentage,
              }}
            />
          </Stack>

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
        </Stack>

        <Divider />

        <Stack spacing={1.8}>
          <Typography variant="subtitle2" fontWeight={700}>
            Ajustes opcionales
          </Typography>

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

          <Stack direction="row" spacing={1}>
            <TextField
              fullWidth
              label="Meses de gracia"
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

          <TextField
            fullWidth
            label="Fecha de inicio"
            type="date"
            size="small"
            value={fechaInicio}
            onChange={(e) => onFechaInicioChange(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Stack>
      </Stack>
    </Paper>
  );
}

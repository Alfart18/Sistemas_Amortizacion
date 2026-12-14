import React, { forwardRef } from "react";
import NumberFormat from "react-number-format";

export const FormatCurrency = forwardRef(function FormatCurrency(props, ref) {
  const { onChange, prefix = "$", ...other } = props;

  return (
    <NumberFormat
      {...other}
      getInputRef={ref}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      thousandSeparator
      isNumericString
      allowNegative={false}
      decimalScale={2}
      prefix={prefix}
    />
  );
});

export const FormatPeriods = forwardRef(function FormatPeriods(props, ref) {
  const { onChange, ...other } = props;

  return (
    <NumberFormat
      {...other}
      getInputRef={ref}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      thousandSeparator
      isNumericString
      allowNegative={false}
      decimalScale={0}
    />
  );
});

export const FormatPercentage = forwardRef(function FormatPercentage(props, ref) {
  const { onChange, ...other } = props;

  return (
    <NumberFormat
      {...other}
      getInputRef={ref}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      thousandSeparator
      isNumericString
      allowNegative={false}
      decimalScale={4}
      suffix="%"
    />
  );
});

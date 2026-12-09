import type { Components, Theme } from "@mui/material/styles";

export function componentOverrides(theme: Theme): Components<Theme> {
  const { palette } = theme;
  const t = palette.toolshop;
  const ink = palette.mode === "light" ? "#12233A" : "#E9EEF5";
  const inkContrast = palette.mode === "light" ? "#F5F8FC" : "#0B1623";
  const focusRing = {
    outline: `2px solid ${palette.primary.main}`,
    outlineOffset: 2,
  };

  return {
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: "smooth", colorScheme: palette.mode },
        body: {
          backgroundColor: t.canvas,
          color: palette.text.primary,
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
          textRendering: "optimizeLegibility",
          backgroundImage:
            palette.mode === "light"
              ? "radial-gradient(120% 80% at 50% -10%, rgba(255,255,255,0.95) 0%, rgba(240,243,248,0) 55%)"
              : "radial-gradient(120% 80% at 50% -10%, rgba(24,119,242,0.08) 0%, rgba(13,16,21,0) 55%)",
          backgroundAttachment: "fixed",
        },
        "::selection": {
          backgroundColor: palette.primary.main,
          color: palette.primary.contrastText,
        },
        "*:focus-visible": focusRing,
        "*::-webkit-scrollbar": { width: 11, height: 11 },
        "*::-webkit-scrollbar-track": { background: "transparent" },
        "*::-webkit-scrollbar-thumb": {
          backgroundColor: t.borderStrong,
          borderRadius: 8,
          border: `3px solid ${t.canvas}`,
        },
        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            animationDuration: "0.01ms !important",
            animationIterationCount: "1 !important",
            transitionDuration: "0.01ms !important",
            scrollBehavior: "auto !important",
          },
        },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: false },
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": focusRing,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: theme.app.buttonHeight,
          borderRadius: 8,
          paddingInline: 16,
          fontWeight: 600,
          letterSpacing: "0.005em",
          boxShadow: "none",
          "&:hover": { boxShadow: "none" },
          "& .MuiButton-startIcon": { marginRight: 8, marginLeft: 0 },
          "& .MuiButton-endIcon": { marginLeft: 8, marginRight: 0 },
        },
        sizeSmall: { minHeight: 32, paddingInline: 11, fontSize: "0.75rem" },
        sizeLarge: { minHeight: 46, paddingInline: 22, fontSize: "0.875rem" },
        outlined: {
          borderColor: t.borderStrong,
          color: palette.text.primary,
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: palette.text.secondary,
            backgroundColor: t.subtle,
          },
        },
        text: {
          color: palette.text.secondary,
          "&:hover": { backgroundColor: t.subtle, color: palette.text.primary },
        },
        containedPrimary: {
          "&:hover": { backgroundColor: palette.primary.dark },
        },
      },
      variants: [
        {
          props: { variant: "soft" },
          style: {
            backgroundColor: t.accentSoft,
            color: palette.primary.main,
            border: `1px solid ${palette.primary.main}22`,
            "&:hover": {
              backgroundColor: palette.mode === "light" ? "#D8E9FE" : "#16334F",
            },
          },
        },
        {
          props: { variant: "danger" },
          style: {
            backgroundColor: palette.error.main,
            color: palette.error.contrastText,
            "&:hover": { backgroundColor: palette.error.dark },
          },
        },
      ],
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          color: palette.text.secondary,
          "&:hover": { backgroundColor: t.subtle, color: palette.text.primary },
        },
        sizeSmall: { padding: 6 },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: "none", borderRadius: 10 },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: `1px solid ${t.border}`,
          boxShadow: "none",
          borderRadius: 12,
          backgroundImage: "none",
          backgroundColor: palette.background.paper,
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: { padding: "20px 22px 0" },
        title: { fontSize: "0.9375rem", fontWeight: 600, letterSpacing: "-0.01em" },
        subheader: { fontSize: "0.8125rem", color: palette.text.secondary, marginTop: 4 },
        action: { marginTop: 0, marginRight: 0 },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: { padding: 20, "&:last-child": { paddingBottom: 20 } },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: "transparent" },
      styleOverrides: {
        root: {
          backgroundColor: t.rail,
          color: palette.text.primary,
          borderBottom: `1px solid ${t.border}`,
        },
      },
    },
    MuiToolbar: {
      styleOverrides: {
        root: { minHeight: theme.app.topbarHeight },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          "&.MuiTypography-h1, &.MuiTypography-h2": {
            textWrap: "balance",
          },
          "&.MuiTypography-body1, &.MuiTypography-body2": {
            textWrap: "pretty",
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: "small", variant: "outlined", fullWidth: true },
    },
    MuiFormControl: {
      defaultProps: { size: "small" },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: palette.background.paper,
          fontSize: "0.875rem",
          minHeight: theme.app.inputHeight,
          transition: theme.transitions.create(["box-shadow", "border-color"], {
            duration: theme.transitions.duration.shortest,
          }),
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: t.borderStrong,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: palette.text.secondary,
          },
          "&.Mui-focused": {
            boxShadow: `0 0 0 3px ${t.focusRing}`,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: palette.primary.main,
            borderWidth: 1,
          },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": {
            borderColor: palette.error.main,
          },
          "&.Mui-error.Mui-focused": {
            boxShadow: `0 0 0 3px ${palette.error.main}22`,
          },
          "&.Mui-disabled": { backgroundColor: t.subtle },
        },
        input: {
          padding: "12px 14px",
          "&::placeholder": { color: palette.text.disabled, opacity: 1 },
        },
        inputMultiline: { padding: 12 },
        inputSizeSmall: { padding: "12px 14px" },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: "0.8125rem",
          fontWeight: 500,
          color: palette.text.secondary,
          "&.Mui-focused": { color: palette.primary.main },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 0,
          marginTop: 6,
          fontSize: "0.75rem",
          lineHeight: 1.4,
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        asterisk: { color: palette.error.main },
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        label: { fontSize: "0.8125rem" },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: { padding: "12px 14px" },
        icon: { color: palette.text.secondary },
      },
    },
    MuiInputAdornment: {
      styleOverrides: {
        root: { color: palette.text.secondary },
      },
    },
    MuiTableContainer: {
      styleOverrides: { root: { borderRadius: 0 } },
    },
    MuiTable: {
      styleOverrides: {
        root: { borderCollapse: "separate", borderSpacing: 0 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${t.border}`,
          padding: "14px 16px",
          fontSize: "0.8125rem",
          color: palette.text.primary,
        },
        head: {
          fontSize: "0.625rem",
          fontWeight: 600,
          letterSpacing: "0.13em",
          textTransform: "uppercase",
          color: palette.text.secondary,
          backgroundColor: t.rail,
          borderBottom: `1px solid ${t.border}`,
          whiteSpace: "nowrap",
          paddingBlock: 11,
        },
        body: { verticalAlign: "middle" },
        sizeSmall: { padding: "8px 12px" },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&:last-child td": { borderBottom: 0 },
          "&.MuiTableRow-hover:hover": { backgroundColor: t.subtle },
          "&.Mui-selected": { backgroundColor: t.accentSoft },
          "&.Mui-selected:hover": { backgroundColor: t.accentSoft },
        },
      },
    },
    MuiTableSortLabel: {
      styleOverrides: {
        root: {
          fontSize: "inherit",
          "&.Mui-active": { color: palette.primary.main },
          "&.Mui-active .MuiTableSortLabel-icon": { color: palette.primary.main },
        },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        root: { fontSize: "0.75rem", color: palette.text.secondary },
        toolbar: { minHeight: 52, paddingInline: 12 },
        selectLabel: { fontSize: "0.75rem" },
        displayedRows: { fontSize: "0.75rem" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          border: `1px solid ${t.border}`,
          borderRadius: 14,
          boxShadow: theme.shadows[10],
          backgroundImage: "none",
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontFamily: theme.typography.fontFamilyDisplay,
          fontSize: "1.25rem",
          fontWeight: 500,
          letterSpacing: "-0.018em",
          padding: "22px 24px 6px",
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: { padding: "12px 24px 8px" },
      },
    },
    MuiDialogContentText: {
      styleOverrides: {
        root: { fontSize: "0.8125rem", color: palette.text.secondary, lineHeight: 1.6 },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: { padding: "16px 24px 20px", gap: 8 },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          border: `1px solid ${t.border}`,
          borderRadius: 10,
          boxShadow: theme.shadows[7],
          marginTop: 6,
          minWidth: 190,
        },
        list: { padding: 4 },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: "0.8125rem",
          minHeight: 38,
          borderRadius: 6,
          marginInline: 4,
          gap: 10,
          "&:hover": { backgroundColor: t.subtle },
          "&.Mui-selected": { backgroundColor: t.accentSoft },
          "&.Mui-selected:hover": { backgroundColor: t.accentSoft },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: { minWidth: 20, color: "inherit" },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: ink,
          color: inkContrast,
          fontSize: "0.75rem",
          borderRadius: 6,
          padding: "6px 10px",
          letterSpacing: "0.01em",
          boxShadow: theme.shadows[4],
        },
        arrow: { color: ink },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          height: 24,
          borderRadius: 6,
          fontSize: "0.6875rem",
          fontWeight: 600,
          letterSpacing: "0.01em",
        },
        label: { paddingInline: 8 },
        outlined: { borderColor: t.borderStrong },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: "1px solid",
          fontSize: "0.8125rem",
          alignItems: "center",
          paddingBlock: 9,
        },
        icon: { marginRight: 10, padding: 0, fontSize: 18 },
        message: { padding: 0 },
        standardSuccess: { backgroundColor: t.successSoft, borderColor: palette.success.main + "33" },
        standardWarning: { backgroundColor: t.warningSoft, borderColor: palette.warning.main + "33" },
        standardError: { backgroundColor: t.errorSoft, borderColor: palette.error.main + "33" },
        standardInfo: { backgroundColor: t.infoSoft, borderColor: palette.info.main + "33" },
      },
    },
    MuiSkeleton: {
      defaultProps: { animation: "wave" },
      styleOverrides: {
        root: { backgroundColor: t.subtle, borderRadius: 4 },
      },
    },
    MuiBreadcrumbs: {
      styleOverrides: {
        root: { fontSize: "0.75rem", color: palette.text.secondary },
        separator: { marginInline: 6, color: palette.text.disabled },
        li: { display: "inline-flex", alignItems: "center" },
      },
    },
    MuiLink: {
      defaultProps: { underline: "hover" },
      styleOverrides: {
        root: {
          fontWeight: 500,
          color: palette.primary.main,
          textUnderlineOffset: 3,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 42 },
        indicator: { height: 2, borderRadius: 0 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 42,
          padding: "9px 12px",
          fontSize: "0.8125rem",
          fontWeight: 600,
          textTransform: "none",
          color: palette.text.secondary,
          "&.Mui-selected": { color: palette.primary.main },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 500,
          fontSize: "0.75rem",
          color: palette.text.secondary,
          borderColor: t.border,
          padding: "6px 11px",
          "&.Mui-selected": {
            backgroundColor: t.accentSoft,
            color: palette.primary.main,
            borderColor: palette.primary.main + "55",
            "&:hover": { backgroundColor: t.accentSoft },
          },
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { backgroundColor: palette.background.paper },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 5, borderRadius: 0, backgroundColor: t.subtle },
        bar: { borderRadius: 0 },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          fontSize: "0.75rem",
          fontWeight: 600,
          backgroundColor: t.accentSoft,
          color: palette.primary.main,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: { borderColor: t.border },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: { color: palette.text.secondary, "&.Mui-checked": { color: palette.primary.main } },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: { color: palette.text.secondary, "&.Mui-checked": { color: palette.primary.main } },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: { padding: 8 },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          border: `1px solid ${t.border}`,
          borderRadius: 10,
          boxShadow: theme.shadows[7],
        },
        option: { fontSize: "0.8125rem", borderRadius: 6, marginInline: 4 },
        inputRoot: { paddingBlock: 0 },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(18, 16, 11, 0.5)",
          backdropFilter: "blur(3px)",
        },
      },
    },
    MuiStepLabel: {
      styleOverrides: {
        label: { fontSize: "0.8125rem", fontWeight: 500 },
      },
    },
    MuiStepConnector: {
      styleOverrides: {
        line: { borderColor: t.border },
      },
    },
    MuiStepIcon: {
      styleOverrides: {
        root: {
          color: t.borderStrong,
          "&.Mui-active": { color: palette.primary.main },
          "&.Mui-completed": { color: palette.success.main },
        },
        text: { fontSize: "0.6875rem", fontWeight: 600 },
      },
    },
    MuiBadge: {
      styleOverrides: {
        badge: { fontSize: "0.625rem", fontWeight: 600, minWidth: 16, height: 16, padding: "0 4px" },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          border: `1px solid ${t.border}`,
          borderRadius: 10,
          boxShadow: theme.shadows[7],
        },
      },
    },
    MuiSnackbar: {
      defaultProps: { anchorOrigin: { vertical: "bottom", horizontal: "right" } },
    },
    MuiAlertTitle: {
      styleOverrides: {
        root: { fontSize: "0.8125rem", fontWeight: 600, marginBottom: 2 },
      },
    },
    MuiButtonGroup: {
      styleOverrides: {
        root: { boxShadow: "none" },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: { paddingInline: 24 },
      },
    },
  };
}

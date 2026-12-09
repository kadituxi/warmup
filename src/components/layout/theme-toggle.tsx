"use client";

import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import { useAppMode } from "@/theme/mode-provider";

export function ThemeToggle() {
  const { mode, toggleMode } = useAppMode();
  const nextLabel = mode === "light" ? "escuro" : "claro";

  return (
    <Tooltip title={`Mudar para o tema ${nextLabel}`}>
      <IconButton aria-label={`Mudar para o tema ${nextLabel}`} onClick={toggleMode}>
        {mode === "light" ? (
          <DarkModeOutlinedIcon sx={{ fontSize: 19 }} />
        ) : (
          <LightModeOutlinedIcon sx={{ fontSize: 19 }} />
        )}
      </IconButton>
    </Tooltip>
  );
}

"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import { useToast } from "@/components/feedback/toast-provider";

export function CopyableId({ value, label = "Copiar ID" }: { value: string; label?: string }) {
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      notify("Copiado para a área de transferência.");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      notify("Não foi possível copiar. Selecione o valor manualmente.", "error");
    }
  };

  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.25 }}>
      <Box
        component="code"
        sx={{
          fontFamily: "var(--font-mono), monospace",
          fontSize: "0.75rem",
          color: "text.secondary",
          bgcolor: "toolshop.subtle",
          border: 1,
          borderColor: "toolshop.border",
          borderRadius: "4px",
          px: 0.75,
          py: 0.25,
          userSelect: "all",
        }}
      >
        {value}
      </Box>
      <Tooltip title={copied ? "Copiado" : label}>
        <IconButton aria-label={label} size="small" onClick={copy} sx={{ p: 0.5 }}>
          {copied ? <CheckIcon sx={{ fontSize: 14 }} /> : <ContentCopyIcon sx={{ fontSize: 14 }} />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}

import type { DefaultTheme } from "styled-components";
import type { Tone } from "@/lib/format/status";

export function toneColor(theme: DefaultTheme, tone: Tone): string {
  switch (tone) {
    case "ok":
      return theme.colors.ok;
    case "alerta":
      return theme.colors.alerta;
    case "aviso":
      return theme.colors.aviso;
    case "info":
      return theme.colors.info;
    case "neutro":
      return theme.colors.nevoa;
  }
}

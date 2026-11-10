import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { ThemeProvider } from "styled-components";
import { theme } from "@/styles/theme";

const withTheme = (ui: ReactElement) => <ThemeProvider theme={theme}>{ui}</ThemeProvider>;

export function renderWithTheme(ui: ReactElement) {
  const result = render(withTheme(ui));
  // O rerender nativo perderia o ThemeProvider; este o reaplica.
  return { ...result, rerender: (next: ReactElement) => result.rerender(withTheme(next)) };
}

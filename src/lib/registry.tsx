"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { useServerInsertedHTML } from "next/navigation";
import {
  ServerStyleSheet,
  StyleSheetManager,
  ThemeProvider,
} from "styled-components";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { createQueryClient } from "@/lib/queryClient";
import { GlobalStyle } from "@/styles/GlobalStyle";
import { theme } from "@/styles/theme";

function Providers({ children }: { children: ReactNode }) {
  // Um QueryClient por montagem do app (nunca no escopo do módulo: vazaria cache entre requisições do servidor).
  const [queryClient] = useState(createQueryClient);

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default function StyledComponentsRegistry({
  children,
}: {
  children: ReactNode;
}) {
  const [styledComponentsStyleSheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = styledComponentsStyleSheet.getStyleElement();
    styledComponentsStyleSheet.instance.clearTag();
    return <>{styles}</>;
  });

  if (typeof window !== "undefined") return <Providers>{children}</Providers>;

  return (
    <StyleSheetManager sheet={styledComponentsStyleSheet.instance}>
      <Providers>{children}</Providers>
    </StyleSheetManager>
  );
}

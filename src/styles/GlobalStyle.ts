import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html, body { margin: 0; padding: 0; }

  body {
    background: ${({ theme }) => theme.colors.asfalto};
    color: ${({ theme }) => theme.colors.giz};
    font-family: ${({ theme }) => theme.fontFamilies.sans};
    -webkit-font-smoothing: antialiased;
  }

  a { color: inherit; text-decoration: none; }

  /* Texto só para leitores de tela. */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.amarelo};
    outline-offset: 2px;
  }
`;

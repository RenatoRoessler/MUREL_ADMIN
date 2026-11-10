"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Contagem regressiva em segundos (ex.: pausa depois do limite de tentativas da API).
export function useEspera() {
  const [restante, setRestante] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const parar = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);

  useEffect(() => parar, [parar]);

  const iniciar = useCallback(
    (segundos: number) => {
      parar();
      setRestante(segundos);
      timer.current = setInterval(() => {
        setRestante((atual) => {
          if (atual <= 1) {
            parar();
            return 0;
          }
          return atual - 1;
        });
      }, 1000);
    },
    [parar],
  );

  return { restante, iniciar };
}

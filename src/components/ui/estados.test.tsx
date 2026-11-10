import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "@/test/render";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { Skeleton } from "./Skeleton";
import { StatCard } from "./StatCard";
import { StatusBadge } from "./StatusBadge";

describe("ErrorState", () => {
  it("anuncia o erro e oferece 'Tentar de novo'", async () => {
    const onRetry = vi.fn();
    renderWithTheme(<ErrorState message="Falhou" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Falhou");
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("sem onRetry não mostra o botão", () => {
    renderWithTheme(<ErrorState />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  it("mostra título, descrição e ação", () => {
    renderWithTheme(
      <EmptyState title="Nada aqui" description="Ajuste os filtros" action={<button type="button">Limpar</button>} />,
    );
    expect(screen.getByText("Nada aqui")).toBeInTheDocument();
    expect(screen.getByText("Ajuste os filtros")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Limpar" })).toBeInTheDocument();
  });
});

describe("StatusBadge", () => {
  it("mostra o texto do status, não só a cor", () => {
    renderWithTheme(<StatusBadge label="Bloqueada" tone="alerta" />);
    expect(screen.getByText("Bloqueada")).toBeInTheDocument();
  });
});

describe("StatCard", () => {
  it("mostra rótulo e valor; com href vira link", () => {
    renderWithTheme(<StatCard label="Em atraso" value="R$ 10,00" href="/cobrancas?emAtraso=true" tone="alerta" />);
    const link = screen.getByRole("link", { name: /Em atraso/ });
    expect(link).toHaveAttribute("href", "/cobrancas?emAtraso=true");
    expect(link).toHaveTextContent("R$ 10,00");
  });

  it("sem href é só um bloco", () => {
    renderWithTheme(<StatCard label="MRR" value="R$ 0,00" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("MRR")).toBeInTheDocument();
  });
});

describe("Skeleton", () => {
  it("é escondido de leitores de tela", () => {
    const { container } = renderWithTheme(<Skeleton />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
});

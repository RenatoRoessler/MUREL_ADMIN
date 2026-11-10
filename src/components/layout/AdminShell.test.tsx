import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "@/test/render";
import { AdminShell } from "./AdminShell";
import { navItems } from "./nav";

vi.mock("next/navigation", () => ({ usePathname: () => "/empresas/abc" }));

describe("AdminShell", () => {
  it("lista exatamente as áreas do painel", () => {
    renderWithTheme(<AdminShell>conteúdo</AdminShell>);
    const nav = screen.getByRole("navigation", { name: "Principal" });
    expect(Array.from(nav.querySelectorAll("a")).map((link) => link.textContent)).toEqual([
      "Visão geral",
      "Empresas",
      "Trials",
      "Cobranças",
      "Financeiro",
      "Prospecção",
      "Auditoria",
    ]);
    expect(navItems).toHaveLength(7);
  });

  it("marca a área atual, inclusive em subrotas, e só ela", () => {
    renderWithTheme(<AdminShell>conteúdo</AdminShell>);
    expect(screen.getByRole("link", { name: "Empresas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Trials" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Visão geral" })).not.toHaveAttribute("aria-current");
    expect(screen.getByText("conteúdo")).toBeInTheDocument();
  });

  it("não mostra usuário nem 'Sair' sem sessão, e mostra com sessão", async () => {
    const onSair = vi.fn();
    const { rerender } = renderWithTheme(<AdminShell>x</AdminShell>);
    expect(screen.queryByRole("button", { name: "Sair" })).not.toBeInTheDocument();

    rerender(
      <AdminShell adminNome="Renato" onSair={onSair}>
        x
      </AdminShell>,
    );
    expect(screen.getByText("Renato")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));
    expect(onSair).toHaveBeenCalledTimes(1);
  });

  it("o botão de menu controla a gaveta e Esc a fecha", async () => {
    renderWithTheme(<AdminShell>x</AdminShell>);
    const toggle = screen.getByRole("button", { name: "Menu", hidden: true });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "menu-principal");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("escolher um item fecha a gaveta", async () => {
    renderWithTheme(<AdminShell>x</AdminShell>);
    const toggle = screen.getByRole("button", { name: "Menu", hidden: true });
    await userEvent.click(toggle);
    await userEvent.click(screen.getByRole("link", { name: "Trials" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});

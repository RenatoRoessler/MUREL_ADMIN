"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { navItems } from "./nav";

const Shell = styled.div`
  display: grid;
  grid-template-columns: ${({ theme }) => theme.layout.sidebarWidth} 1fr;
  min-height: 100vh;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
  }
`;

const Sidebar = styled.aside<{ $open: boolean }>`
  background: ${({ theme }) => theme.colors.asfalto2};
  border-right: 1px solid ${({ theme }) => theme.colors.asfalto3};
  padding: ${({ theme }) => theme.space[4]}px ${({ theme }) => theme.space[3]}px;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: ${({ $open }) => ($open ? "block" : "none")};
    border-right: 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.asfalto3};
  }
`;

const Brand = styled.div`
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  font-size: 1.25rem;
  margin-bottom: ${({ theme }) => theme.space[5]}px;

  span {
    color: ${({ theme }) => theme.colors.amarelo};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: none;
  }
`;

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[1]}px;
`;

const NavLink = styled(Link)<{ $active: boolean }>`
  padding: ${({ theme }) => theme.space[2]}px ${({ theme }) => theme.space[3]}px;
  border-radius: ${({ theme }) => theme.radii.md};
  color: ${({ theme, $active }) => ($active ? theme.colors.asfalto : theme.colors.giz)};
  background: ${({ theme, $active }) => ($active ? theme.colors.amarelo : "transparent")};
  font-weight: ${({ theme }) => theme.fontWeights.medium};

  &:hover {
    background: ${({ theme, $active }) => ($active ? theme.colors.amarelo : theme.colors.asfalto3)};
  }
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const Topbar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[3]}px;
  min-height: ${({ theme }) => theme.layout.topbarHeight};
  padding: 0 ${({ theme }) => theme.space[5]}px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.asfalto3};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: 0 ${({ theme }) => theme.space[3]}px;
  }
`;

const MenuToggle = styled.div`
  display: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    display: block;
  }
`;

const User = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]}px;
  margin-left: auto;
`;

const Main = styled.main`
  width: 100%;
  max-width: ${({ theme }) => theme.layout.contentMaxWidth};
  padding: ${({ theme }) => theme.space[5]}px;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.space[3]}px;
  }
`;

type AdminShellProps = {
  children: ReactNode;
  // Preenchidos pela feature de autenticação; sem eles o cabeçalho não mostra usuário nem "Sair".
  adminNome?: string;
  onSair?: () => void;
};

export function AdminShell({ children, adminNome, onSair }: AdminShellProps) {
  const pathname = usePathname();
  const [menuAberto, setMenuAberto] = useState(false);

  // Esc fecha a gaveta do menu em telas estreitas.
  useEffect(() => {
    if (!menuAberto) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuAberto(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuAberto]);

  return (
    <Shell>
      <Sidebar id="menu-principal" $open={menuAberto}>
        <Brand>
          Murel <span>Admin</span>
        </Brand>
        <Nav aria-label="Principal">
          {navItems.map(({ href, label }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <NavLink
                key={href}
                href={href}
                $active={active}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuAberto(false)}
              >
                {label}
              </NavLink>
            );
          })}
        </Nav>
      </Sidebar>
      <Content>
        <Topbar>
          <MenuToggle>
            <Button
              variant="secondary"
              aria-expanded={menuAberto}
              aria-controls="menu-principal"
              onClick={() => setMenuAberto((aberto) => !aberto)}
            >
              Menu
            </Button>
          </MenuToggle>
          {adminNome || onSair ? (
            <User>
              {adminNome ? <span>{adminNome}</span> : null}
              {onSair ? (
                <Button variant="ghost" onClick={onSair}>
                  Sair
                </Button>
              ) : null}
            </User>
          ) : null}
        </Topbar>
        <Main>{children}</Main>
      </Content>
    </Shell>
  );
}

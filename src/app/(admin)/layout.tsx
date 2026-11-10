import { Suspense, type ReactNode } from "react";
import { AdminShellConectado } from "@/components/layout/AdminShellConectado";
import { LoadingPagina } from "@/components/layout/LoadingPagina";
import { SessionProvider } from "@/contexts/SessionContext";

// A sessão é montada só nas telas protegidas: cada entrada no painel relê os cookies recém-gravados pelo login.
// Os dois Suspense existem porque, em rotas dinâmicas e com filtros na URL, o menu (usePathname) e as telas
// (useSearchParams, parâmetros de rota) só têm valor em tempo de requisição.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <Suspense fallback={<LoadingPagina />}>
        <AdminShellConectado>
          <Suspense fallback={<LoadingPagina />}>{children}</Suspense>
        </AdminShellConectado>
      </Suspense>
    </SessionProvider>
  );
}

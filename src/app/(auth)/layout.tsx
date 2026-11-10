import { Suspense, type ReactNode } from "react";

// Telas de autenticação não têm menu. O Suspense existe porque os formulários leem a URL (useSearchParams).
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <Suspense>{children}</Suspense>;
}

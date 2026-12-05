"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Session } from "next-auth";
import SignOutButton from "@/app/auth/SignOutButton";

type AppSession = Session & {
  user?: Session["user"] & {
    role?: string;
  };
};

export default function TopNav({ session }: { session: AppSession | null }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  if (!session?.user) {
    return null;
  }

  const isAdmin = session.user.role?.toUpperCase() === "ADMIN";

  return (
    <header className="top-nav">
      <Link href="/" className="top-nav-brand">
        Lean Barber
      </Link>

      {isAdmin && (
        <Link href="/admin" className="top-nav-admin">
          Panel admin
        </Link>
      )}

      <nav className="top-nav-links" aria-label="Navegación principal">
        <Link href="/reserva" className={pathname === "/reserva" ? "active" : ""}>
          Reservar
        </Link>
        <Link href="/reserva/mis-turnos" className={pathname === "/reserva/mis-turnos" ? "active" : ""}>
          Mis turnos
        </Link>
      </nav>

      <SignOutButton className="top-nav-signout" />
    </header>
  );
}

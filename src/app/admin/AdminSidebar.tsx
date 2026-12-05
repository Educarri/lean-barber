"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SignOutButton from "@/app/auth/SignOutButton";

const links = [
  { href: "/admin", label: "Dashboard", icon: "D" },
  { href: "/admin/calendario", label: "Calendario", icon: "C" },
  { href: "/admin/servicios", label: "Servicios", icon: "S" },
  { href: "/admin/horarios", label: "Horarios", icon: "H" },
  { href: "/admin/clientes", label: "Clientes", icon: "U" },
];

export default function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <>
      <button
        className="mobile-menu-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Cerrar menú de administración" : "Abrir menú de administración"}
      >
        {isOpen ? "Cerrar" : "Menú"}
      </button>

      {isOpen && <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />}

      <aside className={`admin-sidebar ${isOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <h2>
            Lean Barber <span>Admin</span>
          </h2>
          <p>Gestioná turnos, horarios y servicios.</p>
        </div>

        <nav className="admin-nav" aria-label="Menú de administración">
          <ul className="admin-nav-links">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`nav-link${isActive(link.href) ? " active" : ""}`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="nav-link-icon" aria-hidden="true">{link.icon}</span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="sidebar-footer">
            <Link href="/" className="exit-link" onClick={() => setIsOpen(false)}>
              Volver a la web
            </Link>
            <SignOutButton className="sidebar-logout" />
          </div>
        </nav>
      </aside>
    </>
  );
}

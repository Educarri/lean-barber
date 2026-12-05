"use client";

import { signOut } from "next-auth/react";

const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 2H3a1 1 0 00-1 1v12a1 1 0 001 1h4" />
    <path d="M12 13l4-4-4-4M16 9H7" />
  </svg>
);

export default function SignOutButton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className={className}
      style={style || {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "transparent",
        border: "none",
        color: "var(--text-muted)",
        padding: "12px 16px",
        textAlign: "left",
        cursor: "pointer",
        fontWeight: 500,
        width: "100%",
        fontFamily: "inherit",
        fontSize: "1rem",
      }}
    >
      <LogoutIcon />
      Cerrar sesión
    </button>
  );
}

"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "60vh",
      gap: "16px",
      textAlign: "center",
      padding: "24px",
    }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-main)" }}>Algo salió mal</h2>
      <p style={{ color: "var(--text-muted)", maxWidth: "360px", lineHeight: 1.5 }}>
        Ocurrió un error inesperado. Podés intentarlo de nuevo o volver al inicio.
      </p>
      <button
        onClick={reset}
        className="btn-primary"
        style={{ width: "auto", padding: "12px 28px" }}
      >
        Intentar de nuevo
      </button>
      <Link href="/" style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
        Volver al inicio
      </Link>
    </div>
  );
}

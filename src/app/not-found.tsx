import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      gap: "16px",
      textAlign: "center",
      padding: "24px",
      background: "var(--background)",
    }}>
      <p style={{ fontSize: "5rem", fontWeight: 900, color: "var(--primary)", lineHeight: 1 }}>404</p>
      <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-main)" }}>
        Página no encontrada
      </h1>
      <p style={{ color: "var(--text-muted)", maxWidth: "360px", lineHeight: 1.6 }}>
        La página que buscás no existe o fue movida. ¡Pero podés seguir reservando tu turno desde acá!
      </p>
      <Link href="/" className="btn-primary" style={{ width: "auto", padding: "14px 32px", marginTop: "8px" }}>
        Volver al inicio
      </Link>
    </div>
  );
}

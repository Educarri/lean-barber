import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import MisTurnosClient from "./MisTurnosClient";

export default async function MisTurnosPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const today = new Date().toISOString().split("T")[0];

  const appointments = await prisma.appointment.findMany({
    where: { userId: session.user.id },
    include: { service: { select: { id: true, name: true, price: true, duration: true } } },
    orderBy: [{ date: "desc" }, { time: "asc" }],
  });

  const upcoming = appointments
    .filter((a) => a.date >= today && a.status === "CONFIRMED")
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const history = appointments
    .filter((a) => a.date < today || a.status !== "CONFIRMED")
    .map((a) => ({ ...a, service: { ...a.service, price: Number(a.service.price) } }));

  const upcomingSerialized = upcoming.map((a) => ({
    ...a,
    service: { ...a.service, price: Number(a.service.price) },
  }));

  return (
    <div style={{ padding: "24px", maxWidth: "720px", margin: "0 auto", minHeight: "100vh" }}>
      <header style={{ marginBottom: "32px", paddingTop: "24px" }}>
        <Link href="/reserva" style={{ color: "var(--text-muted)", fontSize: "0.9rem", textDecoration: "none" }}>
          ← Volver
        </Link>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 700, marginTop: "12px", marginBottom: "4px" }}>
          Mis Turnos
        </h1>
        <p style={{ color: "var(--text-muted)" }}>Hola {session.user.name}, acá podés ver y gestionar tus reservas.</p>
      </header>

      {/* Próximos */}
      <section style={{ marginBottom: "40px" }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "16px", color: "var(--text-main)" }}>
          Próximos turnos
        </h2>
        {upcomingSerialized.length === 0 ? (
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "32px", textAlign: "center" }}>
            <p style={{ color: "var(--text-muted)", marginBottom: "16px" }}>No tenés turnos próximos reservados.</p>
            <Link href="/reserva" className="btn-primary" style={{ width: "auto", padding: "12px 24px" }}>
              Reservar un turno
            </Link>
          </div>
        ) : (
          <MisTurnosClient appointments={upcomingSerialized} />
        )}
      </section>

      {/* Historial */}
      {history.length > 0 && (
        <section>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "16px", color: "var(--text-main)" }}>
            Historial
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {history.map((apt) => (
              <div key={apt.id} style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                padding: "16px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: 0.7,
              }}>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: "2px" }}>{apt.service.name}</p>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                    {apt.date.split("-").reverse().join("/")} – {apt.time}hs
                  </p>
                </div>
                <StatusBadge status={apt.status} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; color: string }> = {
    CONFIRMED: { label: "Confirmado", bg: "rgba(212, 168, 83, 0.16)", color: "#E8C57B" },
    CANCELLED: { label: "Cancelado", bg: "rgba(239, 68, 68, 0.16)", color: "#FCA5A5" },
    DONE: { label: "Realizado", bg: "rgba(34, 197, 94, 0.16)", color: "#86EFAC" },
    NO_SHOW: { label: "No asistió", bg: "rgba(249, 115, 22, 0.16)", color: "#FDBA74" },
    RESCHEDULED: { label: "Reprogramado", bg: "rgba(99, 102, 241, 0.16)", color: "#C7D2FE" },
  };
  const s = map[status] ?? { label: status, bg: "rgba(255,255,255,0.08)", color: "#A39B8F" };
  return (
    <span style={{ background: s.bg, color: s.color, borderRadius: "20px", padding: "4px 12px", fontSize: "0.78rem", fontWeight: 700, whiteSpace: "nowrap" }}>
      {s.label}
    </span>
  );
}

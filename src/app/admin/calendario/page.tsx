import { prisma } from "@/lib/prisma";
import WeekNav from "./WeekNav";

const DAY_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const STATUS_COLORS: Record<string, string> = {
  CONFIRMED: "rgba(212, 168, 83, 0.18)",
  DONE: "rgba(34, 197, 94, 0.18)",
  NO_SHOW: "rgba(249, 115, 22, 0.18)",
  RESCHEDULED: "rgba(99, 102, 241, 0.18)",
};

export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week = "0" } = await searchParams;
  const weekOffset = parseInt(week) || 0;

  // Calcular lunes de la semana actual + offset
  const now = new Date();
  const dayOfWeek = now.getUTCDay(); // 0=Dom
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diffToMonday + weekOffset * 7));

  // Generar los 7 días (Lun-Dom)
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getTime() + i * 24 * 60 * 60 * 1000);
    return d.toISOString().split("T")[0];
  });

  const today = now.toISOString().split("T")[0];

  const appointments = await prisma.appointment.findMany({
    where: { date: { in: weekDates }, status: { not: "CANCELLED" } },
    include: {
      user: { select: { name: true, email: true } },
      service: { select: { name: true } },
    },
    orderBy: { time: "asc" },
  });

  const byDate = weekDates.reduce<Record<string, typeof appointments>>((acc, date) => {
    acc[date] = appointments.filter((a) => a.date === date);
    return acc;
  }, {});

  const totalThisWeek = appointments.length;

  return (
    <div>
      <div className="admin-header" style={{ marginBottom: "24px" }}>
        <div>
          <h1>Calendario Semanal</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: "4px" }}>
            {totalThisWeek} turno{totalThisWeek !== 1 ? "s" : ""} esta semana
          </p>
        </div>
      </div>

      <WeekNav weekOffset={weekOffset} startDate={weekDates[0]} endDate={weekDates[6]} />

      {/* Grid de 7 días */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(120px, 1fr))", gap: "10px", overflowX: "auto" }}>
        {weekDates.map((date, i) => {
          const isToday = date === today;
          const dayAppts = byDate[date];
          const dayNum = parseInt(date.split("-")[2]);

          return (
            <div key={date} style={{
              background: isToday ? "rgba(212, 168, 83, 0.14)" : "var(--surface)",
              border: `1px solid ${isToday ? "var(--primary)" : "var(--border)"}`,
              borderRadius: "var(--radius-md)",
              padding: "12px",
              minHeight: "160px",
            }}>
              {/* Header del día */}
              <div style={{ marginBottom: "10px" }}>
                <p style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: isToday ? "var(--text-main)" : "var(--text-muted)", letterSpacing: "0.5px" }}>
                  {DAY_NAMES[i === 6 ? 0 : i + 1]}
                </p>
                <p style={{ fontSize: "1.4rem", fontWeight: 800, lineHeight: 1, color: "var(--text-main)" }}>
                  {dayNum}
                </p>
              </div>

              {/* Turnos del día */}
              {dayAppts.length === 0 ? (
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Sin turnos</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {dayAppts.map((apt) => (
                    <div key={apt.id} style={{
                      background: STATUS_COLORS[apt.status] ?? "rgba(255,255,255,0.06)",
                      borderRadius: "6px",
                      padding: "6px 8px",
                      fontSize: "0.75rem",
                    }}>
                      <p style={{ fontWeight: 700, marginBottom: "1px" }}>{apt.time}</p>
                      <p style={{ color: "var(--text-main)", marginBottom: "1px" }}>
                        {apt.user.name || apt.user.email?.split("@")[0]}
                      </p>
                      <p style={{ color: "var(--text-muted)" }}>{apt.service.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Leyenda */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginTop: "20px" }}>
        {Object.entries({ CONFIRMED: "Confirmado", DONE: "Realizado", NO_SHOW: "No asistió", RESCHEDULED: "Reprogramado" }).map(([k, label]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", color: "var(--text-muted)" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "3px", background: STATUS_COLORS[k], display: "inline-block", border: "1px solid var(--border)" }} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

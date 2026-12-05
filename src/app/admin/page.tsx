import { prisma } from "@/lib/prisma";
import Link from "next/link";
import AppointmentActions from "./AppointmentActions";
import DashboardFilters from "./DashboardFilters";
import { formatPrice } from "@/lib/utils";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ dateFilter?: string; statusFilter?: string }>;
}) {
  const { dateFilter = "upcoming", statusFilter = "all" } = await searchParams;
  const today = new Date().toISOString().split("T")[0];

  // Stats: always basadas en el estado actual (upcoming)
  const upcomingForStats = await prisma.appointment.findMany({
    where: { date: { gte: today } },
    select: { date: true, status: true },
  });
  const todayCount = upcomingForStats.filter(
    (a) => a.date === today && a.status !== "CANCELLED"
  ).length;
  const confirmedCount = upcomingForStats.filter((a) => a.status === "CONFIRMED").length;

  // Métricas del mes
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const doneThisMonth = await prisma.appointment.findMany({
    where: { status: "DONE", date: { gte: monthStart } },
    include: { service: { select: { price: true } } },
  });
  const monthlyRevenue = doneThisMonth.reduce((sum, a) => sum + Number(a.service.price), 0);

  const topServiceGroups = await prisma.appointment.groupBy({
    by: ["serviceId"],
    _count: { serviceId: true },
    where: { status: { not: "CANCELLED" } },
    orderBy: { _count: { serviceId: "desc" } },
    take: 1,
  });
  let topServiceName = "—";
  if (topServiceGroups[0]) {
    const svc = await prisma.service.findUnique({
      where: { id: topServiceGroups[0].serviceId },
      select: { name: true },
    });
    topServiceName = svc?.name ?? "—";
  }

  // Query filtrada para la tabla
  type DateWhere =
    | { date: string }
    | { date: { gte: string } }
    | { date: { lt: string } }
    | Record<string, never>;

  const dateWhere: DateWhere =
    dateFilter === "today"
      ? { date: today }
      : dateFilter === "upcoming"
      ? { date: { gte: today } }
      : dateFilter === "past"
      ? { date: { lt: today } }
      : {};

  const statusWhere = statusFilter !== "all" ? { status: statusFilter } : {};

  const appointments = await prisma.appointment.findMany({
    where: { ...dateWhere, ...statusWhere },
    include: { user: true, service: true },
    orderBy: [
      { date: dateFilter === "past" ? "desc" : "asc" },
      { time: "asc" },
    ],
  });

  return (
    <div>
      <div className="admin-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
        <h1>Panel de Gestión</h1>
        <Link href="/admin/reservas/nueva" className="btn-primary" style={{ textDecoration: "none", width: "auto", padding: "12px 24px" }}>
          + Nueva Reserva Manual
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", marginBottom: "32px" }}>
        <div className="admin-card" style={{ borderLeft: "6px solid var(--primary)", margin: 0 }}>
          <h3 style={{ fontSize: "0.85rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Turnos Hoy</h3>
          <p style={{ fontSize: "2.5rem", fontWeight: 800, margin: "8px 0" }}>{todayCount}</p>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{today.split("-").reverse().join("/")}</p>
        </div>
        <div className="admin-card" style={{ borderLeft: "6px solid var(--secondary)", margin: 0 }}>
          <h3 style={{ fontSize: "0.85rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Confirmados</h3>
          <p style={{ fontSize: "2.5rem", fontWeight: 800, margin: "8px 0" }}>{confirmedCount}</p>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Próximos días</p>
        </div>
        <div className="admin-card" style={{ borderLeft: "6px solid #34A853", margin: 0 }}>
          <h3 style={{ fontSize: "0.85rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Ingresos del Mes</h3>
          <p style={{ fontSize: "1.8rem", fontWeight: 800, margin: "8px 0" }}>{formatPrice(monthlyRevenue)}</p>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{doneThisMonth.length} turno{doneThisMonth.length !== 1 ? "s" : ""} realizado{doneThisMonth.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="admin-card" style={{ borderLeft: "6px solid #8B5CF6", margin: 0 }}>
          <h3 style={{ fontSize: "0.85rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Servicio Top</h3>
          <p style={{ fontSize: "1.2rem", fontWeight: 800, margin: "8px 0", lineHeight: 1.2 }}>{topServiceName}</p>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Más solicitado</p>
        </div>
      </div>

      <div className="admin-header">
        <h2>Lista de Turnos</h2>
      </div>

      {/* Filtros */}
      <DashboardFilters dateFilter={dateFilter} statusFilter={statusFilter} />

      {/* Tabla */}
      <div className="admin-card">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Fecha y Hora</th>
                <th>Cliente</th>
                <th>Teléfono</th>
                <th>Servicio</th>
                <th>Acciones y Estado</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                    No hay turnos para los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                appointments.map((apt) => (
                  <tr key={apt.id}>
                    <td>{apt.date.split("-").reverse().join("/")} - {apt.time}</td>
                    <td>{apt.user.name || apt.user.email}</td>
                    <td>
                      {apt.user.phone ? (
                        <span>{apt.user.phone}</span>
                      ) : (
                        <span style={{ color: "var(--text-muted)" }}>Sin teléfono</span>
                      )}
                    </td>
                    <td>{apt.service.name}</td>
                    <td>
                      <AppointmentActions appointment={apt} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {appointments.length > 0 && (
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "16px", textAlign: "right" }}>
            {appointments.length} turno{appointments.length !== 1 ? "s" : ""} encontrado{appointments.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";

const DATE_FILTERS = [
  { label: "Hoy", value: "today" },
  { label: "Próximos", value: "upcoming" },
  { label: "Pasados", value: "past" },
  { label: "Todos", value: "all" },
];

const STATUS_FILTERS = [
  { label: "Todos", value: "all" },
  { label: "Confirmados", value: "CONFIRMED" },
  { label: "Realizados", value: "DONE" },
  { label: "No asistió", value: "NO_SHOW" },
  { label: "Reprogramados", value: "RESCHEDULED" },
  { label: "Cancelados", value: "CANCELLED" },
];

const chipStyle = (active: boolean): React.CSSProperties => ({
  padding: "6px 14px",
  borderRadius: "20px",
  border: `1px solid ${active ? "var(--primary-dark)" : "var(--border)"}`,
  fontSize: "0.8rem",
  fontWeight: 600,
  cursor: "pointer",
  background: active ? "var(--primary)" : "var(--surface)",
  color: active ? "var(--text-main)" : "var(--text-muted)",
  transition: "all 0.15s",
});

const labelStyle: React.CSSProperties = {
  fontSize: "0.78rem",
  color: "var(--text-muted)",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  minWidth: "64px",
};

export default function DashboardFilters({
  dateFilter,
  statusFilter,
}: {
  dateFilter: string;
  statusFilter: string;
}) {
  const router = useRouter();

  const update = (key: "dateFilter" | "statusFilter", value: string) => {
    const params = new URLSearchParams({
      dateFilter: key === "dateFilter" ? value : dateFilter,
      statusFilter: key === "statusFilter" ? value : statusFilter,
    });
    router.push(`/admin?${params.toString()}`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "16px 20px", background: "var(--surface)", borderRadius: "var(--radius-md)", border: "1px solid var(--border)", marginBottom: "24px" }}>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
        <span style={labelStyle}>Período</span>
        {DATE_FILTERS.map((f) => (
          <button key={f.value} style={chipStyle(dateFilter === f.value)} onClick={() => update("dateFilter", f.value)}>
            {f.label}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
        <span style={labelStyle}>Estado</span>
        {STATUS_FILTERS.map((f) => (
          <button key={f.value} style={chipStyle(statusFilter === f.value)} onClick={() => update("statusFilter", f.value)}>
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}

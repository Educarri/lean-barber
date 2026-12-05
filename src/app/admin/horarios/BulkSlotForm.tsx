"use client";

import { useState } from "react";

const DAYS = [
  { label: "Dom", value: 0 },
  { label: "Lun", value: 1 },
  { label: "Mar", value: 2 },
  { label: "Mié", value: 3 },
  { label: "Jue", value: 4 },
  { label: "Vie", value: 5 },
  { label: "Sáb", value: 6 },
];

const INTERVALS = [
  { label: "15 min", value: 15 },
  { label: "30 min", value: 30 },
  { label: "45 min", value: 45 },
  { label: "60 min", value: 60 },
];

type ActionResult =
  | { created: number; skipped: number }
  | { error: string };

export default function BulkSlotForm({
  createBulkAction,
}: {
  createBulkAction: (formData: FormData) => Promise<ActionResult>;
}) {
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResult(null);
    setIsLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);
    selectedDays.forEach((d) => formData.append("daysOfWeek", String(d)));

    const res = await createBulkAction(formData);
    setIsLoading(false);
    setResult(res);

    if (!("error" in res)) form.reset();
  };

  const inputStyle: React.CSSProperties = {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    fontSize: "0.95rem",
    width: "100%",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: "0.85rem",
    fontWeight: 700,
    display: "block",
    marginBottom: "6px",
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "16px" }}>
        {/* Rango de fechas */}
        <div style={{ flex: "1 1 160px" }}>
          <label style={labelStyle}>Fecha desde</label>
          <input type="date" name="startDate" required style={inputStyle} />
        </div>
        <div style={{ flex: "1 1 160px" }}>
          <label style={labelStyle}>Fecha hasta</label>
          <input type="date" name="endDate" required style={inputStyle} />
        </div>

        {/* Rango de horarios */}
        <div style={{ flex: "1 1 130px" }}>
          <label style={labelStyle}>Hora inicio</label>
          <input type="time" name="startTime" defaultValue="10:00" required style={inputStyle} />
        </div>
        <div style={{ flex: "1 1 130px" }}>
          <label style={labelStyle}>Hora fin</label>
          <input type="time" name="endTime" defaultValue="18:00" required style={inputStyle} />
        </div>

        {/* Intervalo */}
        <div style={{ flex: "1 1 130px" }}>
          <label style={labelStyle}>Intervalo</label>
          <select name="intervalMinutes" defaultValue="30" required style={inputStyle}>
            {INTERVALS.map((i) => (
              <option key={i.value} value={i.value}>{i.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Días de la semana */}
      <div style={{ marginBottom: "20px" }}>
        <label style={labelStyle}>Días de la semana</label>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {DAYS.map((day) => {
            const active = selectedDays.includes(day.value);
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => toggleDay(day.value)}
                style={{
                  padding: "8px 14px",
                  borderRadius: "20px",
                  border: `1px solid ${active ? "var(--primary-dark)" : "var(--border)"}`,
                  background: active ? "var(--primary)" : "var(--surface)",
                  color: active ? "var(--text-main)" : "var(--text-muted)",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                {day.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || selectedDays.length === 0}
        className="btn-primary"
        style={{ padding: "12px 24px", width: "auto", opacity: isLoading || selectedDays.length === 0 ? 0.7 : 1 }}
      >
        {isLoading ? "Generando..." : "Generar Horarios"}
      </button>

      {result && !("error" in result) && (
        <div style={{ marginTop: "14px", background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: "8px", padding: "12px 16px", color: "#166534", fontSize: "0.9rem" }}>
          ✓ Se crearon <strong>{result.created}</strong> horario{result.created !== 1 ? "s" : ""}.
          {result.skipped > 0 && ` Se omitieron ${result.skipped} que ya existían.`}
        </div>
      )}
      {result && "error" in result && (
        <div style={{ marginTop: "14px", background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px", padding: "12px 16px", color: "#DC2626", fontSize: "0.9rem" }}>
          {result.error}
        </div>
      )}
    </form>
  );
}

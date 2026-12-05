"use client";

import { useState } from "react";

export default function AddSlotForm({ createSlotAction }: { createSlotAction: (formData: FormData) => Promise<{ error: string } | undefined> }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const formData = new FormData();
    formData.append("date", date);
    formData.append("time", time);

    const result = await createSlotAction(formData);
    setIsLoading(false);

    if (result?.error) {
      setError(result.error);
    } else {
      setTime("");
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "flex-end" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: "1 1 200px" }}>
          <label style={{ fontSize: "0.9rem", marginBottom: "8px", fontWeight: 600 }}>Fecha</label>
          <input
            type="date"
            name="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            style={{ padding: "12px", borderRadius: "8px", border: "1px solid var(--border)" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: "1 1 150px" }}>
          <label style={{ fontSize: "0.9rem", marginBottom: "8px", fontWeight: 600 }}>Hora (Ej: 09:00)</label>
          <input
            type="time"
            name="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
            style={{ padding: "12px", borderRadius: "8px", border: "1px solid var(--border)" }}
          />
        </div>
        <button type="submit" disabled={isLoading} className="btn-primary" style={{ flex: "1 1 150px", padding: "12px", opacity: isLoading ? 0.7 : 1 }}>
          {isLoading ? "Agregando..." : "Agregar Horario"}
        </button>
      </form>
      {error && (
        <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px", padding: "10px 14px", color: "#DC2626", fontSize: "0.875rem", marginTop: "12px" }}>
          {error}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cancelOwnAppointment } from "@/app/actions/appointment";
import { formatPrice } from "@/lib/utils";

type Appointment = {
  id: string;
  date: string;
  time: string;
  status: string;
  service: { name: string; price: number; duration: number };
};

const STATUS_MAP: Record<string, { label: string; bg: string; color: string }> = {
  CONFIRMED: { label: "Confirmado", bg: "rgba(212, 168, 83, 0.16)", color: "#E8C57B" },
  CANCELLED: { label: "Cancelado", bg: "rgba(239, 68, 68, 0.16)", color: "#FCA5A5" },
  DONE: { label: "Realizado", bg: "rgba(34, 197, 94, 0.16)", color: "#86EFAC" },
  NO_SHOW: { label: "No asistió", bg: "rgba(249, 115, 22, 0.16)", color: "#FDBA74" },
  RESCHEDULED: { label: "Reprogramado", bg: "rgba(99, 102, 241, 0.16)", color: "#C7D2FE" },
};

export default function MisTurnosClient({ appointments }: { appointments: Appointment[] }) {
  const router = useRouter();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleCancel = async (id: string) => {
    if (!confirm("¿Confirmás que querés cancelar este turno?")) return;
    setErrors((prev) => ({ ...prev, [id]: "" }));
    setCancellingId(id);
    const result = await cancelOwnAppointment(id);
    setCancellingId(null);
    if (result.success) {
      router.refresh();
    } else {
      setErrors((prev) => ({ ...prev, [id]: result.error || "Error al cancelar." }));
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {appointments.map((apt) => {
        const s = STATUS_MAP[apt.status] ?? { label: apt.status, bg: "#f3f4f6", color: "#4b5563" };
        return (
          <div key={apt.id} style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "20px",
            boxShadow: "var(--shadow-sm)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "4px" }}>{apt.service.name}</p>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "4px" }}>
                  {apt.date.split("-").reverse().join("/")} a las {apt.time}hs · {apt.service.duration} min
                </p>
                <p style={{ color: "var(--secondary)", fontWeight: 700, fontSize: "0.95rem" }}>
                  {formatPrice(apt.service.price)}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px" }}>
                <span style={{ background: s.bg, color: s.color, borderRadius: "20px", padding: "4px 12px", fontSize: "0.78rem", fontWeight: 700, whiteSpace: "nowrap" }}>
                  {s.label}
                </span>
                {apt.status === "CONFIRMED" && (
                  <button
                    onClick={() => handleCancel(apt.id)}
                    disabled={cancellingId === apt.id}
                    style={{
                      background: "none",
                      border: "1px solid #ef4444",
                      color: "#ef4444",
                      borderRadius: "8px",
                      padding: "6px 14px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      opacity: cancellingId === apt.id ? 0.6 : 1,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {cancellingId === apt.id ? "Cancelando..." : "Cancelar turno"}
                  </button>
                )}
              </div>
            </div>
            {errors[apt.id] && (
              <p style={{ color: "#DC2626", fontSize: "0.85rem", marginTop: "10px" }}>{errors[apt.id]}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

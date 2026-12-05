"use client";

import { useRouter } from "next/navigation";

export default function WeekNav({
  weekOffset,
  startDate,
  endDate,
}: {
  weekOffset: number;
  startDate: string;
  endDate: string;
}) {
  const router = useRouter();

  const fmt = (d: string) => d.split("-").reverse().join("/");

  const btnStyle = (primary?: boolean): React.CSSProperties => ({
    padding: "8px 16px",
    borderRadius: "10px",
    border: primary ? "none" : "1px solid var(--border)",
    background: primary ? "var(--primary)" : "var(--surface)",
    color: "var(--text-main)",
    fontWeight: 600,
    fontSize: "0.9rem",
    cursor: "pointer",
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
      <button style={btnStyle()} onClick={() => router.push(`/admin/calendario?week=${weekOffset - 1}`)}>
        ← Anterior
      </button>

      <span style={{ fontWeight: 600, fontSize: "1rem", color: "var(--text-main)" }}>
        {fmt(startDate)} — {fmt(endDate)}
      </span>

      {weekOffset !== 0 && (
        <button style={btnStyle(true)} onClick={() => router.push("/admin/calendario?week=0")}>
          Hoy
        </button>
      )}

      <button style={btnStyle()} onClick={() => router.push(`/admin/calendario?week=${weekOffset + 1}`)}>
        Siguiente →
      </button>
    </div>
  );
}

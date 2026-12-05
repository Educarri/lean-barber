"use client";

import { useRouter } from "next/navigation";
import { updateAppointmentStatus, cancelAppointment } from "@/app/actions/appointment";
import { useState } from "react";
import { normalizeArgentinePhone } from "@/lib/utils";

type Appointment = {
  id: string;
  status: string;
  date: string;
  time: string;
  service: { name: string };
  user: { name: string | null; phone: string | null; email: string | null };
};

export default function AppointmentActions({ appointment }: { appointment: Appointment }) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === appointment.status) return;

    if (newStatus === "CANCELLED") {
      const confirmCancel = window.confirm("¿Estás seguro de que deseas cancelar este turno? El horario volverá a quedar disponible.");
      if (!confirmCancel) return;
    }

    setUpdateError(null);
    setSavedOk(false);
    setIsUpdating(true);
    const result = newStatus === "CANCELLED"
      ? await cancelAppointment(appointment.id)
      : await updateAppointmentStatus(appointment.id, newStatus);
    setIsUpdating(false);

    if (result.success) {
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2500);
      router.refresh();
    } else {
      setUpdateError(result.error || "Error al actualizar el estado.");
    }
  };

  const getWhatsAppLink = (type: "reminder" | "modify" | "feedback") => {
    if (!appointment.user.phone) return "#";

    const phone = normalizeArgentinePhone(appointment.user.phone) ?? appointment.user.phone.replace(/\D/g, '');
    const formattedDate = appointment.date.split("-").reverse().join("/");
    const name = appointment.user.name || "Cliente";
    let message = "";

    switch (type) {
      case "reminder":
        message = `¡Hola ${name}! Te escribimos de *Lean Barber* para recordarte tu turno de *${appointment.service.name}* para el día *${formattedDate}* a las *${appointment.time}hs*. ¡Te esperamos!`;
        break;
      case "modify":
        message = `¡Hola ${name}! Te escribimos de *Lean Barber*. Necesitamos consultarte si podemos modificar tu turno del día *${formattedDate}* a las *${appointment.time}hs* de *${appointment.service.name}*. ¿Tendrás un momento?`;
        break;
      case "feedback":
        message = `¡Hola ${name}! Queríamos agradecerte por elegir *Lean Barber* para tu servicio de *${appointment.service.name}*. Nos ayudaría mucho si pudieras dejarnos un comentario para seguir mejorando. ¡Muchas gracias!`;
        break;
    }

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-start" }}>
      {/* Selector de Estado */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <select
        value={appointment.status}
        onChange={(e) => handleStatusChange(e.target.value)}
        disabled={isUpdating}
        className={`status-select ${appointment.status.toLowerCase()}`}
        style={{
          width: "140px",
          padding: "6px 8px",
          borderRadius: "12px",
          border: "1px solid var(--border)",
          fontSize: "0.8rem",
          fontWeight: 700,
          cursor: "pointer",
          textAlign: "center",
          backgroundColor: appointment.status === "CONFIRMED" ? "rgba(212, 168, 83, 0.16)" : 
                           appointment.status === "CANCELLED" ? "rgba(239, 68, 68, 0.16)" : 
                           appointment.status === "DONE" ? "rgba(34, 197, 94, 0.16)" : 
                           appointment.status === "NO_SHOW" ? "rgba(249, 115, 22, 0.16)" : 
                           appointment.status === "RESCHEDULED" ? "rgba(99, 102, 241, 0.16)" : "var(--surface)",
          color: appointment.status === "CONFIRMED" ? "#E8C57B" : 
                 appointment.status === "CANCELLED" ? "#FCA5A5" : 
                 appointment.status === "DONE" ? "#86EFAC" : 
                 appointment.status === "NO_SHOW" ? "#FDBA74" : 
                 appointment.status === "RESCHEDULED" ? "#C7D2FE" : "var(--text-main)"
        }}
      >
        <option value="CONFIRMED">CONFIRMADO</option>
        <option value="DONE">REALIZADO</option>
        <option value="NO_SHOW">NO ASISTIÓ</option>
        <option value="RESCHEDULED">REPROGRAMADO</option>
        <option value="CANCELLED">CANCELADO</option>
      </select>
      {savedOk && <span style={{ fontSize: "0.75rem", color: "#166534", fontWeight: 600 }}>✓ Guardado</span>}
      {updateError && <span style={{ fontSize: "0.75rem", color: "#DC2626" }}>{updateError}</span>}
      </div>

      {/* Botones de WhatsApp */}
      {appointment.user.phone && (
        <div style={{ display: "flex", gap: "12px", alignItems: "center", marginTop: "4px" }}>
          <a 
            href={getWhatsAppLink("reminder")} 
            target="_blank" 
            rel="noopener noreferrer"
            title="Enviar Recordatorio"
            style={{ fontSize: "1.3rem", textDecoration: "none", display: "flex" }}
          >
            📱
          </a>
          <a 
            href={getWhatsAppLink("modify")} 
            target="_blank" 
            rel="noopener noreferrer"
            title="Solicitar Modificación"
            style={{ fontSize: "1.3rem", textDecoration: "none", display: "flex" }}
          >
            🔄
          </a>
          <a 
            href={getWhatsAppLink("feedback")} 
            target="_blank" 
            rel="noopener noreferrer"
            title="Agradecimiento y Feedback"
            style={{ fontSize: "1.3rem", textDecoration: "none", display: "flex" }}
          >
            ⭐
          </a>
        </div>
      )}
    </div>
  );
}

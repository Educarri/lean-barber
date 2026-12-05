"use client";

import { useRouter } from "next/navigation";
import { cancelAppointment } from "@/app/actions/appointment";

export default function CancelAppointmentButton({ appointmentId, disabled }: { appointmentId: string, disabled: boolean }) {
  const router = useRouter();

  const handleCancel = async () => {
    if (disabled) return;
    
    const confirmCancel = window.confirm("¿Estás seguro de que deseas cancelar este turno? El horario volverá a quedar disponible.");
    if (confirmCancel) {
      const result = await cancelAppointment(appointmentId);
      if (result.success) {
        router.refresh();
      } else {
        alert(result.error);
      }
    }
  };

  if (disabled) return null;

  return (
    <button 
      onClick={handleCancel}
      style={{ 
        background: "transparent", 
        border: "none", 
        color: "var(--error)", 
        cursor: "pointer", 
        fontWeight: 600,
        marginLeft: "12px",
        fontSize: "0.9rem"
      }}
    >
      ❌ Cancelar
    </button>
  );
}

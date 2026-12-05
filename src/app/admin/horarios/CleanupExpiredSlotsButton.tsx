"use client";

import { useState, useTransition } from "react";
import { cleanupExpiredSlots } from "./actions";

export default function CleanupExpiredSlotsButton() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="cleanup-slots">
      <button
        type="button"
        disabled={isPending}
        className="admin-secondary-button"
        onClick={() => {
          setMessage(null);
          startTransition(async () => {
            const result = await cleanupExpiredSlots();
            if (result.success) {
              setMessage(`Se eliminaron ${result.deleted} horario${result.deleted === 1 ? "" : "s"} vencido${result.deleted === 1 ? "" : "s"}.`);
            } else {
              setMessage(result.error ?? "No se pudo limpiar la lista.");
            }
          });
        }}
      >
        {isPending ? "Limpiando..." : "Limpiar vencidos"}
      </button>
      {message && <p>{message}</p>}
    </div>
  );
}

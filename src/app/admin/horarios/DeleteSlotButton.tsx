"use client";

import { useState, useTransition } from "react";
import { deleteSlot } from "./actions";

export default function DeleteSlotButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        disabled={isPending}
        className="admin-danger-button"
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await deleteSlot(id);
            if (!result.success) {
              setError(result.error ?? "No se pudo eliminar.");
            }
          });
        }}
      >
        {isPending ? "Eliminando..." : "Eliminar"}
      </button>
      {error && <p className="admin-row-error">{error}</p>}
    </div>
  );
}

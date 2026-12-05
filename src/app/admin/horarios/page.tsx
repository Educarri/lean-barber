import { prisma } from "@/lib/prisma";
import { pruneExpiredAvailableSlots } from "@/lib/availableSlots";
import AddSlotForm from "./AddSlotForm";
import BulkSlotForm from "./BulkSlotForm";
import CleanupExpiredSlotsButton from "./CleanupExpiredSlotsButton";
import DeleteSlotButton from "./DeleteSlotButton";
import { createBulkSlots, createSlot } from "./actions";

export default async function AdminHorariosPage() {
  await pruneExpiredAvailableSlots();

  const slots = await prisma.availableSlot.findMany({
    orderBy: [
      { date: "asc" },
      { time: "asc" },
    ],
  });

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1>Gestión de horarios disponibles</h1>
          <p className="admin-muted">
            Los horarios que no fueron tomados se eliminan automáticamente 24 horas después de su fecha y hora.
          </p>
        </div>
        <CleanupExpiredSlotsButton />
      </div>

      <div className="admin-card">
        <h2 className="admin-card-title">Carga masiva de horarios</h2>
        <p className="admin-muted">
          Generá múltiples horarios de una vez eligiendo un rango de fechas, días de la semana y horario de atención.
        </p>
        <BulkSlotForm createBulkAction={createBulkSlots} />
      </div>

      <div className="admin-card">
        <h2 className="admin-card-title">Añadir horario individual</h2>
        <AddSlotForm createSlotAction={createSlot} />
      </div>

      <div className="admin-card">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => (
                <tr key={slot.id}>
                  <td>{slot.date}</td>
                  <td>{slot.time}</td>
                  <td>
                    <DeleteSlotButton id={slot.id} />
                  </td>
                </tr>
              ))}
              {slots.length === 0 && (
                <tr>
                  <td colSpan={3} style={{ textAlign: "center", padding: "24px" }}>
                    No hay horarios creados aún.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

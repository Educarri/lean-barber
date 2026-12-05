"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { pruneExpiredAvailableSlots } from "@/lib/availableSlots";
import { revalidatePath } from "next/cache";

function isAdminSession(session: unknown) {
  const role = (session as { user?: { role?: string } } | null | undefined)?.user?.role;
  return role?.toUpperCase() === "ADMIN";
}

function revalidateSlotViews() {
  revalidatePath("/admin/horarios");
  revalidatePath("/reserva");
  revalidatePath("/reserva/[serviceId]");
}

export async function createSlot(formData: FormData): Promise<{ error: string } | undefined> {
  const session = await auth();
  if (!isAdminSession(session)) return { error: "No autorizado." };

  const date = formData.get("date") as string;
  const time = formData.get("time") as string;

  if (!date || !time) return { error: "Fecha y hora son requeridas." };

  try {
    await prisma.availableSlot.create({ data: { date, time } });
    revalidateSlotViews();
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2002") {
      return { error: "Ese horario ya existe para esa fecha." };
    }
    return { error: "Error al agregar el horario." };
  }
}

export async function createBulkSlots(
  formData: FormData
): Promise<{ created: number; skipped: number } | { error: string }> {
  const session = await auth();
  if (!isAdminSession(session)) return { error: "No autorizado." };

  const startDate = formData.get("startDate") as string;
  const endDate = formData.get("endDate") as string;
  const startTime = formData.get("startTime") as string;
  const endTime = formData.get("endTime") as string;
  const intervalMinutes = parseInt(formData.get("intervalMinutes") as string);
  const daysOfWeek = formData.getAll("daysOfWeek").map(Number);

  if (!startDate || !endDate || !startTime || !endTime || !intervalMinutes || daysOfWeek.length === 0) {
    return { error: "Completa todos los campos y selecciona al menos un dia." };
  }
  if (startDate > endDate) return { error: "La fecha de inicio debe ser anterior a la fecha fin." };

  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  if (sh * 60 + sm >= eh * 60 + em) return { error: "La hora de inicio debe ser anterior a la hora fin." };

  const slots: { date: string; time: string }[] = [];
  let current = new Date(startDate + "T12:00:00Z");
  const end = new Date(endDate + "T12:00:00Z");

  while (current <= end) {
    if (daysOfWeek.includes(current.getUTCDay())) {
      let minutes = sh * 60 + sm;
      const endMinutes = eh * 60 + em;
      const dateStr = current.toISOString().split("T")[0];
      while (minutes <= endMinutes) {
        const hStr = Math.floor(minutes / 60).toString().padStart(2, "0");
        const mStr = (minutes % 60).toString().padStart(2, "0");
        slots.push({ date: dateStr, time: `${hStr}:${mStr}` });
        minutes += intervalMinutes;
      }
    }
    current = new Date(current.getTime() + 24 * 60 * 60 * 1000);
  }

  if (slots.length === 0) return { error: "No se generaron horarios con los parametros indicados." };

  let created = 0;
  let skipped = 0;
  for (const slot of slots) {
    try {
      await prisma.availableSlot.create({ data: slot });
      created++;
    } catch (error: unknown) {
      if ((error as { code?: string })?.code === "P2002") {
        skipped++;
      } else {
        return { error: "Error inesperado al crear los horarios." };
      }
    }
  }

  revalidateSlotViews();
  return { created, skipped };
}

export async function deleteSlot(id: string) {
  const session = await auth();
  if (!isAdminSession(session)) return { success: false, error: "No autorizado." };

  if (!id) return { success: false, error: "Falta el horario a eliminar." };

  try {
    await prisma.availableSlot.delete({ where: { id } });
    revalidateSlotViews();
    return { success: true };
  } catch (error) {
    console.error("Error deleting available slot:", error);
    return { success: false, error: "No se pudo eliminar el horario." };
  }
}

export async function cleanupExpiredSlots() {
  const session = await auth();
  if (!isAdminSession(session)) return { success: false, error: "No autorizado." };

  const result = await pruneExpiredAvailableSlots();
  revalidateSlotViews();
  return { success: true, deleted: result.deleted };
}

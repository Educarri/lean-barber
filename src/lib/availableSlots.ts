import { prisma } from "@/lib/prisma";

const TIME_ZONE = "America/Argentina/Buenos_Aires";

function getArgentinaDateTime(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const hour = value("hour") === "24" ? "00" : value("hour");

  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    time: `${hour}:${value("minute")}`,
  };
}

function isOlderThanCutoff(slot: { date: string; time: string }, cutoff: { date: string; time: string }) {
  return slot.date < cutoff.date || (slot.date === cutoff.date && slot.time <= cutoff.time);
}

export async function pruneExpiredAvailableSlots() {
  const cutoff = getArgentinaDateTime(new Date(Date.now() - 24 * 60 * 60 * 1000));

  const staleSlots = await prisma.availableSlot.findMany({
    where: {
      OR: [
        { date: { lt: cutoff.date } },
        { date: cutoff.date, time: { lte: cutoff.time } },
      ],
    },
    select: { id: true, date: true, time: true },
  });

  const expiredSlots = staleSlots.filter((slot) => isOlderThanCutoff(slot, cutoff));
  if (expiredSlots.length === 0) {
    return { deleted: 0 };
  }

  const dates = Array.from(new Set(expiredSlots.map((slot) => slot.date)));
  const bookedAppointments = await prisma.appointment.findMany({
    where: {
      date: { in: dates },
      status: { not: "CANCELLED" },
    },
    select: { date: true, time: true },
  });

  const bookedKeys = new Set(bookedAppointments.map((appointment) => `${appointment.date}|${appointment.time}`));
  const idsToDelete = expiredSlots
    .filter((slot) => !bookedKeys.has(`${slot.date}|${slot.time}`))
    .map((slot) => slot.id);

  if (idsToDelete.length === 0) {
    return { deleted: 0 };
  }

  const result = await prisma.availableSlot.deleteMany({
    where: { id: { in: idsToDelete } },
  });

  return { deleted: result.count };
}

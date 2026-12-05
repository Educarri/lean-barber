"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function createAppointment(serviceId: string, date: string, time: string, phone: string) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("No autenticado");
  }

  try {
    // Verificar que no exista un turno en esa fecha y hora
    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        date: date,
        time: time,
        status: { not: "CANCELLED" }
      }
    });

    if (existingAppointment) {
      return { success: false, error: "Ya existe un turno agendado para esa fecha y hora. Por favor, selecciona otro horario." };
    }

    // Update the user's phone number if it's different or new
    await prisma.user.update({
      where: { id: session.user.id },
      data: { phone }
    });

    const appointment = await prisma.appointment.create({
      data: {
        userId: session.user.id,
        serviceId: serviceId,
        date: date,
        time: time,
        status: "CONFIRMED",
      },
    });

    return { success: true, appointment };
  } catch (error) {
    console.error("Error creating appointment:", error);
    return { success: false, error: "Error al crear la reserva" };
  }
}

export async function createManualAppointment(
  data: {
    serviceId: string;
    date: string;
    time: string;
    userId?: string;
    newUserName?: string;
    newUserPhone?: string;
  }
) {
  const session = await auth();
  
  // @ts-ignore
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("No autorizado");
  }

  try {
    // Verificar que no exista un turno en esa fecha y hora
    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        date: data.date,
        time: data.time,
        status: { not: "CANCELLED" }
      }
    });

    if (existingAppointment) {
      return { success: false, error: "Ya existe un turno agendado para esa fecha y hora." };
    }

    let finalUserId = data.userId;

    // Si no hay userId, es porque estamos creando un cliente nuevo "manual"
    if (!finalUserId && data.newUserName && data.newUserPhone) {
      const newUser = await prisma.user.create({
        data: {
          name: data.newUserName,
          phone: data.newUserPhone,
        }
      });
      finalUserId = newUser.id;
    }

    if (!finalUserId) throw new Error("Faltan datos del cliente");

    const appointment = await prisma.appointment.create({
      data: {
        userId: finalUserId,
        serviceId: data.serviceId,
        date: data.date,
        time: data.time,
        status: "CONFIRMED",
      },
    });

    return { success: true, appointment };
  } catch (error) {
    console.error("Error creating manual appointment:", error);
    return { success: false, error: "Error al crear la reserva manual" };
  }
}

export async function cancelAppointment(appointmentId: string) {
  const session = await auth();
  
  // @ts-ignore
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("No autorizado");
  }

  try {
    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: "CANCELLED" }
    });
    return { success: true };
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    return { success: false, error: "Error al cancelar el turno" };
  }
}

export async function cancelOwnAppointment(appointmentId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("No autenticado");

  const today = new Date().toISOString().split("T")[0];

  try {
    const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });

    if (!appointment) return { success: false, error: "Turno no encontrado." };
    if (appointment.userId !== session.user.id) return { success: false, error: "No autorizado." };
    if (appointment.status !== "CONFIRMED") return { success: false, error: "Solo podés cancelar turnos confirmados." };
    if (appointment.date < today) return { success: false, error: "No podés cancelar un turno pasado." };

    await prisma.appointment.update({ where: { id: appointmentId }, data: { status: "CANCELLED" } });
    return { success: true };
  } catch (error) {
    console.error("Error cancelling own appointment:", error);
    return { success: false, error: "Error al cancelar el turno." };
  }
}

export async function updateAppointmentStatus(appointmentId: string, status: string) {
  const session = await auth();
  
  // @ts-ignore
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("No autorizado");
  }

  const validStatuses = ["CONFIRMED", "CANCELLED", "DONE", "NO_SHOW", "RESCHEDULED"];
  if (!validStatuses.includes(status)) {
    throw new Error("Estado inválido");
  }

  try {
    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status }
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating appointment status:", error);
    return { success: false, error: "Error al actualizar el estado" };
  }
}

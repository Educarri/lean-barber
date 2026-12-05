"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function createService(data: {
  name: string;
  description?: string;
  price: number;
  duration: number;
  imageUrl?: string;
}) {
  const session = await auth();
  // @ts-ignore
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("No autorizado");

  try {
    const service = await prisma.service.create({ data });
    revalidatePath("/admin/servicios");
    revalidatePath("/reserva");
    return { success: true, service };
  } catch (error) {
    console.error("Error creating service:", error);
    return { success: false, error: "Error al crear el servicio" };
  }
}

export async function updateService(id: string, data: {
  name?: string;
  description?: string;
  price?: number;
  duration?: number;
  imageUrl?: string;
  isActive?: boolean;
}) {
  const session = await auth();
  // @ts-ignore
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("No autorizado");

  try {
    const service = await prisma.service.update({
      where: { id },
      data
    });
    revalidatePath("/admin/servicios");
    revalidatePath("/reserva");
    return { success: true, service };
  } catch (error) {
    console.error("Error updating service:", error);
    return { success: false, error: "Error al actualizar el servicio" };
  }
}

export async function deleteService(id: string) {
  const session = await auth();
  // @ts-ignore
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("No autorizado");

  try {
    await prisma.service.delete({ where: { id } });
    revalidatePath("/admin/servicios");
    revalidatePath("/reserva");
    return { success: true };
  } catch (error) {
    return { success: false, error: "No se puede eliminar un servicio con turnos asociados. Mejor desactívalo." };
  }
}

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import CalendarSelector from "./CalendarSelector";
import { formatPrice } from "@/lib/utils";
import { pruneExpiredAvailableSlots } from "@/lib/availableSlots";
import "./calendar.css";

export default async function ServiceReservaPage({
  params,
}: {
  params: Promise<{ serviceId: string }>;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  await pruneExpiredAvailableSlots();

  const { serviceId } = await params;

  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service) {
    redirect("/reserva");
  }

  const today = new Date().toISOString().split("T")[0];

  const availableSlots = await prisma.availableSlot.findMany({
    where: { date: { gte: today } },
  });

  const bookedAppointments = await prisma.appointment.findMany({
    where: {
      date: { gte: today },
      status: "CONFIRMED",
    },
  });

  const currentUser = await prisma.user.findUnique({
    where: { id: session.user.id! },
  });

  return (
    <div className="calendar-container mobile-page">
      <header className="calendar-header">
        <Link href="/reserva" className="back-link">Volver</Link>
        <p className="eyebrow">Fecha y horario</p>
        <h1 className="calendar-title">Elegir turno</h1>
        <div className="service-summary">
          <div>
            <span>Servicio</span>
            <strong>{service.name}</strong>
          </div>
          <div>
            <span>Precio</span>
            <strong>{formatPrice(Number(service.price))}</strong>
          </div>
        </div>
      </header>

      <main className="calendar-main">
        <CalendarSelector
          serviceId={service.id}
          serviceName={service.name}
          duration={service.duration}
          userId={session.user.id!}
          userPhone={currentUser?.phone || ""}
          availableSlots={availableSlots.map((s) => ({ date: s.date, time: s.time }))}
          bookedAppointments={bookedAppointments.map((a) => ({ date: a.date, time: a.time }))}
        />
      </main>
    </div>
  );
}

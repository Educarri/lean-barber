import { prisma } from "@/lib/prisma";
import ManualBookingForm from "./ManualBookingForm";

export default async function NuevaReservaPage() {
  const users = await prisma.user.findMany({
    orderBy: { name: 'asc' }
  });

  const services = await prisma.service.findMany({
    orderBy: { name: 'asc' }
  });

  const today = new Date().toISOString().split('T')[0];
  const availableSlots = await prisma.availableSlot.findMany({
    where: { date: { gte: today } }
  });

  const bookedAppointments = await prisma.appointment.findMany({
    where: { 
      date: { gte: today },
      status: "CONFIRMED"
    }
  });

  return (
    <div>
      <div className="admin-header">
        <h1>Nueva Reserva Manual</h1>
      </div>
      
      <div className="admin-card" style={{ padding: "24px", maxWidth: "600px", margin: "0 auto" }}>
        <ManualBookingForm 
          users={users.map(u => ({ id: u.id, name: u.name || "Sin Nombre", email: u.email || "", phone: u.phone || "" }))}
          services={services.map(s => ({ id: s.id, name: s.name, price: Number(s.price) }))}
          availableSlots={availableSlots.map(s => ({ date: s.date, time: s.time }))}
          bookedAppointments={bookedAppointments.map(a => ({ date: a.date, time: a.time }))}
        />
      </div>
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import ServiceManagement from "./ServiceManagement";

export default async function AdminServiciosPage() {
  const services = await prisma.service.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div>
      <div className="admin-header">
        <h1>Gestión de Servicios</h1>
      </div>

      <ServiceManagement services={services.map(s => ({ ...s, price: Number(s.price) }))} />
    </div>
  );
}

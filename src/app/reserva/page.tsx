import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { pruneExpiredAvailableSlots } from "@/lib/availableSlots";
import "./reserva.css";

export default async function ReservaPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  await pruneExpiredAvailableSlots();

  const services = await prisma.service.findMany({
    where: { isActive: true },
  });

  return (
    <div className="reserva-container mobile-page">
      <header className="reserva-header">
        <p className="eyebrow">Reserva online</p>
        <h1 className="reserva-title">Elegí tu servicio</h1>
        <p className="reserva-subtitle">Hola {session.user.name}, arma tu turno en pocos pasos.</p>
      </header>

      <main className="services-list">
        {services.map((service) => (
          <article key={service.id} className="service-card">
            {service.imageUrl && (
              <div className="service-media">
                <Image src={service.imageUrl} alt={service.name} width={360} height={260} />
              </div>
            )}

            <div className="service-content">
              <div className="service-info">
                <span className="info-chip">{service.duration} min</span>
                <h2 className="service-name">{service.name}</h2>
                <p className="service-desc">{service.description}</p>
              </div>

              <div className="service-action">
                <span className="service-price">{formatPrice(Number(service.price))}</span>
                <Link href={`/reserva/${service.id}`} className="btn-select">
                  Elegir
                </Link>
              </div>
            </div>
          </article>
        ))}
      </main>

      <footer className="reserva-footer">
        <Link href="/" className="back-link">Volver al inicio</Link>
      </footer>
    </div>
  );
}

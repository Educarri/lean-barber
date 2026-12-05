import Link from "next/link";
import "./confirmacion.css";

export default async function ConfirmacionPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; date?: string; time?: string }>;
}) {
  const { service, date, time } = await searchParams;
  const formattedDate = date ? date.split("-").reverse().join("/") : null;

  return (
    <div className="confirmacion-container">
      <section className="confirmacion-card" aria-labelledby="confirmacion-title">
        <div className="icon-success">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5"></path>
          </svg>
        </div>

        <p className="eyebrow">Reserva confirmada</p>
        <h1 id="confirmacion-title" className="confirmacion-title">Tu turno está listo</h1>
        <p className="confirmacion-subtitle">
          Guardamos tu reserva. Te esperamos en Lean Barber.
        </p>

        {service && formattedDate && time && (
          <div className="appointment-detail">
            <span>Detalle del turno</span>
            <p><strong>Servicio:</strong> {service}</p>
            <p><strong>Fecha:</strong> {formattedDate}</p>
            <p><strong>Hora:</strong> {time}</p>
          </div>
        )}

        <Link href="/reserva/mis-turnos" className="btn-primary">
          Ver mis turnos
        </Link>
        <Link href="/" className="confirmacion-link">
          Volver al inicio
        </Link>
      </section>
    </div>
  );
}

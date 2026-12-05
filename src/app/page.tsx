import Link from "next/link";
import HomeCarousel from "./HomeCarousel";
import { auth } from "@/auth";

const INFO = {
  hours: ["Mar a vie: 10:00 a 20:00", "Sab: 10:00 a 19:00"],
  location: "Buenos Aires, Argentina",
  instagram: { handle: "@leanbarber", url: "https://instagram.com/leanbarber" },
};

export default async function Home() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const isAdmin = role?.toUpperCase() === "ADMIN";

  return (
    <>
      <main className="landing-container">
        <HomeCarousel />

        <section className="hero-panel" aria-labelledby="home-title">
          <p className="eyebrow">Barbería</p>
          <h1 id="home-title" className="brand-title">Lean Barber</h1>
          <p className="brand-subtitle">
            Cortes precisos, barba y estilo clásico moderno. Reservá tu turno online en segundos desde el celu.
          </p>

          <div className="hero-actions">
            {isAdmin ? (
              <Link href="/admin" className="btn-primary">
                Ir al panel admin
              </Link>
            ) : (
              <Link href="/reserva" className="btn-primary">
                Reservar turno
              </Link>
            )}
            <Link href="/reserva/mis-turnos" className="hero-secondary-link">
              Ver mis turnos
            </Link>
          </div>

          <div className="hero-proof" aria-label="Datos destacados">
            <span>Turnos online</span>
            <span>WhatsApp recordatorio</span>
            <span>Atencion personalizada</span>
          </div>
        </section>
      </main>

      <section className="studio-section" aria-label="Informacion de la barberia">
        <div className="studio-grid">
          <article>
            <span className="studio-kicker">Horarios</span>
            {INFO.hours.map((h) => (
              <p key={h}>{h}</p>
            ))}
          </article>

          <article>
            <span className="studio-kicker">Ubicacion</span>
            <p>{INFO.location}</p>
          </article>

          <article>
            <span className="studio-kicker">Instagram</span>
            <a href={INFO.instagram.url} target="_blank" rel="noopener noreferrer">
              {INFO.instagram.handle}
            </a>
          </article>
        </div>
      </section>
    </>
  );
}

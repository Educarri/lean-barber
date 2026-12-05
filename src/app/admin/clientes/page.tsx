import { prisma } from "@/lib/prisma";
import { normalizeArgentinePhone, formatArgentinePhone } from "@/lib/utils";

export default async function ClientesPage() {
  const clients = await prisma.user.findMany({
    orderBy: {
      name: 'asc'
    }
  });

  const getAgendaAbiertaLink = (phone: string, name: string | null) => {
    const normalized = normalizeArgentinePhone(phone) ?? phone.replace(/\D/g, '');
    const clientName = name || "Cliente";
    const message = `¡Hola ${clientName}! Te escribimos de Lean Barber para avisarte que ya tenemos la agenda abierta. ¡Podés ingresar a nuestra web para reservar tu próximo turno cuando gustes!`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Lista de Clientes</h1>
      </div>

      <div className="admin-card">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Acciones Rápidas</th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "32px" }}>
                    No hay clientes registrados.
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <tr key={client.id}>
                    <td>{client.name || "Sin nombre"}</td>
                    <td>{client.email || "Sin email"}</td>
                    <td>
                      {client.phone ? (
                        <span style={{ fontFamily: "monospace", fontSize: "0.9rem" }}>
                          {formatArgentinePhone(normalizeArgentinePhone(client.phone) ?? client.phone)}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-muted)" }}>Sin teléfono</span>
                      )}
                    </td>
                    <td>
                      {client.phone ? (
                        <a 
                          href={getAgendaAbiertaLink(client.phone, client.name)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          title="Avisar Agenda Abierta"
                          style={{ 
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            padding: "6px 12px",
                            backgroundColor: "#25D366",
                            color: "white",
                            borderRadius: "8px",
                            textDecoration: "none",
                            fontWeight: 600,
                            fontSize: "0.9rem"
                          }}
                        >
                          📱 Avisar Agenda Abierta
                        </a>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No disponible</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

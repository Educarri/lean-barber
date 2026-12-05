"use client";

import { useState } from "react";
import { updateService, deleteService, createService } from "@/app/actions/service";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";

interface Service {
  id: string;
  name: string;
  description: string | null;
  price: number;
  duration: number;
  imageUrl: string | null;
  isActive: boolean;
}

export default function ServiceManagement({ services }: { services: Service[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleToggleActive = async (service: Service) => {
    await updateService(service.id, { isActive: !service.isActive });
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    setDeleteError(null);
    if (confirm("¿Estás seguro? Si el servicio tiene turnos asociados, no se podrá eliminar (mejor desactívalo).")) {
      const res = await deleteService(id);
      if (!res.success) {
        setDeleteError(res.error || "No se pudo eliminar el servicio.");
      } else {
        router.refresh();
      }
    }
  };

  return (
    <div>
      {deleteError && (
        <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px", padding: "12px 16px", color: "#DC2626", fontSize: "0.9rem", marginBottom: "16px" }}>
          {deleteError}
        </div>
      )}

      {/* Formulario de Creación */}
      <div className="admin-card" style={{ marginBottom: "32px" }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: "20px" }}>✨ Añadir Nuevo Servicio</h2>
        <form 
          onSubmit={async (e) => {
            e.preventDefault();
            setIsSubmitting(true);
            const formData = new FormData(e.currentTarget);
            await createService({
              name: formData.get("name") as string,
              description: formData.get("description") as string,
              price: parseFloat(formData.get("price") as string),
              duration: parseInt(formData.get("duration") as string),
              imageUrl: formData.get("imageUrl") as string,
            });
            (e.target as HTMLFormElement).reset();
            setIsSubmitting(false);
            router.refresh();
          }}
          style={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "flex-end" }}
        >
          <div style={{ flex: "1 1 200px" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "8px" }}>Nombre</label>
            <input name="name" required style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)" }} />
          </div>
          <div style={{ flex: "1 1 100px" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "8px" }}>Precio ($)</label>
            <input type="number" step="0.01" name="price" required style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)" }} />
          </div>
          <div style={{ flex: "1 1 100px" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "8px" }}>Duración (min)</label>
            <input type="number" name="duration" required style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)" }} />
          </div>
          <div style={{ flex: "2 1 300px" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "8px" }}>Link de Imagen (opcional)</label>
            <input type="url" name="imageUrl" placeholder="https://..." style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--border)" }} />
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ height: "42px", padding: "0 24px" }}>
            {isSubmitting ? "Guardando..." : "Crear"}
          </button>
        </form>
      </div>

      {/* Lista de Servicios */}
      <div className="admin-card">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Servicio</th>
                <th>Precio</th>
                <th>Duración</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id} style={{ opacity: service.isActive ? 1 : 0.6 }}>
                  <td>
                    {editingId === service.id ? (
                      <input 
                        defaultValue={service.name} 
                        onBlur={async (e) => {
                          await updateService(service.id, { name: e.target.value });
                          setEditingId(null);
                          router.refresh();
                        }}
                        autoFocus
                        style={{ padding: "4px", borderRadius: "4px", border: "1px solid var(--primary)" }}
                      />
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        {service.imageUrl && <img src={service.imageUrl} style={{ width: "36px", height: "36px", borderRadius: "8px", objectFit: "cover" }} />}
                        <strong>{service.name}</strong>
                      </div>
                    )}
                  </td>
                  <td>
                    {editingId === service.id ? (
                      <input 
                        type="number"
                        defaultValue={service.price} 
                        onBlur={async (e) => {
                          await updateService(service.id, { price: parseFloat(e.target.value) });
                          setEditingId(null);
                          router.refresh();
                        }}
                        style={{ width: "80px", padding: "4px" }}
                      />
                    ) : (
                      <span>{formatPrice(service.price)}</span>
                    )}
                  </td>
                  <td>{service.duration} min</td>
                  <td>
                    <button 
                      onClick={() => handleToggleActive(service)}
                      style={{
                        padding: "4px 12px",
                        borderRadius: "20px",
                        border: "none",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        backgroundColor: service.isActive ? "#dcfce7" : "#f3f4f6",
                        color: service.isActive ? "#166534" : "#4b5563"
                      }}
                    >
                      {service.isActive ? "VISIBLE" : "OCULTO"}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <button 
                        onClick={() => setEditingId(editingId === service.id ? null : service.id)}
                        style={{ background: "none", border: "none", color: "var(--secondary)", cursor: "pointer", fontWeight: 600 }}
                      >
                        {editingId === service.id ? "Listo" : "Editar"}
                      </button>
                      <button 
                        onClick={() => handleDelete(service.id)}
                        style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontWeight: 600 }}
                      >
                        Borrar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

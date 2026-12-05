"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createManualAppointment } from "@/app/actions/appointment";
import { formatPrice, normalizeArgentinePhone } from "@/lib/utils";

export default function ManualBookingForm({
  users,
  services,
  availableSlots,
  bookedAppointments
}: {
  users: { id: string, name: string, email: string, phone: string }[];
  services: { id: string, name: string, price: number }[];
  availableSlots: { date: string, time: string }[];
  bookedAppointments: { date: string, time: string }[];
}) {
  const router = useRouter();

  // Mode: "existing" or "new"
  const [clientMode, setClientMode] = useState<"existing" | "new">("existing");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [newUserName, setNewUserName] = useState<string>("");
  const [newUserPhone, setNewUserPhone] = useState<string>("");

  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");

  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Calcular slots libres
  const timeSlots = availableSlots
    .filter(slot => slot.date === selectedDate)
    .filter(slot => !bookedAppointments.some(appt => appt.date === slot.date && appt.time === slot.time))
    .map(slot => slot.time)
    .sort();

  const handleConfirm = async () => {
    setFormError(null);

    if (clientMode === "existing" && !selectedUserId) {
      setFormError("Selecciona un cliente.");
      return;
    }
    if (clientMode === "new" && (!newUserName || !newUserPhone)) {
      setFormError("Completá el nombre y teléfono del nuevo cliente.");
      return;
    }
    if (clientMode === "new") {
      const normalized = normalizeArgentinePhone(newUserPhone);
      if (!normalized) {
        setFormError("Ingresá un número de celular argentino válido. Ej: 1155551234, 011-5555-1234 o +54 9 11 5555-1234.");
        return;
      }
      setNewUserPhone(normalized);
    }
    if (!selectedServiceId || !selectedDate || !selectedTime) {
      setFormError("Completa servicio, fecha y hora.");
      return;
    }

    setIsLoading(true);
    const result = await createManualAppointment({
      serviceId: selectedServiceId,
      date: selectedDate,
      time: selectedTime,
      userId: clientMode === "existing" ? selectedUserId : undefined,
      newUserName: clientMode === "new" ? newUserName : undefined,
      newUserPhone: clientMode === "new" ? newUserPhone : undefined,
    });
    setIsLoading(false);

    if (result.success) {
      router.push("/admin");
    } else {
      setFormError(result.error || "Error al crear la reserva.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      
      {/* SECCIÓN CLIENTE */}
      <div className="form-group" style={{ padding: "16px", background: "var(--surface)", borderRadius: "12px", border: "1px solid var(--border)" }}>
        <h3 style={{ marginBottom: "16px", fontSize: "1.1rem" }}>1. Cliente</h3>
        <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
          <label>
            <input 
              type="radio" 
              checked={clientMode === "existing"} 
              onChange={() => setClientMode("existing")} 
            /> Cliente Existente
          </label>
          <label>
            <input 
              type="radio" 
              checked={clientMode === "new"} 
              onChange={() => setClientMode("new")} 
            /> Cliente Nuevo
          </label>
        </div>

        {clientMode === "existing" ? (
          <div>
            <select 
              className="date-input" 
              value={selectedUserId} 
              onChange={e => setSelectedUserId(e.target.value)}
            >
              <option value="">-- Seleccionar --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} {u.phone ? `(${u.phone})` : ""} - {u.email}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 200px" }}>
              <label className="form-group" style={{ display: 'block', marginBottom: "8px" }}>Nombre</label>
              <input 
                type="text" 
                className="date-input" 
                value={newUserName} 
                onChange={e => setNewUserName(e.target.value)} 
                placeholder="Nombre completo" 
              />
            </div>
            <div style={{ flex: "1 1 200px" }}>
              <label className="form-group" style={{ display: 'block', marginBottom: "8px" }}>WhatsApp</label>
              <input
                type="tel"
                className="date-input"
                value={newUserPhone}
                onChange={e => setNewUserPhone(e.target.value.replace(/[^0-9+\s\-]/g, ''))}
                placeholder="Ej: 1155551234"
              />
              <small style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Número argentino, cualquier formato</small>
            </div>
          </div>
        )}
      </div>

      {/* SECCIÓN SERVICIO */}
      <div className="form-group" style={{ padding: "16px", background: "var(--surface)", borderRadius: "12px", border: "1px solid var(--border)" }}>
        <h3 style={{ marginBottom: "16px", fontSize: "1.1rem" }}>2. Servicio</h3>
        <select 
          className="date-input" 
          value={selectedServiceId} 
          onChange={e => setSelectedServiceId(e.target.value)}
        >
          <option value="">-- Seleccionar Servicio --</option>
          {services.map(s => (
            <option key={s.id} value={s.id}>
              {s.name} ({formatPrice(s.price)})
            </option>
          ))}
        </select>
      </div>

      {/* SECCIÓN FECHA Y HORA */}
      <div className="form-group" style={{ padding: "16px", background: "var(--surface)", borderRadius: "12px", border: "1px solid var(--border)" }}>
        <h3 style={{ marginBottom: "16px", fontSize: "1.1rem" }}>3. Fecha y Hora</h3>
        
        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: 'block', marginBottom: "8px" }}>Fecha</label>
          <input 
            type="date" 
            className="date-input" 
            value={selectedDate} 
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedTime("");
            }}
          />
        </div>

        {selectedDate && (
          <div>
            <label style={{ display: 'block', marginBottom: "8px" }}>Hora</label>
            {timeSlots.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No hay horarios disponibles para esta fecha.</p>
            ) : (
              <div className="time-slots" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {timeSlots.map(time => (
                  <button 
                    key={time} 
                    className={`time-slot ${selectedTime === time ? "selected" : ""}`}
                    onClick={() => setSelectedTime(time)}
                  >
                    {time}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {formError && (
        <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px", padding: "12px 16px", color: "#DC2626", fontSize: "0.9rem" }}>
          {formError}
        </div>
      )}

      <button className="btn-primary" onClick={handleConfirm} disabled={isLoading} style={{ padding: "16px", fontSize: "1.1rem", opacity: isLoading ? 0.7 : 1 }}>
        {isLoading ? "Guardando..." : "Guardar Reserva"}
      </button>

    </div>
  );
}

"use client";

import { useState } from "react";
import { createAppointment } from "@/app/actions/appointment";
import { useRouter } from "next/navigation";
import { normalizeArgentinePhone } from "@/lib/utils";

interface SlotInfo { date: string; time: string; }

export default function CalendarSelector({
  serviceId,
  serviceName,
  availableSlots,
  bookedAppointments,
  userPhone,
}: {
  serviceId: string;
  serviceName: string;
  duration: number;
  userId: string;
  availableSlots: SlotInfo[];
  bookedAppointments: SlotInfo[];
  userPhone: string;
}) {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [phone, setPhone] = useState<string>(userPhone || "");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const timeSlots = availableSlots
    .filter((slot) => slot.date === selectedDate)
    .filter((slot) => !bookedAppointments.some((appt) => appt.date === slot.date && appt.time === slot.time))
    .map((slot) => slot.time)
    .sort();

  const availableDates = Array.from(new Set(
    availableSlots
      .filter((slot) => !bookedAppointments.some((appt) => appt.date === slot.date && appt.time === slot.time))
      .map((slot) => slot.date)
  )).sort().slice(0, 14);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00");
    const dayName = new Intl.DateTimeFormat("es-AR", { weekday: "short" }).format(date);
    const dayNum = date.getDate();
    const monthName = new Intl.DateTimeFormat("es-AR", { month: "short" }).format(date);
    return { dayName, dayNum, monthName };
  };

  const handleConfirm = async () => {
    setError(null);

    if (!selectedDate || !selectedTime || !phone) {
      setError("Completa la fecha, el horario y tu WhatsApp para confirmar.");
      return;
    }

    const normalized = normalizeArgentinePhone(phone);
    if (!normalized) {
      setError("Ingresá un celular argentino válido. Por ejemplo: 1155551234, 011-5555-1234 o +54 9 11 5555-1234.");
      return;
    }

    setIsLoading(true);
    const result = await createAppointment(serviceId, selectedDate, selectedTime, normalized);
    setIsLoading(false);

    if (result.success) {
      router.push(
        `/reserva/confirmacion?service=${encodeURIComponent(serviceName)}&date=${selectedDate}&time=${selectedTime}`
      );
    } else {
      setError(result.error || "No se pudo confirmar la reserva. Intentá de nuevo.");
    }
  };

  return (
    <div className="calendar-selector">
      <section className="form-group">
        <label>Días con disponibilidad</label>
        {availableDates.length === 0 ? (
          <p className="empty-text">No hay turnos disponibles próximamente.</p>
        ) : (
          <div className="date-chips">
            {availableDates.map((dateStr) => {
              const { dayName, dayNum, monthName } = formatDate(dateStr);
              return (
                <button
                  key={dateStr}
                  type="button"
                  className={`date-chip ${selectedDate === dateStr ? "selected" : ""}`}
                  onClick={() => {
                    setSelectedDate(dateStr);
                    setSelectedTime("");
                  }}
                >
                  <span className="chip-day">{dayName}</span>
                  <span className="chip-date">{dayNum}</span>
                  <span className="chip-month">{monthName}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="form-group">
        <label htmlFor="date">Buscar otra fecha</label>
        <input
          type="date"
          id="date"
          className="date-input"
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value);
            setSelectedTime("");
          }}
          min={new Date().toISOString().split("T")[0]}
        />
      </section>

      {selectedDate && (
        <section className="form-group time-group">
          <label>Horarios para el {selectedDate.split("-").reverse().join("/")}</label>
          {timeSlots.length === 0 ? (
            <p className="empty-text">No hay horarios disponibles para esa fecha.</p>
          ) : (
            <div className="time-slots">
              {timeSlots.map((time) => (
                <button
                  key={time}
                  type="button"
                  className={`time-slot ${selectedTime === time ? "selected" : ""}`}
                  onClick={() => setSelectedTime(time)}
                >
                  {time}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {selectedDate && selectedTime && (
        <section className="confirmation-section">
          <div className="mini-summary">
            <span>Tu turno</span>
            <strong>{selectedDate.split("-").reverse().join("/")} a las {selectedTime}</strong>
          </div>

          <div className="form-group">
            <label htmlFor="phone">WhatsApp de contacto</label>
            <input
              type="tel"
              id="phone"
              className="date-input"
              placeholder="Ej: 1155551234"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^0-9+\s\-]/g, ""))}
              required
            />
            <small className="help-text">
              Lo usamos para coordinar o enviarte recordatorios.
            </small>
          </div>

          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

          <button className="btn-primary" onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? "Confirmando..." : "Confirmar reserva"}
          </button>
        </section>
      )}
    </div>
  );
}

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(price);

/**
 * Normaliza cualquier variante de número argentino al formato WhatsApp: "549XXXXXXXXXX"
 * Acepta: 1155551234 / 01155551234 / 011-15-5555-1234 / +5491155551234 / etc.
 * Retorna null si no puede normalizar a 10 dígitos locales válidos.
 */
export function normalizeArgentinePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, '');

  // Quitar código de país 54 (solo si queda más de 11 dígitos después)
  if (d.startsWith('54') && d.length > 11) d = d.slice(2);

  // Quitar prefijo móvil WhatsApp "9" (cuando quedan exactamente 11 dígitos)
  if (d.startsWith('9') && d.length === 11) d = d.slice(1);

  // Quitar "0" de marcación local
  if (d.startsWith('0')) d = d.slice(1);

  // Quitar prefijo "15" de celular (12 dígitos → 10)
  if (d.length === 12) {
    if (d.slice(2, 4) === '15') d = d.slice(0, 2) + d.slice(4);      // área 2 dígitos (CABA: 11)
    else if (d.slice(3, 5) === '15') d = d.slice(0, 3) + d.slice(5); // área 3 dígitos
    else if (d.slice(4, 6) === '15') d = d.slice(0, 4) + d.slice(6); // área 4 dígitos
  }

  if (d.length !== 10) return null;

  return '549' + d;
}

/** Formatea "549XXXXXXXXXX" en "+54 9 11 1234-5678" para mostrar al admin */
export function formatArgentinePhone(wa: string): string {
  const d = wa.replace(/\D/g, '');
  if (!d.startsWith('549') || d.length !== 13) return wa;
  const local = d.slice(3);
  if (local.startsWith('11')) {
    return `+54 9 11 ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return `+54 9 ${local.slice(0, 3)} ${local.slice(3)}`;
}

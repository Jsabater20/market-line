/** Monto mínimo de subtotal para envío gratuito (en pesos) */
export const FREE_SHIPPING_THRESHOLD = 100_000;

export interface ShippingZone {
  name: string;
  cost: number;
  estimatedDays: string;
}

/**
 * Calcula el costo de envío según el código postal argentino.
 * Zonas basadas en el sistema de códigos postales de Argentina.
 */
export function calculateShipping(postalCode: string, subtotal: number): ShippingZone {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return { name: 'Envío gratis', cost: 0, estimatedDays: '3-7 días hábiles' };
  }

  const cp = postalCode.replace(/\D/g, ''); // solo dígitos
  const prefix = parseInt(cp.slice(0, 4), 10);

  if (isNaN(prefix)) {
    return { name: 'Código postal inválido', cost: 0, estimatedDays: '' };
  }

  // CABA: 1000–1499
  if (prefix >= 1000 && prefix <= 1499) {
    return { name: 'CABA', cost: 1_899, estimatedDays: '1-3 días hábiles' };
  }

  // Gran Buenos Aires: 1500–2999
  if (prefix >= 1500 && prefix <= 2999) {
    return { name: 'Gran Buenos Aires', cost: 2_699, estimatedDays: '2-4 días hábiles' };
  }

  // Buenos Aires interior / La Plata: 3000–3999
  if (prefix >= 3000 && prefix <= 3999) {
    return { name: 'Buenos Aires Interior', cost: 3_499, estimatedDays: '3-5 días hábiles' };
  }

  // Centro del país (Córdoba, Santa Fe, Entre Ríos): 4000–5999
  if (prefix >= 4000 && prefix <= 5999) {
    return { name: 'Centro del país', cost: 4_199, estimatedDays: '3-6 días hábiles' };
  }

  // NOA / NEA / Cuyo (Tucumán, Salta, Mendoza, etc.): 6000–7999
  if (prefix >= 6000 && prefix <= 7999) {
    return { name: 'NOA / NEA / Cuyo', cost: 5_299, estimatedDays: '4-7 días hábiles' };
  }

  // Patagonia y extremos: 8000–9999
  return { name: 'Patagonia', cost: 6_499, estimatedDays: '5-9 días hábiles' };
}

export function freeShippingRemaining(subtotal: number): number {
  return Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
}

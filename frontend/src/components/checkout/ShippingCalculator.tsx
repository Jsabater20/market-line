'use client';

import { useState } from 'react';
import { MapPin, Truck, CheckCircle2, ChevronRight } from 'lucide-react';
import { calculateShipping, FREE_SHIPPING_THRESHOLD, freeShippingRemaining } from '@/lib/shipping';
import { formatPrice } from '@/lib/utils';

interface ShippingCalculatorProps {
  subtotal: number;
  /** Se llama cuando el usuario obtiene un resultado de envío */
  onShippingChange?: (cost: number) => void;
}

export function ShippingCalculator({ subtotal, onShippingChange }: ShippingCalculatorProps) {
  const [postalCode, setPostalCode] = useState('');
  const [result, setResult] = useState<{ name: string; cost: number; estimatedDays: string } | null>(null);
  const [error, setError] = useState('');

  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const remaining = freeShippingRemaining(subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCalculate = () => {
    setError('');
    const cp = postalCode.replace(/\D/g, '');
    if (cp.length < 4) {
      setError('Ingresá un código postal válido (mínimo 4 dígitos)');
      return;
    }
    const zone = calculateShipping(cp, subtotal);
    setResult(zone);
    onShippingChange?.(zone.cost);
  };

  const handleReset = () => {
    setResult(null);
    setPostalCode('');
    onShippingChange?.(0);
  };

  return (
    <div className="space-y-3">
      {/* Banner progreso hacia envío gratis */}
      {!isFreeShipping && (
        <div className="rounded-lg bg-muted/60 px-3 py-2.5">
          <p className="text-xs text-muted-foreground mb-1.5">
            Agregá{' '}
            <span className="font-semibold text-foreground">{formatPrice(remaining)}</span>{' '}
            más para obtener <span className="font-semibold text-green-600">envío gratis</span>
          </p>
          <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
            <div
              className="h-full rounded-full bg-green-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Badge envío gratis */}
      {isFreeShipping && (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-3 py-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
          <p className="text-sm font-medium text-green-700">¡Tu compra tiene envío gratis!</p>
        </div>
      )}

      {/* Calculadora de envío */}
      {!isFreeShipping && (
        <div>
          <p className="mb-1.5 text-sm font-medium flex items-center gap-1.5">
            <Truck className="h-4 w-4" />
            Cotizar envío
          </p>

          {result ? (
            <div className="rounded-lg border bg-background px-3 py-2.5 space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-sm">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="font-medium">{result.name}</span>
                  <span className="text-muted-foreground">· CP {postalCode}</span>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs text-muted-foreground hover:text-foreground underline"
                >
                  Cambiar
                </button>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{result.estimatedDays}</span>
                <span className="font-semibold">
                  {result.cost === 0 ? (
                    <span className="text-green-600">Gratis</span>
                  ) : (
                    formatPrice(result.cost)
                  )}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
                onKeyDown={(e) => e.key === 'Enter' && handleCalculate()}
                placeholder="Ej: 1425"
                className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
                maxLength={8}
              />
              <button
                type="button"
                onClick={handleCalculate}
                className="inline-flex items-center gap-1 rounded-md border px-3 py-2 text-sm hover:bg-accent transition-colors shrink-0"
              >
                Calcular
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
        </div>
      )}
    </div>
  );
}

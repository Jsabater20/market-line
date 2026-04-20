'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { PROVINCES, CITIES_BY_PROVINCE, type Province } from '@/lib/ar-locations';

export interface AddressData {
  label: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  isDefault: boolean;
}

interface AddressFormProps {
  onSave: (data: AddressData) => void;
  onCancel: () => void;
  isPending?: boolean;
}

interface FormState {
  label: string;
  streetName: string;
  streetNumber: string;
  noNumber: boolean;
  floor: string;
  province: Province | '';
  city: string;
  postalCode: string;
  isDefault: boolean;
}

const INITIAL: FormState = {
  label: 'Casa',
  streetName: '',
  streetNumber: '',
  noNumber: false,
  floor: '',
  province: '',
  city: '',
  postalCode: '',
  isDefault: false,
};

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow placeholder:text-muted-foreground disabled:opacity-50';

const selectClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow appearance-none cursor-pointer';

export function AddressForm({ onSave, onCancel, isPending = false }: AddressFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((p) => ({ ...p, [key]: value }));
    setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const cities = form.province ? CITIES_BY_PROVINCE[form.province] : [];

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.streetName.trim()) e.streetName = 'Ingresá el nombre de la calle';
    if (!form.noNumber && !form.streetNumber.trim()) e.streetNumber = 'Ingresá el número o marcá "Sin número"';
    if (!form.province) e.province = 'Seleccioná una provincia';
    if (!form.city) e.city = 'Seleccioná una localidad';
    if (!form.postalCode.trim()) e.postalCode = 'Ingresá el código postal';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const streetNumber = form.noNumber ? 'S/N' : form.streetNumber.trim();
    const floor = form.floor.trim() ? `, ${form.floor.trim()}` : '';
    const street = `${form.streetName.trim()} ${streetNumber}${floor}`;
    onSave({
      label: form.label.trim() || 'Casa',
      street,
      city: form.city,
      state: form.province,
      country: 'Argentina',
      postalCode: form.postalCode.trim(),
      isDefault: form.isDefault,
    });
  };

  return (
    <div className="space-y-4">
      {/* Etiqueta */}
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Etiqueta <span className="text-muted-foreground/60">(ej: Casa, Trabajo)</span>
        </label>
        <input
          type="text"
          placeholder="Casa"
          value={form.label}
          onChange={(e) => set('label', e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Calle */}
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Calle / Avenida *
        </label>
        <input
          type="text"
          placeholder="Ej: Av. Corrientes"
          value={form.streetName}
          onChange={(e) => set('streetName', e.target.value)}
          className={`${inputClass} ${errors.streetName ? 'border-destructive' : ''}`}
        />
        {errors.streetName && (
          <p className="mt-1 text-xs text-destructive">{errors.streetName}</p>
        )}
      </div>

      {/* Número + Sin número */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Número *
          </label>
          <input
            type="text"
            placeholder="Ej: 1234"
            value={form.streetNumber}
            onChange={(e) => set('streetNumber', e.target.value)}
            disabled={form.noNumber}
            className={`${inputClass} ${errors.streetNumber ? 'border-destructive' : ''}`}
          />
          {errors.streetNumber && (
            <p className="mt-1 text-xs text-destructive">{errors.streetNumber}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Piso / Dpto
            <span className="text-muted-foreground/60"> (opcional)</span>
          </label>
          <input
            type="text"
            placeholder="Ej: 3° B"
            value={form.floor}
            onChange={(e) => set('floor', e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Sin número (country houses) */}
      <label className="flex cursor-pointer items-center gap-2 text-sm select-none">
        <input
          type="checkbox"
          checked={form.noNumber}
          onChange={(e) => {
            set('noNumber', e.target.checked);
            if (e.target.checked) setErrors((p) => ({ ...p, streetNumber: undefined }));
          }}
          className="h-4 w-4 rounded accent-primary"
        />
        <span className="text-muted-foreground">
          Sin número <span className="text-muted-foreground/60">(country, chacra, lote)</span>
        </span>
      </label>

      {/* Provincia */}
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Provincia *
        </label>
        <div className="relative">
          <select
            value={form.province}
            onChange={(e) => {
              set('province', e.target.value as Province);
              set('city', '');
            }}
            className={`${selectClass} ${errors.province ? 'border-destructive' : ''}`}
          >
            <option value="">Seleccioná una provincia</option>
            {PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>
        {errors.province && <p className="mt-1 text-xs text-destructive">{errors.province}</p>}
      </div>

      {/* Localidad */}
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Localidad *
        </label>
        <div className="relative">
          <select
            value={form.city}
            onChange={(e) => set('city', e.target.value)}
            disabled={!form.province}
            className={`${selectClass} ${errors.city ? 'border-destructive' : ''}`}
          >
            <option value="">
              {form.province ? 'Seleccioná una localidad' : 'Primero elegí una provincia'}
            </option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>
        {errors.city && <p className="mt-1 text-xs text-destructive">{errors.city}</p>}
      </div>

      {/* Código postal */}
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          Código postal *
        </label>
        <input
          type="text"
          placeholder="Ej: 1414"
          value={form.postalCode}
          onChange={(e) => set('postalCode', e.target.value)}
          className={`${inputClass} ${errors.postalCode ? 'border-destructive' : ''}`}
        />
        {errors.postalCode && (
          <p className="mt-1 text-xs text-destructive">{errors.postalCode}</p>
        )}
      </div>

      {/* Dirección principal */}
      <label className="flex cursor-pointer items-center gap-2 text-sm select-none">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => set('isDefault', e.target.checked)}
          className="h-4 w-4 rounded accent-primary"
        />
        <span className="text-muted-foreground">Usar como dirección principal</span>
      </label>

      {/* Botones */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
        >
          {isPending && <Loader2 className="h-3 w-3 animate-spin" />}
          Guardar
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-9 items-center rounded-md border px-4 text-sm hover:bg-accent transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

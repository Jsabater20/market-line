'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api/admin';
import { formatPrice } from '@/lib/utils';
import { Loader2, X, Package, Plus, Minus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Variant {
  id: string;
  sku: string;
  price: number;
  stock: number;
  attributes: Record<string, string>;
}

interface RestockModalProps {
  productId: string;
  productName: string;
  variants: Variant[];
  onClose: () => void;
}

const COLORS = [
  { name: 'Negro',    hex: '#1a1a1a' },
  { name: 'Blanco',   hex: '#f5f5f5', border: true },
  { name: 'Gris',    hex: '#9ca3af' },
  { name: 'Rojo',    hex: '#ef4444' },
  { name: 'Azul',    hex: '#3b82f6' },
  { name: 'Celeste', hex: '#38bdf8' },
  { name: 'Verde',   hex: '#22c55e' },
  { name: 'Amarillo',hex: '#eab308' },
  { name: 'Naranja', hex: '#f97316' },
  { name: 'Rosa',    hex: '#ec4899' },
  { name: 'Violeta', hex: '#8b5cf6' },
  { name: 'Bordo',   hex: '#881337' },
  { name: 'Beige',   hex: '#d4b896' },
  { name: 'Marrón',  hex: '#92400e' },
] as const;

const EMPTY_NEW = { sku: '', price: '', stock: '', talle: '', color: '' };

function attrLabel(attrs: Record<string, string>) {
  const entries = Object.entries(attrs);
  return entries.length > 0 ? entries.map(([k, v]) => `${k}: ${v}`).join(' · ') : '—';
}

function parseAttributes(raw: string): Record<string, string> {
  if (!raw.trim()) return {};
  return Object.fromEntries(
    raw.split(',')
      .map((p) => { const [k, ...v] = p.split(':'); return [k.trim(), v.join(':').trim()] as [string, string]; })
      .filter(([k]) => k.length > 0)
  );
}

export function RestockModal({ productId, productName, variants, onClose }: RestockModalProps) {
  const queryClient = useQueryClient();

  const [fields, setFields] = useState<Record<string, { stock: number; price: string }>>(() =>
    Object.fromEntries(variants.map((v) => [v.id, { stock: v.stock, price: String(v.price) }]))
  );

  const adjust = (id: string, delta: number) =>
    setFields((prev) => ({
      ...prev,
      [id]: { ...prev[id], stock: Math.max(0, prev[id].stock + delta) },
    }));

  const setStock = (id: string, val: string) => {
    const n = parseInt(val, 10);
    setFields((prev) => ({ ...prev, [id]: { ...prev[id], stock: isNaN(n) || n < 0 ? 0 : n } }));
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const promises = variants.map((v) => {
        const newStock = fields[v.id].stock;
        const newPrice = parseFloat(fields[v.id].price);
        const stockChanged = newStock !== v.stock;
        const priceChanged = !isNaN(newPrice) && newPrice !== v.price;
        if (!stockChanged && !priceChanged) return Promise.resolve();
        return adminApi.updateVariant(productId, v.id, {
          ...(stockChanged && { stock: newStock }),
          ...(priceChanged && { price: newPrice }),
        });
      });
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Cambios guardados');
      onClose();
    },
    onError: () => toast.error('Error al guardar cambios'),
  });

  const hasChanges = variants.some((v) => {
    const p = parseFloat(fields[v.id].price);
    return fields[v.id].stock !== v.stock || (!isNaN(p) && p !== v.price);
  });

  const [showAdd, setShowAdd] = useState(false);
  const [newData, setNewData] = useState(EMPTY_NEW);
  const [newError, setNewError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const deleteVariantMutation = useMutation({
    mutationFn: (variantId: string) => adminApi.deleteVariant(productId, variantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Variante eliminada');
      setConfirmDeleteId(null);
      onClose();
    },
    onError: () => toast.error('Error al eliminar la variante'),
  });

  const addMutation = useMutation({
    mutationFn: () => {
      const price = parseFloat(newData.price);
      const stock = parseInt(newData.stock, 10);
      if (!newData.sku.trim())        { setNewError('SKU requerido'); return Promise.reject(); }
      if (isNaN(price) || price <= 0) { setNewError('Precio inválido'); return Promise.reject(); }
      if (isNaN(stock) || stock < 0)  { setNewError('Stock inválido'); return Promise.reject(); }
      if (!newData.talle.trim())      { setNewError('Ingresá el talle'); return Promise.reject(); }
      setNewError('');
      const attrs: Record<string, string> = { talle: newData.talle.trim() };
      if (newData.color) attrs.color = newData.color;
      return adminApi.addVariant(productId, {
        sku: newData.sku.trim(),
        price,
        stock,
        attributes: attrs,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Talle agregado');
      setNewData(EMPTY_NEW);
    },
    onError: (err: unknown) => {
      if (err) toast.error(err instanceof Error ? err.message : 'Error al agregar talle');
    },
  });

  const sorted = [...variants].sort((a, b) =>
    Object.values(a.attributes).join(' ').localeCompare(Object.values(b.attributes).join(' '), undefined, { numeric: true })
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-xl rounded-xl border bg-background shadow-xl flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-semibold leading-tight">{productName}</p>
              <p className="text-xs text-muted-foreground">{variants.length} variante{variants.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:bg-accent transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">

          {/* Variantes existentes */}
          <div className="divide-y">
            {sorted.map((v) => {
              const f = fields[v.id];
              const stockChanged = f.stock !== v.stock;
              const priceNum = parseFloat(f.price);
              const priceChanged = !isNaN(priceNum) && priceNum !== v.price;
              const delta = f.stock - v.stock;

              return (
                <div
                  key={v.id}
                  className={`flex items-center gap-3 px-5 py-3.5 transition-colors ${
                    stockChanged || priceChanged ? 'bg-amber-50 dark:bg-amber-900/15' : ''
                  }`}
                >
                  {/* Info variante */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">{attrLabel(v.attributes)}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">{v.sku}</p>
                  </div>

                  {/* Precio */}
                  <div className="flex flex-col items-end gap-0.5 shrink-0">
                    <label className="text-[10px] text-muted-foreground">Precio $</label>
                    <input
                      type="number"
                      min={1}
                      step={100}
                      value={f.price}
                      onChange={(e) =>
                        setFields((p) => ({ ...p, [v.id]: { ...p[v.id], price: e.target.value } }))
                      }
                      className={`w-24 rounded-md border px-2 py-1 text-sm text-right outline-none focus:ring-2 focus:ring-ring bg-background ${
                        priceChanged ? 'border-amber-400' : 'border-input'
                      }`}
                    />
                    {priceChanged && (
                      <span className="text-[10px] text-amber-600">era {formatPrice(v.price)}</span>
                    )}
                  </div>

                  {/* Stock +/− */}
                  <div className="flex flex-col items-center gap-0.5 shrink-0">
                    <label className="text-[10px] text-muted-foreground">Stock</label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => adjust(v.id, -1)}
                        disabled={f.stock === 0}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-input bg-background text-muted-foreground hover:bg-red-50 hover:text-red-600 hover:border-red-300 disabled:opacity-30 transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={f.stock}
                        onChange={(e) => setStock(v.id, e.target.value)}
                        className={`w-14 rounded-md border px-1.5 py-1 text-sm text-center outline-none focus:ring-2 focus:ring-ring bg-background ${
                          stockChanged ? 'border-amber-400 font-bold' : 'border-input'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => adjust(v.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-input bg-background text-muted-foreground hover:bg-green-50 hover:text-green-600 hover:border-green-300 transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    {stockChanged && (
                      <span className={`text-[10px] font-semibold ${delta > 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {delta > 0 ? `+${delta}` : delta} (era {v.stock})
                      </span>
                    )}
                  </div>

                  {/* Eliminar variante */}
                  <div className="flex flex-col items-center shrink-0">
                    {confirmDeleteId === v.id ? (
                      <div className="flex flex-col items-end gap-1">
                        <p className="text-[10px] text-red-600 font-medium text-right">¿Eliminar?</p>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded px-2 py-0.5 text-[11px] border hover:bg-accent transition-colors"
                          >
                            No
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteVariantMutation.mutate(v.id)}
                            disabled={deleteVariantMutation.isPending}
                            className="rounded px-2 py-0.5 text-[11px] bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 transition-colors"
                          >
                            {deleteVariantMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Sí'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(v.id)}
                        className="mt-3 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Eliminar variante"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Agregar talle */}
          <div className="border-t">
            <button
              type="button"
              onClick={() => { setShowAdd((s) => !s); setNewError(''); }}
              className={`flex w-full items-center gap-2 px-5 py-3 text-sm font-medium transition-colors ${
                showAdd ? 'bg-muted/60 text-foreground' : 'text-primary hover:bg-accent'
              }`}
            >
              <Plus className="h-4 w-4" />
              Agregar talle / variante
            </button>

            {showAdd && (
              <div className="px-5 pb-5 pt-4 space-y-4 bg-muted/30 border-t">

                {/* Fila SKU · Precio · Stock */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">SKU</label>
                    <input
                      value={newData.sku}
                      onChange={(e) => setNewData((p) => ({ ...p, sku: e.target.value }))}
                      placeholder="SKU-042"
                      className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Precio $</label>
                    <input
                      type="number"
                      step={100}
                      value={newData.price}
                      onChange={(e) => setNewData((p) => ({ ...p, price: e.target.value }))}
                      placeholder="15000"
                      className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Stock inicial</label>
                    <input
                      type="number"
                      min={0}
                      value={newData.stock}
                      onChange={(e) => setNewData((p) => ({ ...p, stock: e.target.value }))}
                      placeholder="10"
                      className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>

                {/* Talle */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Talle <span className="text-muted-foreground font-normal">(número o letra: 42, M, XL…)</span></label>
                  <input
                    value={newData.talle}
                    onChange={(e) => setNewData((p) => ({ ...p, talle: e.target.value }))}
                    placeholder="ej: 42  /  M  /  XL"
                    maxLength={6}
                    className="w-28 rounded-lg border-2 border-input bg-background px-3 py-2 text-base font-bold text-center outline-none focus:border-primary focus:ring-0 tracking-widest uppercase"
                    style={{ letterSpacing: '0.15em' }}
                  />
                </div>

                {/* Color (paleta) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">
                    Color <span className="text-muted-foreground font-normal">(opcional)</span>
                    {newData.color && (
                      <button
                        type="button"
                        onClick={() => setNewData((p) => ({ ...p, color: '' }))}
                        className="ml-2 text-[10px] text-muted-foreground underline hover:text-foreground"
                      >
                        quitar
                      </button>
                    )}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        title={c.name}
                        onClick={() => setNewData((p) => ({ ...p, color: p.color === c.name ? '' : c.name }))}
                        className={`relative h-7 w-7 rounded-md transition-transform hover:scale-110 ${
                          newData.color === c.name
                            ? 'ring-2 ring-offset-2 ring-primary scale-110'
                            : 'ring-1 ring-black/10'
                        } ${'border' in c ? 'border border-gray-300' : ''}`}
                        style={{ backgroundColor: c.hex }}
                      >
                        {newData.color === c.name && (
                          <span
                            className="absolute inset-0 flex items-center justify-center text-[10px] font-bold"
                            style={{ color: c.hex === '#f5f5f5' || c.hex === '#eab308' || c.hex === '#d4b896' ? '#000' : '#fff' }}
                          >
                            ✓
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  {newData.color && (
                    <p className="text-xs text-muted-foreground">Seleccionado: <strong>{newData.color}</strong></p>
                  )}
                </div>

                {newError && <p className="text-xs text-red-500">{newError}</p>}

                <button
                  type="button"
                  onClick={() => addMutation.mutate()}
                  disabled={addMutation.isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
                >
                  {addMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Confirmar talle
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t px-5 py-3.5 flex-shrink-0">
          <p className="text-xs">
            {hasChanges
              ? <span className="text-amber-600 font-medium">Cambios sin guardar</span>
              : <span className="text-muted-foreground">Sin cambios pendientes</span>}
          </p>
          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              className="rounded-lg border px-4 py-1.5 text-sm hover:bg-accent transition-colors"
            >
              Cerrar
            </button>
            <button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || !hasChanges}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
            >
              {saveMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Guardar cambios
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cartApi, ordersApi, paymentsApi, usersApi, couponsApi } from '@/lib/api';
import { useAuthStore, useCartStore } from '@/store';
import { formatPrice } from '@/lib/utils';
import { ShippingCalculator } from '@/components/checkout/ShippingCalculator';
import { Loader2, Plus, Tag, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import type { Address } from '@/lib/api';
import { AddressForm, type AddressData } from '@/components/shared/AddressForm';

const checkoutSchema = z.object({
  addressId: z.string().min(1, 'Seleccioná una dirección'),
  notes: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const clearCartStore = useCartStore((s) => s.clearCart);

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [shippingCost, setShippingCost] = useState(0);
  const [addingAddress, setAddingAddress] = useState(false);

  const { data: cart, isLoading: cartLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.get,
    enabled: isAuthenticated,
  });

  const { data: addresses = [], refetch: refetchAddresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: usersApi.getAddresses,
    enabled: isAuthenticated,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutForm>({ resolver: zodResolver(checkoutSchema) });

  const selectedAddressId = watch('addressId');

  const saveAddressMutation = useMutation({
    mutationFn: (data: AddressData) => usersApi.createAddress(data),
    onSuccess: () => {
      refetchAddresses();
      setAddingAddress(false);
      toast.success('Dirección guardada');
    },
    onError: () => toast.error('Error al guardar la dirección'),
  });

  const validateCoupon = async () => {
    if (!couponCode.trim() || !cart) return;
    try {
      const result = await couponsApi.validate(couponCode.trim(), cart.total);
      setAppliedCoupon({ code: result.code, discount: result.discount });
      toast.success(`Cupón aplicado: -${formatPrice(result.discount)}`);
    } catch {
      toast.error('Cupón inválido o expirado');
    }
  };

  const createOrderMutation = useMutation({
    mutationFn: (data: CheckoutForm) =>
      ordersApi.create({
        addressId: data.addressId,
        couponCode: appliedCoupon?.code,
        shippingCost,
        notes: data.notes,
      }),
    onSuccess: async (order) => {
      clearCartStore();
      try {
        const { initPoint } = await paymentsApi.createMercadoPagoPreference(order.id);
        window.location.href = initPoint;
      } catch {
        toast.error('Error al redirigir a MercadoPago');
      }
    },
    onError: (err: unknown) => {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Error al crear la orden';
      toast.error(message);
    },
  });

  const onSubmit = (data: CheckoutForm) => {
    createOrderMutation.mutate(data);
  };

  const subtotal = cart?.total ?? 0;
  const discount = appliedCoupon?.discount ?? 0;
  const total = Math.max(0, subtotal - discount + shippingCost);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Iniciá sesión para continuar.</p>
        <Link href="/login?redirect=/checkout" className="mt-4 inline-block text-primary hover:underline">
          Iniciar sesión
        </Link>
      </div>
    );
  }

  if (cartLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Tu carrito está vacío.</p>
        <Link href="/products" className="mt-4 inline-block text-primary hover:underline">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-8 text-2xl font-bold">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Izquierda: dirección + nota */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dirección */}
            <section className="rounded-xl border bg-background p-6">
              <h2 className="mb-4 text-base font-semibold">Dirección de entrega</h2>

              {addresses.length === 0 && !addingAddress && (
                <p className="mb-4 text-sm text-muted-foreground">
                  No tenés direcciones guardadas.
                </p>
              )}

              <div className="space-y-3">
                {addresses.map((addr: Address) => (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                      selectedAddressId === addr.id
                        ? 'border-primary bg-primary/5'
                        : 'hover:bg-accent'
                    }`}
                  >
                    <input
                      type="radio"
                      value={addr.id}
                      {...register('addressId')}
                      className="mt-0.5 accent-primary"
                    />
                    <div className="text-sm">
                      <p className="font-medium">{addr.street}</p>
                      <p className="text-muted-foreground">
                        {addr.city}, {addr.state} — CP {addr.postalCode}
                      </p>
                      {addr.isDefault && (
                        <span className="text-xs text-primary font-medium">Principal</span>
                      )}
                    </div>
                  </label>
                ))}
              </div>

              {errors.addressId && (
                <p className="mt-2 text-xs text-destructive">{errors.addressId.message}</p>
              )}

              {/* Formulario nueva dirección */}
              {addingAddress ? (
                <div className="mt-4 space-y-3 rounded-lg border p-4">
                  <h3 className="text-sm font-medium mb-4">Nueva dirección</h3>
                  <AddressForm
                    onSave={(data) => saveAddressMutation.mutate(data)}
                    onCancel={() => setAddingAddress(false)}
                    isPending={saveAddressMutation.isPending}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingAddress(true)}
                  className="mt-4 flex items-center gap-1.5 text-sm text-primary hover:underline"
                >
                  <Plus className="h-4 w-4" />
                  Agregar dirección
                </button>
              )}
            </section>

            {/* Método de pago */}
            <section className="rounded-xl border bg-background p-6">
              <h2 className="mb-4 text-base font-semibold">Método de pago</h2>
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 flex items-start gap-3">
                <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 mt-0.5 fill-[#009ee3]" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 4.5c.828 0 1.5.672 1.5 1.5S12.828 9.5 12 9.5 10.5 8.828 10.5 8s.672-1.5 1.5-1.5zm2 9h-4a.5.5 0 0 1 0-1h1.5v-4H10a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5v4.5H14a.5.5 0 0 1 0 1z"/>
                </svg>
                <div>
                  <p className="text-sm font-semibold text-blue-800">Pagá con MercadoPago</p>
                  <p className="text-xs text-blue-700 mt-0.5">
                    Tarjeta de crédito / débito · Transferencia bancaria · Efectivo (Rapipago, PagoFácil) · Modo · Cuotas sin interés
                  </p>
                </div>
              </div>
            </section>

            {/* Nota */}
            <section className="rounded-xl border bg-background p-6">
              <h2 className="mb-3 text-base font-semibold">Nota del pedido (opcional)</h2>
              <textarea
                {...register('notes')}
                rows={3}
                placeholder="Instrucciones especiales de entrega..."
                className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
              />
            </section>
          </div>

          {/* Derecha: resumen */}
          <div className="h-fit space-y-4 rounded-xl border bg-background p-6 lg:sticky lg:top-24">
            <h2 className="text-base font-semibold">Resumen del pedido</h2>

            <div className="space-y-2 text-sm">
              {cart.items.map((item) => (
                <div key={item.id} className="flex justify-between text-muted-foreground">
                  <span className="line-clamp-1 max-w-[160px]">
                    {item.variant.product.name} × {item.quantity}
                  </span>
                  <span>{formatPrice(Number(item.variant.price) * item.quantity)}</span>
                </div>
              ))}
            </div>

            <hr className="border-border" />

            {/* Envío */}
            <ShippingCalculator subtotal={subtotal} onShippingChange={setShippingCost} />

            <hr className="border-border" />

            {/* Cupón */}
            <div>
              <p className="mb-2 text-sm font-medium">Cupón de descuento</p>
              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{appliedCoupon.code}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>-{formatPrice(appliedCoupon.discount)}</span>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="text-xs underline hover:no-underline"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="CÓDIGO"
                    className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={validateCoupon}
                    className="inline-flex items-center gap-1 rounded-md border px-3 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    Aplicar
                  </button>
                </div>
              )}
            </div>

            <hr className="border-border" />

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Descuento</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Envío</span>
                <span>
                  {shippingCost === 0
                    ? subtotal > 0
                      ? <span className="text-green-600 font-medium">Gratis</span>
                      : '—'
                    : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-1">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={createOrderMutation.isPending}
              className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
            >
              {createOrderMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              {createOrderMutation.isPending ? 'Procesando...' : 'Confirmar pedido'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

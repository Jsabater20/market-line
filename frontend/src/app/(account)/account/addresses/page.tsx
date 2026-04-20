'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/lib/api';
import { useState } from 'react';
import { Loader2, Trash2, Plus, Star, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import type { Address } from '@/lib/api';
import { AddressForm, type AddressData } from '@/components/shared/AddressForm';

export default function AddressesPage() {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: usersApi.getAddresses,
  });

  const createMutation = useMutation({
    mutationFn: (data: AddressData) => usersApi.createAddress(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setAdding(false);
      toast.success('Dirección agregada');
    },
    onError: () => toast.error('Error al agregar dirección'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersApi.deleteAddress(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Dirección eliminada');
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: (id: string) => usersApi.updateAddress(id, { isDefault: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Dirección principal actualizada');
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">Mis direcciones</h1>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nueva
          </button>
        )}
      </div>

      {/* Formulario nueva dirección */}
      {adding && (
        <div className="mb-6 rounded-xl border bg-background p-5">
          <h2 className="mb-4 text-sm font-semibold">Nueva dirección</h2>
          <AddressForm
            onSave={(data) => createMutation.mutate(data)}
            onCancel={() => setAdding(false)}
            isPending={createMutation.isPending}
          />
        </div>
      )}

      {addresses.length === 0 && !adding ? (
        <div className="flex flex-col items-center py-16 text-center">
          <MapPin className="mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">No tenés direcciones guardadas aún.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((addr: Address) => (
            <div key={addr.id} className="flex items-start justify-between rounded-xl border bg-background p-4">
              <div className="text-sm">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{addr.label ?? 'Dirección'}</p>
                  {addr.isDefault && (
                    <span className="flex items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                      <Star className="h-2.5 w-2.5 fill-primary" />
                      Principal
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground mt-0.5">{addr.street}</p>
                <p className="text-muted-foreground">
                  {addr.city}, {addr.state} — CP {addr.postalCode}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-4">
                {!addr.isDefault && (
                  <button
                    onClick={() => setDefaultMutation.mutate(addr.id)}
                    disabled={setDefaultMutation.isPending}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors disabled:opacity-40"
                  >
                    Hacer principal
                  </button>
                )}
                <button
                  onClick={() => deleteMutation.mutate(addr.id)}
                  disabled={deleteMutation.isPending}
                  className="text-muted-foreground hover:text-destructive transition-colors disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

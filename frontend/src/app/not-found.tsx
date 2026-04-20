import Link from 'next/link';
import { Package, ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      {/* Número grande */}
      <div className="relative mb-6 select-none">
        <span className="text-[10rem] font-black leading-none tracking-tighter text-muted/30">
          404
        </span>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-2xl bg-foreground p-4 shadow-xl">
            <Package className="h-10 w-10 text-background" />
          </div>
        </div>
      </div>

      <h1 className="text-2xl font-bold">Página no encontrada</h1>
      <p className="mt-3 max-w-sm text-muted-foreground">
        La página que buscás no existe o fue movida. Podés volver al inicio o buscar lo que necesitás.
      </p>

      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-foreground px-6 text-sm font-medium text-background transition hover:opacity-80"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>
        <Link
          href="/products"
          className="inline-flex h-10 items-center gap-2 rounded-md border px-6 text-sm font-medium transition hover:bg-accent"
        >
          <Search className="h-4 w-4" />
          Ver productos
        </Link>
      </div>
    </div>
  );
}

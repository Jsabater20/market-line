import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="container mx-auto max-w-7xl px-4 py-20 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
        Bienvenido a <span className="text-primary">Market Line</span>
      </h1>
      <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
        Encontrá los mejores productos al mejor precio. Comprá de forma segura y recibí en tu puerta.
      </p>
      <div className="mt-10 flex items-center justify-center gap-4">
        <Link
          href="/products"
          className="inline-flex h-11 items-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Ver productos
        </Link>
        <Link
          href="/register"
          className="inline-flex h-11 items-center rounded-md border border-input px-8 text-sm font-medium hover:bg-accent transition-colors"
        >
          Crear cuenta
        </Link>
      </div>
    </section>
  );
}

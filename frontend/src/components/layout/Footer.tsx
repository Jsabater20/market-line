import Link from 'next/link';
import { Package } from 'lucide-react';

const FOOTER_LINKS = {
  Tienda: [
    { href: '/products', label: 'Productos' },
    { href: '/categories', label: 'Categorías' },
    { href: '/products?featured=true', label: 'Destacados' },
  ],
  Cuenta: [
    { href: '/account/profile', label: 'Mi perfil' },
    { href: '/account/orders', label: 'Mis órdenes' },
    { href: '/cart', label: 'Carrito' },
  ],
  Soporte: [
    { href: '/contact', label: 'Contacto' },
    { href: '/faq', label: 'Preguntas frecuentes' },
    { href: '/returns', label: 'Devoluciones' },
  ],
};

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary">
              <Package className="h-5 w-5" />
              <span>Market Line</span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Tu tienda online de confianza. Encontrá los mejores productos al mejor precio.
            </p>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h3 className="mb-3 text-sm font-semibold">{section}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <hr className="mt-10 border-border" />
        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Market Line. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacidad
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Términos
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

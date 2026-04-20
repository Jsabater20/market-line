'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, User, Search, Menu, X, Package } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore, useCartStore } from '@/store';
import { authApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const NAV_LINKS = [
  { href: '/products', label: 'Productos' },
  { href: '/categories', label: 'Categorías' },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { user, isAuthenticated, clearAuth, refreshToken } = useAuthStore();
  const itemCount = useCartStore((s) => s.itemCount);

  const handleLogout = async () => {
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // silencioso
    } finally {
      clearAuth();
      router.push('/');
      toast.success('Sesión cerrada');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary">
          <Package className="h-6 w-6" />
          <span>Market Line</span>
        </Link>

        {/* Nav desktop */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-primary',
                pathname.startsWith(link.href) ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Acciones */}
        <div className="flex items-center gap-3">
          {/* Búsqueda */}
          {searchOpen ? (
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar productos..."
                className="h-8 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-ring w-48"
              />
              <button type="button" onClick={() => setSearchOpen(false)}>
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </form>
          ) : (
            <button onClick={() => setSearchOpen(true)} aria-label="Buscar">
              <Search className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
            </button>
          )}

          {/* Carrito */}
          <Link href="/cart" className="relative" aria-label="Carrito">
            <ShoppingCart className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </Link>

          {/* Usuario */}
          {isAuthenticated ? (
            <div className="relative group hidden md:block">
              <button className="flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors">
                <User className="h-5 w-5" />
                <span>{user?.profile?.firstName ?? user?.email}</span>
              </button>
              <div className="absolute right-0 top-full mt-1 hidden group-hover:block w-44 rounded-md border bg-popover shadow-md">
                <Link
                  href="/account/profile"
                  className="block px-4 py-2 text-sm hover:bg-accent transition-colors"
                >
                  Mi perfil
                </Link>
                <Link
                  href="/account/orders"
                  className="block px-4 py-2 text-sm hover:bg-accent transition-colors"
                >
                  Mis órdenes
                </Link>
                {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                  <Link
                    href="/admin"
                    className="block px-4 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    Panel admin
                  </Link>
                )}
                <hr className="my-1 border-border" />
                <button
                  onClick={handleLogout}
                  className="block w-full px-4 py-2 text-left text-sm text-destructive hover:bg-accent transition-colors"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden md:inline-flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors"
            >
              <User className="h-5 w-5" />
              Ingresar
            </Link>
          )}

          {/* Hamburguesa mobile */}
          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú mobile */}
      {menuOpen && (
        <div className="md:hidden border-t bg-background px-4 pb-4">
          <nav className="flex flex-col gap-2 pt-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'py-2 text-sm font-medium transition-colors hover:text-primary',
                  pathname.startsWith(link.href) ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
            <hr className="border-border" />
            {isAuthenticated ? (
              <>
                <Link href="/account/profile" onClick={() => setMenuOpen(false)} className="py-2 text-sm">Mi perfil</Link>
                <Link href="/account/orders" onClick={() => setMenuOpen(false)} className="py-2 text-sm">Mis órdenes</Link>
                <button onClick={handleLogout} className="py-2 text-left text-sm text-destructive">
                  Cerrar sesión
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setMenuOpen(false)} className="py-2 text-sm font-medium">
                Ingresar
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

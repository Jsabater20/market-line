'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuthStore } from '@/store';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { User, ShoppingBag, MapPin, Bell } from 'lucide-react';

const NAV = [
  { href: '/account/profile', label: 'Mi perfil', icon: User },
  { href: '/account/orders', label: 'Mis órdenes', icon: ShoppingBag },
  { href: '/account/addresses', label: 'Direcciones', icon: MapPin },
  { href: '/account/notifications', label: 'Notificaciones', icon: Bell },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) router.push('/login?redirect=' + pathname);
  }, [isAuthenticated, pathname, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="container mx-auto max-w-7xl flex-1 px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold text-lg">
            {user?.profile?.firstName?.[0]?.toUpperCase() ?? user?.email[0].toUpperCase()}
          </div>
          <div>
            <p className="font-semibold">
              {user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user?.email}
            </p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-4">
          {/* Sidebar */}
          <nav className="md:col-span-1">
            <ul className="space-y-1">
              {NAV.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      pathname.startsWith(href)
                        ? 'bg-accent text-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contenido */}
          <main className="md:col-span-3">{children}</main>
        </div>
      </div>
      <Footer />
    </div>
  );
}

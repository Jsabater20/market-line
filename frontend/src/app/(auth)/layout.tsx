import Link from 'next/link';
import { Package } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4">
      <Link href="/" className="mb-8 flex items-center gap-2 font-bold text-2xl text-primary">
        <Package className="h-7 w-7" />
        <span>Market Line</span>
      </Link>
      <div className="w-full max-w-md rounded-xl border bg-background p-8 shadow-sm">
        {children}
      </div>
    </div>
  );
}

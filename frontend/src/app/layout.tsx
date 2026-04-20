import type { Metadata } from 'next';
import './globals.css';
import { QueryProvider, AuthProvider } from '@/components/providers';
import { Toaster } from 'sonner';
import ChatWidget from '@/components/ChatWidget';

export const metadata: Metadata = {
  title: {
    default: 'Market Line',
    template: '%s | Market Line',
  },
  description: 'Tu tienda online de confianza',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster richColors position="bottom-left" duration={2500} />
            <ChatWidget />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contacto',
  description: 'Ponete en contacto con el equipo de Market Line.',
};

export default function ContactPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Contacto</h1>
      <p className="text-muted-foreground mb-10">
        ¿Tenés alguna duda o consulta? Estamos para ayudarte.
      </p>

      <div className="grid gap-10 md:grid-cols-2">
        {/* Formulario */}
        <div className="space-y-5">
          <h2 className="text-lg font-semibold">Envianos un mensaje</h2>
          <form className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Nombre</label>
              <input
                type="text"
                placeholder="Tu nombre"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                placeholder="tu@email.com"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Asunto</label>
              <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring">
                <option value="">Seleccioná un tema</option>
                <option value="orden">Consulta sobre una orden</option>
                <option value="producto">Consulta sobre un producto</option>
                <option value="devolucion">Devolución / cambio</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Mensaje</label>
              <textarea
                rows={4}
                placeholder="Contanos en qué te podemos ayudar..."
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-foreground py-2.5 text-sm font-medium text-background transition hover:opacity-80"
            >
              Enviar mensaje
            </button>
          </form>
        </div>

        {/* Info de contacto */}
        <div className="space-y-6">
          <h2 className="text-lg font-semibold">Información de contacto</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-sm font-medium">Email</p>
                <a href="mailto:hola@marketline.com" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  hola@marketline.com
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-sm font-medium">Teléfono / WhatsApp</p>
                <a href="https://wa.me/5491100000000" target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  +54 9 342 605-4050
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-sm font-medium">Dirección</p>
                <p className="text-sm text-muted-foreground">Santa Fe, Argentina</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-sm font-medium">Horario de atención</p>
                <p className="text-sm text-muted-foreground">Lunes a viernes · 9:00 – 18:00 hs</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-muted/30 p-5 space-y-2">
            <p className="text-sm font-medium">⚡ Respuesta rápida</p>
            <p className="text-sm text-muted-foreground">
              Respondemos todos los mensajes en menos de 24 horas hábiles.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

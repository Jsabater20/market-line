import type { Metadata } from 'next';
import { RefreshCw, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Devoluciones y cambios',
  description: 'Conocé la política de devoluciones y cambios de Market Line.',
};

const STEPS = [
  {
    step: '1',
    title: 'Contactanos',
    desc: 'Escribinos a hola@marketline.com o por WhatsApp con tu número de orden y el motivo de la devolución.',
  },
  {
    step: '2',
    title: 'Aprobación',
    desc: 'Revisamos tu solicitud y te respondemos en 24-48 horas hábiles con las instrucciones para proceder.',
  },
  {
    step: '3',
    title: 'Envío del producto',
    desc: 'Enviá el producto en su empaque original con todas las etiquetas. Te indicamos la dirección de envío.',
  },
  {
    step: '4',
    title: 'Reembolso o cambio',
    desc: 'Una vez recibido y verificado el producto, procesamos el reembolso o enviamos el cambio en 5-7 días hábiles.',
  },
];

export default function ReturnsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Devoluciones y cambios</h1>
      <p className="text-muted-foreground mb-10">
        Tu satisfacción es lo más importante. Si algo no está bien, te ayudamos a resolverlo.
      </p>

      {/* Plazo */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 mb-10 flex gap-3">
        <RefreshCw className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-blue-800">30 días para cambios y devoluciones</p>
          <p className="text-sm text-blue-700 mt-0.5">
            Aceptamos devoluciones dentro de los 30 días corridos desde la fecha de entrega.
          </p>
        </div>
      </div>

      {/* Acepta / No acepta */}
      <div className="grid gap-5 sm:grid-cols-2 mb-10">
        <div className="rounded-xl border bg-background p-5 space-y-3">
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="font-semibold text-sm">Aceptamos devoluciones cuando</h2>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[
              'El producto llegó defectuoso o dañado',
              'El producto no coincide con lo descripto',
              'Recibiste una talla o color incorrecto',
              'El producto no fue usado y tiene todas sus etiquetas',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border bg-background p-5 space-y-3">
          <div className="flex items-center gap-2 text-red-500">
            <XCircle className="h-5 w-5" />
            <h2 className="font-semibold text-sm">No aceptamos devoluciones cuando</h2>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[
              'El producto fue usado o lavado',
              'Faltan etiquetas o el empaque original',
              'Pasaron más de 30 días desde la entrega',
              'El producto muestra signos de mal uso',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-red-400 mt-0.5">✗</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Proceso */}
      <h2 className="text-lg font-semibold mb-5">¿Cómo es el proceso?</h2>
      <div className="space-y-4 mb-10">
        {STEPS.map((s) => (
          <div key={s.step} className="flex gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background text-sm font-bold">
              {s.step}
            </div>
            <div className="pt-0.5">
              <p className="text-sm font-semibold">{s.title}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Aviso */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 flex gap-3 mb-8">
        <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
        <p className="text-sm text-amber-800">
          Los gastos de envío de la devolución corren por cuenta del cliente, salvo cuando el producto
          llegó defectuoso o incorrecto.
        </p>
      </div>

      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-3">¿Tenés alguna duda?</p>
        <Link
          href="/contact"
          className="inline-block rounded-lg bg-foreground px-6 py-2.5 text-sm font-medium text-background transition hover:opacity-80"
        >
          Contactarnos
        </Link>
      </div>
    </div>
  );
}

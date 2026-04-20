import type { Metadata } from 'next';
import { ChevronDown } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Preguntas frecuentes',
  description: 'Encontrá respuestas a las preguntas más comunes sobre Market Line.',
};

const FAQS = [
  {
    category: 'Compras y pagos',
    items: [
      {
        q: '¿Cómo puedo realizar una compra?',
        a: 'Elegí el producto que te guste, seleccioná el talle y color, y hacé click en "Agregar al carrito". Luego completá el proceso de pago con tu tarjeta de crédito o débito.',
      },
      {
        q: '¿Qué métodos de pago aceptan?',
        a: 'Aceptamos tarjetas de crédito y débito (Visa, Mastercard), transferencia bancaria, efectivo (Rapipago, PagoFácil), Modo y cuotas sin interés a través de MercadoPago.',
      },
      {
        q: '¿Es seguro pagar en Market Line?',
        a: 'Sí. Todos los pagos se procesan con encriptación SSL y nunca almacenamos los datos de tu tarjeta.',
      },
      {
        q: '¿Puedo usar un cupón de descuento?',
        a: 'Sí. En el carrito vas a encontrar un campo para ingresar tu código de descuento antes de finalizar la compra.',
      },
    ],
  },
  {
    category: 'Envíos',
    items: [
      {
        q: '¿Cuánto cuesta el envío?',
        a: 'El envío es gratuito en compras a partir de $100.000 ARS. Para pedidos menores, el costo se calcula según tu ubicación al momento del checkout.',
      },
      {
        q: '¿Cuánto tarda en llegar mi pedido?',
        a: 'Los pedidos se procesan en 1-2 días hábiles. La entrega tarda entre 3 y 7 días hábiles según el destino.',
      },
      {
        q: '¿Puedo rastrear mi pedido?',
        a: 'Sí. Una vez despachado tu pedido, recibirás un email con el número de seguimiento para rastrearlo en tiempo real.',
      },
      {
        q: '¿Hacen envíos al interior del país?',
        a: 'Sí, enviamos a todo el territorio argentino.',
      },
    ],
  },
  {
    category: 'Talles y productos',
    items: [
      {
        q: '¿Cómo sé qué talle elegir?',
        a: 'En cada producto encontrás una guía de talles. Si tenés dudas, podés contactarnos y te ayudamos a elegir el talle correcto según tus medidas.',
      },
      {
        q: '¿Los colores son exactamente como se ven en la foto?',
        a: 'Hacemos todo lo posible para que las fotos representen fielmente el producto. Igual puede haber pequeñas variaciones según la pantalla que uses.',
      },
      {
        q: '¿Qué hago si el producto que quiero no tiene stock?',
        a: 'Podés contactarnos para que te avisemos cuando vuelva a haber stock, o puede que esté disponible en otra variante de color o talle.',
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Preguntas frecuentes</h1>
      <p className="text-muted-foreground mb-10">
        Encontrá respuestas a las dudas más comunes. Si no encontrás lo que buscás,{' '}
        <a href="/contact" className="underline hover:text-foreground transition-colors">
          contactanos
        </a>
        .
      </p>

      <div className="space-y-10">
        {FAQS.map((section) => (
          <div key={section.category}>
            <h2 className="text-base font-semibold text-muted-foreground uppercase tracking-wide mb-4">
              {section.category}
            </h2>
            <div className="divide-y border rounded-xl overflow-hidden">
              {section.items.map((item, idx) => (
                <details key={idx} className="group bg-background">
                  <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm font-medium list-none hover:bg-muted/40 transition-colors">
                    {item.q}
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-4 pt-1 text-sm text-muted-foreground leading-relaxed">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

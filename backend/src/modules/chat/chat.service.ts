import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../../config/env';
import prisma from '../../config/prisma';

const SYSTEM_PROMPT = `Sos el asistente virtual de Market Line, una tienda de ropa y calzado online de Argentina.
Tu función es ayudar a los clientes con:
- Información sobre productos disponibles (tallas, colores, precios)
- Dudas sobre envíos (los envíos son gratis a partir de $100.000 ARS)
- Consultas sobre devoluciones o cambios
- Orientación general sobre la tienda

Respondé siempre en español argentino, de forma amigable, concisa y útil.
Si no sabés algo con certeza, decilo honestamente en vez de inventar.
No respondas preguntas fuera del contexto de la tienda (política, noticias, etc.).`;

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export async function sendMessage(
  userMessage: string,
  history: ChatMessage[]
): Promise<string> {
  if (!env.GEMINI_API_KEY) {
    return 'El asistente no está disponible en este momento. Por favor contactanos por otro medio.';
  }

  // Fetch a sample of products to give the AI context
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: {
      name: true,
      description: true,
      category: { select: { name: true } },
      variants: { select: { price: true, stock: true, attributes: true }, take: 3 },
    },
    take: 20,
  });

  const productContext = products
    .map((p) => {
      const prices = p.variants.map((v) => v.price);
      const minPrice = Math.min(...prices);
      const attrs = p.variants.flatMap((v) =>
        Object.entries(v.attributes as Record<string, string>).map(([k, val]) => `${k}: ${val}`)
      );
      const uniqueAttrs = [...new Set(attrs)].slice(0, 6).join(', ');
      return `- ${p.name} (${p.category?.name ?? 'Sin categoría'}) | Desde $${minPrice.toLocaleString('es-AR')} | ${uniqueAttrs}`;
    })
    .join('\n');

  const fullSystemPrompt = `${SYSTEM_PROMPT}\n\nProductos disponibles actualmente:\n${productContext}`;

  const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: fullSystemPrompt,
  });

  const chat = model.startChat({
    history: history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    })),
  });

  const result = await chat.sendMessage(userMessage);
  return result.response.text();
}

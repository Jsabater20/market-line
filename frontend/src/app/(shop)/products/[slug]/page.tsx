import type { Metadata } from 'next';
import ProductDetail from './ProductDetail';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function fetchProduct(slug: string) {
  try {
    const res = await fetch(`${API_URL}/products/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProduct(slug);
  if (!product) return { title: 'Producto no encontrado' };

  const image = product.images?.[0]?.url;
  const price = product.variants?.[0]?.price;
  const description = product.description ?? `Comprá ${product.name} en Market Line`;

  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} | Market Line`,
      description,
      url: `https://marketline.com/products/${slug}`,
      siteName: 'Market Line',
      images: image ? [{ url: image, alt: product.name, width: 800, height: 800 }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      images: image ? [image] : [],
    },
    other: price
      ? {
          'product:price:amount': String(price),
          'product:price:currency': 'ARS',
        }
      : {},
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetail slug={slug} />;
}

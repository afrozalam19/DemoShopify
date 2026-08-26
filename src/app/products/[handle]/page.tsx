import { notFound } from "next/navigation";
import { getAllProducts, getProductByHandle } from "@/lib/data/products";
import { ProductDetail } from "./ProductDetail";

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ handle: p.handle }));
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = getProductByHandle(handle);
  if (!product) notFound();

  return <ProductDetail product={product} />;
}

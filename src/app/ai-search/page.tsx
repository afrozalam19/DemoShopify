import { AISearchClient } from "./AISearchClient";

export const metadata = { title: "AI Search — Lifting365" };

export default async function AISearchPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return <AISearchClient initialCategory={category} />;
}

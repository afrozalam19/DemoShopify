import { InventoryTable } from "./InventoryTable";

export const metadata = { title: "Inventory Admin — Lifting365 (Demo)" };

export default function InventoryAdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <strong>Demo admin.</strong> This screen has no authentication and stock changes are saved only
        in your browser (localStorage) — it is not connected to a real database. It exists to show
        how stock levels drive product availability and the AI assistant&apos;s recommendations.
      </div>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-navy">Inventory Management</h1>
      <p className="mt-1 text-sm text-graphite-muted">
        Update stock quantities below — changes immediately affect what the AI assistant recommends.
      </p>

      <InventoryTable />
    </div>
  );
}

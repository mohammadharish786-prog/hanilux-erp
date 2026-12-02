import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, StatCard, WarningBox } from "@/components/erp/common";
import { useDb } from "@/lib/erp/store";
import { computeBalances, inr, contractorSummary } from "@/lib/erp/logic";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — Hanilux ERP Staging" }, { name: "description", content: "Demo dashboard for the Hanilux staging ERP." }, { property: "og:title", content: "Dashboard — Hanilux ERP Staging" }, { property: "og:description", content: "Demo dashboard for the Hanilux staging ERP." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Index,
});

function Index() {
  const db = useDb();
  const bal = computeBalances(db.movements);
  const negatives = Object.values(bal).filter((b) => b.godown < 0).length;
  const sales = db.sales.reduce((s, x) => s + x.gross, 0);
  const pending = contractorSummary(db, "raju").pendingPieces + contractorSummary(db, "nazim").pendingPieces;
  const exp = db.expenses.reduce((s, x) => s + x.amount, 0);
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="All figures are demo values" />
      {negatives > 0 && <WarningBox title={`${negatives} material(s) show negative godown balance`}>Opening stock is not confirmed yet — do not treat these as actual stock.</WarningBox>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Sales (gross)" value={inr(sales)} />
        <StatCard label="Pending contractor pcs" value={pending} />
        <StatCard label="Expenses" value={inr(exp)} />
        <StatCard label="Negative stock items" value={negatives} tone={negatives ? "danger" : "default"} />
      </div>
    </div>
  );
}
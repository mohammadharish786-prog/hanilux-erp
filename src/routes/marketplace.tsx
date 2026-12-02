import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, WarningBox } from "@/components/erp/common";

export const Route = createFileRoute("/marketplace")({
  head: () => ({ meta: [{ title: "Marketplace — Hanilux ERP Staging" }, { name: "description", content: "Marketplace module (demo data)." }, { property: "og:title", content: "Marketplace — Hanilux ERP Staging" }, { property: "og:description", content: "Marketplace module (demo data)." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  return (
    <div>
      <PageHeader title="Marketplace" subtitle="Demo module — screen not finished yet" />
      <WarningBox title="This screen is still to be built in the staging prototype." />
    </div>
  );
}
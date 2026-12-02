import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, WarningBox } from "@/components/erp/common";

export const Route = createFileRoute("/materials")({
  head: () => ({ meta: [{ title: "Materials — Hanilux ERP Staging" }, { name: "description", content: "Materials module (demo data)." }, { property: "og:title", content: "Materials — Hanilux ERP Staging" }, { property: "og:description", content: "Materials module (demo data)." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  return (
    <div>
      <PageHeader title="Materials" subtitle="Demo module — screen not finished yet" />
      <WarningBox title="This screen is still to be built in the staging prototype." />
    </div>
  );
}
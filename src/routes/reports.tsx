import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, WarningBox } from "@/components/erp/common";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports — Hanilux ERP Staging" }, { name: "description", content: "Reports module (demo data)." }, { property: "og:title", content: "Reports — Hanilux ERP Staging" }, { property: "og:description", content: "Reports module (demo data)." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  return (
    <div>
      <PageHeader title="Reports" subtitle="Demo module — screen not finished yet" />
      <WarningBox title="This screen is still to be built in the staging prototype." />
    </div>
  );
}
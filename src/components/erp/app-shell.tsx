import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Boxes, Ruler, ShoppingCart, Scissors, Factory, HardHat, BookOpen, Receipt, Store, FileBarChart, History, FlaskConical, Languages, RotateCcw } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/erp/i18n";
import { resetDemo } from "@/lib/erp/store";
import { ConfirmButton, saved } from "./common";

const NAV = [
  { to: "/", en: "Dashboard", hi: "डैशबोर्ड", icon: LayoutDashboard },
  { to: "/stock", en: "Stock / Maal", hi: "स्टॉक / माल", icon: Boxes },
  { to: "/materials", en: "Materials & Units", hi: "मटीरियल और यूनिट", icon: Ruler },
  { to: "/purchases", en: "Purchases / Kharid", hi: "खरीद", icon: ShoppingCart },
  { to: "/designs", en: "Bag Designs & BOM", hi: "बैग डिज़ाइन / रेसिपी", icon: Scissors },
  { to: "/production", en: "Production", hi: "प्रोडक्शन", icon: Factory },
  { to: "/contractors", en: "Contractor Job Work", hi: "ठेकेदार काम", icon: HardHat },
  { to: "/ledger", en: "Udhari / Ledger", hi: "उधारी / खाता", icon: BookOpen },
  { to: "/expenses", en: "Expenses / Kharcha", hi: "खर्चा", icon: Receipt },
  { to: "/marketplace", en: "Marketplace Sales", hi: "ऑनलाइन बिक्री", icon: Store },
  { to: "/reports", en: "Reports", hi: "रिपोर्ट", icon: FileBarChart },
  { to: "/activity", en: "Activity Log", hi: "गतिविधि लॉग", icon: History },
] as const;

function AppSidebar() {
  const { t } = useLang();
  const { setOpenMobile } = useSidebar();
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <Sidebar collapsible="icon" className="print:hidden">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-1 py-1.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary font-display text-lg font-bold text-primary-foreground">H</div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate font-display text-base font-semibold leading-tight">Hanilux ERP</p>
            <p className="truncate text-[11px] text-sidebar-foreground/60">Staging preview</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("Modules", "मॉड्यूल")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.to}>
                  <SidebarMenuButton asChild isActive={path === n.to} tooltip={t(n.en, n.hi)}>
                    <Link to={n.to} onClick={() => setOpenMobile(false)}>
                      <n.icon className="h-4 w-4" />
                      <span>{t(n.en, n.hi)}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <ConfirmButton title={t("Reset all demo data?", "सारा डेमो डेटा रीसेट करें?")} onConfirm={() => { resetDemo(); saved("Demo data reset"); }} variant="ghost">
          <RotateCcw className="mr-1.5 h-4 w-4" />{t("Reset demo data", "डेमो डेटा रीसेट")}
        </ConfirmButton>
      </SidebarFooter>
    </Sidebar>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useLang();
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <div role="status" className="demo-stripe flex items-center justify-center gap-2 px-3 py-1.5 text-center text-xs font-semibold tracking-wide text-warning-foreground">
            <FlaskConical className="h-3.5 w-3.5 shrink-0" />
            <span>DEMO / TEST DATA — not connected to live ERP</span>
          </div>
          <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/90 px-3 backdrop-blur print:hidden">
            <SidebarTrigger />
            <span className="truncate font-display text-sm font-semibold sm:text-base">Hanilux Business ERP</span>
            <span className="hidden rounded border border-primary/30 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-primary sm:inline">Staging</span>
            <Button variant="outline" size="sm" className="ml-auto" onClick={() => setLang(lang === "en" ? "hi" : "en")} aria-label="Toggle language">
              <Languages className="mr-1.5 h-4 w-4" />{lang === "en" ? "हिंदी" : "English"}
            </Button>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-5 sm:px-6 sm:py-8">{children}</main>
          <footer className="border-t px-4 py-3 text-center text-[11px] text-muted-foreground print:hidden">
            {t("Staging prototype · data stays in this browser · not the production ERP", "स्टेजिंग प्रोटोटाइप · डेटा सिर्फ़ इस ब्राउज़र में · असली ERP नहीं")}
          </footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
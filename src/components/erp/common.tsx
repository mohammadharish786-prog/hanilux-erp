import { useMemo, useState, type ReactNode } from "react";
import { Search, Printer, FlaskConical, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/erp/i18n";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-1 gap-3 sm:flex sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 print:hidden">{actions}</div>}
    </div>
  );
}

export function DemoTag({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-warning-foreground", className)}>
      <FlaskConical className="h-3 w-3" /> Demo
    </span>
  );
}

export function StatCard({ label, value, hint, icon, tone = "default" }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: "default" | "warn" | "danger" | "good" }) {
  return (
    <div className={cn("rounded-xl border bg-card p-4 shadow-card", tone === "danger" && "border-destructive/40", tone === "warn" && "border-warning/50")}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <div className="shrink-0 text-primary">{icon}</div>
      </div>
      <div className={cn("mt-2 font-display text-2xl font-semibold", tone === "danger" && "text-destructive", tone === "good" && "text-success")}>{value}</div>
      <div className="mt-1 flex items-center gap-2">
        <DemoTag />
        {hint && <span className="truncate text-xs text-muted-foreground">{hint}</span>}
      </div>
    </div>
  );
}

export function WarningBox({ title, children, tone = "warn" }: { title: string; children?: ReactNode; tone?: "warn" | "danger" }) {
  return (
    <div className={cn("flex gap-3 rounded-xl border p-4", tone === "warn" ? "border-warning/50 bg-warning/10" : "border-destructive/40 bg-destructive/10")}>
      <AlertTriangle className={cn("mt-0.5 h-5 w-5 shrink-0", tone === "warn" ? "text-warning-foreground" : "text-destructive")} />
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-foreground">{title}</p>
        {children && <div className="mt-1 text-muted-foreground">{children}</div>}
      </div>
    </div>
  );
}

export function StatusBadge({ value }: { value: string }) {
  const map: Record<string, string> = {
    paid: "bg-success/15 text-success border-success/30", reconciled: "bg-success/15 text-success border-success/30", completed: "bg-success/15 text-success border-success/30", confirmed: "bg-success/15 text-success border-success/30", closed: "bg-muted text-muted-foreground",
    partial: "bg-warning/15 text-warning-foreground border-warning/40", in_progress: "bg-warning/15 text-warning-foreground border-warning/40", settled: "bg-accent text-accent-foreground", open: "bg-accent text-accent-foreground",
    unpaid: "bg-destructive/10 text-destructive border-destructive/30", needs_confirmation: "bg-destructive/10 text-destructive border-destructive/30", pending: "bg-warning/15 text-warning-foreground border-warning/40", cancelled: "bg-muted text-muted-foreground",
    planned: "bg-secondary text-secondary-foreground",
  };
  return <Badge variant="outline" className={cn("whitespace-nowrap capitalize", map[value])}>{value.replace(/_/g, " ")}</Badge>;
}

export interface Column<T> { key: string; header: string; cell: (row: T) => ReactNode; className?: string; align?: "right" }

export function DataTable<T extends { id: string }>({ rows, columns, searchText, onRowClick, filters, empty = "No records", searchPlaceholder }: {
  rows: T[]; columns: Column<T>[]; searchText?: (row: T) => string; onRowClick?: (row: T) => void; filters?: ReactNode; empty?: string; searchPlaceholder?: string;
}) {
  const { t } = useLang();
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    if (!q.trim() || !searchText) return rows;
    const s = q.toLowerCase();
    return rows.filter((r) => searchText(r).toLowerCase().includes(s));
  }, [q, rows, searchText]);
  return (
    <div className="rounded-xl border bg-card shadow-card">
      {(searchText || filters) && (
        <div className="flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center print:hidden">
          {searchText && (
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder ?? t("Search / khojein…", "खोजें…")} className="pl-8" />
            </div>
          )}
          {filters && <div className="flex flex-wrap gap-2">{filters}</div>}
          <span className="text-xs text-muted-foreground sm:ml-auto">{shown.length} {t("records", "रिकॉर्ड")}</span>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              {columns.map((c) => <th key={c.key} className={cn("whitespace-nowrap px-3 py-2.5 font-medium", c.align === "right" && "text-right", c.className)}>{c.header}</th>)}
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={columns.length} className="px-3 py-10 text-center text-muted-foreground">{empty}</td></tr>}
            {shown.map((r) => (
              <tr key={r.id} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cn("border-b last:border-0", onRowClick && "cursor-pointer hover:bg-muted/40")}>
                {columns.map((c) => <td key={c.key} className={cn("px-3 py-2.5 align-middle", c.align === "right" && "text-right tabular-nums", c.className)}>{c.cell(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export type FieldType = "text" | "number" | "date" | "select" | "textarea" | "switch";
export interface Field { key: string; label: string; type: FieldType; options?: { value: string; label: string }[]; required?: boolean; positive?: boolean; nonNegative?: boolean; half?: boolean }
export type Values = Record<string, string | number | boolean>;

export function FormDialog({ open, onOpenChange, title, description, fields, initial, onSubmit, submitLabel, children }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; fields: Field[]; initial: Values;
  onSubmit: (v: Values) => string | void; submitLabel?: string; children?: (v: Values) => ReactNode;
}) {
  const { t } = useLang();
  const [v, setV] = useState<Values>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formErr, setFormErr] = useState("");
  const [lastInitial, setLastInitial] = useState(initial);
  if (lastInitial !== initial) { setLastInitial(initial); setV(initial); setErrors({}); setFormErr(""); }

  const submit = () => {
    const e: Record<string, string> = {};
    for (const f of fields) {
      const val = v[f.key];
      if (f.required && (val === "" || val === undefined)) e[f.key] = t("Required", "ज़रूरी");
      if (f.type === "number" && val !== "" && val !== undefined) {
        const n = Number(val);
        if (Number.isNaN(n)) e[f.key] = t("Must be a number", "नंबर डालें");
        else if (f.positive && !(n > 0)) e[f.key] = t("Must be greater than 0", "0 से ज़्यादा होना चाहिए");
        else if (f.nonNegative && n < 0) e[f.key] = t("Cannot be negative", "नेगेटिव नहीं हो सकता");
      }
      if (f.type === "date" && val && Number.isNaN(Date.parse(String(val)))) e[f.key] = t("Invalid date", "गलत तारीख");
    }
    setErrors(e);
    if (Object.keys(e).length) return;
    const cast: Values = {};
    for (const f of fields) cast[f.key] = f.type === "number" ? Number(v[f.key] ?? 0) : (v[f.key] ?? "");
    const err = onSubmit({ ...v, ...cast });
    if (err) { setFormErr(err); return; }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">{title} <DemoTag /></DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          {fields.map((f) => (
            <div key={f.key} className={cn("space-y-1.5", f.half ? "col-span-2 sm:col-span-1" : "col-span-2")}>
              <Label htmlFor={`f-${f.key}`}>{f.label}{f.required && " *"}</Label>
              {f.type === "select" ? (
                <Select value={String(v[f.key] ?? "")} onValueChange={(x) => setV({ ...v, [f.key]: x })}>
                  <SelectTrigger id={`f-${f.key}`} aria-label={f.label}><SelectValue placeholder={t("Select…", "चुनें…")} /></SelectTrigger>
                  <SelectContent>{f.options?.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                </Select>
              ) : f.type === "textarea" ? (
                <Textarea id={`f-${f.key}`} value={String(v[f.key] ?? "")} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
              ) : f.type === "switch" ? (
                <div><Switch id={`f-${f.key}`} checked={Boolean(v[f.key])} onCheckedChange={(x) => setV({ ...v, [f.key]: x })} /></div>
              ) : (
                <Input id={`f-${f.key}`} type={f.type} step="any" value={String(v[f.key] ?? "")} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
              )}
              {errors[f.key] && <p className="text-xs text-destructive">{errors[f.key]}</p>}
            </div>
          ))}
        </div>
        {children?.(v)}
        {formErr && <WarningBox title={formErr} tone="danger" />}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("Cancel", "रद्द करें")}</Button>
          <Button onClick={submit}>{submitLabel ?? t("Save (demo)", "सेव करें (डेमो)")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ConfirmButton({ children, title, description, onConfirm, variant = "outline", size = "sm", disabled }: {
  children: ReactNode; title: string; description?: string; onConfirm: () => void; variant?: "outline" | "destructive" | "default" | "ghost"; size?: "sm" | "default" | "icon"; disabled?: boolean;
}) {
  const { t } = useLang();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant={variant} size={size} disabled={disabled} onClick={(e) => e.stopPropagation()}>{children}</Button></AlertDialogTrigger>
      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description ?? t("This only changes local demo data in this browser.", "यह सिर्फ़ इस ब्राउज़र का डेमो डेटा बदलेगा।")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("Cancel", "रद्द करें")}</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{t("Confirm", "पक्का करें")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function PrintButton() {
  const { t } = useLang();
  return <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="mr-1.5 h-4 w-4" />{t("Print", "प्रिंट")}</Button>;
}

export function SimpleSelect({ value, onChange, options, label, className }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; label: string; className?: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={cn("h-9 w-auto min-w-36", className)}><SelectValue placeholder={label} /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export const today = () => new Date().toISOString().slice(0, 10);
export const saved = (msg: string) => toast.success(msg, { description: "Local demo data only — not sent to live ERP" });
export const blocked = (msg: string) => toast.error(msg);
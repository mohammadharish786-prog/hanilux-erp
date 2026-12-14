import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search, Scissors, Trash2, Package, Pencil } from "lucide-react";
import { PageHeader, WarningBox, StatCard, StatusBadge, FormDialog, ConfirmButton, type Values, saved, today } from "@/components/erp/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDb, mutate, uid } from "@/lib/erp/store";
import type { Design, BomItem, Unit } from "@/lib/erp/types";

export const Route = createFileRoute("/designs")({
  head: () => ({ meta: [{ title: "Bag Designs & BOM — Hanilux ERP Staging" }, { name: "description", content: "Bag design recipes and bill of materials." }] }),
  component: Page,
});

const units: Unit[] = ["piece", "inch", "meter", "gram", "kg", "bundle", "packet"];
const emptyDesign = { code: "", name: "", color: "", price: 0, active: true };

function Page() {
  const db = useDb();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(db.designs[0]?.id ?? null);
  const [designOpen, setDesignOpen] = useState(false);
  const [bomOpen, setBomOpen] = useState(false);
  const [editing, setEditing] = useState<Design | null>(null);
  const [bomMaterial, setBomMaterial] = useState("");
  const [bomQty, setBomQty] = useState("1");
  const [bomUnit, setBomUnit] = useState<Unit>("piece");
  const [bomWaste, setBomWaste] = useState("0");
  const [bomNote, setBomNote] = useState("");

  const activeDesigns = db.designs.filter((d) => d.active);
  const shown = useMemo(() => db.designs.filter((d) => {
    const q = query.trim().toLowerCase();
    return !q || [d.name, d.code, d.color].some((v) => v.toLowerCase().includes(q));
  }), [db.designs, query]);
  const selected = db.designs.find((d) => d.id === selectedId) ?? shown[0] ?? null;
  const materialById = (id: string) => db.materials.find((m) => m.id === id);
  const totalBomLines = db.designs.reduce((sum, d) => sum + d.bom.length, 0);

  const saveDesign = (v: Values) => {
    const code = String(v.code).trim();
    const name = String(v.name).trim();
    if (!code || !name) return "Design code and name are required.";
    if (db.designs.some((d) => d.code.toLowerCase() === code.toLowerCase() && d.id !== editing?.id)) return "This design code already exists.";
    if (editing) {
      mutate("Designs", "Updated " + code, (d) => ({ ...d, designs: d.designs.map((x) => x.id === editing.id ? { ...x, code, name, color: String(v.color), price: Number(v.price), active: Boolean(v.active) } : x) }));
      saved("Design updated");
    } else {
      const design: Design = { id: uid("design"), code, name, color: String(v.color), price: Number(v.price), active: Boolean(v.active), bom: [] };
      mutate("Designs", "Created " + code, (d) => ({ ...d, designs: [design, ...d.designs] }));
      setSelectedId(design.id);
      saved("Design created");
    }
    setEditing(null);
  };

  const addBom = () => {
    if (!selected) return;
    const qty = Number(bomQty);
    const waste = Number(bomWaste);
    if (!bomMaterial || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(waste) || waste < 0) return;
    const line: BomItem = { materialId: bomMaterial, qty, unit: bomUnit, wastagePct: waste };
    mutate("Bag Design BOM", "Added " + (materialById(bomMaterial)?.name ?? "material") + " to " + selected.code, (d) => ({ ...d, designs: d.designs.map((x) => x.id === selected.id ? { ...x, bom: [...x.bom, line] } : x) }));
    setBomOpen(false); setBomMaterial(""); setBomQty("1"); setBomUnit("piece"); setBomWaste("0"); setBomNote("");
    saved("BOM item added");
  };

  const removeBom = (index: number) => {
    if (!selected) return;
    mutate("Bag Design BOM", "Removed BOM line from " + selected.code, (d) => ({ ...d, designs: d.designs.map((x) => x.id === selected.id ? { ...x, bom: x.bom.filter((_, i) => i !== index) } : x) }));
    saved("BOM item removed");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Bag Designs & BOM"
        subtitle="हर बैग की recipe: कौन-सा material कितना लगेगा, किस unit में लगेगा और कितनी wastage होगी।"
        actions={<Button onClick={() => { setEditing(null); setDesignOpen(true); }}><Plus className="mr-2 h-4 w-4" />New bag design</Button>}
      />
      <WarningBox title="Staging demo only — live Supabase records are not connected to this screen yet.">
        इस पेज पर बदलाव अभी इसी browser के demo data में सेव होंगे। असली database या production stock में कोई बदलाव नहीं होगा।
      </WarningBox>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total designs" value={db.designs.length} hint="All saved design recipes" icon={<Scissors className="h-4 w-4" />} />
        <StatCard label="Active designs" value={activeDesigns.length} hint="Available for production" icon={<Package className="h-4 w-4" />} />
        <StatCard label="BOM lines" value={totalBomLines} hint="Material rows across designs" icon={<Pencil className="h-4 w-4" />} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.5fr)]">
        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Design list</CardTitle>
            <div className="relative pt-2"><Search className="absolute left-3 top-4 h-4 w-4 text-muted-foreground" /><Input className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, code, color..." /></div>
          </CardHeader>
          <CardContent className="space-y-2">
            {shown.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No design found.</p>}
            {shown.map((d) => (
              <button key={d.id} type="button" onClick={() => setSelectedId(d.id)} className={`w-full rounded-lg border p-3 text-left transition-colors ${selected?.id === d.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}>
                <div className="flex items-start justify-between gap-2"><span className="font-medium">{d.name}</span><StatusBadge value={d.active ? "active" : "inactive"} /></div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>{d.code}</span><span>·</span><span>{d.color || "No color"}</span><span>·</span><span>{d.bom.length} materials</span></div>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          {selected ? <>
            <CardHeader className="gap-3 border-b sm:flex-row sm:items-start sm:justify-between">
              <div><CardTitle className="text-lg">{selected.name}</CardTitle><p className="mt-1 text-sm text-muted-foreground">{selected.code} · {selected.color || "Color not set"} · ₹{selected.price}</p></div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditing(selected); setDesignOpen(true); }}><Pencil className="mr-1.5 h-4 w-4" />Edit</Button>
                <Button size="sm" onClick={() => setBomOpen(true)}><Plus className="mr-1.5 h-4 w-4" />Add material</Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex items-center justify-between gap-2"><div><h3 className="font-semibold">Bill of Materials / Recipe</h3><p className="text-xs text-muted-foreground">Quantity required to make one bag</p></div><Badge variant="secondary">{selected.bom.length} lines</Badge></div>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="bg-muted/50 text-xs text-muted-foreground"><tr><th className="px-3 py-2 text-left">Material</th><th className="px-3 py-2 text-right">Qty / bag</th><th className="px-3 py-2 text-left">Unit</th><th className="px-3 py-2 text-right">Wastage</th><th className="px-3 py-2 text-right">For 100 bags</th><th className="px-3 py-2"></th></tr></thead>
                  <tbody>
                    {selected.bom.map((line, i) => {
                      const material = materialById(line.materialId);
                      const required = line.qty * (1 + line.wastagePct / 100) * 100;
                      return <tr key={line.materialId + "-" + i} className="border-t">
                        <td className="px-3 py-2.5"><div className="font-medium">{material?.name ?? "Unknown material"}</div><div className="text-xs text-muted-foreground">{material?.category ?? ""}</div></td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{line.qty}</td><td className="px-3 py-2.5">{line.unit}</td><td className="px-3 py-2.5 text-right">{line.wastagePct}%</td><td className="px-3 py-2.5 text-right font-medium tabular-nums">{Number(required.toFixed(3))} {line.unit}</td>
                        <td className="px-3 py-2.5 text-right"><ConfirmButton title="Remove this BOM item?" description="This removes the line from this local demo recipe only." onConfirm={() => removeBom(i)} variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></ConfirmButton></td>
                      </tr>;
                    })}
                    {selected.bom.length === 0 && <tr><td colSpan={6} className="px-3 py-10 text-center text-muted-foreground">No recipe items yet. Add the materials required for one bag.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">Planning helper: “For 100 bags” includes the wastage percentage. Unit conversions and actual stock deduction are not enabled on this screen yet.</div>
            </CardContent>
          </> : <CardContent className="py-16 text-center text-muted-foreground">Select a bag design to view its recipe.</CardContent>}
        </Card>
      </div>

      <FormDialog
        open={designOpen}
        onOpenChange={setDesignOpen}
        title={editing ? "Edit bag design" : "Create bag design"}
        description="Design code must be unique. You can add the material recipe after saving."
        fields={[
          { key: "code", label: "Design code / SKU", type: "text", required: true, half: true },
          { key: "name", label: "Design name", type: "text", required: true, half: true },
          { key: "color", label: "Color", type: "text", half: true },
          { key: "price", label: "Selling price (₹)", type: "number", nonNegative: true, half: true },
          { key: "active", label: "Active design", type: "switch" },
        ]}
        initial={editing ? { code: editing.code, name: editing.name, color: editing.color, price: editing.price, active: editing.active } : emptyDesign}
        onSubmit={saveDesign}
        submitLabel="Save design"
      />

      <Dialog open={bomOpen} onOpenChange={setBomOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add material to recipe</DialogTitle><DialogDescription>{selected?.name ?? "Selected design"} — quantity required for one bag.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Material</Label><Select value={bomMaterial} onValueChange={setBomMaterial}><SelectTrigger><SelectValue placeholder="Choose material" /></SelectTrigger><SelectContent>{db.materials.filter((m) => m.active).map((m) => <SelectItem key={m.id} value={m.id}>{m.name} ({m.baseUnit})</SelectItem>)}</SelectContent></Select></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Quantity per bag</Label><Input type="number" min="0.001" step="any" value={bomQty} onChange={(e) => setBomQty(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Unit</Label><Select value={bomUnit} onValueChange={(v) => setBomUnit(v as Unit)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{units.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1.5"><Label>Wastage %</Label><Input type="number" min="0" step="any" value={bomWaste} onChange={(e) => setBomWaste(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>For 100 bags</Label><div className="flex h-10 items-center rounded-md border bg-muted px-3 text-sm">{(Math.max(0, Number(bomQty) || 0) * (1 + Math.max(0, Number(bomWaste) || 0) / 100) * 100).toFixed(2)} {bomUnit}</div></div>
            </div>
            <div className="space-y-1.5"><Label>Note (optional)</Label><Input value={bomNote} onChange={(e) => setBomNote(e.target.value)} placeholder="e.g. black chain, front side" /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setBomOpen(false)}>Cancel</Button><Button onClick={addBom} disabled={!bomMaterial || !(Number(bomQty) > 0) || Number(bomWaste) < 0}>Add to recipe</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

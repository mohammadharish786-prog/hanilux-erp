import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, RefreshCw, LogOut, Search, Package, Layers3, Plus, Pencil, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  configReady, readSession, signIn, signOut, checkSession, getRows, writeRows, type Session,
} from "@/lib/supabase-client";

type Design = {
  id: string;
  company_id: string;
  design_code: string;
  name: string;
  category: string | null;
  size_label: string | null;
  description: string | null;
  is_active: boolean;
};
type Membership = { company_id: string; role: string };
type Material = {
  id: string;
  name: string;
  category: string | null;
  variant: string | null;
  color: string | null;
  base_unit: string;
  purchase_unit: string | null;
  conversion_to_base: number | null;
};
type Bom = {
  id: string;
  design_id: string;
  material_id: string;
  quantity_per_bag: number;
  unit: string;
  wastage_percent: number;
  notes: string | null;
};
type DesignForm = {
  design_code: string;
  name: string;
  category: string;
  size_label: string;
  description: string;
  is_active: boolean;
};
type BomForm = {
  material_id: string;
  quantity_per_bag: string;
  unit: string;
  wastage_percent: string;
  notes: string;
};

const emptyDesign: DesignForm = {
  design_code: "",
  name: "",
  category: "Handbag",
  size_label: "",
  description: "",
  is_active: true,
};

export const Route = createFileRoute("/designs")({
  head: () => ({
    meta: [
      { title: "Bag Designs & BOM — Hanilux ERP" },
      { name: "description", content: "Manage existing Hanilux bag designs and material recipes." },
    ],
  }),
  component: Page,
});

function Page() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [designs, setDesigns] = useState<Design[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [bom, setBom] = useState<Bom[]>([]);
  const [selected, setSelected] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [designDialog, setDesignDialog] = useState(false);
  const [editingDesign, setEditingDesign] = useState<Design | null>(null);
  const [designForm, setDesignForm] = useState<DesignForm>(emptyDesign);
  const [bomDialog, setBomDialog] = useState(false);
  const [editingBom, setEditingBom] = useState<Bom | null>(null);
  const [bomForm, setBomForm] = useState<BomForm>({
    material_id: "", quantity_per_bag: "1", unit: "", wastage_percent: "0", notes: "",
  });

  const materialMap = useMemo(() => new Map(materials.map((m) => [m.id, m])), [materials]);
  const current = designs.find((d) => d.id === selected) ?? null;
  const filtered = designs.filter((d) =>
    (d.name + " " + d.design_code + " " + (d.category || "") + " " + (d.size_label || ""))
      .toLowerCase().includes(search.toLowerCase()),
  );

  useEffect(() => {
    const saved = readSession();
    if (saved) {
      checkSession(saved.access_token)
        .then(() => setSession(saved))
        .catch(() => {
          signOut();
          setError("Your ERP session has expired. Please sign in again.");
        });
    }
  }, []);

  async function loadBom(designId: string, token: string) {
    const rows = await getRows<Bom>(
      "bom_items",
      "select=id,design_id,material_id,quantity_per_bag,unit,wastage_percent,notes&design_id=eq." +
        encodeURIComponent(designId) + "&order=id.asc",
      token,
    );
    setBom(rows);
  }

  async function loadData(activeSession: Session) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const [memberships, designRows, materialRows] = await Promise.all([
        getRows<Membership>(
          "company_members",
          "select=company_id,role&user_id=eq." + encodeURIComponent(activeSession.user.id),
          activeSession.access_token,
        ),
        getRows<Design>(
          "bag_designs",
          "select=id,company_id,design_code,name,category,size_label,description,is_active&order=design_code.asc",
          activeSession.access_token,
        ),
        getRows<Material>(
          "materials",
          "select=id,name,category,variant,color,base_unit,purchase_unit,conversion_to_base&is_active=eq.true&order=name.asc",
          activeSession.access_token,
        ),
      ]);
      const membership = memberships[0];
      if (!membership?.company_id) {
        throw new Error("This login has no company access in Hanilux ERP. Please check the ERP account permissions.");
      }
      setCompanyId(membership.company_id);
      setDesigns(designRows);
      setMaterials(materialRows);
      const nextSelected = designRows.some((d) => d.id === selected)
        ? selected
        : (designRows[0]?.id ?? "");
      setSelected(nextSelected);
      if (nextSelected) await loadBom(nextSelected, activeSession.access_token);
      else setBom([]);
      setLoaded(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load Bag Designs from the ERP database.");
    } finally {
      setBusy(false);
    }
  }

  async function chooseDesign(id: string) {
    setSelected(id);
    if (!session) return;
    setBusy(true);
    setError("");
    try {
      await loadBom(id, session.access_token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this design recipe.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (session && !loaded) void loadData(session);
  }, [session, loaded]);

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const activeSession = await signIn(email.trim(), password);
      setSession(activeSession);
      setLoaded(false);
      setPassword("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  function openNewDesign() {
    setEditingDesign(null);
    setDesignForm(emptyDesign);
    setError("");
    setDesignDialog(true);
  }

  function openEditDesign(design: Design) {
    setEditingDesign(design);
    setDesignForm({
      design_code: design.design_code,
      name: design.name,
      category: design.category || "",
      size_label: design.size_label || "",
      description: design.description || "",
      is_active: design.is_active,
    });
    setError("");
    setDesignDialog(true);
  }

  async function saveDesign() {
    if (!session || !companyId) return;
    const designCode = designForm.design_code.trim();
    const name = designForm.name.trim();
    if (!designCode || !name) {
      setError("Design code and design name are required.");
      return;
    }
    if (designs.some((d) => d.design_code.toLowerCase() === designCode.toLowerCase() && d.id !== editingDesign?.id)) {
      setError("This design code already exists. Please use a unique code.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        design_code: designCode,
        name,
        category: designForm.category.trim() || null,
        size_label: designForm.size_label.trim() || null,
        description: designForm.description.trim() || null,
        is_active: designForm.is_active,
      };
      if (editingDesign) {
        await writeRows<Design>(
          "bag_designs", "PATCH", session.access_token, payload,
          "id=eq." + encodeURIComponent(editingDesign.id),
        );
        setNotice("Bag design updated in the Hanilux database.");
      } else {
        await writeRows<Design>(
          "bag_designs", "POST", session.access_token,
          { ...payload, company_id: companyId },
        );
        setNotice("New bag design saved in the Hanilux database.");
      }
      setDesignDialog(false);
      setLoaded(false);
      await loadData(session);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the bag design.");
    } finally {
      setBusy(false);
    }
  }

  function allowedUnits(material: Material | undefined) {
    if (!material) return [];
    const units = [material.base_unit];
    if (
      material.purchase_unit &&
      material.purchase_unit !== material.base_unit &&
      Number(material.conversion_to_base) > 0
    ) units.push(material.purchase_unit);
    return Array.from(new Set(units));
  }

  function openNewBom() {
    if (!current) return;
    const first = materials[0];
    setEditingBom(null);
    setBomForm({
      material_id: first?.id || "",
      quantity_per_bag: "1",
      unit: first?.base_unit || "",
      wastage_percent: "0",
      notes: "",
    });
    setError("");
    setBomDialog(true);
  }

  function openEditBom(line: Bom) {
    const material = materialMap.get(line.material_id);
    if (!material || !allowedUnits(material).includes(line.unit)) {
      setError("This saved recipe line has a unit mismatch. Do not edit it until its conversion is confirmed.");
      return;
    }
    setEditingBom(line);
    setBomForm({
      material_id: line.material_id,
      quantity_per_bag: String(line.quantity_per_bag),
      unit: line.unit,
      wastage_percent: String(line.wastage_percent),
      notes: line.notes || "",
    });
    setError("");
    setBomDialog(true);
  }

  async function saveBom() {
    if (!session || !current) return;
    const material = materialMap.get(bomForm.material_id);
    const quantity = Number(bomForm.quantity_per_bag);
    const wastage = Number(bomForm.wastage_percent);
    if (!material) {
      setError("Please select a material.");
      return;
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError("Quantity per bag must be greater than zero.");
      return;
    }
    if (!Number.isFinite(wastage) || wastage < 0) {
      setError("Wastage must be zero or greater.");
      return;
    }
    if (!allowedUnits(material).includes(bomForm.unit)) {
      setError("This unit has no confirmed conversion to the material's stock unit. Choose a supported unit.");
      return;
    }
    if (bom.some((line) => line.material_id === material.id && line.id !== editingBom?.id)) {
      setError("This material is already listed in this design's recipe. Edit the existing line instead.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        design_id: current.id,
        material_id: material.id,
        quantity_per_bag: quantity,
        unit: bomForm.unit,
        wastage_percent: wastage,
        notes: bomForm.notes.trim() || null,
      };
      if (editingBom) {
        await writeRows<Bom>(
          "bom_items", "PATCH", session.access_token, payload,
          "id=eq." + encodeURIComponent(editingBom.id),
        );
        setNotice("Recipe line updated in the Hanilux database.");
      } else {
        await writeRows<Bom>("bom_items", "POST", session.access_token, payload);
        setNotice("Material added to the saved bag recipe.");
      }
      setBomDialog(false);
      await loadBom(current.id, session.access_token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this recipe line.");
    } finally {
      setBusy(false);
    }
  }

  async function removeBom(line: Bom) {
    if (!session) return;
    const material = materialMap.get(line.material_id);
    if (!window.confirm("Remove " + (material?.name || "this material") + " from " + (current?.name || "this recipe") + "? This deletes only this recipe line, not the material or stock history.")) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await writeRows<Bom>(
        "bom_items", "DELETE", session.access_token, undefined,
        "id=eq." + encodeURIComponent(line.id),
      );
      setNotice("Recipe line removed. Material master and stock history were not changed.");
      if (current) await loadBom(current.id, session.access_token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove this recipe line.");
    } finally {
      setBusy(false);
    }
  }

  if (!configReady()) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <Card>
          <CardHeader><CardTitle>ERP connection not configured</CardTitle></CardHeader>
          <CardContent>The preview environment is missing its Supabase connection settings. No data has been changed.</CardContent>
        </Card>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md space-y-5 py-10">
        <div>
          <h1 className="text-3xl font-semibold">Hanilux ERP</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in with your existing ERP account to manage Bag Designs and recipes.</p>
        </div>
        <Card>
          <CardHeader><CardTitle>ERP Login</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submitLogin} className="space-y-4">
              <div className="space-y-2"><Label>Email</Label><Input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              <div className="space-y-2"><Label>Password</Label><Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-xs text-muted-foreground">Access is controlled by the existing Supabase account and row-level security policies.</p>
      </div>
    );
  }

  const selectedMaterial = materialMap.get(bomForm.material_id);
  const currentBomIssues = bom.filter((line) => {
    const material = materialMap.get(line.material_id);
    return !material || !allowedUnits(material).includes(line.unit);
  }).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Bag Designs & BOM</h1>
          <p className="mt-1 text-sm text-muted-foreground">Hanilux live database · changes are saved only when you press Save.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={openNewDesign} disabled={busy}><Plus className="mr-2 h-4 w-4" />New design</Button>
          <Button variant="outline" onClick={() => loadData(session)} disabled={busy}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button>
          <Button variant="outline" onClick={() => { signOut(); setSession(null); setDesigns([]); setBom([]); setLoaded(false); }} disabled={busy}><LogOut className="mr-2 h-4 w-4" />Sign out</Button>
        </div>
      </div>

      <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm">
        <strong>Live database notice:</strong> this page reads and writes the existing Hanilux records using your signed-in account. Saving a design or recipe changes the real ERP data. Existing stock movements and payment records are not modified here.
      </div>

      {error && <div className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
      {notice && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-700">{notice}</div>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><Layers3 className="h-8 w-8 text-primary" /><div><div className="text-2xl font-semibold">{designs.length}</div><div className="text-xs text-muted-foreground">Saved designs</div></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Package className="h-8 w-8 text-primary" /><div><div className="text-2xl font-semibold">{materials.length}</div><div className="text-xs text-muted-foreground">Active materials</div></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><Layers3 className="h-8 w-8 text-primary" /><div><div className="text-2xl font-semibold">{bom.length}</div><div className="text-xs text-muted-foreground">Recipe lines for selected design</div></div></CardContent></Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.5fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Design list</CardTitle>
            <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search design…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          </CardHeader>
          <CardContent className="space-y-2">
            {filtered.map((design) => (
              <button key={design.id} type="button" onClick={() => chooseDesign(design.id)} className={"w-full rounded-lg border p-3 text-left transition " + (selected === design.id ? "border-primary bg-primary/5" : "hover:bg-muted/50")}>
                <div className="flex items-center justify-between gap-2"><span className="font-medium">{design.name}</span><Badge variant="outline">{design.design_code}</Badge></div>
                <p className="mt-1 text-xs text-muted-foreground">{[design.category, design.size_label].filter(Boolean).join(" · ") || "No category/size specified"}</p>
              </button>
            ))}
            {!filtered.length && <p className="py-6 text-center text-sm text-muted-foreground">No designs found.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="text-lg">{current ? current.name : "Select a design"}</CardTitle>
              <p className="text-sm text-muted-foreground">{current ? [current.design_code, current.category, current.size_label].filter(Boolean).join(" · ") : "Choose a design to view its recipe."}</p>
            </div>
            {current && <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => openEditDesign(current)} disabled={busy}><Pencil className="mr-1.5 h-4 w-4" />Edit design</Button>
              <Button size="sm" onClick={openNewBom} disabled={busy}><Plus className="mr-1.5 h-4 w-4" />Add material</Button>
            </div>}
          </CardHeader>
          <CardContent>
            {current && <div className="mb-3 flex flex-wrap gap-2 text-xs">
              <Badge variant={current.is_active ? "default" : "secondary"}>{current.is_active ? "Active" : "Inactive"}</Badge>
              {current.description && <span className="text-muted-foreground">{current.description}</span>}
            </div>}
            {currentBomIssues > 0 && <div className="mb-3 rounded-md border border-amber-500/40 bg-amber-500/5 p-3 text-sm text-amber-800">{currentBomIssues} recipe line(s) have a unit mismatch. They are shown for review and cannot be edited or used for stock deduction until the conversion is confirmed.</div>}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2 pr-3">Material</th><th className="py-2 pr-3">Qty / bag</th><th className="py-2 pr-3">Unit</th><th className="py-2 pr-3">Wastage</th><th className="py-2 pr-3">Notes / status</th><th className="py-2">Actions</th></tr></thead>
                <tbody>
                  {bom.map((line) => {
                    const material = materialMap.get(line.material_id);
                    const valid = Boolean(material && allowedUnits(material).includes(line.unit));
                    return (
                      <tr key={line.id} className="border-b last:border-0">
                        <td className="py-3 pr-3"><div className="font-medium">{material?.name || "Unknown material"}</div><div className="text-xs text-muted-foreground">{[material?.color, material?.category, material?.variant].filter(Boolean).join(" · ")}</div></td>
                        <td className="py-3 pr-3 tabular-nums">{line.quantity_per_bag}</td>
                        <td className="py-3 pr-3">{line.unit}</td>
                        <td className="py-3 pr-3 tabular-nums">{line.wastage_percent}%</td>
                        <td className="py-3 pr-3 text-muted-foreground">{valid ? (line.notes || "—") : <Badge variant="destructive">Unit needs review</Badge>}</td>
                        <td className="py-3"><div className="flex gap-1">{valid ? <>
                          <Button size="icon" variant="ghost" onClick={() => openEditBom(line)} disabled={busy} aria-label="Edit recipe line"><Pencil className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => void removeBom(line)} disabled={busy} aria-label="Remove recipe line"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </> : <span className="text-xs text-muted-foreground">Protected</span>}</div></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {current && !bom.length && <p className="py-8 text-center text-sm text-muted-foreground">No recipe items saved for this design.</p>}
            </div>
            {busy && <p className="mt-3 text-xs text-muted-foreground">Loading / saving…</p>}
          </CardContent>
        </Card>
      </div>

      <Dialog open={designDialog} onOpenChange={setDesignDialog}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingDesign ? "Edit bag design" : "Add bag design"}</DialogTitle>
            <DialogDescription>Details are saved to the existing Hanilux company. No stock or payment records are changed.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Design code / SKU *</Label><Input value={designForm.design_code} onChange={(e) => setDesignForm({ ...designForm, design_code: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Design name *</Label><Input value={designForm.name} onChange={(e) => setDesignForm({ ...designForm, name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Category</Label><Input value={designForm.category} onChange={(e) => setDesignForm({ ...designForm, category: e.target.value })} placeholder="Handbag" /></div>
            <div className="space-y-1.5"><Label>Size</Label><Input value={designForm.size_label} onChange={(e) => setDesignForm({ ...designForm, size_label: e.target.value })} placeholder="e.g. 11 inch" /></div>
            <div className="space-y-1.5 sm:col-span-2"><Label>Description</Label><Input value={designForm.description} onChange={(e) => setDesignForm({ ...designForm, description: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={designForm.is_active} onChange={(e) => setDesignForm({ ...designForm, is_active: e.target.checked })} />Active design</label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDesignDialog(false)} disabled={busy}>Cancel</Button>
            <Button onClick={() => void saveDesign()} disabled={busy || !designForm.design_code.trim() || !designForm.name.trim()}><Save className="mr-2 h-4 w-4" />{busy ? "Saving…" : "Save design"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bomDialog} onOpenChange={setBomDialog}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingBom ? "Edit recipe material" : "Add material to recipe"}</DialogTitle>
            <DialogDescription>{current?.name || "Selected design"} — enter the quantity needed for one bag.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Material *</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={bomForm.material_id}
                disabled={Boolean(editingBom)}
                onChange={(e) => {
                  const material = materialMap.get(e.target.value);
                  setBomForm({ ...bomForm, material_id: e.target.value, unit: material?.base_unit || "" });
                }}
              >
                {materials.map((m) => <option key={m.id} value={m.id}>{m.name}{m.color ? " · " + m.color : ""} (stock: {m.base_unit})</option>)}
              </select>
              {selectedMaterial && <p className="text-xs text-muted-foreground">Stock unit: {selectedMaterial.base_unit} · Purchase unit: {selectedMaterial.purchase_unit || "not set"} · Purchase conversion: {selectedMaterial.conversion_to_base ?? "not set"}</p>}
            </div>
            <div className="space-y-1.5"><Label>Quantity per bag *</Label><Input type="number" min="0.0001" step="any" value={bomForm.quantity_per_bag} onChange={(e) => setBomForm({ ...bomForm, quantity_per_bag: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Unit *</Label><select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={bomForm.unit} onChange={(e) => setBomForm({ ...bomForm, unit: e.target.value })}>{allowedUnits(selectedMaterial).map((u) => <option key={u} value={u}>{u}</option>)}</select></div>
            <div className="space-y-1.5"><Label>Wastage %</Label><Input type="number" min="0" step="any" value={bomForm.wastage_percent} onChange={(e) => setBomForm({ ...bomForm, wastage_percent: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Note</Label><Input value={bomForm.notes} onChange={(e) => setBomForm({ ...bomForm, notes: e.target.value })} placeholder="Optional" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBomDialog(false)} disabled={busy}>Cancel</Button>
            <Button onClick={() => void saveBom()} disabled={busy || !bomForm.material_id || !(Number(bomForm.quantity_per_bag) > 0) || !allowedUnits(selectedMaterial).includes(bomForm.unit)}><Save className="mr-2 h-4 w-4" />{busy ? "Saving…" : "Save recipe line"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

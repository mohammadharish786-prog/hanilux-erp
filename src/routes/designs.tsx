import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, RefreshCw, LogOut, Search, Package, Layers3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { configReady, readSession, signIn, signOut, checkSession, getRows, type Session } from "@/lib/supabase-client";

type Design = { id: string; design_code: string; name: string; category: string | null; size_label: string | null; description: string | null; is_active: boolean };
type Material = { id: string; name: string; category: string | null; color: string | null; base_unit: string; purchase_unit: string; conversion_to_base: number | null };
type Bom = { id: string; design_id: string; material_id: string; quantity_per_bag: number; unit: string; wastage_percent: number; notes: string | null };
export const Route = createFileRoute("/designs")({ head: () => ({ meta: [{ title: "Designs & BOM — Hanilux ERP" }, { name: "description", content: "Live designs and bill of materials from Hanilux Supabase." }] }), component: Page });

function Page() {
 const [session,setSession] = useState<Session|null>(null);
 const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
 const [designs,setDesigns] = useState<Design[]>([]); const [materials,setMaterials] = useState<Material[]>([]); const [bom,setBom] = useState<Bom[]>([]);
 const [selected,setSelected] = useState(""); const [search,setSearch] = useState(""); const [busy,setBusy] = useState(false); const [error,setError] = useState(""); const [loaded,setLoaded] = useState(false);
 const materialMap = useMemo(()=>new Map(materials.map(m=>[m.id,m])),[materials]);
 useEffect(()=>{ const s=readSession(); if(s) { checkSession(s.access_token).then(()=>setSession(s)).catch(()=>{signOut();setError("Session expired. Please sign in again.");}); } },[]);
 async function loadData(s:Session) {
   setBusy(true);setError("");
   try {
    const [d,m]=await Promise.all([
      getRows<Design>("bag_designs","select=id,design_code,name,category,size_label,description,is_active&order=design_code.asc",s.access_token),
      getRows<Material>("materials","select=id,name,category,color,base_unit,purchase_unit,conversion_to_base&is_active=eq.true&order=name.asc",s.access_token)
    ]);
    setDesigns(d);setMaterials(m);setLoaded(true);
    const active=d.find(x=>x.id===selected) || d[0]; setSelected(active?.id || "");
    if(active) setBom(await getRows<Bom>("bom_items","select=id,design_id,material_id,quantity_per_bag,unit,wastage_percent,notes&design_id=eq."+active.id+"&order=id.asc",s.access_token));
    else setBom([]);
   } catch(e) { setError(e instanceof Error?e.message:"Could not load ERP data."); }
   finally { setBusy(false); }
 }
 async function chooseDesign(id:string) {
  setSelected(id); if(!session) return; setBusy(true);setError("");
  try { setBom(await getRows<Bom>("bom_items","select=id,design_id,material_id,quantity_per_bag,unit,wastage_percent,notes&design_id=eq."+id+"&order=id.asc",session.access_token)); }
  catch(e){setError(e instanceof Error?e.message:"Could not load BOM.");} finally{setBusy(false);}
 }
 useEffect(()=>{ if(session && !loaded) void loadData(session); },[session,loaded]);
 async function submit(e:React.FormEvent) { e.preventDefault();setBusy(true);setError("");try{const s=await signIn(email.trim(),password);setSession(s);setLoaded(false);setPassword("");}catch(e){setError(e instanceof Error?e.message:"Sign in failed.");}finally{setBusy(false);} }
 const filtered=designs.filter(d=>(d.name+" "+d.design_code+" "+(d.category||"")).toLowerCase().includes(search.toLowerCase()));
 if(!configReady()) return <div className="mx-auto max-w-2xl p-6"><Card><CardHeader><CardTitle>Supabase configuration missing</CardTitle></CardHeader><CardContent>Preview environment variables are not available yet. Trigger a fresh Preview deployment after setting them.</CardContent></Card></div>;
 if(!session) return <div className="mx-auto max-w-md space-y-5 py-10"><div><h1 className="text-3xl font-semibold">Hanilux ERP</h1><p className="mt-2 text-sm text-muted-foreground">Sign in to view your live Designs and BOM records.</p></div><Card><CardHeader><CardTitle>ERP Login</CardTitle></CardHeader><CardContent><form onSubmit={submit} className="space-y-4"><div className="space-y-2"><Label>Email</Label><Input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></div><div className="space-y-2"><Label>Password</Label><Input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></div>{error&&<p className="text-sm text-destructive">{error}</p>}<Button className="w-full" disabled={busy}>{busy?"Signing in…":"Sign in"}</Button></form></CardContent></Card><p className="text-xs text-muted-foreground">Access is controlled by the existing Supabase account and database security policies.</p></div>;
 const current=designs.find(d=>d.id===selected);
 return <div className="space-y-6">
  <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-3xl font-semibold">Bag Designs & BOM</h1><p className="mt-1 text-sm text-muted-foreground">Live database records · read-only preview</p></div><div className="flex gap-2"><Button variant="outline" onClick={()=>loadData(session)} disabled={busy}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button><Button variant="outline" onClick={()=>{signOut();setSession(null);setDesigns([]);setBom([]);setLoaded(false);}}><LogOut className="mr-2 h-4 w-4"/>Sign out</Button></div></div>
  {error&&<div className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="h-4 w-4 shrink-0"/>{error}</div>}
  <div className="grid gap-4 sm:grid-cols-3"><Card><CardContent className="flex items-center gap-3 p-4"><Layers3 className="h-8 w-8 text-primary"/><div><div className="text-2xl font-semibold">{designs.length}</div><div className="text-xs text-muted-foreground">Designs loaded</div></div></CardContent></Card><Card><CardContent className="flex items-center gap-3 p-4"><Package className="h-8 w-8 text-primary"/><div><div className="text-2xl font-semibold">{materials.length}</div><div className="text-xs text-muted-foreground">Active materials</div></div></CardContent></Card><Card><CardContent className="flex items-center gap-3 p-4"><Layers3 className="h-8 w-8 text-primary"/><div><div className="text-2xl font-semibold">{bom.length}</div><div className="text-xs text-muted-foreground">BOM items for selected design</div></div></CardContent></Card></div>
  <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.5fr)]">
   <Card><CardHeader><CardTitle className="text-lg">Design list</CardTitle><div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"/><Input className="pl-9" placeholder="Search design…" value={search} onChange={e=>setSearch(e.target.value)}/></div></CardHeader><CardContent className="space-y-2">{filtered.map(d=><button key={d.id} onClick={()=>chooseDesign(d.id)} className={"w-full rounded-lg border p-3 text-left transition "+(selected===d.id?"border-primary bg-primary/5":"hover:bg-muted/50")}><div className="flex items-center justify-between gap-2"><span className="font-medium">{d.name}</span><Badge variant="outline">{d.design_code}</Badge></div><p className="mt-1 text-xs text-muted-foreground">{[d.category,d.size_label].filter(Boolean).join(" · ")||"No category/size specified"}</p></button>)}{!filtered.length&&<p className="py-6 text-center text-sm text-muted-foreground">No designs found.</p>}</CardContent></Card>
   <Card><CardHeader><CardTitle className="text-lg">{current?current.name:"Select a design"}</CardTitle><p className="text-sm text-muted-foreground">{current?[current.design_code,current.category,current.size_label].filter(Boolean).join(" · "):"Choose a design to view its recipe."}</p></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2 pr-3">Material</th><th className="py-2 pr-3">Quantity / bag</th><th className="py-2 pr-3">Wastage</th><th className="py-2">Notes</th></tr></thead><tbody>{bom.map(b=>{const m=materialMap.get(b.material_id);return <tr key={b.id} className="border-b last:border-0"><td className="py-3 pr-3"><div className="font-medium">{m?.name||"Unknown material"}</div><div className="text-xs text-muted-foreground">{[m?.color,m?.category].filter(Boolean).join(" · ")}</div></td><td className="py-3 pr-3 tabular-nums">{b.quantity_per_bag} {b.unit}</td><td className="py-3 pr-3 tabular-nums">{b.wastage_percent}%</td><td className="py-3 text-muted-foreground">{b.notes||"—"}</td></tr>})}</tbody></table>{current&&!bom.length&&<p className="py-8 text-center text-sm text-muted-foreground">No BOM items saved for this design.</p>}</div>{busy&&<p className="mt-3 text-xs text-muted-foreground">Loading records…</p>}</CardContent></Card>
  </div>
  <p className="text-xs text-muted-foreground">This screen currently reads the existing database only. No records are edited, added, or deleted here.</p>
 </div>;
}
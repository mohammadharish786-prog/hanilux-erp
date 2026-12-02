// Pure business rules. No UI, no storage — safe to reuse when a real backend is connected.
import type { Db, Design, LocationId, Material, Unit, StockMovement, ConversionRule } from "./types";
import { LOCATIONS } from "./types";

export type ConvertResult = { ok: true; value: number } | { ok: false; reason: string };

function findRule(rules: ConversionRule[], materialId: string, from: Unit, to: Unit) {
  const scoped = rules.filter((r) => r.materialId === materialId);
  const generic = rules.filter((r) => r.materialId === "");
  for (const set of [scoped, generic]) {
    const direct = set.find((r) => r.fromUnit === from && r.toUnit === to);
    if (direct) return { rule: direct, inverse: false };
    const inv = set.find((r) => r.fromUnit === to && r.toUnit === from);
    if (inv) return { rule: inv, inverse: true };
  }
  return null;
}

/** Converts qty of a material between units. Never guesses: unknown or unconfirmed ratios fail. */
export function convert(db: Pick<Db, "conversions" | "materials">, materialId: string, qty: number, from: Unit, to: Unit): ConvertResult {
  if (from === to) return { ok: true, value: qty };
  const found = findRule(db.conversions, materialId, from, to);
  if (found) {
    const { rule, inverse } = found;
    if (rule.status !== "confirmed" || rule.factor == null || rule.factor <= 0)
      return { ok: false, reason: `${from} → ${to} conversion needs confirmation` };
    return { ok: true, value: inverse ? qty / rule.factor : qty * rule.factor };
  }
  const mat = db.materials.find((x) => x.id === materialId);
  if (mat && mat.conversionRatio != null && mat.conversionRatio > 0) {
    if (from === mat.purchaseUnit && to === mat.baseUnit) return { ok: true, value: qty * mat.conversionRatio };
    if (from === mat.baseUnit && to === mat.purchaseUnit) return { ok: true, value: qty / mat.conversionRatio };
  }
  return { ok: false, reason: `No rule for ${from} → ${to}` };
}

export function toBase(db: Pick<Db, "conversions" | "materials">, materialId: string, qty: number, unit: Unit): ConvertResult {
  const mat = db.materials.find((x) => x.id === materialId);
  if (!mat) return { ok: false, reason: "Unknown material" };
  return convert(db, materialId, qty, unit, mat.baseUnit);
}

export type BalanceMap = Record<string, Record<LocationId, number>>;

/** Raw signed balances. Negatives are kept as-is and must never be auto-zeroed. */
export function computeBalances(movements: StockMovement[]): BalanceMap {
  const out: BalanceMap = {};
  const row = (id: string) => (out[id] ??= { godown: 0, raju: 0, nazim: 0 });
  for (const mv of movements) {
    if (mv.from) row(mv.materialId)[mv.from] -= mv.qty;
    if (mv.to) row(mv.materialId)[mv.to] += mv.qty;
  }
  return out;
}

export function balanceOf(b: BalanceMap, materialId: string, loc: LocationId) {
  return b[materialId]?.[loc] ?? 0;
}

export interface RequirementLine {
  materialId: string;
  name: string;
  perPiece: number;
  bomUnit: Unit;
  baseUnit: Unit;
  requiredBase: number | null;
  available: number;
  shortBase: number | null;
  error: string | null;
}

/** Per-piece incl. wastage, in BOM unit. */
export const perPieceWithWastage = (qty: number, wastagePct: number) => qty * (1 + wastagePct / 100);

export function requirement(db: Db, design: Design, pieces: number, loc: LocationId): RequirementLine[] {
  const bal = computeBalances(db.movements);
  return design.bom.map((item) => {
    const mat = db.materials.find((x) => x.id === item.materialId);
    const per = perPieceWithWastage(item.qty, item.wastagePct);
    const available = balanceOf(bal, item.materialId, loc);
    if (!mat) return { materialId: item.materialId, name: "?", perPiece: per, bomUnit: item.unit, baseUnit: item.unit, requiredBase: null, available, shortBase: null, error: "Unknown material" };
    const c = toBase(db, mat.id, per * pieces, item.unit);
    const requiredBase = c.ok ? round(c.value) : null;
    return {
      materialId: mat.id, name: mat.name, perPiece: per, bomUnit: item.unit, baseUnit: mat.baseUnit,
      requiredBase, available,
      shortBase: requiredBase == null ? null : Math.max(0, round(requiredBase - available)),
      error: c.ok ? null : c.reason,
    };
  });
}

/** A recipe is blocked if any line's unit can't be converted to the stored base unit. */
export function bomIssues(db: Pick<Db, "conversions" | "materials">, design: Design): string[] {
  const issues: string[] = [];
  for (const item of design.bom) {
    const mat = db.materials.find((x) => x.id === item.materialId);
    if (!mat) { issues.push("Unknown material in recipe"); continue; }
    if (!(item.qty > 0)) issues.push(`${mat.name}: quantity must be positive`);
    const c = toBase(db, mat.id, 1, item.unit);
    if (!c.ok) issues.push(`${mat.name}: ${c.reason} (BOM ${item.unit}, stock ${mat.baseUnit})`);
  }
  return issues;
}

export const round = (n: number, d = 3) => Math.round(n * 10 ** d) / 10 ** d;
export const fmt = (n: number, d = 2) => n.toLocaleString("en-IN", { maximumFractionDigits: d });
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const locName = (id: string) => LOCATIONS.find((l) => l.id === id)?.en ?? id;
export const matName = (mats: Material[], id: string) => mats.find((m) => m.id === id)?.name ?? id;

export function contractorSummary(db: Db, c: "raju" | "nazim") {
  const orders = db.workOrders.filter((w) => w.contractor === c);
  const wages = orders.reduce((s, w) => s + w.completed * w.rate, 0);
  const paid = db.contractorPayments.filter((p) => p.contractor === c).reduce((s, p) => s + p.amount, 0);
  const pending = orders.reduce((s, w) => s + Math.max(0, w.issuedPieces - w.completed - w.rejected), 0);
  return { wages, paid, due: wages - paid, pendingPieces: pending, orders };
}

/** Positive = they owe us (debit > credit), negative = we owe them. */
export function partyBalance(db: Db, partyId: string) {
  return db.ledger.filter((e) => e.partyId === partyId).reduce((s, e) => s + e.debit - e.credit, 0);
}

export interface MovementInput { type: StockMovement["type"]; materialId: string; qty: number; unit: Unit; from: LocationId | ""; to: LocationId | ""; date: string }
export function validateMovement(db: Db, i: MovementInput): string[] {
  const e: string[] = [];
  if (!i.materialId) e.push("Material required");
  if (!(i.qty > 0)) e.push("Quantity must be greater than 0");
  if (!i.date || Number.isNaN(Date.parse(i.date))) e.push("Valid date required");
  if (i.type === "transfer") {
    if (!i.from || !i.to) e.push("From and To locations required");
    else if (i.from === i.to) e.push("From and To must differ");
  }
  if ((i.type === "opening" || i.type === "return") && !i.to) e.push("Location required");
  if (i.type === "consumption" && !i.from) e.push("Location required");
  if (i.materialId && i.qty > 0) {
    const c = toBase(db, i.materialId, i.qty, i.unit);
    if (!c.ok) e.push(`Unit: ${c.reason}`);
  }
  return e;
}

export const locationIds = LOCATIONS.map((l) => l.id);
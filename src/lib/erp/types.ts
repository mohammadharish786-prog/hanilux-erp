// Typed domain model for the Hanilux staging ERP. Mirrors likely future Supabase tables,
// but is NOT connected to any real database. See README "Future integration plan".

export type ID = string;
export type Unit = "piece" | "inch" | "meter" | "gram" | "kg" | "bundle" | "packet";
export const UNITS: Unit[] = ["piece", "inch", "meter", "gram", "kg", "bundle", "packet"];

export type LocationId = "godown" | "raju" | "nazim";
export const LOCATIONS: { id: LocationId; en: string; hi: string }[] = [
  { id: "godown", en: "दुकान / अपना गोदाम", hi: "दुकान / अपना गोदाम" },
  { id: "raju", en: "Raju Ansari", hi: "राजू अंसारी" },
  { id: "nazim", en: "Nazim Bhai", hi: "नाज़िम भाई" },
];

export interface Material {
  id: ID;
  name: string;
  category: string;
  baseUnit: Unit;
  purchaseUnit: Unit;
  /** base units per 1 purchase unit; null = unknown, must be confirmed */
  conversionRatio: number | null;
  active: boolean;
  reorderLevel: number;
}

export interface ConversionRule {
  id: ID;
  /** empty = generic rule for every material */
  materialId: ID | "";
  fromUnit: Unit;
  toUnit: Unit;
  factor: number | null;
  status: "confirmed" | "needs_confirmation";
  note: string;
}

export type MovementType = "opening" | "purchase" | "transfer" | "consumption" | "return" | "adjustment";
export interface StockMovement {
  id: ID;
  date: string;
  type: MovementType;
  materialId: ID;
  /** always in material base unit */
  qty: number;
  from: LocationId | "";
  to: LocationId | "";
  ref: string;
  note: string;
}

export interface Supplier { id: ID; name: string; phone: string; city: string; gstin: string }

export interface PurchaseLine { materialId: ID; qty: number; unit: Unit; rate: number; receivedQty: number }
export interface Purchase {
  id: ID;
  date: string;
  supplierId: ID;
  invoice: string;
  lines: PurchaseLine[];
  paymentStatus: "unpaid" | "partial" | "paid";
  postedToStock: boolean;
}

export interface BomItem { materialId: ID; qty: number; unit: Unit; wastagePct: number }
export interface Design { id: ID; code: string; name: string; color: string; price: number; active: boolean; bom: BomItem[] }

export type ProductionStatus = "planned" | "in_progress" | "completed" | "cancelled";
export interface ProductionOrder {
  id: ID;
  date: string;
  designId: ID;
  location: LocationId;
  planned: number;
  actual: number;
  waste: number;
  status: ProductionStatus;
  consumptionPosted: boolean;
}

export interface WorkOrder {
  id: ID;
  date: string;
  contractor: "raju" | "nazim";
  designId: ID;
  issuedPieces: number;
  completed: number;
  rejected: number;
  rate: number;
  status: "open" | "closed";
}
export interface ContractorPayment { id: ID; date: string; contractor: "raju" | "nazim"; kind: "advance" | "wage_payment"; amount: number; note: string }

export type PartyType = "supplier" | "contractor" | "customer" | "other";
export interface Party { id: ID; name: string; type: PartyType; phone: string }
export interface LedgerEntry { id: ID; date: string; partyId: ID; debit: number; credit: number; note: string }

export interface Expense { id: ID; date: string; category: string; amount: number; mode: "cash" | "upi" | "bank"; note: string }

export type Channel = "Meesho" | "Flipkart" | "Amazon" | "Direct";
export interface SaleEntry {
  id: ID;
  date: string;
  channel: Channel;
  orderId: string;
  designId: ID;
  qty: number;
  kind: "order" | "return" | "rto";
  gross: number;
  fees: number;
  payout: number;
  settlementRef: string;
  status: "pending" | "settled" | "reconciled";
}

export interface ActivityItem { id: ID; at: string; module: string; action: string }

export interface Db {
  version: number;
  openingConfirmed: Record<LocationId, boolean>;
  materials: Material[];
  conversions: ConversionRule[];
  movements: StockMovement[];
  suppliers: Supplier[];
  purchases: Purchase[];
  designs: Design[];
  production: ProductionOrder[];
  workOrders: WorkOrder[];
  contractorPayments: ContractorPayment[];
  parties: Party[];
  ledger: LedgerEntry[];
  expenses: Expense[];
  sales: SaleEntry[];
  activity: ActivityItem[];
}
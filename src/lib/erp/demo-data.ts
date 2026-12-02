// DEMO / TEST DATA ONLY — fictional values for the staging prototype. Not from the live ERP.
import type { Db, Material, ConversionRule, StockMovement, Design } from "./types";

const m = (id: string, name: string, category: string, baseUnit: Material["baseUnit"], purchaseUnit: Material["purchaseUnit"], conversionRatio: number | null, reorderLevel: number): Material => ({
  id, name, category, baseUnit, purchaseUnit, conversionRatio, reorderLevel, active: true,
});

const materials: Material[] = [
  m("m-astar", "Astar / Lining", "Kapda", "piece", "piece", 1, 200),
  m("m-dilkunda", "Dil Kunda Black", "Hardware", "piece", "piece", 1, 100),
  m("m-eyelet", "Eyelet", "Hardware", "piece", "packet", 100, 1000),
  m("m-khidki", "Nickel Khidki Kunda", "Hardware", "piece", "piece", 1, 100),
  m("m-rollbuckle", "Nickel Roll Buckle", "Hardware", "piece", "packet", 50, 300),
  m("m-chain-brown", "Sultan Chain Brown", "Chain", "inch", "bundle", 600, 3000),
  m("m-chain-black", "Sultan Chain Black", "Chain", "inch", "bundle", 600, 2000),
  m("m-golden-chain", "Golden Chain", "Chain", "inch", "meter", 39.37, 2000),
  m("m-rexine-black", "Rexine Black", "Rexine", "meter", "meter", 1, 50),
  m("m-rexine-brown", "Rexine Brown", "Rexine", "meter", "meter", 1, 50),
  m("m-rexine-tan", "Rexine Tan", "Rexine", "meter", "meter", 1, 40),
  m("m-rexine-pink", "Rexine Pink", "Rexine", "meter", "meter", 1, 30),
  m("m-dori", "Do Lachhi Dori", "Dori", "gram", "kg", 1000, 2000),
  m("m-white-handle", "White Handle", "Hardware", "piece", "piece", 1, 100),
  m("m-magnet", "Magnet Button", "Hardware", "piece", "packet", 100, 300),
  m("m-zip", "Zip (Chain)", "Zip", "meter", "meter", 1, 30),
  m("m-thread", "Silai Dhaga", "Consumable", "gram", "kg", 1000, 500),
  m("m-gum", "Gum / Adhesive", "Consumable", "gram", "kg", 1000, 1000),
];

const conversions: ConversionRule[] = [
  { id: "c-kg-g", materialId: "", fromUnit: "kg", toUnit: "gram", factor: 1000, status: "confirmed", note: "Standard" },
  { id: "c-m-in", materialId: "", fromUnit: "meter", toUnit: "inch", factor: 39.37, status: "confirmed", note: "Standard" },
  { id: "c-chain-br", materialId: "m-chain-brown", fromUnit: "bundle", toUnit: "inch", factor: 600, status: "confirmed", note: "Demo: 1 bundle = 600 inch — verify with supplier" },
  { id: "c-chain-bl", materialId: "m-chain-black", fromUnit: "bundle", toUnit: "inch", factor: 600, status: "confirmed", note: "Demo: 1 bundle = 600 inch — verify with supplier" },
  { id: "c-eyelet", materialId: "m-eyelet", fromUnit: "packet", toUnit: "piece", factor: 100, status: "confirmed", note: "Demo: 1 packet = 100 pcs" },
  { id: "c-roll", materialId: "m-rollbuckle", fromUnit: "packet", toUnit: "piece", factor: 50, status: "confirmed", note: "Demo: 1 packet = 50 pcs" },
  { id: "c-magnet", materialId: "m-magnet", fromUnit: "packet", toUnit: "piece", factor: 100, status: "confirmed", note: "Demo: 1 packet = 100 pcs" },
  { id: "c-dori", materialId: "m-dori", fromUnit: "inch", toUnit: "gram", factor: null, status: "needs_confirmation", note: "BOM uses inches, stock stored in grams. Ratio UNKNOWN — weigh a measured length and confirm. Do not guess." },
];

let n = 0;
const mv = (date: string, type: StockMovement["type"], materialId: string, qty: number, from: StockMovement["from"], to: StockMovement["to"], ref: string, note = ""): StockMovement => ({
  id: `mv-${++n}`, date, type, materialId, qty, from, to, ref, note,
});

const movements: StockMovement[] = [
  mv("2026-11-01", "opening", "m-astar", 900, "", "godown", "OPEN-DRAFT", "Draft opening — not confirmed"),
  mv("2026-11-01", "opening", "m-dilkunda", 400, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-eyelet", 2000, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-khidki", 300, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-rollbuckle", 600, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-chain-brown", 6000, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-chain-black", 3000, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-golden-chain", 4000, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-rexine-black", 120, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-rexine-brown", 90, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-rexine-tan", 25, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-rexine-pink", 40, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-dori", 3500, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-white-handle", 220, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-magnet", 500, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-01", "opening", "m-thread", 2500, "", "godown", "OPEN-DRAFT"),
  mv("2026-11-05", "purchase", "m-eyelet", 1000, "", "godown", "PUR-1001"),
  mv("2026-11-06", "transfer", "m-chain-brown", 2400, "godown", "raju", "TRF-01"),
  mv("2026-11-06", "transfer", "m-eyelet", 1300, "godown", "raju", "TRF-01"),
  mv("2026-11-06", "transfer", "m-rollbuckle", 300, "godown", "raju", "TRF-01"),
  mv("2026-11-08", "transfer", "m-rexine-black", 30, "godown", "nazim", "TRF-02"),
  mv("2026-11-08", "transfer", "m-golden-chain", 2000, "godown", "nazim", "TRF-02"),
  mv("2026-11-12", "consumption", "m-eyelet", 2400, "godown", "", "PRD-001", "Recorded before opening was finalised"),
  mv("2026-11-14", "consumption", "m-chain-brown", 1600, "raju", "", "JOB-R-01"),
  mv("2026-11-18", "return", "m-rollbuckle", 30, "raju", "godown", "RET-01"),
  mv("2026-11-20", "consumption", "m-rexine-tan", 32, "godown", "", "PRD-002"),
];

const designs: Design[] = [
  { id: "d-2cb", code: "HL-2CB", name: "2 Chummat Black", color: "Black", price: 349, active: true, bom: [
    { materialId: "m-rexine-black", qty: 0.35, unit: "meter", wastagePct: 5 },
    { materialId: "m-astar", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-magnet", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-chain-black", qty: 14, unit: "inch", wastagePct: 2 },
    { materialId: "m-thread", qty: 8, unit: "gram", wastagePct: 0 },
  ] },
  { id: "d-2cbr", code: "HL-2CBR", name: "2 Chummat Brown", color: "Brown", price: 349, active: true, bom: [
    { materialId: "m-rexine-brown", qty: 0.35, unit: "meter", wastagePct: 5 },
    { materialId: "m-astar", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-magnet", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-chain-brown", qty: 14, unit: "inch", wastagePct: 2 },
    { materialId: "m-thread", qty: 8, unit: "gram", wastagePct: 0 },
  ] },
  { id: "d-3bb", code: "HL-3BB", name: "3 Brown Buckle", color: "Brown", price: 499, active: true, bom: [
    { materialId: "m-astar", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-dilkunda", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-eyelet", qty: 13, unit: "piece", wastagePct: 0 },
    { materialId: "m-khidki", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-rollbuckle", qty: 3, unit: "piece", wastagePct: 0 },
    { materialId: "m-chain-brown", qty: 16, unit: "inch", wastagePct: 0 },
    { materialId: "m-chain-black", qty: 7, unit: "inch", wastagePct: 0 },
  ] },
  { id: "d-4cap", code: "HL-4CAP", name: "4 Capsule Handbag", color: "Tan", price: 599, active: true, bom: [
    { materialId: "m-rexine-tan", qty: 0.4, unit: "meter", wastagePct: 6 },
    { materialId: "m-zip", qty: 0.3, unit: "meter", wastagePct: 0 },
    { materialId: "m-astar", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-eyelet", qty: 4, unit: "piece", wastagePct: 0 },
    { materialId: "m-thread", qty: 10, unit: "gram", wastagePct: 0 },
    { materialId: "m-gum", qty: 15, unit: "gram", wastagePct: 5 },
  ] },
  { id: "d-gcmb", code: "HL-GCMB", name: "Golden Chain Mobile Black", color: "Black", price: 299, active: true, bom: [
    { materialId: "m-rexine-black", qty: 0.15, unit: "meter", wastagePct: 5 },
    { materialId: "m-golden-chain", qty: 45, unit: "inch", wastagePct: 0 },
    { materialId: "m-magnet", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-astar", qty: 1, unit: "piece", wastagePct: 0 },
  ] },
  { id: "d-gcmt", code: "HL-GCMT", name: "Golden Chain Mobile Tan", color: "Tan", price: 299, active: true, bom: [
    { materialId: "m-rexine-tan", qty: 0.15, unit: "meter", wastagePct: 5 },
    { materialId: "m-golden-chain", qty: 45, unit: "inch", wastagePct: 0 },
    { materialId: "m-magnet", qty: 1, unit: "piece", wastagePct: 0 },
    { materialId: "m-astar", qty: 1, unit: "piece", wastagePct: 0 },
  ] },
  { id: "d-whpt", code: "HL-WHPT", name: "White Handle Chunnat Pink Tie Bag", color: "Pink", price: 449, active: true, bom: [
    { materialId: "m-rexine-pink", qty: 0.3, unit: "meter", wastagePct: 5 },
    { materialId: "m-white-handle", qty: 2, unit: "piece", wastagePct: 0 },
    { materialId: "m-dori", qty: 24, unit: "inch", wastagePct: 3 },
    { materialId: "m-astar", qty: 1, unit: "piece", wastagePct: 0 },
  ] },
];

export function createDemoDb(): Db {
  return {
    version: 1,
    openingConfirmed: { godown: false, raju: false, nazim: false },
    materials,
    conversions,
    movements,
    suppliers: [
      { id: "s-1", name: "Sadar Bazar Hardware Co.", phone: "98100 00001", city: "Delhi", gstin: "07DEMO0001Z1" },
      { id: "s-2", name: "Kanpur Rexine House", phone: "98100 00002", city: "Kanpur", gstin: "09DEMO0002Z2" },
      { id: "s-3", name: "Shree Chain Traders", phone: "98100 00003", city: "Delhi", gstin: "07DEMO0003Z3" },
    ],
    purchases: [
      { id: "p-1001", date: "2026-11-05", supplierId: "s-1", invoice: "SBH/221", paymentStatus: "paid", postedToStock: true, lines: [
        { materialId: "m-eyelet", qty: 10, unit: "packet", rate: 120, receivedQty: 10 },
      ] },
      { id: "p-1002", date: "2026-11-25", supplierId: "s-3", invoice: "SCT/88", paymentStatus: "partial", postedToStock: false, lines: [
        { materialId: "m-chain-brown", qty: 5, unit: "bundle", rate: 900, receivedQty: 4 },
        { materialId: "m-chain-black", qty: 3, unit: "bundle", rate: 900, receivedQty: 3 },
      ] },
      { id: "p-1003", date: "2026-11-28", supplierId: "s-2", invoice: "KRH/510", paymentStatus: "unpaid", postedToStock: false, lines: [
        { materialId: "m-rexine-tan", qty: 40, unit: "meter", rate: 140, receivedQty: 40 },
        { materialId: "m-dori", qty: 2, unit: "kg", rate: 380, receivedQty: 2 },
      ] },
    ],
    designs,
    production: [
      { id: "PRD-001", date: "2026-11-12", designId: "d-3bb", location: "godown", planned: 200, actual: 185, waste: 4, status: "completed", consumptionPosted: true },
      { id: "PRD-002", date: "2026-11-20", designId: "d-4cap", location: "godown", planned: 80, actual: 75, waste: 2, status: "completed", consumptionPosted: true },
      { id: "PRD-003", date: "2026-11-27", designId: "d-gcmb", location: "nazim", planned: 150, actual: 60, waste: 0, status: "in_progress", consumptionPosted: false },
      { id: "PRD-004", date: "2026-12-01", designId: "d-whpt", location: "godown", planned: 100, actual: 0, waste: 0, status: "planned", consumptionPosted: false },
    ],
    workOrders: [
      { id: "JOB-R-01", date: "2026-11-06", contractor: "raju", designId: "d-3bb", issuedPieces: 150, completed: 120, rejected: 3, rate: 18, status: "open" },
      { id: "JOB-R-02", date: "2026-11-22", contractor: "raju", designId: "d-2cbr", issuedPieces: 100, completed: 40, rejected: 1, rate: 14, status: "open" },
      { id: "JOB-N-01", date: "2026-11-08", contractor: "nazim", designId: "d-gcmb", issuedPieces: 150, completed: 60, rejected: 2, rate: 12, status: "open" },
    ],
    contractorPayments: [
      { id: "cp-1", date: "2026-11-10", contractor: "raju", kind: "advance", amount: 1000, note: "Advance" },
      { id: "cp-2", date: "2026-11-24", contractor: "raju", kind: "wage_payment", amount: 1200, note: "Weekly" },
      { id: "cp-3", date: "2026-11-15", contractor: "nazim", kind: "advance", amount: 500, note: "Advance" },
    ],
    parties: [
      { id: "pt-1", name: "Sadar Bazar Hardware Co.", type: "supplier", phone: "98100 00001" },
      { id: "pt-2", name: "Shree Chain Traders", type: "supplier", phone: "98100 00003" },
      { id: "pt-3", name: "Raju Ansari", type: "contractor", phone: "98100 00011" },
      { id: "pt-4", name: "Nazim Bhai", type: "contractor", phone: "98100 00012" },
      { id: "pt-5", name: "Gupta Bag Centre (Retail)", type: "customer", phone: "98100 00021" },
      { id: "pt-6", name: "Bhaiya Ji (Hath Udhar)", type: "other", phone: "" },
    ],
    ledger: [
      { id: "le-1", date: "2026-11-25", partyId: "pt-2", debit: 0, credit: 7200, note: "Purchase SCT/88" },
      { id: "le-2", date: "2026-11-26", partyId: "pt-2", debit: 3000, credit: 0, note: "Paid UPI" },
      { id: "le-3", date: "2026-11-15", partyId: "pt-5", debit: 8500, credit: 0, note: "Direct sale 25 pcs" },
      { id: "le-4", date: "2026-11-29", partyId: "pt-5", debit: 0, credit: 4000, note: "Received cash" },
      { id: "le-5", date: "2026-11-20", partyId: "pt-6", debit: 0, credit: 5000, note: "Udhar liya" },
    ],
    expenses: [
      { id: "e-1", date: "2026-11-03", category: "Rent", amount: 12000, mode: "bank", note: "Shop rent (demo)" },
      { id: "e-2", date: "2026-11-09", category: "Transport", amount: 850, mode: "cash", note: "Tempo to Raju" },
      { id: "e-3", date: "2026-11-16", category: "Packaging", amount: 2300, mode: "upi", note: "Polybags + labels" },
      { id: "e-4", date: "2026-11-21", category: "Electricity", amount: 1900, mode: "upi", note: "" },
      { id: "e-5", date: "2026-11-28", category: "Chai / Misc", amount: 420, mode: "cash", note: "" },
    ],
    sales: [
      { id: "sl-1", date: "2026-11-10", channel: "Meesho", orderId: "MSH-88121", designId: "d-3bb", qty: 40, kind: "order", gross: 17960, fees: 2100, payout: 15860, settlementRef: "MSH-SET-11A", status: "reconciled" },
      { id: "sl-2", date: "2026-11-14", channel: "Flipkart", orderId: "FK-OD-5521", designId: "d-4cap", qty: 18, kind: "order", gross: 10782, fees: 2480, payout: 8302, settlementRef: "FK-NEFT-71", status: "settled" },
      { id: "sl-3", date: "2026-11-18", channel: "Amazon", orderId: "AMZ-402-77", designId: "d-gcmb", qty: 25, kind: "order", gross: 7475, fees: 1640, payout: 5835, settlementRef: "", status: "pending" },
      { id: "sl-4", date: "2026-11-21", channel: "Meesho", orderId: "MSH-88900", designId: "d-3bb", qty: 3, kind: "rto", gross: 0, fees: 180, payout: -180, settlementRef: "MSH-SET-11B", status: "settled" },
      { id: "sl-5", date: "2026-11-22", channel: "Direct", orderId: "DIR-015", designId: "d-2cb", qty: 25, kind: "order", gross: 8500, fees: 0, payout: 8500, settlementRef: "Cash", status: "reconciled" },
      { id: "sl-6", date: "2026-11-26", channel: "Flipkart", orderId: "FK-OD-5590", designId: "d-4cap", qty: 2, kind: "return", gross: -1198, fees: 90, payout: -1288, settlementRef: "", status: "pending" },
      { id: "sl-7", date: "2026-11-30", channel: "Meesho", orderId: "MSH-89410", designId: "d-2cbr", qty: 30, kind: "order", gross: 10470, fees: 1250, payout: 9220, settlementRef: "", status: "pending" },
    ],
    activity: [
      { id: "a-0", at: "2026-12-01T10:00:00.000Z", module: "System", action: "Demo data loaded (staging prototype)" },
    ],
  };
}
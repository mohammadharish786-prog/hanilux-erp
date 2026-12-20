// HANILUX ERP - FREE AI Assistant (local rule-based mode only)
// Mounted globally in src/routes/__root.tsx.
// Koi paid API, model call ya API key nahi chahiye.

import { useEffect, useRef, useState } from "react";

type Message = { from: "user" | "ai"; text: string };

function readNumberFromStorage(keys: string[]): number {
  if (typeof window === "undefined") return 0;

  try {
    for (const key of keys) {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;

      const data: unknown = JSON.parse(raw);
      const values = Array.isArray(data)
        ? data
        : typeof data === "object" && data !== null
          ? ((data as { data?: unknown; sales?: unknown; items?: unknown }).data ??
            (data as { sales?: unknown }).sales ??
            (data as { items?: unknown }).items ??
            [])
          : [];

      if (Array.isArray(values)) {
        return values.reduce((sum: number, item: unknown) => {
          if (typeof item !== "object" || item === null) return sum;
          const entry = item as { amount?: unknown; total?: unknown; price?: unknown };
          const value = Number(entry.amount || entry.total || entry.price || 0);
          return sum + (Number.isFinite(value) ? value : 0);
        }, 0);
      }

      if (typeof data === "number" && Number.isFinite(data)) return data;
    }
  } catch {
    return 0;
  }

  return 0;
}

function getFreeAnswer(question: string): string {
  const query = question.toLowerCase();
  const todaySale = readNumberFromStorage(["hanilux_sales_today", "sales_today"]);
  const monthSale = readNumberFromStorage(["hanilux_sales_month", "sales_month"]);
  const pending = readNumberFromStorage(["hanilux_pending", "pending_payments"]);
  const expenses = readNumberFromStorage(["hanilux_expense_today", "expenses_today"]);

  if (query.includes("aaj") && query.includes("sale")) {
    return todaySale
      ? `Aaj ki sale Rs ${todaySale.toLocaleString("en-IN")} hui hai.`
      : "Aaj ki sale ka actual data abhi Assistant se connected nahi hai.";
  }
  if (query.includes("mahine") || query.includes("month")) {
    return monthSale
      ? `Is mahine ki total sale Rs ${monthSale.toLocaleString("en-IN")} hai.`
      : "Mahine ki sale ka actual data abhi Assistant se connected nahi hai.";
  }
  if (
    query.includes("payment") ||
    query.includes("baki") ||
    query.includes("pending") ||
    query.includes("bakaya")
  ) {
    return pending
      ? `Total pending payment Rs ${pending.toLocaleString("en-IN")} hai.`
      : "Pending payment ka actual data abhi Assistant se connected nahi hai.";
  }
  if (query.includes("kharcha") || query.includes("expense")) {
    return expenses
      ? `Aaj ka kharcha Rs ${expenses.toLocaleString("en-IN")} hua hai.`
      : "Aaj ke kharche ka actual data abhi Assistant se connected nahi hai.";
  }
  if (
    query.includes("sultan") ||
    query.includes("chain") ||
    query.includes("astar") ||
    query.includes("stock")
  ) {
    return "Stock ka live data abhi Assistant se connected nahi hai. Kripya ERP ke Stock/Raw Materials section me check karein.";
  }
  if (query.includes("production") || query.includes("ban")) {
    return "Production ka live data abhi Assistant se connected nahi hai. Kripya ERP ke Production section me check karein.";
  }
  if (
    query.includes("hello") ||
    query.includes("hi") ||
    query.includes("namaste") ||
    query.includes("haan")
  ) {
    return "Namaste ji! Main HANILUX ka FREE Assistant hoon. Aap sale, payment, stock, kharcha ya production ke baare mein pooch sakte hain.";
  }

  return "Main FREE mode mein basic sawalon ka jawab de sakta hoon. Abhi ERP ke live records se mera connection nahi hai, isliye main actual figures ka andaza nahi lagaunga.";
}

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      from: "ai",
      text: "Namaste ji! Main HANILUX ka FREE AI Assistant hoon. Aaj ki sale, payment, stock ya kharcha poochhiye.",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing, open]);

  function send(questionText?: string) {
    const question = (questionText ?? input).trim();
    if (!question || typing) return;

    setMessages((current) => [...current, { from: "user", text: question }]);
    setInput("");
    setTyping(true);

    const answer = getFreeAnswer(question);
    window.setTimeout(() => {
      setMessages((current) => [...current, { from: "ai", text: answer }]);
      setTyping(false);
    }, 350);
  }

  const quickQuestions = [
    "Aaj ki sale kitni?",
    "Payment kitna baki hai?",
    "Stock kitna bacha?",
    "Aaj ka kharcha?",
  ];

  if (!open) {
    return (
      <button
        type="button"
        aria-label="Open AI Assistant"
        onClick={() => setOpen(true)}
        style={{
          position: "fixed",
          right: 16,
          bottom: 16,
          zIndex: 9999,
          background: "#7c3f21",
          color: "#fff",
          border: "none",
          borderRadius: 999,
          padding: "12px 18px",
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
        }}
      >
        AI Assistant • FREE
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="HANILUX AI Assistant"
      style={{
        position: "fixed",
        right: 12,
        bottom: 12,
        zIndex: 9999,
        width: "min(380px, calc(100vw - 24px))",
        height: 520,
        maxHeight: "calc(100vh - 24px)",
        background: "#fff",
        borderRadius: 16,
        boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        fontFamily: "system-ui",
      }}
    >
      <div
        style={{
          background: "#7c3f21",
          color: "#fff",
          padding: "12px 14px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <div style={{ fontWeight: 800 }}>HANILUX AI Assistant</div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>FREE Mode • Bina key ke chalega</div>
        </div>
        <button
          type="button"
          aria-label="Close AI Assistant"
          onClick={() => setOpen(false)}
          style={{
            background: "transparent",
            border: "none",
            color: "#fff",
            fontSize: 20,
            cursor: "pointer",
          }}
        >
          ×
        </button>
      </div>

      <div style={{ padding: "8px 10px", background: "#fff7ed", fontSize: 12, color: "#7c3f21" }}>
        FREE rule-based mode • Koi API key ya paid service nahi.
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: "8px 10px" }}>
        {quickQuestions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => send(question)}
            style={{
              border: "1px solid #e5d5c8",
              background: "#fff",
              borderRadius: 999,
              padding: "6px 10px",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            {question}
          </button>
        ))}
      </div>

      <div
        aria-live="polite"
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "8px 12px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {messages.map((message, index) => (
          <div
            key={index}
            style={{
              alignSelf: message.from === "user" ? "flex-end" : "flex-start",
              background: message.from === "user" ? "#7c3f21" : "#f3f4f6",
              color: message.from === "user" ? "#fff" : "#111",
              padding: "8px 10px",
              borderRadius: 12,
              maxWidth: "85%",
              fontSize: 14,
              whiteSpace: "pre-wrap",
            }}
          >
            {message.text}
          </div>
        ))}
        {typing && <div style={{ fontSize: 13, color: "#666" }}>AI soch raha hai...</div>}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: "flex", gap: 6, padding: 10, borderTop: "1px solid #eee" }}>
        <input
          aria-label="Assistant message"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") send();
          }}
          placeholder="Yahan likho - Aaj ki sale kitni?"
          style={{
            flex: 1,
            padding: "10px 12px",
            borderRadius: 999,
            border: "1px solid #ddd",
          }}
        />
        <button
          type="button"
          onClick={() => send()}
          disabled={typing}
          style={{
            background: "#7c3f21",
            color: "#fff",
            border: "none",
            borderRadius: 999,
            padding: "10px 16px",
            fontWeight: 700,
            cursor: typing ? "wait" : "pointer",
          }}
        >
          Bhejo
        </button>
      </div>
    </div>
  );
}

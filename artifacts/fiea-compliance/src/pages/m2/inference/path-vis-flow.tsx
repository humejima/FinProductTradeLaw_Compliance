import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const BAND_VARS = [
  { id: "bv1", key: "fsa:knowledgeLevel",        value: ":Beginner",           meta: "知識テスト 38%",    color: "#f97316" },
  { id: "bv2", key: "fsa:hasSolicitationStatus", value: ":Solicited",          meta: "勧誘済",           color: "#6366f1" },
  { id: "bv3", key: "fsa:hasExplanationRecord",  value: "false (NOT EXISTS)",  meta: "説明記録なし",      color: "#ef4444" },
  { id: "bv4", key: "product:complexity",        value: ":High",               meta: "仕組債（複雑）",    color: "#f97316" },
  { id: "bv5", key: "product:riskGrade",         value: "4",                   meta: "リスク高",          color: "#ef4444" },
  { id: "bv6", key: "fsa:hasExplanationLevel",   value: ":Standard",           meta: "標準説明のみ",      color: "#f59e0b" },
  { id: "bv7", key: "fsa:ageBand",               value: ":Elderly",            meta: "72歳",             color: "#94a3b8" },
];

const I_RULES = [
  { id: "I-M2-01", fired: true,  label: "低知識顧客判定",            conclusion: ":LowKnowledgeCustomer" },
  { id: "I-M2-02", fired: true,  label: "複雑商品判定（FIBO参照）",   conclusion: ":ComplexFinancialInstrument" },
  { id: "I-M2-03", fired: true,  label: "高齢顧客判定（age≥70）",    conclusion: ":ElderlyCustomer" },
  { id: "I-M1-03", fired: false, label: "低資産判定（非発火）",       conclusion: "—" },
];

const REGULATIONS = [
  { id: "r1", article: "金商法 第40条の2", title: "説明義務",         sub: "重要事項の説明義務",  color: "#8b5cf6" },
  { id: "r2", article: "金商法 第37条の3", title: "契約締結前書面",   sub: "交付・説明義務",      color: "#3b82f6" },
  { id: "r3", article: "内閣府令 117条",   title: "高齢者追加義務",  sub: "拡充説明・熟慮期間",  color: "#0891b2" },
];

const FIBO_URIS = [
  "fibo-fbc-fct-fse:\nCommercialBankCustomer",
  "fibo-sec-sec-prd:\nComplexFinancialInstrument",
];

const NL_CONDITIONS = [
  { num: "1", title: "説明記録が存在しない",            desc: "勧誘済なのに ExplanationRecord なし。",   color: "#ef4444" },
  { num: "2", title: "低知識顧客（テスト 38%）",         desc: "I-M2-01 発火 → LowKnowledgeCustomer。",  color: "#f97316" },
  { num: "3", title: "複雑商品（仕組債）を勧誘",         desc: "I-M2-02 発火 → ComplexFinancialInstrument。", color: "#f97316" },
  { num: "4", title: "標準説明レベルのみ（拡充なし）",   desc: "EnhancedExplanation 未実施。",            color: "#f59e0b" },
];

const SWRL_LOGIC = `SolicitationRecord(?sr) ∧
hasSolicitationStatus(?sr, :Solicited) ∧
NOT hasExplanationRecord(?sr, ?er)
────────────────────────────────
→ ExplanationDeficiency(?vio)
∧ hasViolationSeverity(?vio, :High)   [V-08]

────────────────────────────────
LowKnowledgeCustomer(?c) ∧
ComplexFinancialInstrument(?p) ∧
hasExplanationLevel(?e, :Standard)
→ EnhancedExplanationRequired(?vio)  [V-09]`;

const JSON_LD_TEXT = `{
  "@context": "https://fibo.spec.edmcouncil.org/",
  "@type": "fsa:ExplanationDeficiency",
  "fsa:ruleId": "V-M2-01",
  "fsa:severity": "High",
  "fsa:firedAt": "2026-06-04T15:00:01Z",
  "fsa:customer": "fsa:C-009234",
  "fsa:product": "fsa:PROD-NKI-001",
  "fsa:triggeredActions": [
    "fsa:ActionRequireExplanationRecord",
    "fsa:ActionAuditLog"
  ],
  "fsa:evidence": {
    "fsa:bandVars": ["Solicited","NoExplanation","Complex"],
    "fsa:iFired": ["I-M2-01","I-M2-02"]
  }
}`;

function LayerHeader({ label, color }: { label: string; color: string }) {
  return (
    <div className="rounded-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white text-center mb-3"
      style={{ backgroundColor: color }}>
      {label}
    </div>
  );
}

function Arrow() {
  return (
    <div className="flex flex-col items-center justify-start pt-10 px-1 flex-shrink-0">
      <div className="flex items-center">
        <div className="w-6 h-0.5 bg-slate-300" />
        <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[8px] border-l-slate-300" />
      </div>
    </div>
  );
}

export default function M2PathVisFlow() {
  const [nlTab, setNlTab] = useState<"summary" | "swrl" | "jsonld">("summary");

  return (
    <div className="space-y-4">
      {/* Violation banner */}
      <div className="rounded-xl bg-slate-900 text-white p-4 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded bg-red-600 text-[10px] font-bold whitespace-nowrap">High</span>
          <div>
            <div className="text-[10px] text-slate-400 font-mono">V-08 × M2 説明義務</div>
            <div className="text-base font-bold leading-tight">説明記録なし × 低知識顧客 × 複雑商品勧誘</div>
          </div>
        </div>
        <div className="ml-auto flex gap-5 flex-shrink-0 flex-wrap">
          {[
            { label: "CUSTOMER",   value: "C-009234" },
            { label: "RECORD ID",  value: "SR-20260604-001" },
            { label: "FIRED AT",   value: "15:00:01" },
            { label: "CONFIDENCE", value: "100% (deterministic)", color: "#4ade80" },
          ].map((m) => (
            <div key={m.label} className="text-right">
              <div className="text-[9px] uppercase tracking-widest text-slate-500">{m.label}</div>
              <div className="text-xs font-bold font-mono" style={m.color ? { color: m.color } : {}}>
                {m.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main 2-col layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-4 items-start">
        {/* LEFT: 4-layer graph */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
            <span className="text-sm font-bold text-slate-800">推論グラフ / 4層トレース（M2 説明義務）</span>
            <span className="text-xs text-slate-400 hidden sm:inline">バンド変数 → I-Rule → V-Rule → 条文・FIBO URI</span>
          </div>
          <div className="p-4 overflow-x-auto">
            <div className="flex gap-0 min-w-[760px]">

              {/* Layer 1 */}
              <div className="flex-shrink-0 w-[175px]">
                <LayerHeader label="Layer 1 — Band Variables" color="#475569" />
                <div className="space-y-1.5">
                  {BAND_VARS.map((bv) => (
                    <div key={bv.id} className="rounded-lg border-2 px-2.5 py-1.5"
                      style={{ borderColor: bv.color + "50", backgroundColor: bv.color + "0d" }}>
                      <div className="text-[9px] font-mono text-slate-500 truncate">{bv.key}</div>
                      <div className="text-[11px] font-bold leading-tight" style={{ color: bv.color }}>{bv.value}</div>
                      <div className="text-[9px] text-slate-500">{bv.meta}</div>
                    </div>
                  ))}
                </div>
              </div>

              <Arrow />

              {/* Layer 2 */}
              <div className="flex-shrink-0 w-[185px]">
                <LayerHeader label="Layer 2 — I-Rules" color="#0891b2" />
                <div className="space-y-1.5">
                  {I_RULES.map((r) => (
                    <div key={r.id} className={cn(
                      "rounded-lg border-2 px-2 py-1.5 flex items-start gap-1.5",
                      r.fired ? "border-cyan-300 bg-cyan-50" : "border-slate-200 bg-slate-50 opacity-50"
                    )}>
                      {r.fired
                        ? <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500 flex-shrink-0 mt-0.5" />
                        : <XCircle className="w-3.5 h-3.5 text-slate-300 flex-shrink-0 mt-0.5" />}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 mb-0.5">
                          <span className={cn("text-[9px] font-bold font-mono px-1 rounded",
                            r.fired ? "bg-cyan-600 text-white" : "bg-slate-200 text-slate-500")}>
                            {r.id}
                          </span>
                          {r.fired && <span className="text-[8px] text-cyan-600 font-bold">✓ FIRED</span>}
                        </div>
                        <div className="text-[10px] text-slate-700 leading-tight">{r.label}</div>
                        {r.fired && (
                          <div className="text-[9px] font-mono text-cyan-700 mt-0.5 truncate">{r.conclusion}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Arrow />

              {/* Layer 3: V-Rule */}
              <div className="flex-shrink-0 w-[185px]">
                <LayerHeader label="Layer 3 — V-Rule" color="#dc2626" />
                <div className="rounded-xl border-2 border-red-400 bg-slate-900 text-white p-3 shadow-lg shadow-red-900/20">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="px-1.5 py-0.5 rounded bg-red-600 text-[9px] font-bold">V-08 ★ FIRED</span>
                  </div>
                  <div className="text-sm font-bold text-red-300">fsa:Explanation</div>
                  <div className="text-sm font-bold text-red-300 mb-2">Deficiency</div>
                  <div className="space-y-1 text-[10px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">severity:</span>
                      <span className="font-bold text-orange-400">High</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400 flex-shrink-0">type:</span>
                      <span className="font-mono text-slate-300 text-[9px] text-right">説明記録なし</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">fired_at:</span>
                      <span className="font-mono text-slate-300">15:00:01</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-700">
                    <div className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Triggered Actions</div>
                    {["ActionRequireExplanationRecord", "ActionAuditLog（5年保存）"].map((a) => (
                      <div key={a} className="flex items-start gap-1 mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-1" />
                        <span className="text-[9px] text-amber-300 font-mono break-all">{a}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700 text-[9px] text-slate-400">
                    同時発火: V-09（拡充説明不足）
                  </div>
                </div>
              </div>

              <Arrow />

              {/* Layer 4 */}
              <div className="flex-1 min-w-[180px]">
                <LayerHeader label="Layer 4 — Regulation / FIBO" color="#7c3aed" />
                <div className="space-y-2">
                  {REGULATIONS.map((r) => (
                    <div key={r.id} className="rounded-lg border px-3 py-2"
                      style={{ borderColor: r.color + "40", backgroundColor: r.color + "0a" }}>
                      <div className="text-[9px] font-bold font-mono mb-0.5" style={{ color: r.color }}>{r.article}</div>
                      <div className="text-[11px] font-bold text-slate-800">{r.title}</div>
                      <div className="text-[9px] text-slate-500">{r.sub}</div>
                    </div>
                  ))}
                  <div className="rounded-lg border border-purple-200 bg-purple-50 px-3 py-2">
                    <div className="text-[9px] font-bold text-purple-600 mb-1.5">▼ FIBO URI MAPPING</div>
                    {FIBO_URIS.map((u, i) => (
                      <div key={i} className="text-[9px] font-mono text-purple-700 leading-tight mb-1 whitespace-pre-line">{u}</div>
                    ))}
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                    <div className="text-[9px] font-bold text-emerald-700 mb-1.5">▼ REASONING TRACE</div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex-1 h-1.5 rounded-full bg-emerald-200">
                        <div className="h-full rounded-full bg-emerald-500 w-full" />
                      </div>
                      <span className="text-[9px] font-bold text-emerald-700 whitespace-nowrap">3/3 充足</span>
                    </div>
                    <div className="text-[9px] text-emerald-600">決定理論（確実な推論/DL推論）</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: NL explanation */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 bg-slate-900 text-white">
            <div className="text-xs font-bold">この違反が成立した理由</div>
            <div className="text-[10px] text-slate-400 mt-0.5">自然言語による説明（M2 説明義務）</div>
          </div>
          <div className="flex border-b border-slate-100">
            {(["summary", "swrl", "jsonld"] as const).map((t) => {
              const labels: Record<string, string> = { summary: "概要", swrl: "SWRLルール", jsonld: "JSON-LD" };
              return (
                <button key={t} onClick={() => setNlTab(t)}
                  className={cn("flex-1 py-2 text-[10px] font-semibold transition-all border-b-2",
                    nlTab === t ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-700")}>
                  {labels[t]}
                </button>
              );
            })}
          </div>
          <div className="p-4">
            {nlTab === "summary" && (
              <div className="space-y-3">
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  本件は 4つの条件がすべて成立したため、説明義務違反（V-08）として確定しました。
                </p>
                {NL_CONDITIONS.map((c) => (
                  <div key={c.num} className="flex gap-2.5 items-start">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: c.color }}>{c.num}</div>
                    <div>
                      <div className="text-[11px] font-bold text-slate-800">{c.title}</div>
                      <div className="text-[10px] text-slate-500">{c.desc}</div>
                    </div>
                  </div>
                ))}
                <div className="mt-3 rounded-lg bg-slate-900 p-3">
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-2">RULE LOGIC (SWRL文)</div>
                  <pre className="text-[10px] font-mono text-emerald-400 whitespace-pre-wrap leading-relaxed">{SWRL_LOGIC}</pre>
                </div>
              </div>
            )}
            {nlTab === "swrl" && (
              <div>
                <div className="text-[10px] font-semibold text-slate-600 mb-2">V-08 完全 SWRL ルール定義</div>
                <pre className="text-[10px] font-mono text-slate-800 bg-slate-50 rounded-lg p-3 whitespace-pre-wrap leading-relaxed border border-slate-100">{`Rule V-M2-01 (Req-M2-01 + Req-M2-02 / v1.2):
  fsa:SolicitationRecord(?sr)
  ∧ fsa:hasSolicitationStatus(?sr, :Solicited)
  ∧ NOT fsa:hasExplanationRecord(?sr, ?er)
  ─────────────────────────────
  → fsa:ExplanationDeficiency(?vio)
  ∧ fsa:hasViolationSeverity(?vio, :High)
  ∧ fsa:isTriggeredBy(?vio, ?sr)
  ∧ fsa:article(?vio, fsa:FIEA-Art40-2)`}</pre>
                <div className="mt-2 text-[9px] text-slate-400">
                  semver v1.2 │ 施行 2024-06-01 │ 承認者: 法令管理部
                </div>
              </div>
            )}
            {nlTab === "jsonld" && (
              <div>
                <div className="text-[10px] font-semibold text-slate-600 mb-2">Violation JSON-LD</div>
                <pre className="text-[10px] font-mono text-slate-800 bg-slate-50 rounded-lg p-3 whitespace-pre-wrap leading-relaxed border border-slate-100 overflow-x-auto">{JSON_LD_TEXT}</pre>
                <button className="mt-2 w-full py-1.5 rounded-lg border border-blue-200 text-xs text-blue-600 font-medium hover:bg-blue-50">
                  クリップボードにコピー
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

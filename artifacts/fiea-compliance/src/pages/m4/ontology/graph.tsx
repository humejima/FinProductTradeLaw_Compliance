import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database } from "lucide-react";

const NODES = [
  { id: "CustomerAccountHolder", x: 60,  y: 80,  color: "#3b82f6", label: "CustomerAccountHolder", sub: "FIBO ★共有", w: 170, h: 48 },
  { id: "FinancialInstrument",   x: 60,  y: 185, color: "#3b82f6", label: "FinancialInstrument",   sub: "FIBO ★共有", w: 170, h: 48 },
  { id: "RelatedPartyTx",        x: 310, y: 80,  color: "#7c3aed", label: "RelatedPartyTransaction",sub: "fsa:M4固有",  w: 190, h: 48 },
  { id: "ConflictOfInterestSit", x: 310, y: 190, color: "#7c3aed", label: "ConflictOfInterestSituation",sub: "fsa:M4固有", w: 190, h: 48 },
  { id: "InformationBarrier",    x: 560, y: 80,  color: "#8b5cf6", label: "InformationBarrier",    sub: "fsa:M4固有",  w: 170, h: 48 },
  { id: "ConflictDisclosure",    x: 560, y: 190, color: "#8b5cf6", label: "ConflictDisclosureRecord",sub: "fsa:M4固有 / WrittenContract↓", w: 170, h: 48 },
  { id: "COIViolation",          x: 800, y: 130, color: "#ef4444", label: "ConflictOfInterestViolation",sub: "fsa:違反", w: 185, h: 48 },
  { id: "IBViolation",           x: 800, y: 235, color: "#ef4444", label: "InformationBarrierViolation",sub: "fsa:COIViolation↓", w: 185, h: 48 },
];

const EDGES: { from: string; to: string; label: string; dash?: boolean }[] = [
  { from: "CustomerAccountHolder", to: "RelatedPartyTx",        label: "involvedCustomer" },
  { from: "FinancialInstrument",   to: "RelatedPartyTx",        label: "involvedInstrument" },
  { from: "RelatedPartyTx",        to: "ConflictOfInterestSit", label: "→ SWRL I-M4-01" },
  { from: "ConflictOfInterestSit", to: "InformationBarrier",    label: "→ SWRL I-M4-02" },
  { from: "ConflictOfInterestSit", to: "ConflictDisclosure",    label: "→ SWRL I-M4-03" },
  { from: "InformationBarrier",    to: "IBViolation",            label: "→ SWRL V-M4-02/06" },
  { from: "ConflictOfInterestSit", to: "COIViolation",          label: "→ SWRL V-M4-01〜V-M4-12", dash: true },
  { from: "COIViolation",          to: "IBViolation",            label: "subClassOf", dash: true },
];

function midPoint(
  fromNode: typeof NODES[number],
  toNode: typeof NODES[number],
) {
  const x1 = fromNode.x + fromNode.w;
  const y1 = fromNode.y + fromNode.h / 2;
  const x2 = toNode.x;
  const y2 = toNode.y + toNode.h / 2;
  return { x1, y1, x2, y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 };
}

export default function M4GraphDB() {
  const W = 1040;
  const H = 330;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Database className="w-6 h-6 text-violet-500" />
          GraphDB（M4）— 利益相反管理オントロジーグラフ
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M4で使用するFIBO共有クラス（青）と独自拡張クラス（紫・赤）の関係ビュー
        </p>
      </div>

      <Card className="bg-white border-border shadow-sm overflow-auto">
        <CardContent className="p-4">
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 900 }}>
            <defs>
              <marker id="arrow-m4g" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6 Z" fill="#94a3b8" />
              </marker>
              <marker id="arrow-m4g-v" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6 Z" fill="#7c3aed" />
              </marker>
            </defs>

            {/* Edges */}
            {EDGES.map((e) => {
              const fromN = NODES.find((n) => n.id === e.from);
              const toN   = NODES.find((n) => n.id === e.to);
              if (!fromN || !toN) return null;
              const { x1, y1, x2, y2, mx, my } = midPoint(fromN, toN);
              const isVio = e.label.startsWith("→ SWRL V");
              return (
                <g key={`${e.from}-${e.to}`}>
                  <line
                    x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={isVio ? "#7c3aed" : "#94a3b8"}
                    strokeWidth={isVio ? 2 : 1.5}
                    strokeDasharray={e.dash ? "5,3" : undefined}
                    markerEnd={isVio ? "url(#arrow-m4g-v)" : "url(#arrow-m4g)"}
                    opacity={0.75}
                  />
                  <text x={mx} y={my - 5} textAnchor="middle" fontSize={8} fill="#64748b"
                    style={{ fontFamily: "monospace" }}>
                    {e.label}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {NODES.map((n) => (
              <g key={n.id}>
                <rect
                  x={n.x} y={n.y} width={n.w} height={n.h}
                  rx={8} fill={n.color + "18"} stroke={n.color}
                  strokeWidth={2}
                />
                <text x={n.x + n.w / 2} y={n.y + 18} textAnchor="middle"
                  fontSize={10} fontWeight="bold" fill={n.color}
                  style={{ fontFamily: "monospace" }}>
                  {n.label.length > 22 ? n.label.slice(0, 22) + "…" : n.label}
                </text>
                <text x={n.x + n.w / 2} y={n.y + 33} textAnchor="middle"
                  fontSize={8.5} fill="#64748b" style={{ fontFamily: "sans-serif" }}>
                  {n.sub}
                </text>
              </g>
            ))}
          </svg>
        </CardContent>
      </Card>

      {/* Legend + class list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
            <CardTitle className="text-xs font-semibold">クラス一覧</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {[
                { cls: "CustomerAccountHolder",        color: "#3b82f6", tag: "FIBO共有", uri: "fibo-fbc-pas-caa:" },
                { cls: "FinancialInstrument",           color: "#3b82f6", tag: "FIBO共有", uri: "fibo-fbc-fi-fi:" },
                { cls: "RelatedPartyTransaction",       color: "#7c3aed", tag: "M4固有",  uri: "fsa:" },
                { cls: "SelfDealingTransaction",        color: "#7c3aed", tag: "M4固有",  uri: "fsa: (subClassOf RelatedPartyTx)" },
                { cls: "ConflictOfInterestSituation",   color: "#7c3aed", tag: "M4固有",  uri: "fsa:" },
                { cls: "InformationBarrier",            color: "#8b5cf6", tag: "M4固有",  uri: "fsa:" },
                { cls: "ConflictDisclosureRecord",      color: "#8b5cf6", tag: "M4固有",  uri: "fsa: (subClassOf WrittenContract)" },
                { cls: "ConflictMitigationMeasure",     color: "#8b5cf6", tag: "M4固有",  uri: "fsa:" },
                { cls: "ConflictOfInterestViolation",   color: "#ef4444", tag: "M4違反",  uri: "fsa: (subClassOf ComplianceViolation)" },
                { cls: "InformationBarrierViolation",   color: "#ef4444", tag: "M4違反",  uri: "fsa: (subClassOf COIViolation)" },
              ].map((c) => (
                <div key={c.cls} className="flex items-center gap-3 px-4 py-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                  <div className="flex-1">
                    <span className="font-mono text-[10px] font-bold text-slate-700">{c.cls}</span>
                    <span className="ml-2 text-[9px] text-slate-400">{c.uri}</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{c.tag}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
            <CardTitle className="text-xs font-semibold">SPARQLクエリ例（違反検索）</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <pre className="text-[9px] font-mono bg-slate-900 text-slate-300 p-3 rounded-lg overflow-x-auto leading-relaxed">
{`PREFIX fsa:  <https://fsa-compliance.jp/ontology/fiea#>
PREFIX fibo-fbc-pas-caa:
  <https://spec.edmcouncil.org/fibo/ontology/
   FBC/ProductsAndServices/ClientsAndAccounts/>

SELECT ?transaction ?violationCode ?severity
WHERE {
  ?transaction a fsa:ConflictOfInterestViolation ;
    fsa:violationCode ?violationCode ;
    fsa:violationSeverity ?severity .
  FILTER(?severity IN (
    :SeverityCritical, :SeverityHigh
  ))
}
ORDER BY ?severity`}
            </pre>

            <div className="mt-3 space-y-1">
              <div className="text-[10px] font-semibold text-slate-600">プレフィックス設定</div>
              {[
                { prefix: "fsa:",              uri: "https://fsa-compliance.jp/ontology/fiea#" },
                { prefix: "fibo-fbc-pas-caa:", uri: "FBC/ProductsAndServices/ClientsAndAccounts/" },
                { prefix: "fibo-fbc-fi-fi:",   uri: "FBC/FinancialInstruments/FinancialInstruments/" },
                { prefix: "fibo-fnd-agr-ctr:", uri: "FND/Agreements/Contracts/" },
              ].map((p) => (
                <div key={p.prefix} className="flex gap-2 items-start">
                  <code className="text-[9px] text-violet-600 font-bold w-36 flex-shrink-0">{p.prefix}</code>
                  <code className="text-[8.5px] text-slate-400 break-all">{p.uri}</code>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

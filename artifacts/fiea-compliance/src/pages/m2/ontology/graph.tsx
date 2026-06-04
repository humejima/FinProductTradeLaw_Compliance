import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Network, ChevronRight, Copy, Check, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

// ── M2 グラフノード定義 ──────────────────────────────────────────────────────

const NODES = [
  { id: "sr1",  type: "SolicitationRecord",    label: "SR-20260604-001", sub: "status: Solicited",           color: "#8b5cf6", x: 340, y: 120 },
  { id: "sr2",  type: "SolicitationRecord",    label: "SR-20260604-002", sub: "status: Solicited",           color: "#8b5cf6", x: 340, y: 280 },
  { id: "c1",   type: "CustomerAccountHolder", label: "C-009234",         sub: "知識: Beginner / 72歳",        color: "#3b82f6", x: 80,  y: 120 },
  { id: "c2",   type: "CustomerAccountHolder", label: "C-022108",         sub: "知識: Intermediate",          color: "#3b82f6", x: 80,  y: 280 },
  { id: "p1",   type: "FinancialInstrument",   label: "PROD-NKI-001",     sub: "仕組債 / Complex / Risk:4",   color: "#10b981", x: 340, y: 0   },
  { id: "p2",   type: "FinancialInstrument",   label: "PROD-FCD-031",     sub: "外貨建債券 / Complex / Risk:3",color: "#10b981", x: 340, y: 400 },
  { id: "er1",  type: "ExplanationRecord",     label: "(なし)",             sub: "NOT EXISTS",                  color: "#94a3b8", x: 600, y: 120 },
  { id: "er2",  type: "ExplanationRecord",     label: "ER-20260604-002",   sub: "level: Standard",             color: "#0ea5e9", x: 600, y: 280 },
  { id: "vio1", type: "ExplanationDeficiency", label: "M2-VIO-0031",       sub: "V-08 / severity: High",       color: "#ef4444", x: 820, y: 40  },
  { id: "vio2", type: "EnhancedExplanationRequired", label: "M2-VIO-0032", sub: "V-09 / severity: Medium",     color: "#f97316", x: 820, y: 280 },
] as const;

const EDGES = [
  { from: "c1",  to: "sr1",  label: "勧誘対象",    color: "#8b5cf6" },
  { from: "c2",  to: "sr2",  label: "勧誘対象",    color: "#8b5cf6" },
  { from: "p1",  to: "sr1",  label: "関連商品",    color: "#10b981" },
  { from: "p2",  to: "sr2",  label: "関連商品",    color: "#10b981" },
  { from: "sr1", to: "er1",  label: "hasExplanation (NOT EXISTS)", color: "#ef4444", dashed: true },
  { from: "sr2", to: "er2",  label: "hasExplanation",color: "#0ea5e9" },
  { from: "sr1", to: "vio1", label: "V-08発火",    color: "#ef4444" },
  { from: "sr2", to: "vio2", label: "V-09発火",    color: "#f97316" },
  { from: "er2", to: "vio2", label: "Standard説明", color: "#f97316", dashed: true },
];

// ── ノード種別定義 ──────────────────────────────────────────────────────────

const NODE_TYPES = [
  { key: "CustomerAccountHolder",      label: "顧客",          color: "#3b82f6", bg: "bg-blue-50",   text: "text-blue-700" },
  { key: "FinancialInstrument",        label: "金融商品",      color: "#10b981", bg: "bg-emerald-50",text: "text-emerald-700" },
  { key: "SolicitationRecord",         label: "勧誘記録",      color: "#8b5cf6", bg: "bg-purple-50", text: "text-purple-700" },
  { key: "ExplanationRecord",          label: "説明記録",      color: "#0ea5e9", bg: "bg-sky-50",    text: "text-sky-700" },
  { key: "ExplanationDeficiency",      label: "説明義務違反",  color: "#ef4444", bg: "bg-red-50",    text: "text-red-700" },
  { key: "EnhancedExplanationRequired",label: "拡充説明必要", color: "#f97316", bg: "bg-orange-50", text: "text-orange-700" },
] as const;

// ── SVG グラフ ────────────────────────────────────────────────────────────────

function GraphSvg({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string) => void }) {
  const W = 960, H = 460;

  // ノード位置マップ
  const pos: Record<string, { x: number; y: number }> = {};
  NODES.forEach((n) => { pos[n.id] = { x: n.x + 60, y: n.y + 50 }; });

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minHeight: 320 }}>
      <defs>
        {["#ef4444","#f97316","#8b5cf6","#0ea5e9","#10b981","#3b82f6"].map((c) => (
          <marker key={c} id={`arr-${c.replace("#","")}`} markerWidth="8" markerHeight="8"
            refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill={c} />
          </marker>
        ))}
      </defs>

      {/* Edges */}
      {EDGES.map((e, i) => {
        const s = pos[e.from], t = pos[e.to];
        if (!s || !t) return null;
        const mx = (s.x + t.x) / 2, my = (s.y + t.y) / 2;
        return (
          <g key={i}>
            <line x1={s.x} y1={s.y} x2={t.x} y2={t.y}
              stroke={e.color} strokeWidth={1.5}
              strokeDasharray={(e as any).dashed ? "5,4" : undefined}
              markerEnd={`url(#arr-${e.color.replace("#","")})`}
              opacity={0.7} />
            <text x={mx} y={my - 5} textAnchor="middle"
              fontSize={9} fill={e.color} opacity={0.85} fontFamily="monospace">
              {e.label}
            </text>
          </g>
        );
      })}

      {/* Nodes */}
      {NODES.map((n) => {
        const p = pos[n.id];
        const isSelected = selectedId === n.id;
        const typeInfo = NODE_TYPES.find((t) => t.key === n.type);
        const col = typeInfo?.color ?? "#94a3b8";
        return (
          <g key={n.id} onClick={() => onSelect(n.id)} style={{ cursor: "pointer" }}>
            <rect
              x={p.x - 72} y={p.y - 24} width={144} height={48}
              rx={8} ry={8}
              fill="white"
              stroke={col}
              strokeWidth={isSelected ? 2.5 : 1.5}
              filter={isSelected ? "drop-shadow(0 2px 6px rgba(0,0,0,0.18))" : undefined}
            />
            {/* Type strip */}
            <rect x={p.x - 72} y={p.y - 24} width={144} height={14} rx={8} ry={8} fill={col} opacity={0.15} />
            <rect x={p.x - 72} y={p.y - 17} width={144} height={7}  fill={col} opacity={0.15} />
            <text x={p.x} y={p.y - 13} textAnchor="middle" fontSize={8.5} fill={col} fontWeight="bold" fontFamily="sans-serif">
              {n.type.length > 20 ? n.type.slice(0, 19) + "…" : n.type}
            </text>
            <text x={p.x} y={p.y + 2} textAnchor="middle" fontSize={10} fill="#1e293b" fontWeight="bold" fontFamily="monospace">
              {n.label}
            </text>
            <text x={p.x} y={p.y + 16} textAnchor="middle" fontSize={8} fill="#64748b" fontFamily="sans-serif">
              {n.sub.length > 26 ? n.sub.slice(0, 25) + "…" : n.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Cypher クエリパネル ────────────────────────────────────────────────────────

const SAMPLE_QUERIES = [
  {
    title: "説明記録なし勧誘記録を取得",
    cypher: `MATCH (sr:SolicitationRecord {status: 'Solicited'})
WHERE NOT (sr)-[:HAS_EXPLANATION]->(:ExplanationRecord)
RETURN sr.solicitationId, sr.customerId, sr.instrumentId`,
  },
  {
    title: "V-08違反ノード一覧",
    cypher: `MATCH (vio:ExplanationDeficiency)
RETURN vio.violationId, vio.severity, vio.firedAt
ORDER BY vio.firedAt DESC LIMIT 20`,
  },
  {
    title: "低知識顧客×複雑商品 勧誘記録",
    cypher: `MATCH (c:CustomerAccountHolder {knowledgeLevel:'Beginner'})
     -[:IS_SUBJECT_OF]->(sr:SolicitationRecord)
     -[:RELATED_PRODUCT]->(p:ComplexFinancialInstrument)
RETURN c.customerId, sr.solicitationId, p.instrumentId`,
  },
];

export default function M2GraphDB() {
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  const selectedNode = NODES.find((n) => n.id === selected);
  const typeInfo = NODE_TYPES.find((t) => t.key === selectedNode?.type);

  const copy = (i: number, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(i);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
          <Network className="w-6 h-6 text-blue-600" /> M2 GraphDB
        </h1>
        <p className="text-sm text-slate-500">
          Neo4j グラフ上のM2説明義務ノード — 勧誘記録・説明記録・違反ノードの関係を可視化
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
        {NODE_TYPES.map((t) => (
          <div key={t.key} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm border-2 bg-white" style={{ borderColor: t.color }} />
            <span className="text-slate-500">{t.label}</span>
          </div>
        ))}
        <span className="text-slate-400 ml-auto">ノードをクリックで詳細表示</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-4">
        {/* Graph */}
        <Card className="bg-white border-border shadow-sm overflow-hidden">
          <CardHeader className="px-4 py-2.5 border-b border-slate-100 bg-slate-50 flex-row items-center gap-3">
            <Network className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-bold text-slate-700">M2 Neo4j グラフ — サンプルトレース</span>
            <Badge variant="secondary" className="text-[9px] ml-auto">{NODES.length} nodes / {EDGES.length} edges</Badge>
          </CardHeader>
          <CardContent className="p-3">
            <GraphSvg selectedId={selected} onSelect={(id) => setSelected((p) => p === id ? null : id)} />
          </CardContent>
        </Card>

        {/* Detail panel */}
        <div className="space-y-3">
          {selectedNode ? (
            <Card className="bg-white border-border shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100" style={{ backgroundColor: (typeInfo?.color ?? "#94a3b8") + "18" }}>
                <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: typeInfo?.color }}>
                  {selectedNode.type}
                </div>
                <div className="text-sm font-bold text-slate-800 font-mono mt-0.5">{selectedNode.label}</div>
              </div>
              <CardContent className="p-3 space-y-2">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">ノード属性</div>
                {selectedNode.sub.split(" / ").map((attr, i) => (
                  <div key={i} className="flex items-center justify-between text-[11px] py-1 border-b border-slate-100 last:border-0">
                    <span className="text-slate-400">{attr.split(":")[0]}</span>
                    <span className="font-mono text-slate-700 font-semibold">{attr.split(":").slice(1).join(":").trim() || attr}</span>
                  </div>
                ))}
                <div className="mt-2 pt-2 border-t border-slate-100">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">関連エッジ</div>
                  {EDGES.filter((e) => e.from === selected || e.to === selected).map((e, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-[10px] py-0.5">
                      <ChevronRight className="w-3 h-3 text-slate-300 flex-shrink-0" />
                      <span className="font-mono text-slate-600 flex-shrink-0">{e.from === selected ? e.to : e.from}</span>
                      <span className="text-slate-400">{e.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white border-border shadow-sm">
              <CardContent className="p-6 text-center text-xs text-slate-400 italic">
                ノードをクリックすると詳細が表示されます
              </CardContent>
            </Card>
          )}

          {/* Stats */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
              <CardTitle className="text-xs font-semibold text-slate-600">ノード統計</CardTitle>
            </CardHeader>
            <CardContent className="p-3 space-y-1.5">
              {NODE_TYPES.map((t) => {
                const cnt = NODES.filter((n) => n.type === t.key).length;
                return (
                  <div key={t.key} className="flex items-center gap-2 text-[11px]">
                    <div className="w-2.5 h-2.5 rounded-sm border-2 flex-shrink-0" style={{ borderColor: t.color }} />
                    <span className="flex-1 text-slate-500">{t.label}</span>
                    <span className="font-bold text-slate-700">{cnt}</span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Cypher queries */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" /> サンプルCypherクエリ（M2専用）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-3">
          {SAMPLE_QUERIES.map((q, i) => (
            <div key={i} className="rounded-lg border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200">
                <span className="text-[11px] font-semibold text-slate-600">{q.title}</span>
                <button onClick={() => copy(i, q.cypher)}
                  className="text-slate-400 hover:text-blue-500 transition-colors">
                  {copied === i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <pre className="px-3 py-2.5 text-[10px] font-mono text-slate-700 bg-white overflow-x-auto leading-relaxed whitespace-pre">
                {q.cypher}
              </pre>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

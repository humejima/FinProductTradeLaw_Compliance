import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Network, ChevronRight, Copy, Check, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

// ── M3 グラフノード定義 ──────────────────────────────────────────────────────

const NODES = [
  // Advertisement 列 (x=80)
  { id: "ad1", type: "Advertisement",        label: "AD-20260604-001", sub: "種別: Web広告 / status: Published",     color: "#ea580c", x: 80,  y: 100 },
  { id: "ad2", type: "Advertisement",        label: "AD-20260604-002", sub: "種別: メール広告 / status: Published",  color: "#ea580c", x: 80,  y: 260 },
  { id: "ad3", type: "Advertisement",        label: "AD-20260604-003", sub: "種別: SNS広告 / status: Published",     color: "#ea580c", x: 80,  y: 420 },
  // AdvertisementRecord 列 (x=330)
  { id: "ar1", type: "AdvertisementRecord",  label: "(なし)",           sub: "NOT EXISTS / 未審査",                  color: "#94a3b8", x: 330, y: 100 },
  { id: "ar2", type: "AdvertisementRecord",  label: "AREC-20260604-002",sub: "status: Approved / 審査済み",           color: "#0ea5e9", x: 330, y: 260 },
  { id: "ar3", type: "AdvertisementRecord",  label: "AREC-20260604-003",sub: "status: Approved / 審査済み",           color: "#0ea5e9", x: 330, y: 420 },
  // FinancialInstrument 列 (x=580)
  { id: "fi1", type: "FinancialInstrument",  label: "PROD-NKI-001",    sub: "仕組債 / Risk:5 / Complex",            color: "#10b981", x: 580, y: 100 },
  { id: "fi2", type: "FinancialInstrument",  label: "PROD-INV-031",    sub: "投資信託 / Risk:3",                    color: "#10b981", x: 580, y: 420 },
  // AdvertisingViolation 列 (x=840)
  { id: "vio1", type: "AdvertisingViolation",label: "M3-VIO-0001",     sub: "V-M3-01 / High",                       color: "#ef4444", x: 840, y: 100 },
  { id: "vio2", type: "AdvertisingViolation",label: "M3-VIO-0002",     sub: "V-M3-02 / Critical",                   color: "#b91c1c", x: 840, y: 260 },
  { id: "vio3", type: "AdvertisingViolation",label: "M3-VIO-0003",     sub: "V-M3-04 / Critical",                   color: "#b91c1c", x: 840, y: 420 },
] as const;

const EDGES = [
  { from: "ad1", to: "ar1",  label: "hasRecord (NOT EXISTS)", color: "#ef4444", dashed: true },
  { from: "ad2", to: "ar2",  label: "hasRecord",              color: "#0ea5e9" },
  { from: "ad3", to: "ar3",  label: "hasRecord",              color: "#0ea5e9" },
  { from: "ad1", to: "fi1",  label: "advertises",             color: "#10b981" },
  { from: "ad3", to: "fi2",  label: "advertises",             color: "#10b981" },
  { from: "ad1", to: "vio1", label: "V-M3-01発火",            color: "#ef4444" },
  { from: "ar2", to: "vio2", label: "禁止表現検知",            color: "#b91c1c" },
  { from: "ar3", to: "vio3", label: "リスク表示欠如",          color: "#b91c1c" },
];

// ── ノード種別定義 ──────────────────────────────────────────────────────────

const NODE_TYPES = [
  { key: "Advertisement",         label: "広告",          color: "#ea580c", bg: "bg-orange-50",  text: "text-orange-700" },
  { key: "AdvertisementRecord",   label: "審査記録",      color: "#0ea5e9", bg: "bg-sky-50",     text: "text-sky-700"    },
  { key: "FinancialInstrument",   label: "金融商品",      color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-700"},
  { key: "AdvertisingViolation",  label: "広告規制違反",  color: "#ef4444", bg: "bg-red-50",     text: "text-red-700"    },
] as const;

// ── SVG グラフ ────────────────────────────────────────────────────────────────

function GraphSvg({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string) => void }) {
  const W = 1000, H = 540;
  const pos: Record<string, { x: number; y: number }> = {};
  NODES.forEach((n) => { pos[n.id] = { x: n.x + 60, y: n.y + 50 }; });

  const ARROW_COLORS = [...new Set(EDGES.map((e) => e.color))];

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minHeight: 340 }}>
      <defs>
        {ARROW_COLORS.map((c) => (
          <marker key={c} id={`arr-${c.replace("#", "")}`}
            markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill={c} />
          </marker>
        ))}
      </defs>

      {/* Column labels */}
      {[
        { label: "Advertisement",        x: 80  + 60 },
        { label: "AdvertisementRecord",  x: 330 + 60 },
        { label: "FinancialInstrument",  x: 580 + 60 },
        { label: "AdvertisingViolation", x: 840 + 60 },
      ].map((col) => (
        <text key={col.label} x={col.x} y={20} textAnchor="middle"
          fontSize={9} fill="#94a3b8" fontWeight="700" fontFamily="monospace"
          letterSpacing="0.03em">
          {col.label}
        </text>
      ))}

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
              markerEnd={`url(#arr-${e.color.replace("#", "")})`}
              opacity={0.65} />
            <text x={mx} y={my - 6} textAnchor="middle"
              fontSize={8.5} fill={e.color} opacity={0.9} fontFamily="sans-serif">
              {e.label}
            </text>
          </g>
        );
      })}

      {/* Nodes */}
      {NODES.map((n) => {
        const p = pos[n.id];
        const isSelected = selectedId === n.id;
        const col = n.color;
        return (
          <g key={n.id} onClick={() => onSelect(n.id)} style={{ cursor: "pointer" }}>
            <rect
              x={p.x - 76} y={p.y - 26} width={152} height={52}
              rx={8} ry={8}
              fill="white"
              stroke={col}
              strokeWidth={isSelected ? 2.5 : 1.5}
              filter={isSelected ? "drop-shadow(0 2px 8px rgba(0,0,0,0.18))" : undefined}
            />
            {/* Type color strip */}
            <rect x={p.x - 76} y={p.y - 26} width={152} height={14} rx={8} ry={8} fill={col} opacity={0.15} />
            <rect x={p.x - 76} y={p.y - 19} width={152} height={7}   fill={col} opacity={0.15} />
            <text x={p.x} y={p.y - 15} textAnchor="middle" fontSize={8} fill={col} fontWeight="bold" fontFamily="sans-serif">
              {n.type.length > 22 ? n.type.slice(0, 21) + "…" : n.type}
            </text>
            <text x={p.x} y={p.y + 2} textAnchor="middle" fontSize={9.5} fill="#1e293b" fontWeight="bold" fontFamily="monospace">
              {n.label}
            </text>
            <text x={p.x} y={p.y + 18} textAnchor="middle" fontSize={7.5} fill="#64748b" fontFamily="sans-serif">
              {n.sub.length > 30 ? n.sub.slice(0, 29) + "…" : n.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Cypher サンプルクエリ ───────────────────────────────────────────────────────

const SAMPLE_QUERIES = [
  {
    title: "審査記録なし広告を取得（V-M3-01 対象）",
    cypher: `MATCH (ad:Advertisement {status: 'Published'})
WHERE NOT (ad)-[:HAS_RECORD]->(:AdvertisementRecord)
RETURN ad.advertisementId, ad.adType, ad.publishedAt
ORDER BY ad.publishedAt DESC`,
  },
  {
    title: "禁止表現違反ノード一覧（V-M3-02）",
    cypher: `MATCH (vio:AdvertisingViolation {violationCode: 'V-M3-02'})
RETURN vio.violationId, vio.severity, vio.detectedAt,
       vio.prohibitedExpression
ORDER BY vio.detectedAt DESC LIMIT 20`,
  },
  {
    title: "リスク表示欠如 広告×金融商品（V-M3-04）",
    cypher: `MATCH (ad:Advertisement)-[:ADVERTISES]->(fi:FinancialInstrument)
      -[:HAS_RECORD]->(rec:AdvertisementRecord)
WHERE rec.riskDisclosurePresent = false
RETURN ad.advertisementId, fi.instrumentId, fi.riskGrade,
       rec.reviewedAt`,
  },
];

// ── Main ──────────────────────────────────────────────────────────────────────

export default function M3GraphDB() {
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  const selectedNode = NODES.find((n) => n.id === selected) as typeof NODES[number] | undefined;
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
          <Network className="w-6 h-6 text-orange-500" /> M3 GraphDB
        </h1>
        <p className="text-sm text-slate-500">
          Neo4j グラフ上のM3広告規制ノード — 広告・審査記録・金融商品・違反ノードの関係を可視化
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
        <div className="ml-auto flex items-center gap-3 text-slate-400">
          <span className="flex items-center gap-1">
            <span className="inline-block w-6 border-t border-dashed border-red-400" /> 未審査（NOT EXISTS）
          </span>
          <span>ノードをクリックで詳細表示</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-4">
        {/* Graph */}
        <Card className="bg-white border-border shadow-sm overflow-hidden">
          <CardHeader className="px-4 py-2.5 border-b border-slate-100 bg-slate-50 flex-row items-center gap-3">
            <Network className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-bold text-slate-700">M3 Neo4j グラフ — サンプルトレース（広告規制）</span>
            <Badge variant="secondary" className="text-[9px] ml-auto">
              {NODES.length} nodes / {EDGES.length} edges
            </Badge>
          </CardHeader>
          <CardContent className="p-3">
            <GraphSvg
              selectedId={selected}
              onSelect={(id) => setSelected((p) => (p === id ? null : id))}
            />
          </CardContent>
        </Card>

        {/* Right panel */}
        <div className="space-y-3">
          {/* Detail */}
          {selectedNode ? (
            <Card className="bg-white border-border shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100"
                style={{ backgroundColor: (selectedNode.color) + "18" }}>
                <div className="text-[10px] font-bold uppercase tracking-widest"
                  style={{ color: selectedNode.color }}>
                  {selectedNode.type}
                </div>
                <div className="text-sm font-bold text-slate-800 font-mono mt-0.5">
                  {selectedNode.label}
                </div>
              </div>
              <CardContent className="p-3 space-y-2">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">ノード属性</div>
                {selectedNode.sub.split(" / ").map((attr, i) => (
                  <div key={i} className="flex items-center justify-between text-[11px] py-1 border-b border-slate-100 last:border-0">
                    <span className="text-slate-400">{attr.split(":")[0]}</span>
                    <span className="font-mono text-slate-700 font-semibold">
                      {attr.split(":").slice(1).join(":").trim() || attr}
                    </span>
                  </div>
                ))}
                <div className="mt-2 pt-2 border-t border-slate-100">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">関連エッジ</div>
                  {EDGES.filter((e) => e.from === selected || e.to === selected).map((e, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-[10px] py-0.5">
                      <ChevronRight className="w-3 h-3 text-slate-300 flex-shrink-0" />
                      <span className="font-mono text-slate-600 flex-shrink-0">
                        {e.from === selected ? e.to : e.from}
                      </span>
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

          {/* Node stats */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
              <CardTitle className="text-xs font-semibold text-slate-600">ノード統計</CardTitle>
            </CardHeader>
            <CardContent className="p-3 space-y-1.5">
              {NODE_TYPES.map((t) => {
                const cnt = NODES.filter((n) => n.type === t.key).length;
                return (
                  <div key={t.key} className="flex items-center gap-2 text-[11px]">
                    <div className="w-2.5 h-2.5 rounded-sm border-2 flex-shrink-0"
                      style={{ borderColor: t.color }} />
                    <span className="flex-1 text-slate-500">{t.label}</span>
                    <span className="font-bold text-slate-700">{cnt}</span>
                  </div>
                );
              })}
              <div className="pt-1.5 mt-1 border-t border-slate-100 text-[10px] text-slate-400">
                サンプルデータ 3トレース
              </div>
            </CardContent>
          </Card>

          {/* Trace legend */}
          <Card className="bg-orange-50 border-orange-200 shadow-sm">
            <CardHeader className="pb-2 border-b border-orange-200 px-4 pt-3">
              <CardTitle className="text-xs font-semibold text-orange-700">トレース凡例</CardTitle>
            </CardHeader>
            <CardContent className="p-3 space-y-2 text-[10px]">
              <div className="flex gap-2">
                <span className="font-bold text-orange-600">AD-001</span>
                <span className="text-slate-600">審査前公開 → V-M3-01発火（High）</span>
              </div>
              <div className="flex gap-2">
                <span className="font-bold text-orange-600">AD-002</span>
                <span className="text-slate-600">禁止表現あり → V-M3-02発火（Critical）</span>
              </div>
              <div className="flex gap-2">
                <span className="font-bold text-orange-600">AD-003</span>
                <span className="text-slate-600">リスク表示欠如 → V-M3-04発火（Critical）</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Cypher queries */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4 text-orange-500" /> サンプルCypherクエリ（M3広告規制専用）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-3">
          {SAMPLE_QUERIES.map((q, i) => (
            <div key={i} className="rounded-lg border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200">
                <span className="text-[11px] font-semibold text-slate-600">{q.title}</span>
                <button onClick={() => copy(i, q.cypher)}
                  className="text-slate-400 hover:text-orange-500 transition-colors">
                  {copied === i
                    ? <Check className="w-3.5 h-3.5 text-emerald-500" />
                    : <Copy className="w-3.5 h-3.5" />}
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

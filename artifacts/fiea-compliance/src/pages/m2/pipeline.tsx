import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText, Code2, Shield, ArrowRight, ZoomIn, ZoomOut, RotateCcw, ExternalLink, ChevronRight,
} from "lucide-react";

// ── Static M2 pipeline data ────────────────────────────────────────────────────

const M2_ARTICLES = [
  { id: "art-37-3",      code: "第37条の3",    title: "契約締結前書面の交付義務" },
  { id: "art-40-2",      code: "第40条の2",    title: "説明義務（重要事項の説明）" },
  { id: "art-cabinet-117", code: "内閣府令117条", title: "高齢顧客への追加説明・確認義務" },
];

const M2_REQUIREMENTS = [
  { id: "req-m2-001", reqId: "REQ-M2-001", title: "説明記録の作成・保存",           articleId: "art-40-2",       ruleIds: ["V-08"] },
  { id: "req-m2-002", reqId: "REQ-M2-002", title: "契約締結前書面の交付",           articleId: "art-37-3",       ruleIds: ["V-08"] },
  { id: "req-m2-003", reqId: "REQ-M2-003", title: "知識レベルに応じた適切な説明",  articleId: "art-40-2",       ruleIds: ["V-09"] },
  { id: "req-m2-004", reqId: "REQ-M2-004", title: "高齢顧客理解度確認",             articleId: "art-cabinet-117", ruleIds: ["V-09"] },
  { id: "req-m2-005", reqId: "REQ-M2-005", title: "家族同席推奨",                   articleId: "art-cabinet-117", ruleIds: ["V-10"] },
];

const M2_RULES = [
  {
    id: "rule-v08", ruleId: "V-08", ruleName: "説明記録なし → ExplanationDeficiency",
    severity: "High", status: "確定済",
    ruleBody: `SolicitationRecord(?sr) ^\nhasSolicitationStatus(?sr, :Solicited) ^\nNOT hasExplanationRecord(?sr, ?er)`,
    ruleHead: `ExplanationDeficiency(?vio) ^\nhasViolationSeverity(?vio, :High) ^\nisTriggeredBy(?vio, ?sr)`,
  },
  {
    id: "rule-v09", ruleId: "V-09", ruleName: "低知識×複雑商品×標準説明 → EnhancedExplanationRequired",
    severity: "Medium", status: "確定済",
    ruleBody: `SolicitationRecord(?sr) ^\nhasExplanationRecord(?sr, ?er) ^\nknowledgeLevel(?c, :KnowledgeLow) ^\nComplexFinancialInstrument(?p) ^\nhasExplanationLevel(?er, :ExplanationStandard)`,
    ruleHead: `EnhancedExplanationRequired(?vio) ^\nhasViolationSeverity(?vio, :Medium) ^\nisTriggeredBy(?vio, ?sr)`,
  },
  {
    id: "rule-v10", ruleId: "V-10", ruleName: "高齢顧客×家族同席なし → FamilyPresenceRequired",
    severity: "Low", status: "ドラフト",
    ruleBody: `SolicitationRecord(?sr) ^\ncustomerAge(?c, ?age) ^\nswrlb:greaterThanOrEqual(?age, 70) ^\nComplexFinancialInstrument(?p) ^\nfamilyPresent(?er, false)`,
    ruleHead: `FamilyPresenceRequired(?vio) ^\nhasViolationSeverity(?vio, :Low) ^\nisTriggeredBy(?vio, ?sr)`,
  },
];

// ── Colour tokens ──────────────────────────────────────────────────────────────

const COL = {
  article: { bg: "bg-blue-50",   border: "border-blue-300",  text: "text-blue-800",  badge: "bg-blue-100 text-blue-700 border-blue-300",   dot: "#3b82f6" },
  req:     { bg: "bg-violet-50", border: "border-violet-300",text: "text-violet-800",badge: "bg-violet-100 text-violet-700 border-violet-300",dot: "#8b5cf6" },
  vrule:   { bg: "bg-red-50",    border: "border-red-300",   text: "text-red-800",   badge: "bg-red-100 text-red-700 border-red-200",        dot: "#ef4444" },
  swrl:    { bg: "bg-slate-900", border: "border-slate-700", text: "text-slate-200", badge: "bg-slate-700 text-slate-300 border-slate-600",  dot: "#94a3b8" },
} as const;

const SEV_COLOR: Record<string, string> = { High: "#ea580c", Medium: "#ca8a04", Low: "#16a34a" };

// ── SVG overlay ────────────────────────────────────────────────────────────────

interface NodeRef { id: string; el: HTMLDivElement | null; }
type ConnEdge = { fromId: string; toId: string; color: string };

function useSvgLines(
  nodeRefs: React.MutableRefObject<NodeRef[]>,
  edges: ConnEdge[],
  containerRef: React.RefObject<HTMLDivElement | null>,
  zoom: number,
) {
  const [paths, setPaths] = useState<{ d: string; color: string; key: string }[]>([]);
  const edgesRef = useRef(edges);
  const zoomRef  = useRef(zoom);
  useEffect(() => { edgesRef.current = edges; }, [edges]);
  useEffect(() => { zoomRef.current  = zoom;  }, [zoom]);

  const recalc = useCallback(() => {
    if (!containerRef.current) return;
    const cRect = containerRef.current.getBoundingClientRect();
    const z = zoomRef.current;
    const newPaths: { d: string; color: string; key: string }[] = [];
    for (const edge of edgesRef.current) {
      const from = nodeRefs.current.find((n) => n.id === edge.fromId);
      const to   = nodeRefs.current.find((n) => n.id === edge.toId);
      if (!from?.el || !to?.el) continue;
      const fR = from.el.getBoundingClientRect();
      const tR = to.el.getBoundingClientRect();
      const x1 = (fR.right - cRect.left) / z;
      const y1 = (fR.top - cRect.top + fR.height / 2) / z;
      const x2 = (tR.left  - cRect.left) / z;
      const y2 = (tR.top - cRect.top + tR.height / 2) / z;
      const cx1 = x1 + (x2 - x1) * 0.45;
      const cx2 = x2 - (x2 - x1) * 0.45;
      newPaths.push({ d: `M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2}`, color: edge.color, key: `${edge.fromId}-${edge.toId}` });
    }
    setPaths((prev) => {
      if (prev.length === newPaths.length && prev.every((p, i) => p.d === newPaths[i].d && p.key === newPaths[i].key)) return prev;
      return newPaths;
    });
  }, [nodeRefs, containerRef]);

  useEffect(() => {
    edgesRef.current = edges;
    zoomRef.current  = zoom;
    const id = requestAnimationFrame(recalc);
    return () => cancelAnimationFrame(id);
  }, [edges, zoom, recalc]);

  useEffect(() => {
    const ro = new ResizeObserver(() => requestAnimationFrame(recalc));
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [recalc, containerRef]);

  return paths;
}

// ── Node card ──────────────────────────────────────────────────────────────────

interface NodeCardProps {
  id: string;
  colorKey: keyof typeof COL;
  title: string;
  sub?: string;
  badge?: string;
  badgeColor?: string;
  code?: string;
  href?: string;
  onRef: (id: string, el: HTMLDivElement | null) => void;
}

function NodeCard({ id, colorKey, title, sub, badge, badgeColor, code, href, onRef }: NodeCardProps) {
  const c = COL[colorKey];
  return (
    <div
      ref={(el) => onRef(id, el)}
      className={cn("rounded-xl border-2 p-3 shadow-sm hover:shadow-md transition-shadow w-full", c.bg, c.border)}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="font-mono font-bold text-[10px] text-slate-400">{id}</div>
        {badge && (
          <Badge variant="outline" className={cn("text-[9px] flex-shrink-0", badgeColor ?? c.badge)}>{badge}</Badge>
        )}
      </div>
      <p className={cn("text-[11px] font-semibold leading-tight mb-1", c.text)}>{title}</p>
      {sub && <p className="text-[9px] text-slate-400 leading-snug">{sub}</p>}
      {code && (
        <pre className="mt-2 text-[8px] font-mono text-green-300 bg-slate-800 rounded p-1.5 leading-relaxed overflow-hidden whitespace-pre-wrap line-clamp-4">
          {code}
        </pre>
      )}
      {href && (
        <Link href={href}>
          <div className="mt-1.5 flex items-center gap-1 text-[9px] text-blue-500 hover:text-blue-700 cursor-pointer">
            <ExternalLink className="w-2.5 h-2.5" /> 詳細
          </div>
        </Link>
      )}
    </div>
  );
}

// ── Column header ──────────────────────────────────────────────────────────────

function ColHeader({ icon: Icon, label, count, color }: { icon: React.ElementType; label: string; count?: number; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 px-1">
      <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0", color)}>
        <Icon className="w-3.5 h-3.5 text-white" />
      </div>
      <div>
        <div className="text-xs font-bold text-slate-700">{label}</div>
        {count !== undefined && <div className="text-[9px] text-slate-400">{count}件</div>}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

const ARTICLE_COLORS: Record<string, string> = {
  "art-37-3":       "bg-blue-100 text-blue-700 border-blue-200",
  "art-40-2":       "bg-violet-100 text-violet-700 border-violet-200",
  "art-cabinet-117":"bg-amber-100 text-amber-700 border-amber-200",
};

export default function M2Pipeline() {
  const [selectedArticleId, setSelectedArticleId] = useState<string>("art-40-2");
  const [zoom, setZoom] = useState(1);

  const containerRef  = useRef<HTMLDivElement>(null);
  const nodeRefsStore = useRef<NodeRef[]>([]);

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    const existing = nodeRefsStore.current.find((n) => n.id === id);
    if (existing) existing.el = el;
    else nodeRefsStore.current.push({ id, el });
  }, []);

  const article      = M2_ARTICLES.find((a) => a.id === selectedArticleId);
  const filteredReqs = M2_REQUIREMENTS.filter((r) => r.articleId === selectedArticleId);
  const reqRuleIds   = new Set(filteredReqs.flatMap((r) => r.ruleIds));
  const filteredRules = M2_RULES.filter((r) => reqRuleIds.has(r.ruleId));

  const edges = useMemo<ConnEdge[]>(() => {
    const list: ConnEdge[] = [];
    filteredReqs.forEach((req) => {
      list.push({ fromId: selectedArticleId, toId: req.id, color: COL.req.dot });
      req.ruleIds.forEach((ruleId) => {
        const rule = M2_RULES.find((r) => r.ruleId === ruleId);
        if (!rule) return;
        list.push({ fromId: req.id, toId: rule.id, color: COL.vrule.dot });
        list.push({ fromId: rule.id, toId: `swrl-${rule.id}`, color: COL.swrl.dot });
      });
    });
    return list;
  }, [selectedArticleId, filteredReqs]);

  const paths = useSvgLines(nodeRefsStore, edges, containerRef, zoom);

  const COL_W = 220;
  const GAP   = 52;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 mb-4 flex-shrink-0 flex-wrap">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1">
            <Link href="/m2/law"><span className="hover:text-blue-600 cursor-pointer">法令ダッシュ</span></Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/m2/requirements"><span className="hover:text-blue-600 cursor-pointer">要件マッピング</span></Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-600 font-semibold">パイプライン構造図</span>
          </div>
          <h1 className="text-lg font-bold text-slate-800">
            M2 パイプライン構造図 — 条文 → 要件 → SWRLルール
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            第37条の3・第40条の2・内閣府令117条 → REQ-M2 → V-08/V-09/V-10 の依存構造を可視化
          </p>
        </div>
        <div className="flex items-center gap-1 bg-white border border-border rounded-lg shadow-sm px-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom((z) => Math.max(z - 0.15, 0.45))}>
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <span className="text-[11px] font-mono text-slate-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom((z) => Math.min(z + 0.15, 1.6))}>
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom(1)}>
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Article selector */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-500">対象条文：</span>
        {M2_ARTICLES.map((art) => (
          <button
            key={art.id}
            onClick={() => setSelectedArticleId(art.id)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all",
              selectedArticleId === art.id
                ? "bg-slate-800 text-white border-slate-800 shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-400",
            )}
          >
            {art.code}
          </button>
        ))}
        {article && (
          <span className="text-[11px] text-slate-400 ml-1">— {article.title}</span>
        )}
      </div>

      {/* Stats strip */}
      <div className="flex items-center gap-3 mb-4 flex-shrink-0 flex-wrap">
        {[
          { label: "対象条文", value: 1, color: "text-blue-700 bg-blue-50 border-blue-200" },
          { label: "法令要件", value: filteredReqs.length, color: "text-violet-700 bg-violet-50 border-violet-200" },
          { label: "V-Rules",  value: filteredRules.length, color: "text-red-700 bg-red-50 border-red-200" },
          { label: "SWRLコード", value: filteredRules.length, color: "text-slate-700 bg-slate-50 border-slate-200" },
        ].map((s) => (
          <div key={s.label} className={cn("flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-semibold", s.color)}>
            <span className="text-lg font-bold tabular-nums">{s.value}</span>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Canvas */}
      <div className="flex-1 min-h-0 overflow-auto bg-slate-50 border border-border rounded-xl">
        <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left", minWidth: `${(COL_W + GAP) * 4}px` }}>
          <div ref={containerRef} className="relative p-6" style={{ minHeight: "500px" }}>
            {/* SVG overlay */}
            <svg
              ref={undefined}
              className="pointer-events-none absolute inset-0 w-full h-full"
              style={{ zIndex: 0 }}
            >
              <defs>
                <marker id="arrow-m2" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L6,3 z" fill="#94a3b8" />
                </marker>
              </defs>
              {paths.map((p) => (
                <path
                  key={p.key}
                  d={p.d}
                  stroke={p.color}
                  strokeWidth={1.5}
                  fill="none"
                  opacity={0.55}
                  strokeDasharray="4 2"
                />
              ))}
            </svg>

            {/* Columns */}
            <div className="relative z-10 grid" style={{ gridTemplateColumns: `${COL_W}px ${COL_W}px ${COL_W}px ${COL_W}px`, gap: `${GAP}px` }}>
              {/* Col 1: 条文 */}
              <div>
                <ColHeader icon={FileText} label="対象条文" count={1} color="bg-blue-500" />
                {article && (
                  <NodeCard
                    id={article.id}
                    colorKey="article"
                    title={article.code}
                    sub={article.title}
                    badge={ARTICLE_COLORS[article.id] ? "対象" : undefined}
                    badgeColor={ARTICLE_COLORS[article.id]}
                    onRef={registerRef}
                  />
                )}
              </div>

              {/* Col 2: 法令要件 */}
              <div className="space-y-2">
                <ColHeader icon={FileText} label="法令要件（REQ-M2）" count={filteredReqs.length} color="bg-violet-500" />
                {filteredReqs.length === 0
                  ? <p className="text-[10px] text-slate-400 italic">この条文に対応する要件なし</p>
                  : filteredReqs.map((req) => (
                    <NodeCard
                      key={req.id}
                      id={req.id}
                      colorKey="req"
                      title={req.reqId}
                      sub={req.title}
                      href="/m2/requirements"
                      onRef={registerRef}
                    />
                  ))}
              </div>

              {/* Col 3: V-Rules */}
              <div className="space-y-2">
                <ColHeader icon={Shield} label="V-Rules（違反検知）" count={filteredRules.length} color="bg-red-500" />
                {filteredRules.length === 0
                  ? <p className="text-[10px] text-slate-400 italic">ルールなし</p>
                  : filteredRules.map((rule) => (
                    <NodeCard
                      key={rule.id}
                      id={rule.id}
                      colorKey="vrule"
                      title={rule.ruleId}
                      sub={rule.ruleName}
                      badge={rule.severity}
                      badgeColor={`border px-1.5 py-0.5 rounded text-[9px] font-bold`}
                      href="/m2/rules"
                      onRef={registerRef}
                    />
                  ))}
              </div>

              {/* Col 4: SWRL */}
              <div className="space-y-2">
                <ColHeader icon={Code2} label="SWRLコード" count={filteredRules.length} color="bg-slate-600" />
                {filteredRules.map((rule) => (
                  <NodeCard
                    key={`swrl-${rule.id}`}
                    id={`swrl-${rule.id}`}
                    colorKey="swrl"
                    title={`${rule.ruleId} Body`}
                    code={rule.ruleBody}
                    href="/m2/swrl-workbench"
                    onRef={registerRef}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 flex-shrink-0 flex-wrap">
        {[
          { color: "bg-blue-400",   label: "条文" },
          { color: "bg-violet-400", label: "法令要件" },
          { color: "bg-red-400",    label: "V-Rule" },
          { color: "bg-slate-500",  label: "SWRLコード" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <div className={cn("w-2.5 h-2.5 rounded-sm", l.color)} />
            {l.label}
          </div>
        ))}
        <ArrowRight className="w-3 h-3 text-slate-300 mx-1" />
        <span className="text-[10px] text-slate-400">条文を切り替えると対応する要件・ルールが絞り込まれます</span>
      </div>
    </div>
  );
}

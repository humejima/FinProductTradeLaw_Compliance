import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  useListArticles,
  useListRequirements,
  useListSwrlRules,
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FileText,
  ChevronRight,
  Code2,
  Layers,
  Shield,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ExternalLink,
} from "lucide-react";

// ── Colour tokens ──────────────────────────────────────────────────────────────

const COL = {
  article: {
    bg: "bg-amber-50",   border: "border-amber-300",  text: "text-amber-800",
    badge: "bg-amber-100 text-amber-700 border-amber-300",
    dot: "#f59e0b",
  },
  req: {
    bg: "bg-blue-50",    border: "border-blue-300",    text: "text-blue-800",
    badge: "bg-blue-100 text-blue-700 border-blue-300",
    dot: "#3b82f6",
  },
  irule: {
    bg: "bg-teal-50",   border: "border-teal-300",    text: "text-teal-800",
    badge: "bg-teal-100 text-teal-700 border-teal-200",
    dot: "#14b8a6",
  },
  vrule: {
    bg: "bg-red-50",    border: "border-red-300",     text: "text-red-800",
    badge: "bg-red-100 text-red-700 border-red-200",
    dot: "#ef4444",
  },
  swrl: {
    bg: "bg-slate-900", border: "border-slate-700",   text: "text-slate-200",
    badge: "bg-slate-700 text-slate-300 border-slate-600",
    dot: "#94a3b8",
  },
} as const;

// ── Types ──────────────────────────────────────────────────────────────────────

interface NodeRef {
  id: string;
  el: HTMLDivElement | null;
}

type ConnEdge = {
  fromId: string;
  toId: string;
  color: string;
};

// ── SVG connector overlay ──────────────────────────────────────────────────────

function useSvgLines(
  nodeRefs: React.MutableRefObject<NodeRef[]>,
  edges: ConnEdge[],
  containerRef: React.RefObject<HTMLDivElement | null>,
  zoom: number,
) {
  const [paths, setPaths] = useState<{ d: string; color: string; key: string }[]>([]);

  // Keep edges + zoom in a ref so recalc doesn't need them as deps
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
      const fromNode = nodeRefs.current.find((n) => n.id === edge.fromId);
      const toNode   = nodeRefs.current.find((n) => n.id === edge.toId);
      if (!fromNode?.el || !toNode?.el) continue;

      const fRect = fromNode.el.getBoundingClientRect();
      const tRect = toNode.el.getBoundingClientRect();

      const x1 = (fRect.right - cRect.left) / z;
      const y1 = (fRect.top   - cRect.top  + fRect.height / 2) / z;
      const x2 = (tRect.left  - cRect.left) / z;
      const y2 = (tRect.top   - cRect.top  + tRect.height / 2) / z;

      const cx1 = x1 + (x2 - x1) * 0.45;
      const cx2 = x2 - (x2 - x1) * 0.45;
      const d = `M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2}`;
      newPaths.push({ d, color: edge.color, key: `${edge.fromId}-${edge.toId}` });
    }

    setPaths((prev) => {
      // Skip state update if nothing changed (prevents loop)
      if (
        prev.length === newPaths.length &&
        prev.every((p, i) => p.d === newPaths[i].d && p.key === newPaths[i].key)
      ) return prev;
      return newPaths;
    });
  }, [nodeRefs, containerRef]);  // stable deps only

  // Re-run when edges or zoom changes (via ref sync + manual trigger)
  useEffect(() => {
    edgesRef.current = edges;
    zoomRef.current  = zoom;
    // Use rAF so DOM has settled before measuring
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

// ── Pipeline node card ──────────────────────────────────────────────────────────

interface NodeCardProps {
  id: string;
  colorKey: keyof typeof COL;
  title: string;
  sub?: string;
  badge?: string;
  code?: string;
  href?: string;
  onRef: (id: string, el: HTMLDivElement | null) => void;
}

function NodeCard({ id, colorKey, title, sub, badge, code, href, onRef }: NodeCardProps) {
  const c = COL[colorKey];
  return (
    <div
      ref={(el) => onRef(id, el)}
      className={cn(
        "rounded-xl border-2 p-3 shadow-sm transition-shadow hover:shadow-md",
        c.bg, c.border,
        "w-full",
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="font-mono font-bold text-[10px] text-slate-400">{id}</div>
        {badge && (
          <Badge variant="outline" className={cn("text-[9px] flex-shrink-0", c.badge)}>
            {badge}
          </Badge>
        )}
      </div>
      <p className={cn("text-[11px] font-semibold leading-tight mb-1", c.text)}>{title}</p>
      {sub && <p className="text-[9px] text-slate-400 truncate">{sub}</p>}
      {code && (
        <pre className="mt-2 text-[8.5px] font-mono text-slate-300 bg-slate-800 rounded p-1.5 leading-relaxed overflow-hidden line-clamp-3 whitespace-pre-wrap">
          {code}
        </pre>
      )}
      {href && (
        <Link href={href}>
          <div className="mt-2 flex items-center gap-1 text-[9px] text-blue-500 hover:text-blue-700 cursor-pointer">
            <ExternalLink className="w-2.5 h-2.5" /> 詳細
          </div>
        </Link>
      )}
    </div>
  );
}

// ── Column header ──────────────────────────────────────────────────────────────

function ColHeader({
  icon: Icon,
  label,
  count,
  color,
}: {
  icon: React.ElementType;
  label: string;
  count?: number;
  color: string;
}) {
  return (
    <div className={cn("flex items-center gap-2 mb-3 px-1")}>
      <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0", color)}>
        <Icon className="w-3.5 h-3.5 text-white" />
      </div>
      <div>
        <div className="text-xs font-bold text-slate-700">{label}</div>
        {count !== undefined && (
          <div className="text-[9px] text-slate-400">{count}件</div>
        )}
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────

export default function SwrlPipeline() {
  const { data: articles  = [] } = useListArticles();
  const { data: reqs      = [] } = useListRequirements();
  const { data: rules     = [] } = useListSwrlRules();

  const [selectedArticleId, setSelectedArticleId] = useState<string>("art-40");
  const [zoom, setZoom] = useState(1);

  const containerRef   = useRef<HTMLDivElement>(null);
  const svgRef         = useRef<SVGSVGElement>(null);
  const nodeRefsStore  = useRef<NodeRef[]>([]);

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    const existing = nodeRefsStore.current.find((n) => n.id === id);
    if (existing) { existing.el = el; }
    else          { nodeRefsStore.current.push({ id, el }); }
  }, []);

  // ── Filter data ──────────────────────────────────────────────────────────────
  const article      = articles.find((a) => a.id === selectedArticleId);
  const filteredReqs = reqs.filter((r) => r.articleId === selectedArticleId);

  const reqRuleIds   = new Set(filteredReqs.flatMap((r) => r.ruleIds));
  const filteredRules = rules.filter((r) => reqRuleIds.has(r.ruleId));

  const iRules = filteredRules.filter((r) => r.ruleType === "I-Rule");
  const vRules = filteredRules.filter((r) => r.ruleType === "V-Rule");

  // ── Build edge list (memoized to avoid identity churn → infinite loop) ────────
  const edges = useMemo<ConnEdge[]>(() => {
    const list: ConnEdge[] = [];
    filteredReqs.forEach((req) => {
      list.push({ fromId: selectedArticleId, toId: req.id, color: COL.req.dot });
      req.ruleIds.forEach((ruleId) => {
        const rule = rules.find((r) => r.ruleId === ruleId);
        if (!rule) return;
        const isI = rule.ruleType === "I-Rule";
        list.push({ fromId: req.id, toId: rule.id, color: isI ? COL.irule.dot : COL.vrule.dot });
        list.push({ fromId: rule.id, toId: `swrl-${rule.id}`, color: COL.swrl.dot });
      });
    });
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedArticleId, filteredReqs, rules]);

  // ── SVG paths ────────────────────────────────────────────────────────────────
  const paths = useSvgLines(nodeRefsStore, edges, containerRef, zoom);

  // ── Zoom helpers ─────────────────────────────────────────────────────────────
  const zoomIn  = () => setZoom((z) => Math.min(z + 0.15, 1.6));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.45));
  const reset   = () => setZoom(1);

  // Col widths (px) — fixed so SVG math is stable
  const COL_W = 220;
  const GAP   = 52;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between gap-4 mb-4 flex-shrink-0 flex-wrap">
        <div>
          <h1 className="text-lg font-bold text-slate-800">
            SWRL変換 パイプライン — 条文 → ルール → SWRL
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            選択条文配下のすべての法令要件・推論ルール・SWRLコードの構造を可視化
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-white border border-border rounded-lg shadow-sm px-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={zoomOut}>
              <ZoomOut className="w-3.5 h-3.5" />
            </Button>
            <span className="text-[11px] font-mono text-slate-500 w-10 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={zoomIn}>
              <ZoomIn className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={reset}>
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
          </div>
          <Link href="/swrl-rules/workbench">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <Code2 className="w-3.5 h-3.5" /> 変換ワークベンチ
            </Button>
          </Link>
        </div>
      </div>

      {/* ── Article selector ── */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">条文を選択:</span>
        {articles.map((a) => (
          <button
            key={a.id}
            onClick={() => { setSelectedArticleId(a.id); nodeRefsStore.current = []; }}
            className={cn(
              "text-[11px] font-medium px-3 py-1.5 rounded-lg border transition-all",
              a.id === selectedArticleId
                ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:border-amber-300 hover:text-amber-700"
            )}
          >
            {a.articleNumber}
          </button>
        ))}
        {article && (
          <span className="text-[11px] text-slate-400 ml-1">{article.title}</span>
        )}
      </div>

      {/* ── Pipeline canvas ── */}
      <div className="flex-1 min-h-0 overflow-auto bg-white border border-border rounded-2xl shadow-sm">
        {/* Outer scroll container */}
        <div className="p-6 min-w-max">
          {/* Zoom wrapper */}
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
          >
            {/* SVG overlay + content container */}
            <div ref={containerRef} style={{ position: "relative" }}>

              {/* SVG lines — behind cards */}
              <svg
                ref={svgRef}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  pointerEvents: "none",
                  overflow: "visible",
                  zIndex: 0,
                }}
              >
                <defs>
                  {Object.entries(COL).map(([key, c]) => (
                    <marker
                      key={key}
                      id={`arrow-${key}`}
                      markerWidth="6" markerHeight="6"
                      refX="5" refY="3"
                      orient="auto"
                    >
                      <path d="M0,0 L6,3 L0,6 Z" fill={c.dot} />
                    </marker>
                  ))}
                </defs>
                {paths.map((p) => (
                  <path
                    key={p.key}
                    d={p.d}
                    fill="none"
                    stroke={p.color}
                    strokeWidth="1.5"
                    strokeOpacity="0.55"
                    markerEnd={`url(#arrow-${
                      p.color === COL.req.dot   ? "req"   :
                      p.color === COL.irule.dot ? "irule" :
                      p.color === COL.vrule.dot ? "vrule" : "swrl"
                    })`}
                  />
                ))}
              </svg>

              {/* Column grid — above SVG */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px`,
                  alignItems: "start",
                  position: "relative",
                  zIndex: 1,
                }}
              >
                {/* ── Col 1: 条文 ── */}
                <div>
                  <ColHeader icon={FileText} label="条文" count={1} color="bg-amber-500" />
                  {article ? (
                    <NodeCard
                      id={article.id}
                      colorKey="article"
                      title={article.articleNumber ?? article.id}
                      sub={article.title}
                      badge="条文"
                      href={`/articles/${article.id}`}
                      onRef={registerRef}
                    />
                  ) : (
                    <div className="text-slate-400 text-xs italic">条文を選択してください</div>
                  )}
                </div>

                {/* gap 1 */}
                <div />

                {/* ── Col 2: 法令要件 ── */}
                <div>
                  <ColHeader
                    icon={Layers}
                    label="法令要件"
                    count={filteredReqs.length}
                    color="bg-blue-500"
                  />
                  <div className="space-y-2">
                    {filteredReqs.length === 0 && (
                      <div className="text-slate-400 text-xs italic py-4 text-center">
                        この条文に紐づく要件なし
                      </div>
                    )}
                    {filteredReqs.map((req) => (
                      <NodeCard
                        key={req.id}
                        id={req.id}
                        colorKey="req"
                        title={req.requirementId}
                        sub={req.title}
                        badge="BR"
                        href={`/requirements/${req.id}?from=pipeline`}
                        onRef={registerRef}
                      />
                    ))}
                  </div>
                </div>

                {/* gap 2 */}
                <div />

                {/* ── Col 3: I-Rules ── */}
                <div>
                  <ColHeader
                    icon={Shield}
                    label="I-Rules（分類推論）"
                    count={iRules.length}
                    color="bg-teal-500"
                  />
                  <div className="space-y-2">
                    {iRules.length === 0 && (
                      <div className="text-slate-400 text-xs italic py-4 text-center">なし</div>
                    )}
                    {iRules.map((rule) => (
                      <NodeCard
                        key={rule.id}
                        id={rule.id}
                        colorKey="irule"
                        title={rule.ruleId}
                        sub={rule.ruleName}
                        badge="I-Rule"
                        href={`/swrl-rules/${rule.id}?from=pipeline`}
                        onRef={registerRef}
                      />
                    ))}
                  </div>
                </div>

                {/* gap 3 */}
                <div />

                {/* ── Col 4: V-Rules ── */}
                <div>
                  <ColHeader
                    icon={Shield}
                    label="V-Rules（違反検知）"
                    count={vRules.length}
                    color="bg-red-500"
                  />
                  <div className="space-y-2">
                    {vRules.length === 0 && (
                      <div className="text-slate-400 text-xs italic py-4 text-center">なし</div>
                    )}
                    {vRules.map((rule) => (
                      <NodeCard
                        key={rule.id}
                        id={rule.id}
                        colorKey="vrule"
                        title={rule.ruleId}
                        sub={rule.ruleName}
                        badge={rule.severity ?? "V-Rule"}
                        href={`/swrl-rules/${rule.id}?from=pipeline`}
                        onRef={registerRef}
                      />
                    ))}
                  </div>
                </div>

                {/* gap 4 */}
                <div />

                {/* ── Col 5: SWRLコード ── */}
                <div>
                  <ColHeader
                    icon={Code2}
                    label="SWRLコード"
                    count={filteredRules.length}
                    color="bg-slate-600"
                  />
                  <div className="space-y-2">
                    {filteredRules.length === 0 && (
                      <div className="text-slate-400 text-xs italic py-4 text-center">なし</div>
                    )}
                    {filteredRules.map((rule) => (
                      <div
                        key={rule.id}
                        ref={(el) => registerRef(`swrl-${rule.id}`, el as HTMLDivElement | null)}
                        className="rounded-xl border-2 border-slate-700 bg-slate-900 p-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-mono text-[10px] font-bold text-slate-300">
                            {rule.ruleId}
                          </span>
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-[8px] font-mono",
                              rule.ruleType === "I-Rule"
                                ? "bg-teal-900 text-teal-300 border-teal-700"
                                : "bg-red-900 text-red-300 border-red-700"
                            )}
                          >
                            {rule.ruleType}
                          </Badge>
                        </div>
                        <pre className="text-[8px] font-mono text-slate-400 leading-relaxed whitespace-pre-wrap overflow-hidden"
                          style={{ maxHeight: 72, textOverflow: "ellipsis" }}>
                          {(rule.ruleBody ?? "").slice(0, 180)}
                          {(rule.ruleBody ?? "").length > 180 ? "…" : ""}
                        </pre>
                        {rule.ruleHead && (
                          <div className="mt-1.5 pt-1.5 border-t border-slate-700 text-[8px] font-mono text-blue-400">
                            → {rule.ruleHead}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>{/* end grid */}
            </div>{/* end relative container */}
          </div>{/* end zoom wrapper */}
        </div>
      </div>

      {/* ── Legend ── */}
      <div className="flex items-center gap-5 mt-3 flex-shrink-0 flex-wrap">
        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">凡例:</span>
        {[
          { color: COL.article.dot, label: "条文" },
          { color: COL.req.dot,     label: "法令要件" },
          { color: COL.irule.dot,   label: "I-Rule (分類推論)" },
          { color: COL.vrule.dot,   label: "V-Rule (違反検知)" },
          { color: COL.swrl.dot,    label: "SWRLコード" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className="w-3 h-1.5 rounded-full" style={{ background: l.color }} />
            <span className="text-[10px] text-slate-500">{l.label}</span>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-1.5 text-[10px] text-slate-400">
          <ArrowRight className="w-3 h-3" />
          <span>ノードをクリックで詳細画面へ</span>
        </div>
      </div>
    </div>
  );
}

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText, Code2, Shield, Layers, ArrowRight,
  ZoomIn, ZoomOut, RotateCcw, ExternalLink, ChevronRight, PackageOpen,
} from "lucide-react";

// ── Static M2 pipeline data ────────────────────────────────────────────────────

const M2_ARTICLES = [
  { id: "art-37-3",        code: "第37条の3",     title: "契約締結前書面の交付義務" },
  { id: "art-40-2",        code: "第40条の2",     title: "説明義務（重要事項の説明）" },
  { id: "art-cabinet-117", code: "内閣府令117条", title: "高齢顧客への追加説明・確認義務" },
];

// 法令要件：どのI-Ruleを経由してV-Ruleに到達するか
const M2_REQUIREMENTS = [
  {
    id: "req-m2-01", reqId: "Req-M2-01", title: "説明記録の作成・保存",
    articleId: "art-40-2",
    iRuleIds: [] as string[],         // 直接V-Ruleへ（分類推論不要）
    ruleIds: ["V-M2-01"],
  },
  {
    id: "req-m2-02", reqId: "Req-M2-02", title: "契約締結前書面の交付",
    articleId: "art-37-3",
    iRuleIds: [] as string[],
    ruleIds: ["V-M2-01"],
  },
  {
    id: "req-m2-03", reqId: "Req-M2-03", title: "知識レベルに応じた適切な説明",
    articleId: "art-40-2",
    iRuleIds: ["I-M2-01", "I-M2-02"],  // 低知識顧客判定 + 複雑商品判定
    ruleIds: ["V-M2-02"],
  },
  {
    id: "req-m2-04", reqId: "Req-M2-04", title: "高齢顧客理解度確認",
    articleId: "art-cabinet-117",
    iRuleIds: ["I-M2-02", "I-M2-03"],  // 複雑商品判定 + 高齢顧客判定
    ruleIds: ["V-M2-04"],
  },
  {
    id: "req-m2-05", reqId: "Req-M2-05", title: "家族同席推奨",
    articleId: "art-cabinet-117",
    iRuleIds: ["I-M2-03"],             // 高齢顧客判定
    ruleIds: ["V-M2-03"],
  },
];

// I-Rules（分類推論）— M2固有
const M2_IRULES = [
  {
    id: "irule-m2-01", ruleId: "I-M2-01",
    ruleName: "低知識顧客判定（KnowledgeLow分類）",
    detail: "knowledgeLevel(?c, :KnowledgeLow) → KnowledgeLowCustomer(?c)",
    note: "",
  },
  {
    id: "irule-m2-02", ruleId: "I-M2-02",
    ruleName: "複雑商品判定（ComplexFinancialInstrument）",
    detail: "FIBO直接参照 + 商品リスクプロファイルマスタ → ComplexFinancialInstrument(?p)",
    note: "商品リスクプロファイル",  // 外部入力源
  },
  {
    id: "irule-m2-03", ruleId: "I-M2-03",
    ruleName: "高齢顧客判定（age ≥ 70）",
    detail: "customerAge(?c, ?age) ^ swrlb:greaterThanOrEqual(?age, 70) → ElderlyCustomer(?c)",
    note: "",
  },
];

// V-Rules（違反検知）
const M2_RULES = [
  {
    id: "rule-v08", ruleId: "V-M2-01",
    ruleName: "説明記録なし → ExplanationDeficiency",
    severity: "High",
    ruleBody: `SolicitationRecord(?sr) ^\nhasSolicitationStatus(?sr, :Solicited) ^\nNOT hasExplanationRecord(?sr, ?er)`,
    ruleHead: `ExplanationDeficiency(?vio) ^\nhasViolationSeverity(?vio, :High)`,
  },
  {
    id: "rule-v09", ruleId: "V-M2-02",
    ruleName: "低知識×複雑商品×標準説明 → EnhancedExplanationRequired",
    severity: "Medium",
    ruleBody: `KnowledgeLowCustomer(?c) ^\nComplexFinancialInstrument(?p) ^\nhasExplanationLevel(?er, :ExplanationStandard)`,
    ruleHead: `EnhancedExplanationRequired(?vio) ^\nhasViolationSeverity(?vio, :Medium)`,
  },
  {
    id: "rule-v10", ruleId: "V-M2-03",
    ruleName: "高齢者×家族同席なし → FamilyPresenceRequired",
    severity: "Low",
    ruleBody: `ElderlyCustomer(?c) ^\nComplexFinancialInstrument(?p) ^\nfamilyPresent(?er, false)`,
    ruleHead: `FamilyPresenceRequired(?vio) ^\nhasViolationSeverity(?vio, :Low)`,
  },
  {
    id: "rule-v11", ruleId: "V-M2-04",
    ruleName: "高齢顧客×複雑商品×理解度確認未実施 → ComprehensionCheckRequired",
    severity: "High",
    ruleBody: `ElderlyCustomer(?c) ^\nComplexFinancialInstrument(?p) ^\nhasSolicitationRecord(?c, ?sr) ^\ncomprehensionConfirmed(?sr, false)`,
    ruleHead: `ComprehensionCheckRequired(?vio) ^\nhasViolationSeverity(?vio, :High)`,
  },
];

// ── Colour tokens ──────────────────────────────────────────────────────────────

const COL = {
  article: { bg: "bg-blue-50",    border: "border-blue-300",   text: "text-blue-800",   badge: "bg-blue-100 text-blue-700 border-blue-300",     dot: "#3b82f6" },
  req:     { bg: "bg-violet-50",  border: "border-violet-300", text: "text-violet-800", badge: "bg-violet-100 text-violet-700 border-violet-300", dot: "#8b5cf6" },
  irule:   { bg: "bg-teal-50",    border: "border-teal-300",   text: "text-teal-800",   badge: "bg-teal-100 text-teal-700 border-teal-200",       dot: "#14b8a6" },
  vrule:   { bg: "bg-red-50",     border: "border-red-300",    text: "text-red-800",    badge: "bg-red-100 text-red-700 border-red-200",          dot: "#ef4444" },
  swrl:    { bg: "bg-slate-900",  border: "border-slate-700",  text: "text-slate-200",  badge: "bg-slate-700 text-slate-300 border-slate-600",    dot: "#94a3b8" },
  product: { bg: "bg-amber-50",   border: "border-amber-300",  text: "text-amber-800",  badge: "bg-amber-100 text-amber-700 border-amber-200",    dot: "#f59e0b" },
} as const;

const SEV_CLS: Record<string, string> = {
  High:   "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Low:    "bg-slate-100 text-slate-500 border-slate-200",
};

// ── SVG connector ──────────────────────────────────────────────────────────────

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
      newPaths.push({ d: `M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2}`, color: edge.color, key: `${edge.fromId}→${edge.toId}` });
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
  note?: string;         // e.g. "商品リスクプロファイル"
  code?: string;
  href?: string;
  onRef: (id: string, el: HTMLDivElement | null) => void;
}

function NodeCard({ id, colorKey, title, sub, badge, note, code, href, onRef }: NodeCardProps) {
  const c = COL[colorKey];
  return (
    <div
      ref={(el) => onRef(id, el)}
      className={cn("rounded-lg border p-2 shadow-sm hover:shadow-md transition-shadow w-full", c.bg, c.border)}
    >
      <div className="flex items-start justify-between gap-1 mb-0.5">
        <div className="font-mono font-bold text-[9px] text-slate-400 truncate">{id}</div>
        {badge && (
          <Badge variant="outline" className={cn("text-[8px] flex-shrink-0 px-1 py-0 leading-tight", c.badge)}>{badge}</Badge>
        )}
      </div>
      <p className={cn("text-[10px] font-semibold leading-tight mb-0.5", c.text)}>{title}</p>
      {sub && <p className="text-[8px] text-slate-500 leading-snug">{sub}</p>}
      {note && (
        <div className="mt-1 flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 border border-amber-200 rounded-md">
          <PackageOpen className="w-2 h-2 text-amber-500 flex-shrink-0" />
          <span className="text-[7.5px] text-amber-700 font-semibold">入力: {note}</span>
        </div>
      )}
      {code && (
        <pre className="mt-1 text-[7.5px] font-mono text-green-300 bg-slate-800 rounded p-1 leading-relaxed overflow-hidden whitespace-pre-wrap line-clamp-4">
          {code}
        </pre>
      )}
      {href && (
        <Link href={href}>
          <div className="mt-1 flex items-center gap-0.5 text-[8px] text-blue-500 hover:text-blue-700 cursor-pointer">
            <ExternalLink className="w-2 h-2" /> 詳細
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

export default function M2Pipeline() {
  const [selectedArticleId, setSelectedArticleId] = useState<string>("all");
  const [zoom, setZoom] = useState(1);

  const containerRef  = useRef<HTMLDivElement>(null);
  const nodeRefsStore = useRef<NodeRef[]>([]);

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    const existing = nodeRefsStore.current.find((n) => n.id === id);
    if (existing) existing.el = el;
    else nodeRefsStore.current.push({ id, el });
  }, []);

  // ── Filter ────────────────────────────────────────────────────────────────────
  const isAll          = selectedArticleId === "all";
  const article        = M2_ARTICLES.find((a) => a.id === selectedArticleId);
  const filteredReqs   = isAll ? M2_REQUIREMENTS : M2_REQUIREMENTS.filter((r) => r.articleId === selectedArticleId);
  const allIRuleIds    = new Set(filteredReqs.flatMap((r) => r.iRuleIds));
  const allVRuleIds    = new Set(filteredReqs.flatMap((r) => r.ruleIds));
  const filteredIRules = M2_IRULES.filter((r) => allIRuleIds.has(r.ruleId));
  const filteredVRules = M2_RULES.filter((r) => allVRuleIds.has(r.ruleId));

  // ── Edges ─────────────────────────────────────────────────────────────────────
  const edges = useMemo<ConnEdge[]>(() => {
    const list: ConnEdge[] = [];
    filteredReqs.forEach((req) => {
      // In "all" mode each req connects from its own articleId node
      const artFromId = isAll ? req.articleId : selectedArticleId;
      list.push({ fromId: artFromId, toId: req.id, color: COL.req.dot });
      req.iRuleIds.forEach((iRuleId) => {
        const ir = M2_IRULES.find((r) => r.ruleId === iRuleId);
        if (ir) list.push({ fromId: req.id, toId: ir.id, color: COL.irule.dot });
      });
      req.ruleIds.forEach((vRuleId) => {
        const vr = M2_RULES.find((r) => r.ruleId === vRuleId);
        if (!vr) return;
        if (req.iRuleIds.length > 0) {
          // via I-Rules
          req.iRuleIds.forEach((iRuleId) => {
            const ir = M2_IRULES.find((r) => r.ruleId === iRuleId);
            if (ir) list.push({ fromId: ir.id, toId: vr.id, color: COL.vrule.dot });
          });
        } else {
          // direct req → V-Rule (no I-Rule)
          list.push({ fromId: req.id, toId: vr.id, color: COL.vrule.dot });
        }
        list.push({ fromId: vr.id, toId: `swrl-${vr.id}`, color: COL.swrl.dot });
      });
    });
    // Deduplicate edges by key to avoid duplicate React keys in SVG
    const seen = new Set<string>();
    return list.filter((e) => {
      const k = `${e.fromId}→${e.toId}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [selectedArticleId, filteredReqs, isAll]);

  const paths = useSvgLines(nodeRefsStore, edges, containerRef, zoom);

  const COL_W = 210;
  const GAP   = 44;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 mb-4 flex-shrink-0 flex-wrap">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
            <Link href="/m2/law"><span className="hover:text-blue-600 cursor-pointer">法令ダッシュ</span></Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/m2/requirements"><span className="hover:text-blue-600 cursor-pointer">要件マッピング</span></Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-600 font-semibold">パイプライン構造図</span>
          </div>
          <h1 className="text-lg font-bold text-slate-800">
            M2 パイプライン構造図 — 条文 → 要件 → I-Rules → V-Rules → SWRL
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            第37条の3・第40条の2・内閣府令117条 → REQ-M2 → 分類推論 → 違反検知 → SWRLコードの5段階パイプライン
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

      {/* 商品リスクプロファイル notice */}
      <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl flex-shrink-0 flex-wrap">
        <PackageOpen className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span className="text-[11px] text-amber-800 font-medium">
          <strong>商品リスクプロファイルの管理</strong>（I-M2-02の入力）：
          ComplexFinancialInstrument 分類は FIBO クラス階層 ＋ 商品マスタのリスクプロファイル設定に基づく。
          商品リスク設定は
        </span>
        <Link href="/fibo/product-risk">
          <span className="text-[11px] text-blue-600 underline cursor-pointer hover:text-blue-800">商品リスク設定ページ（M1共通）</span>
        </Link>
        <span className="text-[11px] text-amber-800">で管理。</span>
      </div>

      {/* Article selector */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-500">対象条文：</span>
        <button
          onClick={() => { setSelectedArticleId("all"); nodeRefsStore.current = []; }}
          className={cn(
            "px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all",
            isAll
              ? "bg-slate-800 text-white border-slate-800 shadow-sm"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-400",
          )}
        >
          全条文
        </button>
        {M2_ARTICLES.map((art) => (
          <button
            key={art.id}
            onClick={() => { setSelectedArticleId(art.id); nodeRefsStore.current = []; }}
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
        {!isAll && article && <span className="text-[11px] text-slate-400 ml-1">— {article.title}</span>}
      </div>

      {/* Stats strip */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0 flex-wrap">
        {[
          { label: "対象条文",     value: isAll ? M2_ARTICLES.length : 1, color: "text-blue-700 bg-blue-50 border-blue-200" },
          { label: "法令要件",     value: filteredReqs.length,     color: "text-violet-700 bg-violet-50 border-violet-200" },
          { label: "I-Rules（分類推論）", value: filteredIRules.length, color: "text-teal-700 bg-teal-50 border-teal-200" },
          { label: "V-Rules",      value: filteredVRules.length,   color: "text-red-700 bg-red-50 border-red-200" },
          { label: "SWRLコード",   value: filteredVRules.length,   color: "text-slate-700 bg-slate-50 border-slate-200" },
        ].map((s) => (
          <div key={s.label} className={cn("flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-semibold", s.color)}>
            <span className="text-lg font-bold tabular-nums">{s.value}</span>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Pipeline canvas */}
      <div className="flex-1 min-h-0 overflow-auto bg-slate-50 border border-border rounded-xl">
        <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left", minWidth: `${(COL_W + GAP) * 5}px` }}>
          <div ref={containerRef} className="relative p-6" style={{ minHeight: "500px" }}>
            {/* SVG overlay */}
            <svg className="pointer-events-none absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
              <defs>
                {(["req","irule","vrule","swrl"] as const).map((k) => (
                  <marker key={k} id={`arr-${k}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill={COL[k].dot} />
                  </marker>
                ))}
              </defs>
              {paths.map((p) => {
                const markerKey =
                  p.color === COL.req.dot   ? "req"   :
                  p.color === COL.irule.dot ? "irule" :
                  p.color === COL.vrule.dot ? "vrule" : "swrl";
                return (
                  <path key={p.key} d={p.d} stroke={p.color} strokeWidth={1.5} fill="none"
                    opacity={0.55} strokeDasharray="4 2" markerEnd={`url(#arr-${markerKey})`} />
                );
              })}
            </svg>

            {/* 5-column grid */}
            <div
              className="relative z-10"
              style={{
                display: "grid",
                gridTemplateColumns: `${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px`,
                alignItems: "start",
              }}
            >
              {/* Col 1: 条文 */}
              <div className="space-y-2">
                <ColHeader icon={FileText} label="条文" count={isAll ? M2_ARTICLES.length : 1} color="bg-blue-500" />
                {isAll
                  ? M2_ARTICLES.map((art) => (
                      <NodeCard key={art.id} id={art.id} colorKey="article"
                        title={art.code} sub={art.title} onRef={registerRef} />
                    ))
                  : article && (
                      <NodeCard id={article.id} colorKey="article"
                        title={article.code} sub={article.title} badge="対象" onRef={registerRef} />
                    )
                }
              </div>
              <div />

              {/* Col 2: 法令要件 */}
              <div className="space-y-2">
                <ColHeader icon={Layers} label="法令要件（REQ-M2）" count={filteredReqs.length} color="bg-violet-500" />
                {filteredReqs.length === 0
                  ? <p className="text-[10px] text-slate-400 italic">この条文に対応する要件なし</p>
                  : filteredReqs.map((req) => (
                    <NodeCard key={req.id} id={req.id} colorKey="req"
                      title={req.reqId} sub={req.title}
                      href="/m2/requirements"
                      onRef={registerRef}
                    />
                  ))}
              </div>
              <div />

              {/* Col 3: I-Rules（分類推論） */}
              <div className="space-y-2">
                <ColHeader icon={Shield} label="I-Rules（分類推論）" count={filteredIRules.length} color="bg-teal-500" />
                {filteredIRules.length === 0
                  ? (
                    <div className="rounded-xl border-2 border-dashed border-teal-200 p-3 text-center">
                      <p className="text-[10px] text-teal-400 italic">この条文は直接V-Ruleへ</p>
                      <p className="text-[9px] text-teal-300">（分類推論ステップ不要）</p>
                    </div>
                  )
                  : filteredIRules.map((ir) => (
                    <NodeCard key={ir.id} id={ir.id} colorKey="irule"
                      title={ir.ruleId} sub={ir.ruleName}
                      note={ir.note || undefined}
                      badge="I-Rule"
                      onRef={registerRef}
                    />
                  ))}
              </div>
              <div />

              {/* Col 4: V-Rules（違反検知） */}
              <div className="space-y-2">
                <ColHeader icon={Shield} label="V-Rules（違反検知）" count={filteredVRules.length} color="bg-red-500" />
                {filteredVRules.length === 0
                  ? <p className="text-[10px] text-slate-400 italic">ルールなし</p>
                  : filteredVRules.map((rule) => (
                    <NodeCard key={rule.id} id={rule.id} colorKey="vrule"
                      title={rule.ruleId} sub={rule.ruleName}
                      badge={rule.severity}
                      href="/m2/rules"
                      onRef={registerRef}
                    />
                  ))}
              </div>
              <div />

              {/* Col 5: SWRLコード */}
              <div className="space-y-2">
                <ColHeader icon={Code2} label="SWRLコード" count={filteredVRules.length} color="bg-slate-600" />
                {filteredVRules.map((rule) => (
                  <NodeCard key={`swrl-${rule.id}`} id={`swrl-${rule.id}`} colorKey="swrl"
                    title={`${rule.ruleId} Body`}
                    code={rule.ruleBody}
                    href="/m2/rules"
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
          { color: COL.article.dot, label: "条文" },
          { color: COL.req.dot,     label: "法令要件" },
          { color: COL.irule.dot,   label: "I-Rule（分類推論）" },
          { color: COL.vrule.dot,   label: "V-Rule（違反検知）" },
          { color: COL.swrl.dot,    label: "SWRLコード" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <div className="w-3 h-1.5 rounded-full" style={{ background: l.color }} />
            {l.label}
          </div>
        ))}
        <ArrowRight className="w-3 h-3 text-slate-300 mx-1" />
        <span className="text-[10px] text-slate-400">{isAll ? "条文タブをクリックすると対応する要件・ルールを絞り込めます" : "条文を切り替えると対応する要件・ルールが絞り込まれます"}</span>
      </div>
    </div>
  );
}

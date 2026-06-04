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
  FileDown,
  Loader2,
} from "lucide-react";

// ── PDF出力 ────────────────────────────────────────────────────────────────────

function buildPipelinePdfHtml(articles: any[], reqs: any[], rules: any[]): string {
  const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });

  const escHtml = (s: string) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const SEV_COLOR: Record<string, string> = {
    Critical: "#dc2626", High: "#ea580c", Medium: "#ca8a04", Low: "#16a34a",
  };
  const SEV_JP: Record<string, string> = {
    Critical: "重大", High: "高", Medium: "中", Low: "低",
  };

  const renderArticle = (article: any) => {
    const artReqs = reqs.filter((r) => r.articleId === article.id);
    const reqRuleIds = new Set(artReqs.flatMap((r: any) => r.ruleIds ?? []));
    const artRules = rules.filter((r) => reqRuleIds.has(r.ruleId));
    const iRules = artRules.filter((r) => r.ruleType === "I-Rule");
    const vRules = artRules.filter((r) => r.ruleType === "V-Rule");

    const renderReqRow = (req: any) => {
      const reqRules = rules.filter((r) => (req.ruleIds ?? []).includes(r.ruleId));
      const reqIRules = reqRules.filter((r) => r.ruleType === "I-Rule");
      const reqVRules = reqRules.filter((r) => r.ruleType === "V-Rule");

      return `
        <tr class="req-row">
          <td class="cell-req">
            <div class="cell-id req-id">${escHtml(req.requirementId)}</div>
            <div class="cell-name">${escHtml(req.title)}</div>
          </td>
          <td class="cell-irule">
            ${reqIRules.length === 0 ? '<span class="empty">なし</span>' : reqIRules.map((r: any) => `
              <div class="rule-chip irule-chip">
                <div class="chip-id">${escHtml(r.ruleId)}</div>
                <div class="chip-name">${escHtml(r.ruleName)}</div>
              </div>`).join("")}
          </td>
          <td class="cell-vrule">
            ${reqVRules.length === 0 ? '<span class="empty">なし</span>' : reqVRules.map((r: any) => `
              <div class="rule-chip vrule-chip">
                <div class="chip-id">${escHtml(r.ruleId)}
                  ${r.severity ? `<span class="sev-badge" style="color:${SEV_COLOR[r.severity]??'#6b7280'}">${SEV_JP[r.severity]??r.severity}</span>` : ""}
                </div>
                <div class="chip-name">${escHtml(r.ruleName)}</div>
              </div>`).join("")}
          </td>
          <td class="cell-swrl">
            ${reqRules.length === 0 ? '<span class="empty">なし</span>' : reqRules.map((r: any) => `
              <div class="swrl-block">
                <div class="swrl-id ${r.ruleType === 'I-Rule' ? 'irule-id' : 'vrule-id'}">${escHtml(r.ruleId)}</div>
                <pre class="swrl-pre body-pre">${escHtml((r.ruleBody ?? "").slice(0, 220))}${(r.ruleBody ?? "").length > 220 ? "…" : ""}</pre>
                <div class="swrl-arrow">→</div>
                <pre class="swrl-pre head-pre">${escHtml((r.ruleHead ?? "").slice(0, 180))}${(r.ruleHead ?? "").length > 180 ? "…" : ""}</pre>
              </div>`).join("")}
          </td>
        </tr>`;
    };

    return `
      <div class="article-section">
        <div class="article-header">
          <span class="article-num">${escHtml(article.articleNumber ?? article.id)}</span>
          <span class="article-title">${escHtml(article.title ?? "")}</span>
          <div class="article-stats">
            <span>要件 ${artReqs.length}件</span>
            <span>I-Rules ${iRules.length}件</span>
            <span>V-Rules ${vRules.length}件</span>
            <span>SWRL ${artRules.length}件</span>
          </div>
        </div>

        ${artReqs.length === 0
          ? '<p class="no-data">この条文に紐づく法令要件はありません。</p>'
          : `<table class="pipeline-table">
              <thead>
                <tr>
                  <th class="th-req">法令要件</th>
                  <th class="th-irule">I-Rules（分類推論）</th>
                  <th class="th-vrule">V-Rules（違反検知）</th>
                  <th class="th-swrl">SWRLコード</th>
                </tr>
              </thead>
              <tbody>
                ${artReqs.map(renderReqRow).join("")}
              </tbody>
            </table>`
        }
      </div>`;
  };

  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<title>パイプライン構造図 — 金商法M1適合性原則</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", sans-serif;
    font-size: 9pt;
    color: #1e293b;
    background: #fff;
  }

  /* ── 表紙 ── */
  .cover {
    padding: 50px 40px 30px;
    border-bottom: 3px solid #1d4ed8;
    margin-bottom: 24px;
  }
  .cover-badge {
    display: inline-block;
    background: #dbeafe;
    color: #1d4ed8;
    font-size: 7.5pt;
    font-weight: 700;
    padding: 2px 10px;
    border-radius: 20px;
    letter-spacing: .05em;
    margin-bottom: 12px;
  }
  .cover-title { font-size: 20pt; font-weight: 900; color: #1e293b; margin-bottom: 6px; }
  .cover-sub { font-size: 10pt; color: #475569; margin-bottom: 20px; }
  .cover-meta { font-size: 8pt; color: #64748b; display: flex; gap: 20px; flex-wrap: wrap; }
  .cover-meta b { color: #334155; }

  /* ── 条文セクション ── */
  .article-section { margin-bottom: 32px; page-break-inside: avoid; }
  .article-header {
    background: linear-gradient(135deg, #fef3c7, #fde68a);
    border-left: 5px solid #f59e0b;
    padding: 10px 14px;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .article-num { font-size: 12pt; font-weight: 900; color: #92400e; }
  .article-title { font-size: 10pt; color: #78350f; font-weight: 600; flex: 1; }
  .article-stats { display: flex; gap: 8px; flex-wrap: wrap; }
  .article-stats span {
    font-size: 7.5pt; background: #fff7ed; color: #92400e;
    padding: 2px 7px; border-radius: 10px; border: 1px solid #fde68a;
  }

  /* ── テーブル ── */
  .pipeline-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 8pt;
  }
  .pipeline-table th {
    padding: 6px 8px;
    font-size: 7.5pt;
    font-weight: 700;
    text-align: left;
    border-bottom: 2px solid #e2e8f0;
  }
  .th-req   { width: 14%; background: #eff6ff; color: #1d4ed8; }
  .th-irule { width: 18%; background: #f0fdf4; color: #0d9488; }
  .th-vrule { width: 18%; background: #fff7f7; color: #dc2626; }
  .th-swrl  { width: 50%; background: #1e293b; color: #cbd5e1; }

  .pipeline-table td {
    padding: 8px;
    vertical-align: top;
    border-bottom: 1px solid #f1f5f9;
  }
  .req-row td { border-bottom: 1px solid #e2e8f0; }

  .cell-req   { background: #eff6ff22; }
  .cell-irule { background: #f0fdf422; }
  .cell-vrule { background: #fff7f722; }
  .cell-swrl  { background: #0f172a08; }

  .cell-id { font-family: monospace; font-size: 8pt; font-weight: 800; margin-bottom: 2px; }
  .req-id  { color: #1d4ed8; }
  .cell-name { font-size: 7.5pt; color: #475569; line-height: 1.4; }

  /* rule chips */
  .rule-chip {
    border-radius: 4px;
    padding: 4px 6px;
    margin-bottom: 4px;
    border: 1px solid transparent;
  }
  .irule-chip { background: #f0fdf4; border-color: #bbf7d0; }
  .vrule-chip { background: #fff1f2; border-color: #fecdd3; }
  .chip-id { font-family: monospace; font-size: 7.5pt; font-weight: 800; color: #1e293b; }
  .chip-name { font-size: 7pt; color: #64748b; line-height: 1.3; margin-top: 1px; }
  .sev-badge { font-size: 6.5pt; font-weight: 700; margin-left: 5px; }

  /* SWRL block */
  .swrl-block {
    border: 1px solid #334155;
    border-radius: 4px;
    padding: 5px 6px;
    background: #0f172a;
    margin-bottom: 5px;
  }
  .swrl-id { font-family: monospace; font-size: 7.5pt; font-weight: 800; margin-bottom: 3px; }
  .irule-id { color: #5eead4; }
  .vrule-id { color: #fca5a5; }
  .swrl-pre {
    font-family: "Courier New", "Consolas", monospace;
    font-size: 6.5pt;
    color: #94a3b8;
    white-space: pre-wrap;
    word-break: break-all;
    line-height: 1.5;
  }
  .body-pre { color: #6ee7b7; border-left: 2px solid #34d399; padding-left: 5px; }
  .head-pre { color: #93c5fd; border-left: 2px solid #60a5fa; padding-left: 5px; }
  .swrl-arrow { font-size: 9pt; font-weight: 900; color: #475569; margin: 3px 0; text-align: center; }

  .empty { font-size: 7pt; color: #94a3b8; font-style: italic; }
  .no-data { font-size: 8pt; color: #94a3b8; font-style: italic; padding: 8px 0; }

  /* ── 印刷 ── */
  @page { size: A4 landscape; margin: 10mm 8mm; }
  @media print {
    .article-section { page-break-inside: avoid; }
    .article-header  { page-break-after: avoid; }
  }
</style>
</head>
<body>

<div class="cover">
  <div class="cover-badge">金融商品取引法 M1 適合性原則</div>
  <div class="cover-title">SWRL変換 パイプライン構造図</div>
  <div class="cover-sub">条文 → 法令要件 → I-Rules / V-Rules → SWRLコード 全件出力</div>
  <div class="cover-meta">
    <span><b>出力日時：</b>${escHtml(now)}</span>
    <span><b>条文数：</b>${articles.length} 件</span>
    <span><b>法令要件：</b>${reqs.length} 件</span>
    <span><b>SWRLルール：</b>${rules.length} 件（I-Rules: ${rules.filter((r) => r.ruleType === "I-Rule").length} / V-Rules: ${rules.filter((r) => r.ruleType === "V-Rule").length}）</span>
  </div>
</div>

${articles.map((a) => renderArticle(a)).join("")}

</body>
</html>`;
}

function exportPipelinePdf(
  articles: any[],
  reqs: any[],
  rules: any[],
  setExporting: (v: boolean) => void,
) {
  setExporting(true);
  const html = buildPipelinePdfHtml(articles, reqs, rules);
  const win = window.open("", "_blank", "width=1100,height=750");
  if (!win) {
    alert("ポップアップがブロックされています。ブラウザのポップアップ許可を確認してください。");
    setExporting(false);
    return;
  }
  win.document.write(html);
  win.document.close();
  win.addEventListener("load", () => {
    setTimeout(() => {
      win.print();
      setExporting(false);
    }, 400);
  });
  setTimeout(() => setExporting(false), 5000);
}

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
        "rounded-lg border p-2 shadow-sm transition-shadow hover:shadow-md",
        c.bg, c.border,
        "w-full",
      )}
    >
      <div className="flex items-start justify-between gap-1 mb-0.5">
        <div className="font-mono font-bold text-[9px] text-slate-400 truncate">{id}</div>
        {badge && (
          <Badge variant="outline" className={cn("text-[8px] flex-shrink-0 px-1 py-0 leading-tight", c.badge)}>
            {badge}
          </Badge>
        )}
      </div>
      <p className={cn("text-[10px] font-semibold leading-tight mb-0.5", c.text)}>{title}</p>
      {sub && <p className="text-[8px] text-slate-400 truncate">{sub}</p>}
      {code && (
        <pre className="mt-1 text-[7.5px] font-mono text-slate-300 bg-slate-800 rounded p-1 leading-relaxed overflow-hidden line-clamp-3 whitespace-pre-wrap">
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

  const [selectedArticleId, setSelectedArticleId] = useState<string>("all");
  const [zoom, setZoom] = useState(1);
  const [exporting, setExporting] = useState(false);

  const containerRef   = useRef<HTMLDivElement>(null);
  const svgRef         = useRef<SVGSVGElement>(null);
  const nodeRefsStore  = useRef<NodeRef[]>([]);

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    const existing = nodeRefsStore.current.find((n) => n.id === id);
    if (existing) { existing.el = el; }
    else          { nodeRefsStore.current.push({ id, el }); }
  }, []);

  // ── Filter data ──────────────────────────────────────────────────────────────
  const isAll        = selectedArticleId === "all";
  const article      = articles.find((a) => a.id === selectedArticleId);
  const filteredReqs = isAll ? reqs : reqs.filter((r) => r.articleId === selectedArticleId);

  const reqRuleIds   = new Set(filteredReqs.flatMap((r) => r.ruleIds));
  const filteredRules = rules.filter((r) => reqRuleIds.has(r.ruleId));

  const iRules = filteredRules.filter((r) => r.ruleType === "I-Rule");
  const vRules = filteredRules.filter((r) => r.ruleType === "V-Rule");

  // ── Build edge list (memoized to avoid identity churn → infinite loop) ────────
  const edges = useMemo<ConnEdge[]>(() => {
    const list: ConnEdge[] = [];
    filteredReqs.forEach((req) => {
      // In "all" mode each req connects from its own article node
      const artId = isAll ? req.articleId : selectedArticleId;
      list.push({ fromId: artId, toId: req.id, color: COL.req.dot });
      req.ruleIds.forEach((ruleId) => {
        const rule = rules.find((r) => r.ruleId === ruleId);
        if (!rule) return;
        const isI = rule.ruleType === "I-Rule";
        list.push({ fromId: req.id, toId: rule.id, color: isI ? COL.irule.dot : COL.vrule.dot });
        list.push({ fromId: rule.id, toId: `swrl-${rule.id}`, color: COL.swrl.dot });
      });
    });
    // Deduplicate edges
    const seen = new Set<string>();
    return list.filter((e) => {
      const k = `${e.fromId}-${e.toId}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedArticleId, filteredReqs, rules, isAll]);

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
          <Button
            variant="outline"
            size="sm"
            className="text-xs gap-1.5 border-slate-300 hover:bg-slate-50"
            disabled={exporting || articles.length === 0}
            onClick={() => exportPipelinePdf(articles, reqs, rules, setExporting)}
          >
            {exporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            {exporting ? "準備中..." : `全件PDF出力（${articles.length}条文）`}
          </Button>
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
        <button
          onClick={() => { setSelectedArticleId("all"); nodeRefsStore.current = []; }}
          className={cn(
            "text-[11px] font-medium px-3 py-1.5 rounded-lg border transition-all",
            isAll
              ? "bg-slate-800 text-white border-slate-800 shadow-sm"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
          )}
        >
          全条文
        </button>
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
        {!isAll && article && (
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
                <div className="space-y-1.5">
                  <ColHeader icon={FileText} label="条文" count={isAll ? articles.length : 1} color="bg-amber-500" />
                  {isAll
                    ? articles.map((a) => (
                        <NodeCard
                          key={a.id}
                          id={a.id}
                          colorKey="article"
                          title={a.articleNumber ?? a.id}
                          sub={a.title}
                          href={`/articles/${a.id}`}
                          onRef={registerRef}
                        />
                      ))
                    : article
                      ? (
                          <NodeCard
                            id={article.id}
                            colorKey="article"
                            title={article.articleNumber ?? article.id}
                            sub={article.title}
                            badge="条文"
                            href={`/articles/${article.id}`}
                            onRef={registerRef}
                          />
                        )
                      : <div className="text-slate-400 text-xs italic">条文を選択してください</div>
                  }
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
                        className="rounded-lg border border-slate-700 bg-slate-900 p-2 shadow-sm"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[9px] font-bold text-slate-300">
                            {rule.ruleId}
                          </span>
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-[7px] font-mono px-1 py-0 leading-tight",
                              rule.ruleType === "I-Rule"
                                ? "bg-teal-900 text-teal-300 border-teal-700"
                                : "bg-red-900 text-red-300 border-red-700"
                            )}
                          >
                            {rule.ruleType}
                          </Badge>
                        </div>
                        <pre className="text-[7.5px] font-mono text-slate-400 leading-relaxed whitespace-pre-wrap overflow-hidden"
                          style={{ maxHeight: 56, textOverflow: "ellipsis" }}>
                          {(rule.ruleBody ?? "").slice(0, 160)}
                          {(rule.ruleBody ?? "").length > 160 ? "…" : ""}
                        </pre>
                        {rule.ruleHead && (
                          <div className="mt-1 pt-1 border-t border-slate-700 text-[7.5px] font-mono text-blue-400">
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
          <span>{isAll ? "条文タブをクリックすると対応する要件・ルールを絞り込めます" : "ノードをクリックで詳細画面へ"}</span>
        </div>
      </div>
    </div>
  );
}

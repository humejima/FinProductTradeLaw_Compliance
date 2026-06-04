import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FileText, Code2, Layers, Shield, ArrowRight,
  ZoomIn, ZoomOut, RotateCcw, ExternalLink, FileDown, Loader2,
} from "lucide-react";
import { m3SwrlRules, type M3SwrlRule } from "@/data/m3-swrl-rules";

// ── 静的データ ─────────────────────────────────────────────────────────────────

const M3_ARTICLES = [
  { id: "ART-37",   articleNumber: "第37条",      title: "広告等の規制" },
  { id: "ART-37-2", articleNumber: "第37条の2",    title: "断定的判断の提供の禁止" },
  { id: "ART-38",   articleNumber: "第38条",      title: "禁止行為" },
  { id: "CAB-70",   articleNumber: "内閣府令70条", title: "広告等の表示の方法" },
  { id: "CAB-71",   articleNumber: "内閣府令71条", title: "リスク表示の基準" },
  { id: "CAB-72",   articleNumber: "内閣府令72条", title: "費用・手数料の表示" },
  { id: "CAB-73",   articleNumber: "内閣府令73条", title: "過去実績表示の基準" },
];

const M3_REQUIREMENTS = [
  { id: "req-m3-01", requirementId: "Req-M3-01", articleId: "ART-37",   title: "広告審査承認義務",              ruleIds: ["I-M3-01", "V-M3-01"] },
  { id: "req-m3-02", requirementId: "Req-M3-02", articleId: "ART-37-2", title: "禁止表現の使用禁止",             ruleIds: ["V-M3-02", "V-M3-11"] },
  { id: "req-m3-03", requirementId: "Req-M3-03", articleId: "CAB-72",   title: "費用・手数料の表示義務",          ruleIds: ["I-M3-01", "V-M3-03", "V-M3-08"] },
  { id: "req-m3-04", requirementId: "Req-M3-04", articleId: "CAB-71",   title: "リスク表示義務",                 ruleIds: ["I-M3-04", "V-M3-04", "V-M3-07"] },
  { id: "req-m3-05", requirementId: "Req-M3-05", articleId: "CAB-73",   title: "過去実績表示の基準",             ruleIds: ["I-M3-02", "V-M3-05", "V-M3-12"] },
  { id: "req-m3-06", requirementId: "Req-M3-06", articleId: "CAB-70",   title: "SNS広告の審査証跡保存義務",       ruleIds: ["I-M3-03", "V-M3-06"] },
  { id: "req-m3-07", requirementId: "Req-M3-07", articleId: "CAB-70",   title: "電子広告の表示形式要件",          ruleIds: ["I-M3-05", "V-M3-10"] },
  { id: "req-m3-08", requirementId: "Req-M3-08", articleId: "ART-38",   title: "審査前広告の配信禁止",           ruleIds: ["V-M3-01"] },
  { id: "req-m3-09", requirementId: "Req-M3-09", articleId: "CAB-73",   title: "収益保証表現の禁止",             ruleIds: ["V-M3-11"] },
];

// 全I-Rules / V-Rules（常時表示）
const ALL_I_RULES = m3SwrlRules.filter((r) => r.ruleType === "I-Rule");
const ALL_V_RULES = m3SwrlRules.filter((r) => r.ruleType === "V-Rule");

// ── PDF出力 ────────────────────────────────────────────────────────────────────

function buildPipelinePdfHtml(): string {
  const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
  const escHtml = (s: string) =>
    String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const SEV_COLOR: Record<string, string> = { Critical: "#dc2626", High: "#ea580c", Medium: "#ca8a04", None: "#94a3b8" };
  const SEV_JP: Record<string, string>    = { Critical: "重大", High: "高", Medium: "中", None: "—" };

  const renderArticle = (article: typeof M3_ARTICLES[number]) => {
    const artReqs = M3_REQUIREMENTS.filter((r) => r.articleId === article.id);
    const reqRuleIds = new Set(artReqs.flatMap((r) => r.ruleIds));
    const artRules = m3SwrlRules.filter((r) => reqRuleIds.has(r.ruleId));
    const iRules = artRules.filter((r) => r.ruleType === "I-Rule");
    const vRules = artRules.filter((r) => r.ruleType === "V-Rule");

    const renderReqRow = (req: typeof M3_REQUIREMENTS[number]) => {
      const reqRules = m3SwrlRules.filter((r) => req.ruleIds.includes(r.ruleId));
      const reqI = reqRules.filter((r) => r.ruleType === "I-Rule");
      const reqV = reqRules.filter((r) => r.ruleType === "V-Rule");
      return `<tr class="req-row">
        <td class="cell-req"><div class="cell-id req-id">${escHtml(req.requirementId)}</div><div class="cell-name">${escHtml(req.title)}</div></td>
        <td class="cell-irule">${reqI.length === 0 ? '<span class="empty">なし</span>' : reqI.map((r) => `<div class="rule-chip irule-chip"><div class="chip-id">${escHtml(r.ruleId)}</div><div class="chip-name">${escHtml(r.ruleName)}</div></div>`).join("")}</td>
        <td class="cell-vrule">${reqV.length === 0 ? '<span class="empty">なし</span>' : reqV.map((r) => `<div class="rule-chip vrule-chip"><div class="chip-id">${escHtml(r.ruleId)}${r.severity !== "None" ? `<span class="sev-badge" style="color:${SEV_COLOR[r.severity] ?? "#64748b"}">${SEV_JP[r.severity] ?? r.severity}</span>` : ""}</div><div class="chip-name">${escHtml(r.ruleName)}</div></div>`).join("")}</td>
        <td class="cell-swrl">${reqRules.length === 0 ? '<span class="empty">なし</span>' : reqRules.map((r) => `<div class="swrl-block"><div class="swrl-id ${r.ruleType === 'I-Rule' ? 'irule-id' : 'vrule-id'}">${escHtml(r.ruleId)}</div><pre class="swrl-pre body-pre">${escHtml((r.ruleBody ?? "").slice(0, 200))}${(r.ruleBody ?? "").length > 200 ? "…" : ""}</pre><div class="swrl-arrow">→</div><pre class="swrl-pre head-pre">${escHtml((r.ruleHead ?? "").slice(0, 160))}${(r.ruleHead ?? "").length > 160 ? "…" : ""}</pre></div>`).join("")}</td>
      </tr>`;
    };

    return `<div class="article-section">
      <div class="article-header">
        <span class="article-num">${escHtml(article.articleNumber)}</span>
        <span class="article-title">${escHtml(article.title)}</span>
        <div class="article-stats"><span>要件 ${artReqs.length}件</span><span>I-Rules ${iRules.length}件</span><span>V-Rules ${vRules.length}件</span></div>
      </div>
      ${artReqs.length === 0 ? '<p class="no-data">この条文に紐づく法令要件はありません。</p>' : `<table class="pipeline-table"><thead><tr><th class="th-req">法令要件</th><th class="th-irule">I-Rules（分類推論）</th><th class="th-vrule">V-Rules（違反検知）</th><th class="th-swrl">SWRLコード</th></tr></thead><tbody>${artReqs.map(renderReqRow).join("")}</tbody></table>`}
    </div>`;
  };

  return `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"/><title>パイプライン構造図 — 金商法M3広告規制</title>
<style>* {box-sizing:border-box;margin:0;padding:0}body{font-family:"Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif;font-size:9pt;color:#1e293b;background:#fff}.cover{padding:50px 40px 30px;border-bottom:3px solid #ea580c;margin-bottom:24px}.cover-badge{display:inline-block;background:#ffedd5;color:#ea580c;font-size:7.5pt;font-weight:700;padding:2px 10px;border-radius:20px;letter-spacing:.05em;margin-bottom:12px}.cover-title{font-size:20pt;font-weight:900;color:#1e293b;margin-bottom:6px}.cover-sub{font-size:10pt;color:#475569;margin-bottom:20px}.cover-meta{font-size:8pt;color:#64748b;display:flex;gap:20px;flex-wrap:wrap}.cover-meta b{color:#334155}.article-section{margin-bottom:32px;page-break-inside:avoid}.article-header{background:linear-gradient(135deg,#ffedd5,#fed7aa);border-left:5px solid #ea580c;padding:10px 14px;margin-bottom:8px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}.article-num{font-size:12pt;font-weight:900;color:#7c2d12}.article-title{font-size:10pt;color:#9a3412;font-weight:600;flex:1}.article-stats{display:flex;gap:8px;flex-wrap:wrap}.article-stats span{font-size:7.5pt;background:#fff7ed;color:#9a3412;padding:2px 7px;border-radius:10px;border:1px solid #fed7aa}.pipeline-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8pt}.pipeline-table th{padding:6px 8px;font-size:7.5pt;font-weight:700;text-align:left;border-bottom:2px solid #e2e8f0}.th-req{width:14%;background:#eff6ff;color:#1d4ed8}.th-irule{width:18%;background:#f0fdf4;color:#0d9488}.th-vrule{width:18%;background:#fff7f7;color:#dc2626}.th-swrl{width:50%;background:#1e293b;color:#cbd5e1}.pipeline-table td{padding:8px;vertical-align:top;border-bottom:1px solid #f1f5f9}.req-row td{border-bottom:1px solid #e2e8f0}.cell-req{background:#eff6ff22}.cell-irule{background:#f0fdf422}.cell-vrule{background:#fff7f722}.cell-swrl{background:#0f172a08}.cell-id{font-family:monospace;font-size:8pt;font-weight:800;margin-bottom:2px}.req-id{color:#1d4ed8}.cell-name{font-size:7.5pt;color:#475569;line-height:1.4}.rule-chip{border-radius:4px;padding:4px 6px;margin-bottom:4px;border:1px solid transparent}.irule-chip{background:#f0fdf4;border-color:#bbf7d0}.vrule-chip{background:#fff1f2;border-color:#fecdd3}.chip-id{font-family:monospace;font-size:7.5pt;font-weight:800;color:#1e293b}.chip-name{font-size:7pt;color:#64748b;line-height:1.3;margin-top:1px}.sev-badge{font-size:6.5pt;font-weight:700;margin-left:5px}.swrl-block{border:1px solid #334155;border-radius:4px;padding:5px 6px;background:#0f172a;margin-bottom:5px}.swrl-id{font-family:monospace;font-size:7.5pt;font-weight:800;margin-bottom:3px}.irule-id{color:#5eead4}.vrule-id{color:#fca5a5}.swrl-pre{font-family:"Courier New","Consolas",monospace;font-size:6.5pt;color:#94a3b8;white-space:pre-wrap;word-break:break-all;line-height:1.5}.body-pre{color:#6ee7b7;border-left:2px solid #34d399;padding-left:5px}.head-pre{color:#93c5fd;border-left:2px solid #60a5fa;padding-left:5px}.swrl-arrow{font-size:9pt;font-weight:900;color:#475569;margin:3px 0;text-align:center}.empty{font-size:7pt;color:#94a3b8;font-style:italic}.no-data{font-size:8pt;color:#94a3b8;font-style:italic;padding:8px 0}@page{size:A4 landscape;margin:10mm 8mm}@media print{.article-section{page-break-inside:avoid}.article-header{page-break-after:avoid}}</style>
</head><body>
<div class="cover"><div class="cover-badge">金融商品取引法 M3 広告規制</div><div class="cover-title">SWRL変換 パイプライン構造図</div><div class="cover-sub">条文 → 法令要件 → I-Rules / V-Rules → SWRLコード 全件出力</div><div class="cover-meta"><span><b>出力日時：</b>${escHtml(now)}</span><span><b>条文数：</b>${M3_ARTICLES.length} 件</span><span><b>法令要件：</b>${M3_REQUIREMENTS.length} 件</span><span><b>SWRLルール：</b>${m3SwrlRules.length} 件（I-Rules: ${ALL_I_RULES.length} / V-Rules: ${ALL_V_RULES.length}）</span></div></div>
${M3_ARTICLES.map((a) => renderArticle(a)).join("")}
</body></html>`;
}

function exportPipelinePdf(setExporting: (v: boolean) => void) {
  setExporting(true);
  const html = buildPipelinePdfHtml();
  const win = window.open("", "_blank", "width=1100,height=750");
  if (!win) { alert("ポップアップがブロックされています。"); setExporting(false); return; }
  win.document.write(html);
  win.document.close();
  win.addEventListener("load", () => { setTimeout(() => { win.print(); setExporting(false); }, 400); });
  setTimeout(() => setExporting(false), 5000);
}

// ── Colour tokens ──────────────────────────────────────────────────────────────

const COL = {
  article: { bg: "bg-orange-50", border: "border-orange-300", text: "text-orange-800", badge: "bg-orange-100 text-orange-700 border-orange-300", dot: "#ea580c" },
  req:     { bg: "bg-blue-50",   border: "border-blue-300",   text: "text-blue-800",   badge: "bg-blue-100 text-blue-700 border-blue-300",       dot: "#3b82f6" },
  irule:   { bg: "bg-teal-50",   border: "border-teal-300",   text: "text-teal-800",   badge: "bg-teal-100 text-teal-700 border-teal-200",       dot: "#14b8a6" },
  vrule:   { bg: "bg-red-50",    border: "border-red-300",    text: "text-red-800",    badge: "bg-red-100 text-red-700 border-red-200",          dot: "#ef4444" },
  swrl:    { bg: "bg-slate-900", border: "border-slate-700",  text: "text-slate-200",  badge: "bg-slate-700 text-slate-300 border-slate-600",    dot: "#94a3b8" },
} as const;

interface NodeRef { id: string; el: HTMLDivElement | null }
type ConnEdge = { fromId: string; toId: string; color: string }

// ── SVG connector ──────────────────────────────────────────────────────────────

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
      newPaths.push({ d: `M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2}`, color: edge.color, key: `${edge.fromId}-${edge.toId}` });
    }
    setPaths((prev) => {
      if (prev.length === newPaths.length && prev.every((p, i) => p.d === newPaths[i].d && p.key === newPaths[i].key)) return prev;
      return newPaths;
    });
  }, [nodeRefs, containerRef]);

  useEffect(() => {
    edgesRef.current = edges; zoomRef.current = zoom;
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
  id: string; colorKey: keyof typeof COL; title: string;
  sub?: string; badge?: string; href?: string; dimmed?: boolean;
  onRef: (id: string, el: HTMLDivElement | null) => void;
}

function NodeCard({ id, colorKey, title, sub, badge, href, dimmed, onRef }: NodeCardProps) {
  const c = COL[colorKey];
  return (
    <div
      ref={(el) => onRef(id, el)}
      className={cn(
        "rounded-lg border p-2 shadow-sm transition-all w-full",
        c.bg, c.border,
        dimmed ? "opacity-55" : "hover:shadow-md",
      )}
    >
      <div className="flex items-start justify-between gap-1 mb-0.5">
        <div className="font-mono font-bold text-[9px] text-slate-500 truncate">{id}</div>
        {badge && (
          <Badge variant="outline" className={cn("text-[8px] flex-shrink-0 px-1 py-0 leading-tight", c.badge)}>{badge}</Badge>
        )}
      </div>
      <p className={cn("text-[10px] font-semibold leading-tight", c.text)}>{title}</p>
      {sub && <p className="text-[8px] text-slate-400 mt-0.5 leading-snug">{sub}</p>}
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

// ── SWRL dark card (M1スタイル) ────────────────────────────────────────────────

function SwrlCard({ rule, dimmed, onRef }: {
  rule: M3SwrlRule; dimmed: boolean;
  onRef: (id: string, el: HTMLDivElement | null) => void;
}) {
  return (
    <div
      ref={(el) => onRef(`swrl-${rule.ruleId}`, el as HTMLDivElement | null)}
      className={cn(
        "rounded-lg border border-slate-700 bg-slate-900 p-2 shadow-sm transition-all",
        dimmed ? "opacity-30 grayscale" : "hover:border-slate-500",
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="font-mono text-[9px] font-bold text-slate-300">{rule.ruleId}</span>
        <Badge variant="outline" className={cn(
          "text-[7px] font-mono px-1 py-0 leading-tight",
          rule.ruleType === "I-Rule"
            ? "bg-teal-900 text-teal-300 border-teal-700"
            : "bg-red-900 text-red-300 border-red-700",
        )}>
          {rule.ruleType}
        </Badge>
      </div>
      <p className="text-[8px] text-slate-400 leading-snug mb-1">{rule.ruleName}</p>
      <pre className="text-[7.5px] font-mono text-slate-500 leading-relaxed whitespace-pre-wrap overflow-hidden"
        style={{ maxHeight: 48, textOverflow: "ellipsis" }}>
        {(rule.ruleBody ?? "").slice(0, 140)}{(rule.ruleBody ?? "").length > 140 ? "…" : ""}
      </pre>
      {rule.ruleHead && (
        <div className="mt-1 pt-1 border-t border-slate-700 text-[7.5px] font-mono text-blue-400 truncate">
          → {rule.ruleHead.split("\n")[0]}
        </div>
      )}
    </div>
  );
}

// ── Col header ────────────────────────────────────────────────────────────────

function ColHeader({ icon: Icon, label, count, color }: {
  icon: React.ElementType; label: string; count?: number; color: string;
}) {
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

export default function M3Pipeline() {
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [exporting, setExporting] = useState(false);

  const containerRef  = useRef<HTMLDivElement>(null);
  const nodeRefsStore = useRef<NodeRef[]>([]);

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    const existing = nodeRefsStore.current.find((n) => n.id === id);
    if (existing) existing.el = el;
    else nodeRefsStore.current.push({ id, el });
  }, []);

  const isAll = selectedArticleId === null;

  // Filter: selected article data
  const article      = isAll ? undefined : M3_ARTICLES.find((a) => a.id === selectedArticleId);
  const filteredReqs = isAll ? M3_REQUIREMENTS : M3_REQUIREMENTS.filter((r) => r.articleId === selectedArticleId);
  const displayArticles = isAll ? M3_ARTICLES : (article ? [article] : []);

  // Active rule IDs — null means "all active" (no dimming)
  const activeRuleIds = useMemo(
    () => isAll ? null : new Set(filteredReqs.flatMap((r) => r.ruleIds)),
    [isAll, filteredReqs],
  );

  const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中", None: "—" };

  // Build edges
  const edges = useMemo<ConnEdge[]>(() => {
    const list: ConnEdge[] = [];
    if (isAll) {
      M3_ARTICLES.forEach((art) => {
        M3_REQUIREMENTS.filter((r) => r.articleId === art.id).forEach((req) => {
          list.push({ fromId: art.id, toId: req.id, color: COL.req.dot });
          req.ruleIds.forEach((ruleId) => {
            const rule = m3SwrlRules.find((r) => r.ruleId === ruleId);
            if (!rule) return;
            const isI = rule.ruleType === "I-Rule";
            list.push({ fromId: req.id, toId: rule.ruleId, color: isI ? COL.irule.dot : COL.vrule.dot });
            list.push({ fromId: rule.ruleId, toId: `swrl-${rule.ruleId}`, color: COL.swrl.dot });
          });
        });
      });
    } else {
      filteredReqs.forEach((req) => {
        if (selectedArticleId) list.push({ fromId: selectedArticleId, toId: req.id, color: COL.req.dot });
        req.ruleIds.forEach((ruleId) => {
          const rule = m3SwrlRules.find((r) => r.ruleId === ruleId);
          if (!rule) return;
          const isI = rule.ruleType === "I-Rule";
          list.push({ fromId: req.id, toId: rule.ruleId, color: isI ? COL.irule.dot : COL.vrule.dot });
          list.push({ fromId: rule.ruleId, toId: `swrl-${rule.ruleId}`, color: COL.swrl.dot });
        });
      });
    }
    // Deduplicate edges by fromId-toId key
    const seen = new Set<string>();
    return list.filter((e) => {
      const k = `${e.fromId}-${e.toId}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAll, selectedArticleId, filteredReqs]);

  const paths = useSvgLines(nodeRefsStore, edges, containerRef, zoom);
  const zoomIn  = () => setZoom((z) => Math.min(z + 0.15, 1.6));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.45));
  const reset   = () => setZoom(1);

  const COL_W = 200;
  const GAP   = 44;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between gap-4 mb-4 flex-shrink-0 flex-wrap">
        <div>
          <h1 className="text-lg font-bold text-slate-800">
            SWRL変換 パイプライン（M3 広告規制）— 条文 → ルール → SWRL
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            選択条文の要件に紐づくルールをハイライト表示 ／ I-M3-01〜I-M3-05 · V-M3-01〜V-M3-12 全件表示
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-border rounded-lg shadow-sm px-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={zoomOut}><ZoomOut className="w-3.5 h-3.5" /></Button>
            <span className="text-[11px] font-mono text-slate-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={zoomIn}><ZoomIn className="w-3.5 h-3.5" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={reset}><RotateCcw className="w-3.5 h-3.5" /></Button>
          </div>
          <Button
            variant="outline" size="sm"
            className="text-xs gap-1.5 border-slate-300 hover:bg-slate-50"
            disabled={exporting}
            onClick={() => exportPipelinePdf(setExporting)}
          >
            {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
            PDF出力（全条文）
          </Button>
        </div>
      </div>

      {/* ── Article selector ── */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">条文を選択:</span>
        {/* 全件ボタン */}
        <button
          onClick={() => { setSelectedArticleId(null); nodeRefsStore.current = []; }}
          className={cn(
            "text-[11px] font-medium px-3 py-1.5 rounded-lg border transition-all",
            isAll
              ? "bg-slate-700 text-white border-slate-700 shadow-sm"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-800",
          )}
        >
          全件
          <span className={cn("ml-1.5 text-[9px] rounded-full px-1.5", isAll ? "bg-white/25" : "bg-slate-100")}>
            {M3_REQUIREMENTS.length}
          </span>
        </button>
        {M3_ARTICLES.map((art) => {
          const reqCount   = M3_REQUIREMENTS.filter((r) => r.articleId === art.id).length;
          const isSelected = art.id === selectedArticleId;
          return (
            <button
              key={art.id}
              onClick={() => { setSelectedArticleId(art.id); nodeRefsStore.current = []; }}
              className={cn(
                "text-[11px] font-medium px-3 py-1.5 rounded-lg border transition-all",
                isSelected
                  ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:border-orange-300 hover:text-orange-700",
              )}
            >
              {art.articleNumber}
              {reqCount > 0 && (
                <span className={cn("ml-1.5 text-[9px] rounded-full px-1.5", isSelected ? "bg-white/25" : "bg-slate-100")}>
                  {reqCount}
                </span>
              )}
            </button>
          );
        })}
        {article && <span className="text-[11px] text-slate-400 ml-1">{article.title}</span>}
      </div>

      {/* ── Pipeline canvas ── */}
      <div className="flex-1 min-h-0 overflow-auto bg-white border border-border rounded-2xl shadow-sm">
        <div className="p-6 min-w-max">
          <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}>
            <div ref={containerRef} style={{ position: "relative" }}>

              {/* SVG lines */}
              <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible", zIndex: 0 }}>
                <defs>
                  {(Object.entries(COL) as [string, typeof COL[keyof typeof COL]][]).map(([key, c]) => (
                    <marker key={key} id={`arrow-${key}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 Z" fill={c.dot} />
                    </marker>
                  ))}
                </defs>
                {paths.map((p) => (
                  <path
                    key={p.key} d={p.d} fill="none"
                    stroke={p.color} strokeWidth="1.5" strokeOpacity="0.65"
                    markerEnd={`url(#arrow-${
                      p.color === COL.req.dot   ? "req"   :
                      p.color === COL.irule.dot ? "irule" :
                      p.color === COL.vrule.dot ? "vrule" : "swrl"
                    })`}
                  />
                ))}
              </svg>

              {/* Column grid */}
              <div style={{
                display: "grid",
                gridTemplateColumns: `${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px`,
                alignItems: "start",
                position: "relative",
                zIndex: 1,
              }}>
                {/* Col 0: 条文 */}
                <div>
                  <ColHeader icon={FileText} label="条文" count={displayArticles.length} color="bg-orange-500" />
                  <div className="space-y-2">
                    {displayArticles.map((art) => (
                      <NodeCard
                        key={art.id} id={art.id} colorKey="article"
                        title={art.articleNumber} sub={art.title} badge="条文"
                        onRef={registerRef}
                      />
                    ))}
                    {displayArticles.length === 0 && (
                      <div className="text-slate-400 text-xs italic">条文を選択してください</div>
                    )}
                  </div>
                </div>

                <div />

                {/* Col 2: 法令要件 */}
                <div>
                  <ColHeader icon={Layers} label="法令要件" count={filteredReqs.length} color="bg-blue-500" />
                  <div className="space-y-2">
                    {filteredReqs.length === 0 && (
                      <div className="text-slate-400 text-xs italic py-4 text-center">この条文に紐づく要件なし</div>
                    )}
                    {filteredReqs.map((req) => (
                      <NodeCard
                        key={req.id} id={req.id} colorKey="req"
                        title={req.requirementId} sub={req.title} badge="BR"
                        onRef={registerRef}
                      />
                    ))}
                  </div>
                </div>

                <div />

                {/* Col 4: I-Rules — 全件表示 */}
                <div>
                  <ColHeader icon={Shield} label="I-Rules（分類推論）" count={ALL_I_RULES.length} color="bg-teal-500" />
                  <div className="space-y-2">
                    {ALL_I_RULES.map((rule) => (
                      <NodeCard
                        key={rule.ruleId} id={rule.ruleId} colorKey="irule"
                        title={rule.ruleId} sub={rule.ruleName} badge="I-Rule"
                        dimmed={activeRuleIds !== null && !activeRuleIds.has(rule.ruleId)}
                        href="/m3/rules"
                        onRef={registerRef}
                      />
                    ))}
                  </div>
                </div>

                <div />

                {/* Col 6: V-Rules — 全件表示 */}
                <div>
                  <ColHeader icon={Shield} label="V-Rules（違反検知）" count={ALL_V_RULES.length} color="bg-red-500" />
                  <div className="space-y-2">
                    {ALL_V_RULES.map((rule) => (
                      <NodeCard
                        key={rule.ruleId} id={rule.ruleId} colorKey="vrule"
                        title={rule.ruleId} sub={rule.ruleName}
                        badge={SEV_JP[rule.severity] ?? "V-Rule"}
                        dimmed={activeRuleIds !== null && !activeRuleIds.has(rule.ruleId)}
                        href="/m3/rules"
                        onRef={registerRef}
                      />
                    ))}
                  </div>
                </div>

                <div />

                {/* Col 8: SWRLコード — 全件表示 */}
                <div>
                  <ColHeader icon={Code2} label="SWRLコード" count={m3SwrlRules.length} color="bg-slate-600" />
                  <div className="space-y-2">
                    {m3SwrlRules.map((rule) => (
                      <SwrlCard
                        key={rule.ruleId}
                        rule={rule}
                        dimmed={activeRuleIds !== null && !activeRuleIds.has(rule.ruleId)}
                        onRef={registerRef}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Legend ── */}
      <div className="flex items-center gap-5 mt-3 flex-shrink-0 flex-wrap">
        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">凡例:</span>
        {[
          { color: COL.article.dot, label: "条文" },
          { color: COL.req.dot,     label: "法令要件" },
          { color: COL.irule.dot,   label: "I-Rule（分類推論）" },
          { color: COL.vrule.dot,   label: "V-Rule（違反検知）" },
          { color: COL.swrl.dot,    label: "SWRLコード" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className="w-3 h-1.5 rounded-full" style={{ background: l.color }} />
            <span className="text-[10px] text-slate-500">{l.label}</span>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-1.5 text-[10px] text-slate-400">
          <span className="inline-block w-4 h-4 rounded bg-slate-100 opacity-40 border border-slate-200" />
          <span>= 選択条文に非紐づき（dimmed）</span>
          <ArrowRight className="w-3 h-3 ml-2" />
          <span>ノードをクリックで詳細画面へ</span>
        </div>
      </div>
    </div>
  );
}

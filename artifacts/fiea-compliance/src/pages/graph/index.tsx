import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useGetGraphOverview } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Network, ZoomIn, ZoomOut, Maximize, Search, X,
  ChevronRight, FileText, Copy, Check,
} from "lucide-react";
import ForceGraph2D from "react-force-graph-2d";
import { cn } from "@/lib/utils";

// ── ノード種別 ────────────────────────────────────────────────────────────────
const NODE_TYPES = [
  { key: "CustomerAccountHolder", label: "顧客",   color: "#3b82f6", bg: "bg-blue-50",   text: "text-blue-600",   border: "border-blue-200"   },
  { key: "FinancialInstrument",   label: "金融商品", color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-200" },
  { key: "SolicitationRecord",    label: "勧誘",   color: "#8b5cf6", bg: "bg-purple-50",  text: "text-purple-600",  border: "border-purple-200"  },
  { key: "SuitabilityViolation",  label: "違反",   color: "#ef4444", bg: "bg-red-50",    text: "text-red-600",    border: "border-red-200"    },
  { key: "ComplianceAlert",       label: "アラート", color: "#f59e0b", bg: "bg-amber-50",  text: "text-amber-600",  border: "border-amber-200"  },
] as const;

const TYPE_COLOR: Record<string, string> = Object.fromEntries(
  NODE_TYPES.map((t) => [t.key, t.color])
);

function getNodeColor(type: string, dimmed = false): string {
  if (dimmed) return "#d1d5db";
  return TYPE_COLOR[type] ?? "#94a3b8";
}

// ── プロパティ表示ラベル ────────────────────────────────────────────────────────
const PROP_LABEL: Record<string, string> = {
  customerId:       "顧客ID",
  name:             "氏名",
  ageBand:          "年齢帯",
  riskTolerance:    "リスク許容度",
  investmentObjective: "投資目的",
  instrumentId:     "商品ID",
  instrumentName:   "商品名",
  riskGrade:        "リスクグレード",
  solicitationId:   "勧誘ID",
  date:             "日付",
  channelType:      "チャンネル",
  explanationGiven: "説明有無",
  violationId:      "違反ID",
  violationCode:    "違反コード",
  severity:         "深刻度",
  description:      "説明",
  alertId:          "アラートID",
  status:           "ステータス",
};

// ── Markdownドキュメント生成 ──────────────────────────────────────────────────

const TYPE_LABEL: Record<string, string> = {
  CustomerAccountHolder: "顧客",
  FinancialInstrument:   "金融商品",
  SolicitationRecord:    "勧誘記録",
  SuitabilityViolation:  "適合性違反",
  ComplianceAlert:       "コンプライアンスアラート",
};

function buildMarkdown(nodes: any[], links: any[]): string {
  const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
  const lines: string[] = [];

  lines.push("# Neo4j ナレッジグラフ — FIBOオントロジー");
  lines.push("");
  lines.push(`> 出力日時: ${now}  `);
  lines.push(`> 総ノード数: **${nodes.length}** / 総エッジ数: **${links.length}**`);
  lines.push("");

  // ── 統計サマリー ──
  lines.push("## ノード統計");
  lines.push("");
  lines.push("| 種別 | クラス名 | 件数 |");
  lines.push("|---|---|---:|");
  NODE_TYPES.forEach((t) => {
    const c = nodes.filter((n) => n.type === t.key).length;
    if (c > 0) lines.push(`| ${t.label} | ${t.key} | ${c} |`);
  });
  lines.push("");

  // ── ノード種別ごとのセクション ──
  NODE_TYPES.forEach((t) => {
    const group = nodes.filter((n) => n.type === t.key);
    if (group.length === 0) return;

    lines.push(`## ${t.label}（${t.key}）`);
    lines.push("");

    // プロパティキーを収集
    const propKeys = Array.from(
      new Set(group.flatMap((n) => Object.keys(n.properties ?? {})))
    );

    if (propKeys.length > 0) {
      const headers = ["ID", "名称", ...propKeys.map((k) => PROP_LABEL[k] ?? k)];
      lines.push("| " + headers.join(" | ") + " |");
      lines.push("| " + headers.map(() => "---").join(" | ") + " |");
      group.forEach((n) => {
        const cells = [
          n.id,
          n.name,
          ...propKeys.map((k) => String(n.properties?.[k] ?? "—")),
        ];
        lines.push("| " + cells.join(" | ") + " |");
      });
    } else {
      lines.push("| ID | 名称 |");
      lines.push("|---|---|");
      group.forEach((n) => lines.push(`| ${n.id} | ${n.name} |`));
    }
    lines.push("");
  });

  // ── リレーション一覧 ──
  lines.push("## リレーション一覧");
  lines.push("");
  lines.push("| 元ノード | 元種別 | 関係 | 先ノード | 先種別 |");
  lines.push("|---|---|---|---|---|");
  links.slice(0, 200).forEach((l: any) => {
    const srcId = l.source?.id ?? l.source;
    const tgtId = l.target?.id ?? l.target;
    const srcNode = nodes.find((n) => n.id === srcId);
    const tgtNode = nodes.find((n) => n.id === tgtId);
    const srcLabel = srcNode?.name ?? srcId;
    const tgtLabel = tgtNode?.name ?? tgtId;
    const srcType = TYPE_LABEL[srcNode?.type ?? ""] ?? (srcNode?.type ?? "");
    const tgtType = TYPE_LABEL[tgtNode?.type ?? ""] ?? (tgtNode?.type ?? "");
    lines.push(`| ${srcLabel} | ${srcType} | \`${l.name}\` | ${tgtLabel} | ${tgtType} |`);
  });
  if (links.length > 200) lines.push(`\n> ※ 表示上限 200件（全${links.length}件）`);
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("*このドキュメントは 金商法ナレッジDB GraphDB ビューより自動生成されました。*");

  return lines.join("\n");
}

// ── 軽量 Markdownレンダラー ────────────────────────────────────────────────────

function MarkdownRenderer({ md }: { md: string }) {
  const lines = md.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  const inlineRender = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    const re = /(`[^`]+`|\*\*[^*]+\*\*)/g;
    let last = 0, m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      if (m.index > last) parts.push(text.slice(last, m.index));
      const s = m[0];
      if (s.startsWith("`"))
        parts.push(<code key={m.index} className="font-mono text-[11px] bg-slate-100 text-slate-700 px-1 rounded">{s.slice(1, -1)}</code>);
      else if (s.startsWith("**"))
        parts.push(<strong key={m.index} className="font-bold">{s.slice(2, -2)}</strong>);
      last = m.index + s.length;
    }
    if (last < text.length) parts.push(text.slice(last));
    return parts;
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // headings
    if (trimmed.startsWith("### ")) {
      elements.push(<h3 key={i} className="text-sm font-bold text-slate-700 mt-5 mb-1.5 pb-0.5 border-b border-slate-100">{trimmed.slice(4)}</h3>);
      i++; continue;
    }
    if (trimmed.startsWith("## ")) {
      elements.push(<h2 key={i} className="text-base font-bold text-slate-800 mt-7 mb-2 pb-1 border-b-2 border-slate-200">{trimmed.slice(3)}</h2>);
      i++; continue;
    }
    if (trimmed.startsWith("# ")) {
      elements.push(<h1 key={i} className="text-xl font-extrabold text-slate-900 mb-1">{trimmed.slice(2)}</h1>);
      i++; continue;
    }
    // blockquote
    if (trimmed.startsWith("> ")) {
      elements.push(
        <div key={i} className="border-l-4 border-blue-300 pl-3 py-0.5 bg-blue-50/60 text-xs text-slate-600 my-1 rounded-r">
          {inlineRender(trimmed.slice(2).replace(/\s*$/, ""))}
        </div>
      );
      i++; continue;
    }
    // hr
    if (trimmed === "---") {
      elements.push(<hr key={i} className="my-4 border-slate-200" />);
      i++; continue;
    }
    // list
    if (trimmed.startsWith("- ")) {
      elements.push(
        <li key={i} className="text-xs text-slate-700 ml-3 list-disc">{inlineRender(trimmed.slice(2))}</li>
      );
      i++; continue;
    }
    // table: collect contiguous | lines
    if (trimmed.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      const [headerLine, sepLine, ...bodyLines] = tableLines;
      if (!sepLine?.trim().match(/^\|[\s\-:|]+\|/)) {
        elements.push(<p key={`t${i}`} className="text-xs text-slate-700">{headerLine}</p>);
        continue;
      }
      const parseRow = (row: string) =>
        row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const headers = parseRow(headerLine);
      const isNum = (v: string) => /^\d+$/.test(v);
      elements.push(
        <div key={`t${i}`} className="overflow-x-auto my-3">
          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                {headers.map((h, j) => (
                  <th key={j} className="text-left px-3 py-1.5 font-semibold text-slate-600 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyLines.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                  {parseRow(row).map((cell, j) => (
                    <td key={j} className={cn("px-3 py-1 border-b border-slate-100 whitespace-nowrap", isNum(cell) ? "text-right font-mono" : "")}>
                      {inlineRender(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }
    // italic footer
    if (trimmed.startsWith("*") && trimmed.endsWith("*") && !trimmed.startsWith("**")) {
      elements.push(<p key={i} className="text-[10px] text-slate-400 italic mt-2">{trimmed.slice(1, -1)}</p>);
      i++; continue;
    }
    // blank
    if (!trimmed) {
      elements.push(<div key={i} className="h-1" />);
      i++; continue;
    }
    // paragraph
    elements.push(
      <p key={i} className="text-xs text-slate-700 leading-relaxed">{inlineRender(trimmed)}</p>
    );
    i++;
  }

  return <div className="py-4 px-6">{elements}</div>;
}

// ── メインコンポーネント ───────────────────────────────────────────────────────
export default function GraphVis() {
  const { data: graphData, isLoading } = useGetGraphOverview();
  const fgRef = useRef<any>();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  const [viewMode, setViewMode]         = useState<"graph" | "markdown">("graph");
  const [showLabels, setShowLabels]     = useState(true);
  const [searchQuery, setSearchQuery]   = useState("");
  const [filterType, setFilterType]     = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<any | null>(null);
  const [copied, setCopied]             = useState(false);

  // ResizeObserver（差分チェックで無限ループ防止）
  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.offsetWidth;
      const h = containerRef.current.offsetHeight;
      setDimensions((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // 全ノード・エッジ整形（ハブノード付き）
  const formattedData = useMemo(() => {
    if (!graphData) return { nodes: [], links: [] };

    const dataNodes = graphData.nodes.map((n) => ({
      id: n.id,
      name: n.label,
      val: n.type === "CustomerAccountHolder" ? 8 : n.type === "FinancialInstrument" ? 6 : 4,
      type: n.type,
      isHub: false,
      color: getNodeColor(n.type),
      properties: (n as any).properties ?? {},
    }));

    const dataLinks = graphData.edges.map((e) => ({
      source: e.source,
      target: e.target,
      name: e.type,
      isHub: false,
    }));

    // ハブノード（種別ごとの中心）
    const hubNodes = NODE_TYPES
      .filter((t) => dataNodes.some((n) => n.type === t.key))
      .map((t) => ({
        id: `__hub_${t.key}__`,
        name: t.label,
        val: 22,
        type: t.key,
        isHub: true,
        color: t.color,
        properties: {},
      }));

    // 各ノードとハブを繋ぐリンク（NODE_TYPES に含まれる種別のみ）
    const hubTypeKeys = new Set(NODE_TYPES.map((t) => t.key));
    const hubLinks = dataNodes
      .filter((n) => hubTypeKeys.has(n.type))
      .map((n) => ({
        source: n.id,
        target: `__hub_${n.type}__`,
        name: "__hub__",
        isHub: true,
      }));

    return {
      nodes: [...hubNodes, ...dataNodes],
      links: [...dataLinks, ...hubLinks],
    };
  }, [graphData]);

  // 検索・フィルタ後の表示ノードID集合（ハブノードは常に含む）
  const matchingIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = new Set<string>();
    formattedData.nodes.forEach((n: any) => {
      if (n.isHub) { result.add(n.id); return; }
      const typeMatch = !filterType || n.type === filterType;
      const textMatch = !q || n.name.toLowerCase().includes(q) || n.id.toLowerCase().includes(q);
      if (typeMatch && textMatch) result.add(n.id);
    });
    return result;
  }, [formattedData.nodes, searchQuery, filterType]);

  const isFiltering = searchQuery.trim() !== "" || filterType !== null;

  // 各種別ノード数（ハブ除外）
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    formattedData.nodes.forEach((n: any) => {
      if (n.isHub) return;
      counts[n.type] = (counts[n.type] ?? 0) + 1;
    });
    return counts;
  }, [formattedData.nodes]);

  // ノード描画
  const drawNode = useCallback(
    (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const { x, y, val, name, id, isHub } = node as {
        x: number; y: number; val: number; name: string; id: string; type: string; isHub: boolean;
      };

      // ── ハブノード専用描画 ────────────────────────────────────
      if (isHub) {
        const r = Math.sqrt(Math.max(0, val)) * 6;
        const nodeType = NODE_TYPES.find((t) => t.key === node.type);
        const hexColor = nodeType?.color ?? "#94a3b8";

        // 外側グロー
        ctx.beginPath();
        ctx.arc(x, y, r + 6 / globalScale, 0, 2 * Math.PI);
        ctx.fillStyle = hexColor + "22";
        ctx.fill();

        // 破線の輪郭
        ctx.save();
        ctx.setLineDash([6 / globalScale, 4 / globalScale]);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.strokeStyle = hexColor + "bb";
        ctx.lineWidth = 2 / globalScale;
        ctx.stroke();
        ctx.restore();

        // 半透明塗り
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fillStyle = hexColor + "18";
        ctx.fill();

        // 中央ラベル
        const fontSize = Math.max(11, Math.min(16, 13 / Math.sqrt(globalScale)));
        ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = hexColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(name, x, y);
        return;
      }

      // ── 通常ノード描画 ────────────────────────────────────────
      const isMatch    = !isFiltering || matchingIds.has(id);
      const isSelected = selectedNode?.id === id;
      const dimmed     = isFiltering && !isMatch;
      const color      = isSelected ? "#f97316" : getNodeColor(node.type, dimmed);

      const scale = isSelected ? 1.5 : isMatch && isFiltering ? 1.2 : 1;
      const r = Math.sqrt(Math.max(0, val)) * 6 * scale;

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(x, y, r + 4 / globalScale, 0, 2 * Math.PI);
        ctx.fillStyle = "rgba(249,115,22,0.15)";
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI, false);
      ctx.fillStyle = color;
      ctx.globalAlpha = dimmed ? 0.25 : 1;
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = isSelected ? "#ea580c" : "rgba(255,255,255,0.85)";
      ctx.lineWidth = (isSelected ? 2 : 1.5) / globalScale;
      ctx.stroke();

      if (!showLabels || dimmed) return;
      if (!name) return;

      const fontSize = Math.max(9, Math.min(13, 11 / Math.sqrt(globalScale)));
      ctx.font = `${isSelected ? "700" : "600"} ${fontSize}px Inter, system-ui, sans-serif`;

      const textWidth = ctx.measureText(name).width;
      const padX = 3 / globalScale;
      const padY = 1.5 / globalScale;
      const bx = x - textWidth / 2 - padX;
      const by = y + r + 2 / globalScale;
      const bw = textWidth + padX * 2;
      const bh = fontSize + padY * 2;

      ctx.fillStyle = isSelected ? "rgba(255,237,213,0.95)" : "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 3 / globalScale);
      ctx.fill();

      ctx.fillStyle = isSelected ? "#9a3412" : "#1e293b";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(name, x, by + padY);
    },
    [showLabels, isFiltering, matchingIds, selectedNode, searchQuery]
  );

  const clearSearch = () => {
    setSearchQuery("");
    setFilterType(null);
    setSelectedNode(null);
  };

  useEffect(() => {
    if (!fgRef.current || formattedData.nodes.length === 0) return;
    fgRef.current.d3Force("charge")?.strength(-500).distanceMax(600);
    fgRef.current.d3Force("link")
      ?.distance((link: any) => link.isHub ? 70 : 130)
      .strength((link: any) => link.isHub ? 0.8 : 0.2);
    fgRef.current.d3Force("center")?.strength(0.03);
    fgRef.current.d3ReheatSimulation?.();
  }, [formattedData.nodes.length]);

  const markdownText = useMemo(
    () => buildMarkdown(formattedData.nodes, formattedData.links),
    [formattedData.nodes, formattedData.links]
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(markdownText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 h-[calc(100vh-8rem)]">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-full w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] gap-3">

      {/* ── ヘッダー ── */}
      <div className="flex justify-between items-start shrink-0 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
            <Network className="w-7 h-7 text-primary" /> Neo4j ナレッジグラフ
          </h1>
          <p className="text-muted-foreground text-sm">
            顧客・金融商品・違反間のオントロジー関係の可視化
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          {/* view toggle */}
          <div className="flex rounded-lg border border-slate-200 bg-white overflow-hidden shadow-sm">
            <button
              onClick={() => setViewMode("graph")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors",
                viewMode === "graph"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <Network className="w-3.5 h-3.5" /> グラフ図
            </button>
            <button
              onClick={() => setViewMode("markdown")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors border-l border-slate-200",
                viewMode === "markdown"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <FileText className="w-3.5 h-3.5" /> Markdown
            </button>
          </div>
          {viewMode === "graph" && (
            <button
              onClick={() => setShowLabels((v) => !v)}
              className={cn(
                "px-3 py-1.5 rounded border text-xs font-medium transition-colors",
                showLabels
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
              )}
            >
              {showLabels ? "ラベル非表示" : "ラベル表示"}
            </button>
          )}
        </div>
      </div>

      {/* ── Markdown ビュー ── */}
      {viewMode === "markdown" && (
        <div className="flex-1 flex flex-col min-h-0 gap-2">
          {/* toolbar */}
          <div className="shrink-0 flex items-center justify-between bg-white border border-slate-200 rounded-lg px-4 py-2 shadow-sm">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <FileText className="w-3.5 h-3.5 text-blue-500" />
              <span className="font-semibold text-slate-700">Markdownドキュメント</span>
              <span className="text-slate-300">|</span>
              <span>{formattedData.nodes.length} ノード / {formattedData.links.length} エッジ</span>
              <span className="text-slate-300">|</span>
              <span>{markdownText.split("\n").length} 行</span>
            </div>
            <div className="flex items-center gap-2">
              {/* raw / rendered toggle */}
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-medium bg-white border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              >
                {copied
                  ? <><Check className="w-3.5 h-3.5 text-emerald-500" /> コピー済</>
                  : <><Copy className="w-3.5 h-3.5" /> Markdownをコピー</>
                }
              </button>
            </div>
          </div>
          {/* two-pane: rendered left, raw right */}
          <div className="flex-1 min-h-0 flex gap-3">
            {/* rendered */}
            <Card className="flex-1 bg-white border-border shadow-sm overflow-y-auto">
              <MarkdownRenderer md={markdownText} />
            </Card>
            {/* raw */}
            <Card className="w-80 shrink-0 bg-slate-900 border-border shadow-sm overflow-hidden flex flex-col">
              <div className="px-3 py-2 border-b border-slate-700 flex items-center gap-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">RAW Markdown</span>
              </div>
              <pre className="flex-1 overflow-y-auto p-3 text-[10px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap break-all">
                {markdownText}
              </pre>
            </Card>
          </div>
        </div>
      )}

      {/* ── 検索バー + フィルタ（グラフ図のみ） ── */}
      {viewMode === "graph" && <div className="shrink-0 flex flex-wrap items-center gap-2">
        {/* テキスト検索 */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ノード名・IDで検索..."
            className="pl-8 pr-8 h-8 text-xs bg-white"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 種別フィルタ */}
        <div className="flex flex-wrap gap-1.5 items-center">
          {NODE_TYPES.map((t) => {
            const active = filterType === t.key;
            const count = typeCounts[t.key] ?? 0;
            return (
              <button
                key={t.key}
                onClick={() => setFilterType(active ? null : t.key)}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-all",
                  active
                    ? `${t.bg} ${t.text} ${t.border} ring-2 ring-offset-1 shadow-sm`
                    : `bg-white text-slate-500 border-slate-200 hover:${t.bg} hover:${t.text} hover:${t.border}`
                )}
              >
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ background: t.color }}
                />
                {t.label}
                <span className={cn("font-mono text-[10px]", active ? "opacity-80" : "text-slate-400")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* クリアボタン（フィルタ中のみ表示） */}
        {isFiltering && (
          <button
            onClick={clearSearch}
            className="flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-medium text-slate-500 bg-white border-slate-200 hover:bg-slate-50"
          >
            <X className="w-3 h-3" /> クリア
          </button>
        )}

        {/* 検索結果件数 */}
        {isFiltering && (
          <span className="text-xs text-muted-foreground ml-1">
            <span className="font-bold text-blue-600">{matchingIds.size}</span> / {formattedData.nodes.length} ノードにマッチ
          </span>
        )}
      </div>}

      {/* ── グラフ本体 ── */}
      {viewMode === "graph" && <div className="flex flex-1 gap-3 min-h-0">
        <Card className="flex-1 bg-white border-border shadow-sm overflow-hidden relative" ref={containerRef}>

          {/* 統計オーバーレイ */}
          <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur border border-slate-200 p-3 rounded-lg text-xs space-y-1.5 font-mono shadow-sm">
            <div className="font-bold text-slate-700 mb-2 pb-1.5 border-b border-slate-200 uppercase tracking-wider text-[10px]">
              グラフ統計
            </div>
            <div className="text-slate-600">
              ノード: <span className="text-blue-600 font-bold">
                {isFiltering ? `${matchingIds.size} / ` : ""}{formattedData.nodes.length}
              </span>
            </div>
            <div className="text-slate-600">
              エッジ: <span className="text-blue-600 font-bold">{formattedData.links.length}</span>
            </div>
            <div className="pt-1.5 border-t border-slate-100 space-y-1">
              {NODE_TYPES.map((t) => (
                <div key={t.key} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: t.color }} />
                  <span className="text-slate-500">{t.label}</span>
                  <span className="text-blue-600 font-bold ml-auto">{typeCounts[t.key] ?? 0}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ズームコントロール */}
          <div className="absolute bottom-4 right-4 z-10 flex gap-1.5">
            {[
              { icon: ZoomIn,   action: () => fgRef.current?.zoom(fgRef.current.zoom() * 1.2, 400) },
              { icon: ZoomOut,  action: () => fgRef.current?.zoom(fgRef.current.zoom() / 1.2, 400) },
              { icon: Maximize, action: () => fgRef.current?.zoomToFit(400) },
            ].map(({ icon: Icon, action }, i) => (
              <button
                key={i}
                onClick={action}
                className="p-2 bg-white border border-slate-200 rounded-md hover:bg-slate-50 text-slate-600 shadow-sm"
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>

          {formattedData.nodes.length > 0 && (
            <ForceGraph2D
              ref={fgRef}
              width={dimensions.width}
              height={dimensions.height}
              graphData={formattedData}
              nodeLabel={(node: any) => `${node.name}（${node.type}）`}
              nodeRelSize={6}
              linkColor={(link: any) => {
                if (link.isHub) return "rgba(0,0,0,0)";
                return isFiltering &&
                  matchingIds.has(String((link as any).source?.id ?? link.source)) &&
                  matchingIds.has(String((link as any).target?.id ?? link.target))
                    ? "rgba(99,102,241,0.6)"
                    : "rgba(148,163,184,0.3)";
              }}
              linkWidth={(link: any) => link.isHub ? 0 : 1.5}
              linkDirectionalArrowLength={(link: any) => link.isHub ? 0 : 4}
              linkDirectionalArrowRelPos={1}
              linkDirectionalParticles={(link: any) => link.isHub ? 0 : 1}
              linkDirectionalParticleSpeed={0.004}
              linkDirectionalParticleWidth={2}
              linkCurvature={0.1}
              backgroundColor="#ffffff"
              nodeCanvasObjectMode={() => "replace"}
              nodeCanvasObject={drawNode}
              onNodeClick={(node: any) => {
                if (node.isHub) return;
                if (selectedNode?.id === node.id) {
                  setSelectedNode(null);
                } else {
                  setSelectedNode(node);
                  fgRef.current?.centerAt(node.x, node.y, 600);
                  fgRef.current?.zoom(4, 700);
                }
              }}
              onBackgroundClick={() => setSelectedNode(null)}
              cooldownTicks={200}
              d3AlphaDecay={0.015}
              d3VelocityDecay={0.25}
              onEngineStart={() => {
                fgRef.current?.d3Force("charge")?.strength(-600).distanceMax(400);
                fgRef.current?.d3Force("link")?.distance(120).strength(0.3);
                fgRef.current?.d3Force("center")?.strength(0.05);
              }}
              onEngineStop={() => fgRef.current?.zoomToFit(400, 40)}
            />
          )}
        </Card>

        {/* ── ノード詳細パネル ── */}
        {selectedNode && (
          <div className="w-64 shrink-0 flex flex-col gap-2">
            <Card className="bg-white border-border shadow-sm overflow-hidden">
              {/* パネルヘッダー */}
              <div className="p-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <ChevronRight className="w-3.5 h-3.5 text-primary" /> ノード詳細
                </span>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="text-slate-300 hover:text-slate-500"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* ノード種別バッジ */}
              <div className="px-3 pt-3 pb-1">
                {(() => {
                  const t = NODE_TYPES.find((t) => t.key === selectedNode.type);
                  return (
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] mb-2",
                        t ? `${t.bg} ${t.text} ${t.border}` : "bg-slate-50 text-slate-600"
                      )}
                    >
                      {t?.label ?? selectedNode.type}
                    </Badge>
                  );
                })()}
                <p className="font-semibold text-sm text-slate-800 break-all leading-snug">
                  {selectedNode.name}
                </p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5 break-all">
                  ID: {selectedNode.id}
                </p>
              </div>

              {/* プロパティ一覧 */}
              <div className="px-3 pb-3 mt-2 space-y-1.5">
                {Object.entries(selectedNode.properties ?? {}).length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">プロパティなし</p>
                ) : (
                  Object.entries(selectedNode.properties ?? {}).map(([key, val]) => (
                    <div key={key} className="border-b border-slate-50 pb-1 last:border-0">
                      <div className="text-[10px] text-slate-400 font-medium">
                        {PROP_LABEL[key] ?? key}
                      </div>
                      <div className="text-xs text-slate-700 font-mono break-all">
                        {String(val ?? "—")}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* 関連エッジ */}
            <Card className="bg-white border-border shadow-sm overflow-hidden">
              <div className="p-3 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-700">接続エッジ</span>
              </div>
              <div className="p-2 max-h-48 overflow-y-auto space-y-1">
                {formattedData.links
                  .filter((l: any) => {
                    const src = l.source?.id ?? l.source;
                    const tgt = l.target?.id ?? l.target;
                    return src === selectedNode.id || tgt === selectedNode.id;
                  })
                  .map((l: any, i: number) => {
                    const src = l.source?.id ?? l.source;
                    const tgt = l.target?.id ?? l.target;
                    const src_name = formattedData.nodes.find((n) => n.id === src)?.name ?? src;
                    const tgt_name = formattedData.nodes.find((n) => n.id === tgt)?.name ?? tgt;
                    const isOut = src === selectedNode.id;
                    return (
                      <div
                        key={i}
                        className="text-[10px] text-slate-600 flex items-start gap-1 py-0.5 border-b border-slate-50 last:border-0"
                      >
                        <span
                          className={cn(
                            "flex-shrink-0 font-mono font-bold mt-px",
                            isOut ? "text-indigo-500" : "text-emerald-500"
                          )}
                        >
                          {isOut ? "→" : "←"}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[9px] text-slate-400 font-mono">{l.name}</div>
                          <div className="truncate">{isOut ? tgt_name : src_name}</div>
                        </div>
                      </div>
                    );
                  })}
                {formattedData.links.filter((l: any) => {
                  const src = l.source?.id ?? l.source;
                  const tgt = l.target?.id ?? l.target;
                  return src === selectedNode.id || tgt === selectedNode.id;
                }).length === 0 && (
                  <p className="text-[11px] text-slate-400 italic px-1">接続なし</p>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>}
    </div>
  );
}

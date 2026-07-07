import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  useListFiboClasses,
  useListRequirements,
} from "@workspace/api-client-react";
import type { FiboClass } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import ForceGraph2D from "react-force-graph-2d";
import {
  Database,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Download,
  Upload,
  RefreshCcw,
  Layers,
  X,
  GitBranch,
  AlertCircle,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Network,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── FIBO class hierarchy (subClassOf) ─────────────────────────────────────────
// API クラス ＋ 推論エンジン内部仮想クラスを含む完全版。
const FIBO_HIERARCHY: Array<{ child: string; parent: string }> = [
  // ── 人物系 ──────────────────────────────────────────────────
  { child: "Person",                        parent: "Party"                   },
  { child: "CustomerAccountHolder",         parent: "Person"                  },
  { child: "ElderlyCustomerAccountHolder",  parent: "CustomerAccountHolder"   },
  // ── 金融商品系（API） ────────────────────────────────────────
  { child: "Security",                      parent: "FinancialInstrument"     },
  { child: "DerivativeInstrument",          parent: "FinancialInstrument"     },
  { child: "CryptoAssetInstrument",         parent: "FinancialInstrument"     },
  { child: "SolicitationRecord",            parent: "FinancialInstrument"     },
  // ── 金融商品系（FSA拡張・仮想） ─────────────────────────────
  { child: "HighRiskInstrument",            parent: "FinancialInstrument"     }, // 仮想
  { child: "UltraHighRiskInstrument",       parent: "HighRiskInstrument"      }, // 仮想
  { child: "ComplexFinancialInstrument",    parent: "FinancialInstrument"     }, // 仮想
  // ── リスク分類系 ────────────────────────────────────────────
  { child: "ProductRiskGrade",              parent: "AssetClass"              },
  // ── 違反・アラート系 ────────────────────────────────────────
  { child: "SuitabilityViolation",          parent: "SolicitationRecord"      },
  { child: "ComplianceAlert",               parent: "SuitabilityViolation"    },
];

// 推論エンジン内部クラス（API カタログ未登録、fibo/index.tsx と同定義）
const VIRTUAL_CLASS: Record<string, { jp: string; usageType: string }> = {
  HighRiskInstrument:        { jp: "高リスク商品",       usageType: "FSA拡張" },
  UltraHighRiskInstrument:   { jp: "最高リスク商品(G5)", usageType: "FSA拡張" },
  ComplexFinancialInstrument:{ jp: "複雑性高商品",       usageType: "FSA拡張" },
};

const NODE_COLOR: Record<string, string> = {
  "FIBO直接使用": "#3b82f6",
  "FSA拡張":      "#8b5cf6",
  "FSA独自定義":  "#f59e0b",
  "仮想クラス":   "#94a3b8",
};

// ── Inline ForceGraph component ───────────────────────────────────────────────
function FiboGraph({ classes }: { classes: FiboClass[] }) {
  const fgRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 520 });
  const [hovered, setHovered] = useState<{ localName: string; jp: string; usageType: string; module: string; def: string } | null>(null);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        const w = containerRef.current.offsetWidth;
        const h = containerRef.current.offsetHeight;
        setDims((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Strengthen repulsion and fit all nodes after cooldown
  useEffect(() => {
    if (!fgRef.current) return;
    const timer = setTimeout(() => {
      const fg = fgRef.current;
      if (!fg) return;
      const charge = fg.d3Force("charge");
      if (charge) charge.strength(-320).distanceMax(500);
      const link = fg.d3Force("link");
      if (link) link.distance(100);
      fg.d3ReheatSimulation();
      // 全ノードが収まるようシミュレーション後に自動フィット
      setTimeout(() => fg.zoomToFit(600, 50), 2000);
    }, 100);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classes]);

  const graphData = useMemo(() => {
    const classMap = new Map(classes.map((c) => [c.localName, c]));

    const nodes: { id: string; name: string; jp: string; usageType: string; module: string; def: string; color: string; val: number; virtual?: boolean }[] = [];
    const seenNodes = new Set<string>();

    // API クラスを登録
    const addNode = (localName: string) => {
      if (seenNodes.has(localName)) return;
      const cls = classMap.get(localName);
      if (cls) {
        // API カタログに存在するクラス
        seenNodes.add(localName);
        const usageType = cls.usageType;
        nodes.push({
          id: localName,
          name: localName,
          jp: cls.japaneseLabel,
          usageType,
          module: cls.fiboModule,
          def: cls.m1Usage ?? cls.definition ?? "",
          color: NODE_COLOR[usageType] ?? "#94a3b8",
          val: 4,
        });
      } else if (VIRTUAL_CLASS[localName]) {
        // 推論エンジン内部仮想クラス（API 未登録）
        seenNodes.add(localName);
        const virt = VIRTUAL_CLASS[localName];
        nodes.push({
          id: localName,
          name: localName,
          jp: virt.jp,
          usageType: virt.usageType,
          module: "推論エンジン内部クラス",
          def: "推論エンジン内部でのみ使用する仮想クラス（APIカタログ未登録）",
          color: NODE_COLOR["仮想クラス"],
          val: 3,
          virtual: true,
        });
      }
    };

    // まず全 API クラスを登録（孤立ノードも含む）
    classes.forEach((c) => addNode(c.localName));
    // 階層エッジのノードも登録（仮想クラス含む）
    FIBO_HIERARCHY.forEach(({ child, parent }) => {
      addNode(child);
      addNode(parent);
    });

    // 子ノードが多いほど大きく表示
    const childCount: Record<string, number> = {};
    FIBO_HIERARCHY.forEach(({ parent }) => { childCount[parent] = (childCount[parent] ?? 0) + 1; });
    nodes.forEach((n) => { if (childCount[n.id]) n.val = 4 + childCount[n.id] * 1.5; });

    // 両端ノードが登録済みのエッジのみ描画
    const knownNodes = new Set(nodes.map((n) => n.id));
    const links = FIBO_HIERARCHY
      .filter(({ child, parent }) => knownNodes.has(child) && knownNodes.has(parent))
      .map(({ child, parent }) => ({ source: child, target: parent, label: "subClassOf" }));

    return { nodes, links };
  }, [classes]);

  // Draw node circle + Japanese label on top (after default link lines)
  const drawNodeAfter = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const r = Math.sqrt(Math.max(0, node.val || 1)) * 4;

    // Circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
    ctx.fillStyle = node.virtual ? `${node.color}99` : node.color; // 仮想クラスは半透明
    ctx.fill();
    if (node.virtual) {
      // 仮想クラスは点線ボーダー
      ctx.setLineDash([3 / Math.max(globalScale, 0.5), 2 / Math.max(globalScale, 0.5)]);
      ctx.strokeStyle = "#64748b";
    } else {
      ctx.setLineDash([]);
      ctx.strokeStyle = "#ffffff";
    }
    ctx.lineWidth = 2 / Math.max(globalScale, 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label below circle
    const fontSize = Math.max(8, Math.min(12, 10 / Math.sqrt(Math.max(globalScale, 0.5))));
    ctx.font = `600 ${fontSize}px sans-serif`;
    const label = node.jp as string;
    const tw = ctx.measureText(label).width;
    const px = 3 / globalScale, py = 1.5 / globalScale;
    const bx = node.x - tw / 2 - px;
    const by = node.y + r + 2 / Math.max(globalScale, 0.5);

    ctx.fillStyle = "rgba(248,250,252,0.9)";
    ctx.beginPath();
    ctx.rect(bx, by, tw + px * 2, fontSize + py * 2);
    ctx.fill();

    ctx.fillStyle = "#1e293b";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(label, node.x, by + py);
  }, []);

  return (
    <div className="relative flex flex-col gap-0">
      {/* Legend + controls */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center gap-4">
          {[
            { label: "FIBO直接使用", color: "#3b82f6" },
            { label: "FSA拡張",      color: "#8b5cf6" },
            { label: "FSA独自定義",  color: "#f59e0b" },
          ].map(({ label, color }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
              <span className="text-[10px] text-slate-500">{label}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-400 opacity-60 border border-dashed border-slate-400" />
            <span className="text-[10px] text-slate-400">FSA拡張（仮想・推論内部）</span>
          </div>
          <span className="text-[10px] text-slate-300">│</span>
          <span className="text-[10px] text-slate-400">矢印: subClassOf（子 → 親）</span>
        </div>
        <div className="flex gap-1">
          {[
            { icon: ZoomIn,   fn: () => fgRef.current?.zoom(fgRef.current.zoom() * 1.3, 300) },
            { icon: ZoomOut,  fn: () => fgRef.current?.zoom(fgRef.current.zoom() / 1.3, 300) },
            { icon: Maximize2,fn: () => fgRef.current?.zoomToFit(400, 40) },
          ].map(({ icon: Icon, fn }, i) => (
            <button key={i} onClick={fn} className="p-1.5 bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-500 shadow-sm">
              <Icon className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>
      </div>

      {/* Graph canvas */}
      <div ref={containerRef} className="relative" style={{ height: 520 }}>
        {graphData.nodes.length > 0 && (
          <ForceGraph2D
            ref={fgRef}
            width={dims.w}
            height={dims.h}
            graphData={graphData}
            nodeLabel={(n: any) => `${n.name} — ${n.jp}\n${n.module}`}
            nodeRelSize={4}
            nodeColor={(n: any) => n.color}
            nodeCanvasObjectMode={() => "after"}
            nodeCanvasObject={drawNodeAfter}
            linkColor={() => "#64748b"}
            linkWidth={1.8}
            linkDirectionalArrowLength={6}
            linkDirectionalArrowRelPos={1}
            linkDirectionalArrowColor={() => "#475569"}
            backgroundColor="#f8fafc"
            cooldownTicks={150}
            d3AlphaDecay={0.02}
            d3VelocityDecay={0.3}
            onNodeClick={(node: any) => {
              fgRef.current?.centerAt(node.x, node.y, 600);
              fgRef.current?.zoom(3.5, 700);
              setHovered({ localName: node.name, jp: node.jp, usageType: node.usageType, module: node.module, def: node.def });
            }}
            onBackgroundClick={() => setHovered(null)}
          />
        )}

        {/* Hovered node detail panel */}
        {hovered && (
          <div className="absolute top-3 right-3 bg-white border border-slate-200 rounded-lg shadow-md p-3 w-64 z-10 space-y-1.5">
            <div className="flex items-start justify-between gap-1">
              <span className="font-mono text-xs font-bold text-slate-800 break-all">{hovered.localName}</span>
              <button onClick={() => setHovered(null)} className="text-slate-300 hover:text-slate-500 flex-shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-sm text-slate-700 font-medium">{hovered.jp}</div>
            <Badge variant="outline" className={cn("text-[9px]", USAGE_STYLE[hovered.usageType] ?? "bg-slate-50 text-slate-600")}>
              {hovered.usageType}
            </Badge>
            <div className="text-[10px] text-slate-400 font-mono">{hovered.module}</div>
            {hovered.def && (
              <p className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-100 pt-1.5 mt-1.5">{hovered.def}</p>
            )}
          </div>
        )}

        {/* Stats overlay */}
        <div className="absolute bottom-3 left-3 bg-white/90 border border-slate-200 rounded-lg px-3 py-2 text-[10px] font-mono text-slate-500 shadow-sm space-y-0.5">
          <div>ノード: <span className="text-blue-600 font-bold">{graphData.nodes.length}</span></div>
          <div>エッジ: <span className="text-blue-600 font-bold">{graphData.links.length}</span></div>
        </div>
      </div>
    </div>
  );
}

const USAGE_STYLE: Record<string, string> = {
  "FIBO直接使用": "bg-blue-50 text-blue-700 border-blue-200",
  "FSA拡張": "bg-purple-50 text-purple-700 border-purple-200",
  "FSA独自定義": "bg-amber-50 text-amber-700 border-amber-200",
};

const MODULE_COLOR: Record<string, string> = {
  "fibo-fbc-pas": "bg-sky-50 text-sky-700",
  "fibo-fbc-fi": "bg-indigo-50 text-indigo-700",
  "fibo-fnd": "bg-teal-50 text-teal-700",
  "fsa": "bg-rose-50 text-rose-700",
};

function moduleColor(module: string) {
  for (const [prefix, cls] of Object.entries(MODULE_COLOR)) {
    if (module.startsWith(prefix)) return cls;
  }
  return "bg-slate-100 text-slate-600";
}

interface EditDialogProps {
  target: FiboClass | null;
  open: boolean;
  onClose: () => void;
}

function EditDialog({ target, open, onClose }: EditDialogProps) {
  const isNew = !target;
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl bg-white">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            {isNew ? "FIBOクラス 新規登録" : `FIBOクラス 編集 — ${target?.localName}`}
          </DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="col-span-2">
            <Label className="text-xs font-medium text-slate-600 mb-1 block">FIBO URI</Label>
            <Input
              defaultValue={target?.fiboUri ?? ""}
              placeholder="https://spec.edmcouncil.org/fibo/..."
              className="font-mono text-xs"
            />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">ローカル名 (prefix:ClassName)</Label>
            <Input defaultValue={target?.localName ?? ""} placeholder="fibo-fbc-pas-caa:Example" className="font-mono text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">FIBOモジュール</Label>
            <Input defaultValue={target?.fiboModule ?? ""} placeholder="fibo-fbc-pas" className="text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">日本語ラベル</Label>
            <Input defaultValue={target?.japaneseLabel ?? ""} placeholder="顧客口座保有者" className="text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">英語ラベル</Label>
            <Input defaultValue={target?.englishLabel ?? ""} placeholder="CustomerAccountHolder" className="text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">使用種別</Label>
            <select
              defaultValue={target?.usageType ?? "FIBO直接使用"}
              className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs"
            >
              <option>FIBO直接使用</option>
              <option>FSA拡張</option>
              <option>FSA独自定義</option>
            </select>
          </div>
          <div className="col-span-2">
            <Label className="text-xs font-medium text-slate-600 mb-1 block">定義</Label>
            <textarea
              defaultValue={target?.definition ?? ""}
              rows={2}
              className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="クラスの定義..."
            />
          </div>
          <div className="col-span-2">
            <Label className="text-xs font-medium text-slate-600 mb-1 block">M1適合性での使用コンテキスト</Label>
            <textarea
              defaultValue={target?.m1Usage ?? ""}
              rows={2}
              className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="このクラスがM1適合性原則でどのように使用されるか..."
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            <X className="w-3 h-3 mr-1" />キャンセル
          </Button>
          <Button
            size="sm"
            onClick={onClose}
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white"
          >
            <CheckCircle2 className="w-3 h-3 mr-1" />
            {isNew ? "登録" : "更新"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function OntoManagement() {
  const { data: classes, isLoading } = useListFiboClasses();
  const { data: requirements } = useListRequirements();

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<FiboClass | null | "new">(null);
  const [deleteTarget, setDeleteTarget] = useState<FiboClass | null>(null);

  const reqCountByClass = useMemo(() => {
    const counts: Record<string, number> = {};
    requirements?.forEach((req) => {
      (req.fiboClasses ?? []).forEach((fc) => {
        const local = fc.includes(":") ? fc.split(":")[1] : fc;
        counts[local] = (counts[local] ?? 0) + 1;
      });
    });
    return counts;
  }, [requirements]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return (classes ?? []).filter((c) => {
      const matchSearch =
        !q ||
        c.localName.toLowerCase().includes(q) ||
        c.japaneseLabel.includes(search) ||
        c.fiboUri.toLowerCase().includes(q);
      const matchType = !filterType || c.usageType === filterType;
      return matchSearch && matchType;
    });
  }, [classes, search, filterType]);

  const typeCounts = useMemo(
    () => ({
      "FIBO直接使用": (classes ?? []).filter((c) => c.usageType === "FIBO直接使用").length,
      "FSA拡張": (classes ?? []).filter((c) => c.usageType === "FSA拡張").length,
      "FSA独自定義": (classes ?? []).filter((c) => c.usageType === "FSA独自定義").length,
    }),
    [classes]
  );

  const mappedClasses = useMemo(() => {
    return (classes ?? [])
      .map((c) => {
        const local = c.localName.includes(":") ? c.localName.split(":")[1] : c.localName;
        return { ...c, reqCount: reqCountByClass[local] ?? 0 };
      })
      .filter((c) => c.reqCount > 0)
      .sort((a, b) => b.reqCount - a.reqCount);
  }, [classes, reqCountByClass]);

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              オントロジー管理
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P23</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            FIBOオントロジークラスの追加・編集・バージョン管理 — Neo4j スキーマ同期
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs">
            <Upload className="w-3.5 h-3.5 mr-1.5" />OWL インポート
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            <Download className="w-3.5 h-3.5 mr-1.5" />エクスポート
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            <RefreshCcw className="w-3.5 h-3.5 mr-1.5" />Neo4j 同期
          </Button>
          <Button
            size="sm"
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => setEditTarget("new")}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />クラス追加
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総クラス数", value: classes?.length ?? 0, icon: Database, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "FIBO直接使用", value: typeCounts["FIBO直接使用"], icon: Layers, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "FSA拡張", value: typeCounts["FSA拡張"], icon: GitBranch, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "FSA独自定義", value: typeCounts["FSA独自定義"], icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="classes">
        <TabsList className="bg-white border border-border shadow-sm h-9">
          <TabsTrigger value="classes" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            クラス一覧 ({classes?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="mapping" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            要件マッピング ({mappedClasses.length})
          </TabsTrigger>
          <TabsTrigger value="modules" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            モジュール別
          </TabsTrigger>
          <TabsTrigger value="graph" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <Network className="w-3 h-3" /> グラフ図
          </TabsTrigger>
        </TabsList>

        {/* ── Tab 1: クラス一覧 ── */}
        <TabsContent value="classes" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            {/* Filter bar */}
            <div className="p-4 border-b border-border flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="クラス名・URI・日本語ラベルで検索..."
                  className="pl-8 h-8 text-xs"
                />
              </div>
              <div className="flex items-center gap-1">
                {[null, "FIBO直接使用", "FSA拡張", "FSA独自定義"].map((t) => (
                  <button
                    key={t ?? "all"}
                    onClick={() => setFilterType(t)}
                    className={cn(
                      "px-2.5 py-1 rounded text-[11px] font-medium border transition-colors",
                      filterType === t
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                    )}
                  >
                    {t ?? "全種別"}
                  </button>
                ))}
              </div>
              <span className="text-xs text-muted-foreground ml-auto">
                {filtered.length} / {classes?.length ?? 0} 件
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-muted-foreground font-medium border-b border-border text-left">
                  <tr>
                    <th className="px-5 py-3 text-xs">クラス / URI</th>
                    <th className="px-5 py-3 text-xs">日本語ラベル</th>
                    <th className="px-5 py-3 text-xs">モジュール</th>
                    <th className="px-5 py-3 text-xs">種別</th>
                    <th className="px-5 py-3 text-xs">要件数</th>
                    <th className="px-5 py-3 text-xs">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((c) => {
                    const local = c.localName.includes(":")
                      ? c.localName.split(":")[1]
                      : c.localName;
                    const reqCount = reqCountByClass[local] ?? 0;
                    return (
                      <tr key={c.id} className="hover:bg-muted/30 transition-colors group">
                        <td className="px-5 py-3">
                          <div className="font-mono text-[12px] font-bold text-slate-800">
                            {c.localName}
                          </div>
                          <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-400 font-mono">
                            <span className="truncate max-w-[260px]">{c.fiboUri}</span>
                            <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="text-xs font-medium text-slate-700">{c.japaneseLabel}</div>
                          <div className="text-[10px] text-slate-400 italic">{c.englishLabel}</div>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={cn(
                              "text-[10px] font-mono px-1.5 py-0.5 rounded font-medium",
                              moduleColor(c.fiboModule)
                            )}
                          >
                            {c.fiboModule}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <Badge
                            variant="outline"
                            className={cn("text-[10px]", USAGE_STYLE[c.usageType])}
                          >
                            {c.usageType}
                          </Badge>
                        </td>
                        <td className="px-5 py-3">
                          {reqCount > 0 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
                              {reqCount}
                            </span>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-slate-400 hover:text-blue-600"
                              onClick={() => setEditTarget(c)}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-slate-400 hover:text-red-600"
                              onClick={() => setDeleteTarget(c)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* ── Tab 2: 要件マッピング ── */}
        <TabsContent value="mapping" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">FIBOクラス × 法令要件 マッピング</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-muted-foreground font-medium border-b border-border text-left">
                  <tr>
                    <th className="px-5 py-3 text-xs">FIBOクラス</th>
                    <th className="px-5 py-3 text-xs">日本語ラベル</th>
                    <th className="px-5 py-3 text-xs">種別</th>
                    <th className="px-5 py-3 text-xs">要件件数</th>
                    <th className="px-5 py-3 text-xs">マッピング要件</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {mappedClasses.map((c) => {
                    const local = c.localName.includes(":") ? c.localName.split(":")[1] : c.localName;
                    const mappedReqs = (requirements ?? []).filter((r) =>
                      (r.fiboClasses ?? []).some((fc) =>
                        (fc.includes(":") ? fc.split(":")[1] : fc) === local
                      )
                    );
                    return (
                      <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-5 py-3 font-mono text-[12px] font-bold text-slate-800">
                          {c.localName}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-700">{c.japaneseLabel}</td>
                        <td className="px-5 py-3">
                          <Badge variant="outline" className={cn("text-[10px]", USAGE_STYLE[c.usageType])}>
                            {c.usageType}
                          </Badge>
                        </td>
                        <td className="px-5 py-3">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
                            {c.reqCount}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap gap-1">
                            {mappedReqs.map((r) => (
                              <Badge
                                key={r.id}
                                variant="outline"
                                className="text-[10px] bg-slate-50 text-slate-600 border-slate-200 font-mono"
                              >
                                {r.requirementId}
                              </Badge>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* ── Tab 3: モジュール別 ── */}
        <TabsContent value="modules" className="mt-3">
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(
              (classes ?? []).reduce<Record<string, FiboClass[]>>((acc, c) => {
                (acc[c.fiboModule] = acc[c.fiboModule] ?? []).push(c);
                return acc;
              }, {})
            )
              .sort((a, b) => b[1].length - a[1].length)
              .map(([mod, items]) => (
                <Card key={mod} className="bg-white border-border shadow-sm">
                  <CardHeader className="pb-2 border-b border-border/50">
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "text-[11px] font-mono font-bold px-2 py-0.5 rounded",
                          moduleColor(mod)
                        )}
                      >
                        {mod}
                      </span>
                      <Badge variant="secondary" className="text-[10px]">
                        {items.length} クラス
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3">
                    <div className="space-y-1.5">
                      {items.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-2 py-1 border-b border-slate-50 last:border-0"
                        >
                          <div>
                            <div className="text-[12px] font-mono font-semibold text-slate-700">
                              {c.localName}
                            </div>
                            <div className="text-[10px] text-slate-400">{c.japaneseLabel}</div>
                          </div>
                          <Badge
                            variant="outline"
                            className={cn("text-[9px] flex-shrink-0", USAGE_STYLE[c.usageType])}
                          >
                            {c.usageType}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        {/* ── Tab 4: グラフ図 ── */}
        <TabsContent value="graph" className="mt-3">
          <Card className="bg-white border-border shadow-sm overflow-hidden">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Network className="w-4 h-4 text-primary" />
                FIBOクラス 継承グラフ（subClassOf）
                <span className="text-xs font-normal text-muted-foreground">
                  — ノードをクリックして詳細表示 / ドラッグでパン / スクロールでズーム
                </span>
              </CardTitle>
            </CardHeader>
            <FiboGraph classes={classes ?? []} />
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit / Add Dialog */}
      <EditDialog
        target={editTarget === "new" ? null : editTarget}
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteTarget !== null} onOpenChange={(v) => !v && setDeleteTarget(null)}>
        <DialogContent className="max-w-sm bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center gap-2 text-red-600">
              <Trash2 className="w-4 h-4" />クラス削除の確認
            </DialogTitle>
          </DialogHeader>
          <div className="py-3">
            <p className="text-sm text-slate-700 mb-3">
              以下のFIBOクラスを削除します。この操作はリバート可能です（バックアップから復元）。
            </p>
            {deleteTarget && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="font-mono text-sm font-bold text-red-700">{deleteTarget.localName}</div>
                <div className="text-xs text-red-500 mt-0.5">{deleteTarget.japaneseLabel}</div>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setDeleteTarget(null)}>
              キャンセル
            </Button>
            <Button
              size="sm"
              className="text-xs bg-red-600 hover:bg-red-700 text-white"
              onClick={() => setDeleteTarget(null)}
            >
              <Trash2 className="w-3 h-3 mr-1" />削除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

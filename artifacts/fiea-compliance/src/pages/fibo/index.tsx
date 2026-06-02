import { useState, useMemo } from "react";
import { useListFiboClasses } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  ExternalLink,
  Database,
  ChevronRight,
  ChevronDown,
  GitBranch,
  Box,
  Layers,
} from "lucide-react";

// ── Static hierarchy (subClassOf relationships) ────────────────────────────────
// Entries where parent/child may not exist in the API catalog are marked virtual.

const STATIC_HIERARCHY: Array<{ child: string; parent: string; virtual?: boolean }> = [
  // Party tree
  { child: "Person",                         parent: "Party" },
  { child: "CustomerAccountHolder",          parent: "Person" },
  { child: "ElderlyCustomerAccountHolder",   parent: "CustomerAccountHolder" },
  // FinancialInstrument tree
  { child: "Security",                       parent: "FinancialInstrument" },
  { child: "DerivativeInstrument",           parent: "FinancialInstrument" },
  { child: "CryptoAssetInstrument",          parent: "FinancialInstrument" },
  { child: "SolicitationRecord",             parent: "FinancialInstrument" },
  { child: "HighRiskInstrument",             parent: "FinancialInstrument",   virtual: true },
  { child: "UltraHighRiskInstrument",        parent: "HighRiskInstrument",    virtual: true },
  { child: "ComplexFinancialInstrument",     parent: "FinancialInstrument",   virtual: true },
  // AssetClass tree
  { child: "ProductRiskGrade",               parent: "AssetClass" },
];

// Virtual classes (referenced in hierarchy but not in the catalog)
const VIRTUAL_CLASS: Record<string, { jp: string; module: string }> = {
  HighRiskInstrument:       { jp: "高リスク商品",         module: "FSA拡張" },
  UltraHighRiskInstrument:  { jp: "最高リスク商品(G5)",   module: "FSA拡張" },
  ComplexFinancialInstrument:{ jp: "複雑性高商品",        module: "FSA拡張" },
};

// ── Types ──────────────────────────────────────────────────────────────────────

interface FiboClass {
  id: string;
  localName: string;
  japaneseLabel: string;
  englishLabel: string;
  fiboModule: string;
  fiboUri: string;
  usageType: string;
  definition?: string;
  m1Usage?: string;
}

interface TreeNode {
  localName: string;
  cls?: FiboClass;
  virtual?: boolean;
  children: TreeNode[];
}

// ── Build tree from flat lists ─────────────────────────────────────────────────

function buildTree(classes: FiboClass[]): TreeNode[] {
  const classMap = new Map<string, FiboClass>(classes.map((c) => [c.localName, c]));
  const childrenMap = new Map<string, string[]>();
  const hasParent = new Set<string>();

  STATIC_HIERARCHY.forEach(({ child, parent }) => {
    if (!childrenMap.has(parent)) childrenMap.set(parent, []);
    childrenMap.get(parent)!.push(child);
    hasParent.add(child);
  });

  function makeNode(localName: string): TreeNode {
    const cls = classMap.get(localName);
    const virtual = !cls && Boolean(VIRTUAL_CLASS[localName]);
    const kids = (childrenMap.get(localName) ?? []).map(makeNode);
    return { localName, cls, virtual, children: kids };
  }

  // Root candidates: in catalog but no parent, or in hierarchy as top-level parent
  const allNames = new Set<string>([
    ...classes.map((c) => c.localName),
    ...STATIC_HIERARCHY.map((h) => h.parent),
  ]);
  const roots: TreeNode[] = [];
  allNames.forEach((name) => {
    if (!hasParent.has(name)) roots.push(makeNode(name));
  });

  return roots.sort((a, b) => {
    const order = ["Party", "FinancialInstrument", "AssetClass", "BrokerageAccount",
                   "SuitabilityViolation", "ComplianceAlert"];
    const ai = order.indexOf(a.localName);
    const bi = order.indexOf(b.localName);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.localName.localeCompare(b.localName);
  });
}

// ── Styling helpers ────────────────────────────────────────────────────────────

function usageBadge(type: string) {
  if (type.includes("直接使用")) return "bg-blue-50 text-blue-700 border-blue-200";
  if (type.includes("FSA拡張"))  return "bg-purple-50 text-purple-700 border-purple-200";
  if (type.includes("FSA独自"))   return "bg-violet-50 text-violet-700 border-violet-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function nodeAccent(type: string | undefined) {
  if (!type)                      return { dot: "bg-slate-300", line: "border-slate-200" };
  if (type.includes("直接使用")) return { dot: "bg-blue-400",   line: "border-blue-200" };
  if (type.includes("FSA拡張"))  return { dot: "bg-purple-400", line: "border-purple-200" };
  if (type.includes("FSA独自"))   return { dot: "bg-violet-400", line: "border-violet-200" };
  return { dot: "bg-amber-400", line: "border-amber-200" };
}

// ── TreeNodeRow component ──────────────────────────────────────────────────────

function TreeNodeRow({
  node,
  depth,
  isLast,
  parentLines,
}: {
  node: TreeNode;
  depth: number;
  isLast: boolean;
  parentLines: boolean[];
}) {
  const [open, setOpen] = useState(true);
  const hasChildren = node.children.length > 0;
  const accent = nodeAccent(node.cls?.usageType);
  const type = node.cls?.usageType ?? (node.virtual ? "FSA拡張" : "—");

  return (
    <div>
      <div
        className={cn(
          "flex items-start gap-0 group",
          hasChildren && "cursor-pointer",
        )}
        onClick={() => hasChildren && setOpen((v) => !v)}
      >
        {/* Indent guide lines */}
        <div className="flex flex-shrink-0">
          {parentLines.map((showLine, i) => (
            <div key={i} className="w-6 flex-shrink-0 flex justify-center">
              {showLine && (
                <div className="w-px bg-slate-200 h-full" style={{ minHeight: "36px" }} />
              )}
            </div>
          ))}
          {depth > 0 && (
            <div className="w-6 flex-shrink-0 relative flex items-center justify-center" style={{ minHeight: "36px" }}>
              <div className="absolute top-0 left-1/2 w-px bg-slate-200" style={{ height: "18px" }} />
              <div className="absolute top-[18px] left-1/2 right-0 h-px bg-slate-200" />
              {!isLast && (
                <div className="absolute top-[18px] left-1/2 w-px bg-slate-200 bottom-0" />
              )}
            </div>
          )}
        </div>

        {/* Node card */}
        <div
          className={cn(
            "flex-1 min-w-0 my-1 mr-2 rounded-lg border px-3 py-2 flex items-start gap-2.5 transition-colors",
            node.virtual
              ? "bg-slate-50 border-slate-200 opacity-70"
              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm",
          )}
        >
          {/* Expand toggle */}
          <div className="flex-shrink-0 mt-0.5 w-4">
            {hasChildren ? (
              open
                ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <div className={cn("w-2 h-2 rounded-full mt-1", accent.dot)} />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-bold text-slate-800">
                {node.localName}
              </span>
              {node.cls && (
                <span className="text-xs text-slate-500">{node.cls.japaneseLabel}</span>
              )}
              {node.virtual && (
                <span className="text-[10px] text-slate-400 italic">（推論エンジン内部クラス）</span>
              )}
              <Badge
                variant="outline"
                className={cn("text-[9px] font-medium px-1.5 py-0", usageBadge(type))}
              >
                {type}
              </Badge>
              {hasChildren && (
                <span className="text-[9px] text-slate-400 ml-auto">
                  {node.children.length} サブクラス
                </span>
              )}
            </div>

            {node.cls && (
              <div className="mt-0.5 flex items-center gap-3 flex-wrap">
                <span className="text-[10px] text-slate-400 font-mono">
                  {node.cls.fiboModule}
                </span>
                {node.cls.m1Usage && (
                  <span className="text-[10px] text-slate-500 truncate max-w-[360px]">
                    {node.cls.m1Usage}
                  </span>
                )}
              </div>
            )}
            {node.virtual && VIRTUAL_CLASS[node.localName] && (
              <div className="mt-0.5 text-[10px] text-slate-400 font-mono">
                {VIRTUAL_CLASS[node.localName].module}
              </div>
            )}
          </div>

          {/* URI link */}
          {node.cls && (
            <a
              href={node.cls.fiboUri}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 mt-0.5 text-slate-300 hover:text-blue-500 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && open && (
        <div>
          {node.children.map((child, idx) => (
            <TreeNodeRow
              key={child.localName}
              node={child}
              depth={depth + 1}
              isLast={idx === node.children.length - 1}
              parentLines={[
                ...parentLines,
                depth > 0 ? !isLast : false,
              ]}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Legend ────────────────────────────────────────────────────────────────────

const LEGEND = [
  { label: "FIBO直接使用", color: "bg-blue-400",   badge: "bg-blue-50 text-blue-700 border-blue-200" },
  { label: "FSA拡張",      color: "bg-purple-400",  badge: "bg-purple-50 text-purple-700 border-purple-200" },
  { label: "FSA独自定義",  color: "bg-violet-400",  badge: "bg-violet-50 text-violet-700 border-violet-200" },
];

// ── Main page ─────────────────────────────────────────────────────────────────

export default function FiboView() {
  const { data: classes, isLoading } = useListFiboClasses();

  const roots = useMemo(
    () => buildTree((classes ?? []) as FiboClass[]),
    [classes],
  );

  const usageTypeStyle = (type: string) => {
    if (type.includes("直接使用")) return "bg-blue-50 text-blue-700 border-blue-200";
    if (type.includes("拡張"))     return "bg-purple-50 text-purple-700 border-purple-200";
    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <BookOpen className="w-7 h-7 text-primary" /> FIBOオントロジー辞書
        </h1>
        <p className="text-muted-foreground text-sm">
          M1適合性エンジンのセマンティック推論に使用するFIBO金融オントロジーマッピング
        </p>
      </div>

      <Tabs defaultValue="hierarchy">
        <TabsList className="mb-3">
          <TabsTrigger value="hierarchy" className="gap-1.5 text-xs">
            <GitBranch className="w-3.5 h-3.5" /> 階層構造図
          </TabsTrigger>
          <TabsTrigger value="table" className="gap-1.5 text-xs">
            <Layers className="w-3.5 h-3.5" /> クラス一覧
          </TabsTrigger>
        </TabsList>

        {/* ── Tab 1: 階層構造図 ── */}
        <TabsContent value="hierarchy">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="px-4 py-3 border-b border-border bg-slate-50 flex-row items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-slate-700">
                  FIBOクラス 継承階層（subClassOf）
                </span>
                <Badge variant="secondary" className="text-[10px]">
                  {classes?.length ?? 0} クラス
                </Badge>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-3">
                {LEGEND.map((l) => (
                  <div key={l.label} className="flex items-center gap-1">
                    <div className={cn("w-2 h-2 rounded-full", l.color)} />
                    <span className="text-[10px] text-slate-500">{l.label}</span>
                  </div>
                ))}
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-slate-300 opacity-50" />
                  <span className="text-[10px] text-slate-400">推論内部クラス</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4">
              {/* Relationship note */}
              <div className="mb-4 flex items-center gap-2 text-[11px] text-slate-400 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <Box className="w-3.5 h-3.5 flex-shrink-0" />
                <span>
                  ツリーは <strong className="text-slate-600">subClassOf</strong> 関係で構築。
                  推論内部クラス（HighRiskInstrument等）はNeo4jシード定義のみで
                  カタログ未登録（半透明表示）。クリックで展開・折り畳み。
                </span>
              </div>

              {/* Tree */}
              <div className="space-y-1">
                {roots.map((root, idx) => (
                  <TreeNodeRow
                    key={root.localName}
                    node={root}
                    depth={0}
                    isLast={idx === roots.length - 1}
                    parentLines={[]}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Tab 2: クラス一覧 ── */}
        <TabsContent value="table">
          <div className="border border-border rounded-xl bg-card shadow-sm flex flex-col">
            <div className="p-4 border-b border-border bg-muted/20 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Database className="w-4 h-4" /> Neo4jスキーマから抽出
              </div>
              <Badge variant="secondary" className="text-xs">
                {classes?.length ?? 0} クラス
              </Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
                  <tr>
                    <th className="px-6 py-4">FIBOクラス / URI</th>
                    <th className="px-6 py-4">使用種別</th>
                    <th className="px-6 py-4">ラベル</th>
                    <th className="px-6 py-4">M1適合性での使用コンテキスト</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {classes?.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-mono text-sm font-bold text-foreground mb-1">
                          {c.localName}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-mono flex items-center gap-1 bg-slate-50 border border-slate-200 p-1 rounded w-fit">
                          {c.fiboUri} <ExternalLink className="w-3 h-3" />
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={`font-medium ${usageTypeStyle(c.usageType)}`}
                        >
                          {c.usageType}
                        </Badge>
                        <div className="text-[10px] text-muted-foreground mt-2 uppercase tracking-wider">
                          モジュール: {c.fiboModule}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-foreground">{c.japaneseLabel}</div>
                        <div className="text-xs text-muted-foreground italic mt-1">{c.englishLabel}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground/90 max-w-md">
                          {c.m1Usage || c.definition}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

import { useState } from "react";
import { useGetSwrlRule } from "@workspace/api-client-react";
import { useParams, Link, useSearch } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Code2,
  BookOpen,
  Activity,
  Shield,
  GitBranch,
  FlaskConical,
  CheckCircle2,
  XCircle,
  History,
  PlayCircle,
  Network,
  BookMarked,
  AlertCircle,
  ChevronRight,
  FileText,
  Layers,
  Clock,
  User,
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────

interface AstNode {
  type: "condition" | "head" | "builtin";
  text: string;
  args: string[];
  fibo?: string;
  depth?: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const SEV_STYLE: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  Low:      "bg-slate-100 text-slate-600 border-slate-200",
};
const SEV_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};

function VRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      {ok
        ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
        : <XCircle      className="w-3.5 h-3.5 text-red-400    flex-shrink-0" />}
      <span className={cn("text-[11px]", ok ? "text-slate-700" : "text-slate-400 line-through")}>{label}</span>
    </div>
  );
}

// ── Build mock AST from rule body ─────────────────────────────────────────────

const FIBO_MAP: Record<string, string> = {
  Customer:            "fibo-be:Person",
  FinancialProduct:    "fibo-fbc-fi-fi:Security",
  SolicitationOf:      "fibo-fnd-aap:SalesActivity",
  knowledge:           "fibo-fnd:KnowledgeLevel",
  experience:          "fibo-fnd:ExperienceLevel",
  complexity:          "fibo-fbc:ProductComplexity",
  riskClass:           "fibo-fbc:RiskCategory",
  purpose:             "fibo-fnd-aap:InvestmentPurpose",
  SuitabilityViolationCandidate: "fibo-fnd-aap:SuitabilityViolation",
};

function buildAst(ruleBody: string, ruleHead: string): AstNode[] {
  const nodes: AstNode[] = [];
  const bodyLines = ruleBody
    .split(/\n/)
    .map((l) => l.replace(/^[∧\-\s]+/, "").trim())
    .filter(Boolean);

  bodyLines.forEach((line) => {
    const match = line.match(/^(\w+)\(([^)]+)\)/);
    if (!match) return;
    const [, predicate, argsStr] = match;
    const args = argsStr.split(",").map((a) => a.trim());
    const isBuiltin = predicate.startsWith("swrlb:");
    nodes.push({
      type: isBuiltin ? "builtin" : "condition",
      text: predicate,
      args,
      fibo: FIBO_MAP[predicate],
    });
  });

  const headMatch = ruleHead?.match(/^(\w+)\(([^)]+)\)/);
  if (headMatch) {
    nodes.push({
      type: "head",
      text: headMatch[1],
      args: headMatch[2].split(",").map((a) => a.trim()),
      fibo: FIBO_MAP[headMatch[1]],
    });
  }

  return nodes;
}

// ── Lineage data ──────────────────────────────────────────────────────────────

const RULE_LINEAGE: Record<string, {
  articles: { id: string; number: string; title: string }[];
  requirements: { id: string; title: string }[];
  version: string;
  createdBy: string;
  createdAt: string;
  approvedBy: string;
  approvedAt: string;
  changeLog: { date: string; author: string; change: string }[];
}> = {
  "V-01": {
    articles: [
      { id: "art-40",  number: "第40条 第1号", title: "適合性原則（知識・経験・財産状況）" },
    ],
    requirements: [
      { id: "REQ-002", title: "適合性原則" },
    ],
    version: "v2.4",
    createdBy: "山田 太郎",
    createdAt: "2024-02-15",
    approvedBy: "山下 部長",
    approvedAt: "2024-04-01",
    changeLog: [
      { date: "2024-04-01", author: "山下 部長", change: "v2.4 本番承認" },
      { date: "2024-03-10", author: "山田 太郎", change: "swrlb:greaterThan の閾値を ?r,2 → ?r,3 に修正" },
      { date: "2024-02-15", author: "山田 太郎", change: "初版作成 (REQ-002 より生成)" },
    ],
  },
};

const DEFAULT_LINEAGE = {
  articles: [
    { id: "art-40",  number: "第40条 第1号", title: "適合性原則" },
  ],
  requirements: [
    { id: "REQ-002", title: "適合性原則" },
  ],
  version: "v2.4",
  createdBy: "山田 太郎",
  createdAt: "2024-02-15",
  approvedBy: "山下 部長",
  approvedAt: "2024-04-01",
  changeLog: [
    { date: "2024-04-01", author: "山下 部長", change: "本番承認" },
    { date: "2024-02-15", author: "山田 太郎", change: "初版作成" },
  ],
};

// ── Recent findings mock ───────────────────────────────────────────────────────

const RECENT_FINDINGS = [
  { id: "F-21088-001", customer: "C-018421 / 高橋 五郎", product: "仕組オプション (円建ノックイン)", date: "2026-05-27 14:08", severity: "Critical" },
  { id: "F-21087-003", customer: "C-009234 / 田中 義雄", product: "仕組債 (元本部分保証)",           date: "2026-05-27 11:22", severity: "Critical" },
  { id: "F-21087-007", customer: "C-022108 / 鈴木 美咲", product: "外貨建債券 (豪ドル建)",           date: "2026-05-26 16:45", severity: "High" },
];

// ── Main component ─────────────────────────────────────────────────────────────

export default function SwrlRuleDetail() {
  const { id } = useParams<{ id: string }>();
  const search = useSearch();
  const fromPipeline = search.includes("from=pipeline");
  const { data: rule, isLoading } = useGetSwrlRule(id, { query: { enabled: !!id } });
  const [activeTab, setActiveTab] = useState("code");

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (!rule) return <div className="text-destructive">ルールが見つかりません</div>;

  const lineage = RULE_LINEAGE[rule.ruleId] ?? DEFAULT_LINEAGE;
  const astNodes = buildAst(rule.ruleBody ?? "", rule.ruleHead ?? "");

  const bodyConditions = astNodes.filter((n) => n.type === "condition");
  const builtins       = astNodes.filter((n) => n.type === "builtin");
  const heads          = astNodes.filter((n) => n.type === "head");

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Back */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link href="/swrl-rules" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> SWRLルール一覧に戻る
        </Link>
        {fromPipeline && (
          <Link
            href="/swrl-rules/pipeline"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-full px-3 py-1 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            パイプライン構造図に戻る
          </Link>
        )}
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge className="bg-blue-600 text-white font-mono text-sm px-3">{rule.ruleId}</Badge>
            <Badge variant="outline" className={cn("text-[10px] font-mono", rule.ruleType === "V-Rule"
              ? "bg-red-50 text-red-700 border-red-200"
              : "bg-teal-50 text-teal-700 border-teal-200")}>
              {rule.ruleType}
            </Badge>
            {rule.severity && (
              <Badge variant="outline" className={cn("text-[10px]", SEV_STYLE[rule.severity])}>
                {SEV_JP[rule.severity] ?? rule.severity}
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] font-mono text-slate-400">{lineage.version}</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{rule.ruleName}</h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">{rule.legalBasis}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border rounded-lg shadow-sm">
            <Activity className="w-4 h-4 text-primary" />
            <div>
              <div className="text-[9px] text-muted-foreground uppercase font-medium">検知数(30日)</div>
              <div className="font-mono font-bold text-lg leading-none">{rule.fireCount ?? 0}</div>
            </div>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <History className="w-3.5 h-3.5" /> 改正履歴
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <PlayCircle className="w-3.5 h-3.5" /> Pellet ドライラン
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700">
            <BookMarked className="w-3.5 h-3.5" /> Rule Registry へ登録
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white border border-border shadow-sm h-9">
          <TabsTrigger value="code"       className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <Code2 className="w-3 h-3" /> ルールコード
          </TabsTrigger>
          <TabsTrigger value="ast"        className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <Network className="w-3 h-3" /> AST
          </TabsTrigger>
          <TabsTrigger value="meta"       className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <Layers className="w-3 h-3" /> メタ情報
          </TabsTrigger>
          <TabsTrigger value="lineage"    className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <GitBranch className="w-3 h-3" /> 系譜・根拠
          </TabsTrigger>
          <TabsTrigger value="validation" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <FlaskConical className="w-3 h-3" /> 検証
          </TabsTrigger>
          <TabsTrigger value="findings"   className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <AlertCircle className="w-3 h-3" /> 検知履歴
          </TabsTrigger>
        </TabsList>

        {/* ── ルールコード ── */}
        <TabsContent value="code" className="mt-3">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">

            {/* ── 左3列: SWRLコード ── */}
            <div className="lg:col-span-3">
              <Card className="bg-white border-border shadow-sm">
                <CardHeader className="px-4 py-2.5 border-b border-border bg-slate-50 flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-xs font-semibold text-slate-700">{rule.ruleId} — 完全SWRLコード</span>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-mono text-slate-400">{lineage.version} 確定</Badge>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="bg-slate-900 rounded-b-lg overflow-x-auto">
                    <div className="flex">
                      <div className="px-3 py-4 text-right select-none border-r border-slate-700 min-w-[36px]">
                        {(rule.ruleBody ?? "").split("\n").map((_, i) => (
                          <div key={i} className="text-[10px] text-slate-600 font-mono leading-5">{i + 1}</div>
                        ))}
                        <div className="text-[10px] text-slate-600 font-mono leading-5">
                          {(rule.ruleBody ?? "").split("\n").length + 1}
                        </div>
                      </div>
                      <pre className="p-4 font-mono text-[11px] text-slate-100 leading-5 whitespace-pre-wrap break-all flex-1">
                        {`# ${rule.ruleId}: ${rule.ruleName}\n# source: ${lineage.requirements.map((r) => r.id).join(", ")} / ${lineage.version}\n${rule.ruleBody ?? ""}${rule.ruleHead ? `\n→ ${rule.ruleHead}` : ""}`}
                      </pre>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* ── 右2列: 日本語説明 ── */}
            <div className="lg:col-span-2 space-y-3">

              {/* ルールの意味 */}
              <Card className="bg-blue-50 border-blue-200 shadow-sm">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] text-blue-600 font-semibold uppercase tracking-wider">
                    <BookOpen className="w-3 h-3" /> ルールの意味
                  </div>
                  <p className="text-sm text-blue-900 leading-relaxed">{rule.description}</p>
                </CardContent>
              </Card>

              {/* 前提条件 */}
              <Card className="bg-white border-border shadow-sm">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                    <Layers className="w-3 h-3" /> 前提条件（trigger）
                  </div>
                  <code className="text-[11px] text-slate-700 font-mono bg-slate-50 block p-2 rounded border border-slate-200 leading-relaxed">
                    {rule.triggerCondition}
                  </code>
                </CardContent>
              </Card>

              {/* 推論結果 */}
              <Card className="bg-white border-border shadow-sm">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                    <ChevronRight className="w-3 h-3" />
                    {rule.ruleType === "I-Rule" ? "推論結果（head）" : "違反内容（head）"}
                  </div>
                  <code className="text-[11px] text-slate-700 font-mono bg-slate-50 block p-2 rounded border border-slate-200 leading-relaxed">
                    {rule.inferenceResult}
                  </code>
                </CardContent>
              </Card>

              {/* 法令根拠 */}
              <Card className="bg-white border-border shadow-sm">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                    <Shield className="w-3 h-3" /> 法令根拠
                  </div>
                  <p className="text-sm text-slate-700">{rule.legalBasis || "金商法 第40条 第1号"}</p>
                </CardContent>
              </Card>

              {/* 発動アクション（V-Ruleのみ） */}
              {rule.requiredAction && (
                <Card className="bg-red-50 border-red-200 shadow-sm">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-[10px] text-red-600 font-semibold uppercase tracking-wider">
                      <AlertCircle className="w-3 h-3" /> 発動アクション
                    </div>
                    <p className="text-sm text-red-800">{rule.requiredAction}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ── AST ── */}
        <TabsContent value="ast" className="mt-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Body conditions */}
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">前提条件 (Body)</span>
                  <Badge variant="secondary" className="text-[9px] ml-auto">{bodyConditions.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-3 space-y-2">
                {bodyConditions.map((node, i) => (
                  <div key={i} className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 transition-colors">
                    <div className="font-mono text-[11px] font-bold text-slate-800">{node.text}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">({node.args.join(", ")})</div>
                    {node.fibo && (
                      <div className="text-[9px] text-teal-600 bg-teal-50 rounded px-1 py-0.5 mt-1 font-mono inline-block">
                        {node.fibo}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Builtins */}
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-indigo-400" />
                  <span className="text-xs font-semibold text-slate-700">組み込み述語 (Builtins)</span>
                  <Badge variant="secondary" className="text-[9px] ml-auto">{builtins.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-3 space-y-2">
                {builtins.length === 0 && (
                  <p className="text-[11px] text-slate-400 italic text-center py-4">
                    組み込み述語なし
                  </p>
                )}
                {builtins.map((node, i) => (
                  <div key={i} className="border border-indigo-200 rounded-lg p-2.5 bg-indigo-50">
                    <div className="font-mono text-[11px] font-bold text-indigo-700">{node.text}</div>
                    <div className="text-[10px] text-indigo-500 mt-0.5">({node.args.join(", ")})</div>
                    <div className="text-[9px] text-indigo-400 mt-1">W3C SWRL Built-in</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Head / Conclusion */}
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-blue-400" />
                  <span className="text-xs font-semibold text-slate-700">結論 (Head)</span>
                  <Badge variant="secondary" className="text-[9px] ml-auto">{heads.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-3 space-y-2">
                {heads.map((node, i) => (
                  <div key={i} className="border border-blue-200 rounded-lg p-2.5 bg-blue-50">
                    <div className="font-mono text-[11px] font-bold text-blue-800">{node.text}</div>
                    <div className="text-[10px] text-blue-600 mt-0.5">({node.args.join(", ")})</div>
                    {node.fibo && (
                      <div className="text-[9px] text-teal-600 bg-teal-50 rounded px-1 py-0.5 mt-1 font-mono inline-block">
                        {node.fibo}
                      </div>
                    )}
                  </div>
                ))}
                {rule.ruleHead && (
                  <div className="text-[10px] text-slate-500 pt-1 border-t border-blue-100">
                    <code className="font-mono">→ {rule.ruleHead}</code>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── メタ情報 ── */}
        <TabsContent value="meta" className="mt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-3 border-b border-border">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-slate-500" /> ルールメタ情報
                </span>
              </CardHeader>
              <CardContent className="p-0">
                {[
                  { label: "ルールID",    value: rule.ruleId,             mono: true },
                  { label: "ルール名",    value: rule.ruleName,           mono: false },
                  { label: "種別",        value: rule.ruleType,           mono: true },
                  { label: "重大度",      value: SEV_JP[rule.severity ?? "Low"], mono: false },
                  { label: "バージョン",  value: lineage.version,         mono: true },
                  { label: "法令根拠",    value: rule.legalBasis ?? "金商法 第40条 第1号", mono: false },
                  { label: "FIBO参照数",  value: `${rule.fiboReferences?.length ?? 0}件`, mono: false },
                ].map((row, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0 hover:bg-muted/20">
                    <span className="text-[11px] text-slate-400 w-24 flex-shrink-0">{row.label}</span>
                    <span className={cn("text-xs flex-1", row.mono ? "font-mono text-slate-700" : "text-slate-700")}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-3 border-b border-border">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" /> 承認・管理
                </span>
              </CardHeader>
              <CardContent className="p-0">
                {[
                  { label: "作成者",      value: lineage.createdBy },
                  { label: "作成日",      value: lineage.createdAt },
                  { label: "承認者",      value: lineage.approvedBy },
                  { label: "承認日",      value: lineage.approvedAt },
                  { label: "直近30日検知", value: `${rule.fireCount ?? 0}件` },
                  { label: "最終更新",    value: lineage.approvedAt },
                ].map((row, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0 hover:bg-muted/20">
                    <span className="text-[11px] text-slate-400 w-24 flex-shrink-0">{row.label}</span>
                    <span className="text-xs text-slate-700 flex-1">{row.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* FIBO references */}
          {rule.fiboReferences && rule.fiboReferences.length > 0 && (
            <Card className="bg-white border-border shadow-sm mt-4">
              <CardHeader className="px-4 py-3 border-b border-border">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-teal-600" /> FIBO オントロジー参照
                </span>
              </CardHeader>
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-2">
                  {rule.fiboReferences.map((ref) => (
                    <code key={ref} className="text-[10px] px-2 py-1 bg-teal-50 border border-teal-200 text-teal-700 rounded font-mono">
                      {ref}
                    </code>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ── 系譜・根拠 ── */}
        <TabsContent value="lineage" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="px-4 py-3 border-b border-border">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-blue-600" /> ルール系譜 — 根拠から生成まで
              </span>
            </CardHeader>
            <CardContent className="p-6">
              {/* Lineage chain */}
              <div className="flex items-center gap-2 flex-wrap mb-6">
                {/* Articles */}
                <div className="space-y-1">
                  {lineage.articles.map((a) => (
                    <Link key={a.id} href={`/articles/${a.id}`}>
                      <div className="border-2 border-amber-200 bg-amber-50 rounded-lg px-3 py-2 hover:border-amber-400 cursor-pointer">
                        <div className="text-[9px] text-amber-500 font-bold uppercase">法令条文</div>
                        <div className="font-mono text-xs font-bold text-amber-700">{a.number}</div>
                        <div className="text-[10px] text-amber-600">{a.title}</div>
                      </div>
                    </Link>
                  ))}
                </div>

                <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />

                {/* Requirements */}
                <div className="space-y-1">
                  {lineage.requirements.map((r) => (
                    <Link key={r.id} href={`/requirements/${r.id}`}>
                      <div className="border-2 border-blue-200 bg-blue-50 rounded-lg px-3 py-2 hover:border-blue-400 cursor-pointer">
                        <div className="text-[9px] text-blue-500 font-bold uppercase">法令要件</div>
                        <div className="font-mono text-xs font-bold text-blue-700">{r.id}</div>
                        <div className="text-[10px] text-blue-600">{r.title}</div>
                      </div>
                    </Link>
                  ))}
                </div>

                <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />

                {/* This rule */}
                <div className="border-2 border-red-200 bg-red-50 rounded-lg px-3 py-2">
                  <div className="text-[9px] text-red-500 font-bold uppercase">SWRLルール</div>
                  <div className="font-mono text-xs font-bold text-red-700">{rule.ruleId}</div>
                  <div className="text-[10px] text-red-600">{rule.ruleName}</div>
                </div>
              </div>

              {/* Change log */}
              <div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-3">
                  <Clock className="w-3 h-3" /> 変更履歴
                </div>
                <div className="space-y-2">
                  {lineage.changeLog.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 text-xs">
                      <div className="flex-shrink-0 w-24 text-slate-400 font-mono">{entry.date}</div>
                      <div className="flex-shrink-0 w-20 font-semibold text-slate-600">{entry.author}</div>
                      <div className="text-slate-700">{entry.change}</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── 検証 ── */}
        <TabsContent value="validation" className="mt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border flex-row items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-xs font-semibold text-slate-700">設計時検証 — Pellet (OWL DL 完全推論)</span>
                </div>
                <Badge variant="outline" className="text-[9px] font-semibold bg-emerald-50 text-emerald-600 border-emerald-200">DESIGN</Badge>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                <VRow ok={true}  label="SWRL 構文 OK (W3C SWRL 公式)" />
                <VRow ok={true}  label="OWL2 DL Safe Rule 準拠 / 矛盾検出" />
                <VRow ok={true}  label="クラス階層整合・分類推論 (Pellet 2.5)" />
                <VRow ok={true}  label={`FIBO参照: ${rule.fiboReferences?.length ?? 3}/${rule.fiboReferences?.length ?? 3} 解決 / SWRLAPI 互換`} />
                <VRow ok={true}  label="説明可能性 (XAI) — proof tree 取得済" />
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100 mt-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="text-[11px] text-amber-700">Sandbox dry-run: 4/5 PASS (TC-031失敗)</span>
                </div>
                <div className="text-[10px] text-slate-500 bg-slate-50 border border-slate-200 rounded p-2 mt-1">
                  本番(Drools)へ昇格は SWRLAPI-Drools-Engine 経由で同一SWRL資産を配備
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border flex-row items-center gap-2">
                <PlayCircle className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-xs font-semibold text-slate-700">テストケース — TC結果</span>
              </CardHeader>
              <CardContent className="p-0">
                {[
                  { tc: "TC-028", desc: "高齢×低知識×高リスク商品",       result: "PASS", expected: "違反",   actual: "違反" },
                  { tc: "TC-029", desc: "若年×中知識×中リスク商品",       result: "PASS", expected: "非違反", actual: "非違反" },
                  { tc: "TC-030", desc: "高齢×高知識×高リスク商品",       result: "PASS", expected: "非違反", actual: "非違反" },
                  { tc: "TC-031", desc: "中年×低知識×複雑商品×安定志向", result: "FAIL", expected: "違反",   actual: "非違反" },
                  { tc: "TC-032", desc: "高齢×低知識×低リスク商品",       result: "PASS", expected: "非違反", actual: "非違反" },
                ].map((tc, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0">
                    <Badge variant="outline" className={cn(
                      "text-[9px] font-mono w-16 text-center",
                      tc.result === "PASS" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"
                    )}>
                      {tc.result}
                    </Badge>
                    <span className="text-[10px] font-mono text-slate-400 w-14">{tc.tc}</span>
                    <span className="text-[11px] text-slate-700 flex-1">{tc.desc}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── 検知履歴 ── */}
        <TabsContent value="findings" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="px-4 py-3 border-b border-border flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                <span className="text-xs font-semibold text-slate-700">
                  {rule.ruleId} による直近の検知 — {rule.fireCount ?? 42}件 (過去30日)
                </span>
              </div>
              <Link href="/inference/detections">
                <Button variant="outline" size="sm" className="text-xs gap-1">
                  <FileText className="w-3 h-3" /> 全件表示
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {RECENT_FINDINGS.map((f, i) => (
                <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/20">
                  <Badge className={cn(
                    "text-[9px] font-mono flex-shrink-0",
                    f.severity === "Critical" ? "bg-red-500 text-white" : "bg-orange-500 text-white"
                  )}>
                    {SEV_JP[f.severity]}
                  </Badge>
                  <span className="font-mono text-[10px] text-blue-600 hover:underline cursor-pointer w-28 flex-shrink-0">
                    {f.id}
                  </span>
                  <span className="text-[11px] text-slate-700 flex-1">{f.customer}</span>
                  <span className="text-[11px] text-slate-500 hidden md:block">{f.product}</span>
                  <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">{f.date}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

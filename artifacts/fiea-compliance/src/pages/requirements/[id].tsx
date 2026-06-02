import { useState, useMemo } from "react";
import {
  useGetRequirement,
  useListSwrlRules,
  useListArticles,
} from "@workspace/api-client-react";
import { useParams, Link, useSearch } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  BookOpen,
  Layers,
  ShoppingBag,
  History,
  RefreshCw,
  ExternalLink,
  ArrowRight,
  GitBranch,
  AlertTriangle,
  FlaskConical,
  Plus,
} from "lucide-react";

// ── FIBO mapping mini-graph (SVG) ────────────────────────────────────────────

const FIBO_GRAPH_NODES: Record<string, { x: number; y: number; label: string; sub: string; color: string }> = {
  SuitabilityRule: {
    x: 200, y: 60,
    label: "SuitabilityRule",
    sub: "fibo-fnd-aap",
    color: "#3b82f6",
  },
  Customer: {
    x: 60, y: 200,
    label: "Customer",
    sub: "fibo-be-le-lp",
    color: "#8b5cf6",
  },
  FinancialProduct: {
    x: 340, y: 200,
    label: "FinancialProduct",
    sub: "fibo-fbc-fi-fi:Security",
    color: "#10b981",
  },
  Rule: {
    x: 120, y: 340,
    label: "Rule",
    sub: "fnd-aap",
    color: "#f59e0b",
  },
  SuitabilityOutcome: {
    x: 300, y: 340,
    label: "SuitabilityOutcome",
    sub: "fnd-aap:Outcome",
    color: "#ef4444",
  },
};

const FIBO_GRAPH_EDGES: { from: string; to: string; label: string }[] = [
  { from: "SuitabilityRule", to: "Customer",           label: "appliesTo" },
  { from: "SuitabilityRule", to: "FinancialProduct",   label: "appliesTo" },
  { from: "SuitabilityRule", to: "Rule",               label: "subClassOf" },
  { from: "SuitabilityRule", to: "SuitabilityOutcome", label: "produces" },
];

function MiniGraph() {
  const [hovered, setHovered] = useState<string | null>(null);
  const W = 400, H = 420;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[380px]" style={{ height: 260 }}>
      {/* edges */}
      {FIBO_GRAPH_EDGES.map((e, i) => {
        const from = FIBO_GRAPH_NODES[e.from];
        const to   = FIBO_GRAPH_NODES[e.to];
        if (!from || !to) return null;
        const mx = (from.x + to.x) / 2;
        const my = (from.y + to.y) / 2;
        return (
          <g key={i}>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
              stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 2" markerEnd="url(#arrow)" />
            <text x={mx} y={my - 4} textAnchor="middle" fontSize="8" fill="#94a3b8" fontFamily="monospace">
              {e.label}
            </text>
          </g>
        );
      })}
      <defs>
        <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#cbd5e1" />
        </marker>
      </defs>
      {/* nodes */}
      {Object.entries(FIBO_GRAPH_NODES).map(([key, n]) => {
        const isHov = hovered === key;
        return (
          <g key={key} onMouseEnter={() => setHovered(key)} onMouseLeave={() => setHovered(null)}
            style={{ cursor: "pointer" }}>
            <ellipse cx={n.x} cy={n.y} rx={isHov ? 52 : 48} ry={isHov ? 18 : 16}
              fill={n.color} fillOpacity="0.15" stroke={n.color} strokeWidth={isHov ? 2 : 1.5} />
            <text x={n.x} y={n.y - 2} textAnchor="middle" fontSize="9" fontWeight="600"
              fill="#1e293b" fontFamily="monospace">{n.label}</text>
            <text x={n.x} y={n.y + 10} textAnchor="middle" fontSize="7" fill="#94a3b8" fontFamily="monospace">
              {n.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── FIBO mapping table row ────────────────────────────────────────────────────

const RELATION_STYLE: Record<string, string> = {
  equiv:    "bg-blue-50 text-blue-700 border-blue-200",
  sub:      "bg-purple-50 text-purple-700 border-purple-200",
  equivalent: "bg-blue-50 text-blue-700 border-blue-200",
  subClassOf: "bg-purple-50 text-purple-700 border-purple-200",
};

const RULE_SEVERITY: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-300",
  High:     "bg-orange-100 text-orange-700 border-orange-300",
  Medium:   "bg-amber-100 text-amber-700 border-amber-300",
  Low:      "bg-slate-100 text-slate-600 border-slate-200",
};
const SEV_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};

// ── Static enrichment data ────────────────────────────────────────────────────

const REQ_META: Record<string, {
  brId: string;
  category: string;
  mainFunction: string;
  bizFlow: string;
  systems: string;
  outputs: string;
  fiboMappings: { label: string; relation: string; fibo: string; confidence: number; tier: "主" | "関連" }[];
}> = {
  "REQ-M1-001": {
    brId: "BR-01",
    category: "投資者保護",
    mainFunction: "顧客属性バンド変数の取得・記録",
    bizFlow: "新規顧客審査 / KYC更新",
    systems: "顧客マスター、KYCシステム、証跡DB",
    outputs: "顧客属性RDFグラフ / 推論前提データ",
    fiboMappings: [
      { label: "顧客口座保有者", relation: "equiv", fibo: "fbc-pas-caa:CustomerAccountHolder", confidence: 0.95, tier: "主" },
      { label: "証券口座",       relation: "sub",   fibo: "fbc-pas-caa:BrokerageAccount",       confidence: 0.92, tier: "関連" },
      { label: "顧客属性",       relation: "sub",   fibo: "fnd-aap:ClientProfile",              confidence: 0.85, tier: "関連" },
    ],
  },
  "REQ-M1-002": {
    brId: "BR-02",
    category: "リスク管理",
    mainFunction: "商品リスクプロファイルの管理",
    bizFlow: "新商品登録審査 / 商品マスター更新",
    systems: "商品マスター、リスク管理システム",
    outputs: "商品RDFグラフ / リスクプロファイルデータ",
    fiboMappings: [
      { label: "金融商品",       relation: "equiv", fibo: "fbc-fi-fi:FinancialInstrument",  confidence: 0.93, tier: "主" },
      { label: "有価証券",       relation: "sub",   fibo: "fbc-fi-fi:Security",             confidence: 0.90, tier: "関連" },
      { label: "商品リスク区分", relation: "sub",   fibo: "fsa:ProductRiskGrade",           confidence: 0.80, tier: "関連" },
    ],
  },
  "REQ-M1-003": {
    brId: "BR-01",
    category: "投資者保護",
    mainFunction: "高齢顧客の追加確認プロセス管理",
    bizFlow: "勧誘前確認 / 適合性チェック",
    systems: "顧客管理システム、確認書DBm業務オペシステム",
    outputs: "高齢確認記録 / コンプライアンス証跡",
    fiboMappings: [
      { label: "高齢顧客",         relation: "sub",   fibo: "fbc-pas-caa:CustomerAccountHolder", confidence: 0.88, tier: "主" },
      { label: "追加確認義務",     relation: "equiv", fibo: "fnd-aap:DisclosureObligation",       confidence: 0.82, tier: "関連" },
      { label: "書面交付",         relation: "sub",   fibo: "fnd-aap:WrittenDisclosure",          confidence: 0.79, tier: "関連" },
    ],
  },
  "REQ-M1-004": {
    brId: "BR-03",
    category: "情報提供",
    mainFunction: "説明記録の作成・保存",
    bizFlow: "勧誘時説明 / 書面交付 / 証跡管理",
    systems: "CRM、文書管理システム、証跡DB",
    outputs: "説明記録RDF / 証跡コンプライアンスデータ",
    fiboMappings: [
      { label: "書面交付義務", relation: "equiv", fibo: "fnd-aap:DisclosureObligation",        confidence: 0.91, tier: "主" },
      { label: "説明書面",     relation: "sub",   fibo: "fnd-aap:WrittenDisclosureDocument",   confidence: 0.87, tier: "関連" },
      { label: "顧客",         relation: "sub",   fibo: "be-le-lp:LegalPerson",               confidence: 0.95, tier: "関連" },
    ],
  },
  "REQ-M1-005": {
    brId: "BR-01",
    category: "投資者保護",
    mainFunction: "低知識顧客×複雑商品への拡充説明",
    bizFlow: "適合性判定 / 説明強化プロセス",
    systems: "推論エンジン、顧客管理システム、業務オペ",
    outputs: "説明義務強化ルール / 違反候補インスタンス",
    fiboMappings: [
      { label: "適合性原則",   relation: "equiv", fibo: "fnd-aap:SuitabilityRule",    confidence: 0.92, tier: "主" },
      { label: "説明義務",     relation: "equiv", fibo: "fnd-aap:DisclosureObligation", confidence: 0.88, tier: "関連" },
      { label: "複雑商品",     relation: "sub",   fibo: "fbc-fi-fi:ComplexProduct",   confidence: 0.75, tier: "関連" },
    ],
  },
  "REQ-M1-006": {
    brId: "BR-04",
    category: "自動判定",
    mainFunction: "SWRL推論エンジンによる適合性自動判定",
    bizFlow: "夜間バッチ推論 / リアルタイム判定",
    systems: "推論エンジン(Drools/Pellet)、RDFストア(Neo4j)",
    outputs: "適合性違反インスタンス / アラート / 検知ログ",
    fiboMappings: [
      { label: "適合性原則",       relation: "equiv", fibo: "fnd-aap:SuitabilityRule",         confidence: 0.92, tier: "主" },
      { label: "適合性違反候補",   relation: "sub",   fibo: "fnd-aap:SuitabilityViolation",    confidence: 0.85, tier: "関連" },
      { label: "推論ルール",       relation: "sub",   fibo: "fnd-aap:BusinessRule",            confidence: 0.80, tier: "関連" },
    ],
  },
};

// ── Main component ────────────────────────────────────────────────────────────

export default function RequirementDetail() {
  const { id } = useParams<{ id: string }>();
  const search = useSearch();
  const fromPipeline = search.includes("from=pipeline");
  const { data: req, isLoading }   = useGetRequirement(id, { query: { enabled: !!id } });
  const { data: allRules }         = useListSwrlRules();
  const { data: articles }         = useListArticles();
  const [activeTab, setActiveTab]  = useState("article");

  const rules = useMemo(
    () => (allRules ?? []).filter((r) => (req?.ruleIds ?? []).includes(r.ruleId)),
    [allRules, req]
  );

  const article = useMemo(
    () => articles?.find((a) => a.id === req?.articleId),
    [articles, req]
  );

  const meta = REQ_META[req?.requirementId ?? ""] ?? {
    brId: "BR-01",
    category: "投資者保護",
    mainFunction: "—",
    bizFlow: "—",
    systems: "—",
    outputs: "—",
    fiboMappings: (req?.fiboClasses ?? []).map((fc) => ({
      label: fc.split(":")[1] ?? fc,
      relation: "sub",
      fibo: fc,
      confidence: 0.80,
      tier: "関連" as const,
    })),
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (!req) return <div className="text-destructive">要件が見つかりません</div>;

  const statusStyle = req.status === "Active" || req.status === "確定"
    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : "bg-amber-50 text-amber-700 border-amber-200";

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Back */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link href="/requirements" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> 要件一覧に戻る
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
            <Badge className="bg-blue-600 text-white font-mono text-xs px-3">{req.requirementId}</Badge>
            <Badge variant="outline" className={cn("text-[10px]", statusStyle)}>
              {req.status === "Active" ? "確定" : req.status}
            </Badge>
            <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200">
              {meta.category}
            </Badge>
            <Badge variant="outline" className="text-[10px] font-mono text-slate-400">{meta.brId}</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{req.title}</h1>
          {article && (
            <p className="text-xs text-slate-500 mt-1 font-mono">
              {article.articleNumber} — {article.title}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <History className="w-3.5 h-3.5" /> 改正履歴
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <RefreshCw className="w-3.5 h-3.5" /> FIBO同期
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700">
            保存
          </Button>
        </div>
      </div>

      {/* Metadata grid ①〜⑥ */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {[
          { n: "①", label: "要件名称",         value: req.title },
          { n: "②", label: "要件詳細説明",     value: req.description || "金商法の条文をRDF/OWL形式で構造化し、英文規定との対応関係・業務要件・証跡要件を統合管理する。" },
          { n: "③", label: "主要機能",         value: meta.mainFunction },
          { n: "④", label: "対象業務フロー",   value: meta.bizFlow },
          { n: "⑤", label: "関連システム・データ", value: meta.systems },
          { n: "⑥", label: "主要アウトプット", value: meta.outputs },
        ].map((item) => (
          <div key={item.n} className="bg-white border border-border rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 rounded px-1">{item.n}</span>
              <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{item.label}</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white border border-border shadow-sm h-9">
          <TabsTrigger value="article" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            条文と英訳
          </TabsTrigger>
          <TabsTrigger value="fibo" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            FIBOマッピング ({meta.fiboMappings.length})
          </TabsTrigger>
          <TabsTrigger value="swrl" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            SWRLルール ({rules.length})
          </TabsTrigger>
          <TabsTrigger value="products" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            関連商品 (87)
          </TabsTrigger>
        </TabsList>

        {/* ── Tab 1: 条文と英訳 ── */}
        <TabsContent value="article" className="mt-3">
          {article ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
              {/* 左: 日本語原文 */}
              <Card className="bg-white border-amber-200 shadow-sm h-full">
                <CardHeader className="px-4 py-3 border-b border-amber-100 bg-amber-50">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                      {article.articleNumber} — 日本語（原文）
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <p className="text-sm leading-relaxed text-slate-700">
                    {article.text || req.description}
                  </p>
                </CardContent>
              </Card>

              {/* 右: 英訳 */}
              <Card className="bg-white border-blue-200 shadow-sm h-full">
                <CardHeader className="px-4 py-3 border-b border-blue-100 bg-blue-50">
                  <div className="flex items-center gap-2">
                    <ExternalLink className="w-4 h-4 text-blue-500" />
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                      English Reference (FSA Official Translation)
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <p className="text-sm leading-relaxed text-slate-700 italic">
                    {article.articleNumber === "第40条" || article.articleNumber?.includes("40")
                      ? "Financial instruments business operators, etc. shall conduct their business so that investors are not harmed by solicitations that are deemed inappropriate in light of the customer's knowledge, experience, financial circumstances, and the purpose of entering into financial instruments transactions."
                      : "No English translation available. Please refer to the FSA official translation portal."}
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="bg-white border-border shadow-sm">
              <CardContent className="p-6">
                <p className="text-sm text-slate-500">{req.description}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ── Tab 2: FIBOマッピング (P19) ── */}
        <TabsContent value="fibo" className="mt-3">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Graph */}
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-semibold text-slate-700">
                    {req.requirementId} から FIBO クラスへのマッピンググラフ
                  </span>
                </div>
                <div className="flex gap-6 mt-1 text-[10px] text-slate-500">
                  <span className="font-medium">JP-FIEA 側</span>
                  <ArrowRight className="w-3 h-3 text-slate-300" />
                  <span className="font-medium">FIBO 側（国際標準）</span>
                </div>
              </CardHeader>
              <CardContent className="p-4 flex justify-center">
                <MiniGraph />
              </CardContent>
            </Card>

            {/* Mapping table */}
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-3 border-b border-border flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-semibold text-slate-700">
                    マッピング一覧 — {meta.fiboMappings.length} 件（1次=主, 2次=関連）
                  </span>
                </div>
                <Button variant="outline" size="sm" className="text-[10px] h-6 px-2 gap-1">
                  <RefreshCw className="w-3 h-3" /> FIBO同期
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-xs">
                  <thead className="bg-muted/30 text-muted-foreground border-b border-border">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">区分</th>
                      <th className="px-3 py-2 text-left font-medium">JP-FIEA概念</th>
                      <th className="px-3 py-2 text-left font-medium">関係</th>
                      <th className="px-3 py-2 text-left font-medium">FIBO概念</th>
                      <th className="px-3 py-2 text-right font-medium">信頼度</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {meta.fiboMappings.map((m, i) => (
                      <tr key={i} className="hover:bg-muted/20">
                        <td className="px-3 py-2">
                          <Badge variant="outline" className={cn(
                            "text-[9px]",
                            m.tier === "主"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                          )}>
                            {m.tier}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 font-semibold text-slate-700">{m.label}</td>
                        <td className="px-3 py-2">
                          <Badge variant="outline" className={cn("text-[9px] font-mono", RELATION_STYLE[m.relation] ?? "")}>
                            {m.relation}
                          </Badge>
                        </td>
                        <td className="px-3 py-2">
                          <code className="text-[10px] text-teal-700 bg-teal-50 border border-teal-100 rounded px-1 py-0.5">
                            {m.fibo}
                          </code>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <span className={cn(
                            "font-bold text-xs",
                            m.confidence >= 0.9 ? "text-emerald-600" :
                            m.confidence >= 0.8 ? "text-blue-600" : "text-amber-600"
                          )}>
                            {m.confidence.toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── Tab 3: SWRLルール (P20) ── */}
        <TabsContent value="swrl" className="mt-3 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-slate-500">
              {req.requirementId} から導出された {rules.length} ルール — IDをクリックでSWRL変換へ
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="text-xs gap-1.5">
                <FlaskConical className="w-3.5 h-3.5" /> ドライラン
              </Button>
              <Button size="sm" className="text-xs gap-1.5 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-3.5 h-3.5" /> ルール追加
              </Button>
            </div>
          </div>

          {rules.length === 0 && (
            <Card className="bg-white border-border shadow-sm">
              <CardContent className="p-8 text-center text-slate-400 text-sm">
                このrequirementに紐づくSWRLルールがありません
              </CardContent>
            </Card>
          )}

          {rules.map((rule) => (
            <Card key={rule.id} className="bg-white border-border shadow-sm overflow-hidden">
              <div className="flex items-stretch">
                {/* Left: ID + severity stripe */}
                <div className={cn(
                  "w-1 flex-shrink-0",
                  rule.severity === "Critical" ? "bg-red-400" :
                  rule.severity === "High"     ? "bg-orange-400" :
                  rule.severity === "Medium"   ? "bg-amber-400" : "bg-slate-300"
                )} />

                <div className="flex-1 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Link href={`/swrl-rules/${rule.id}`}>
                        <span className="font-mono font-bold text-blue-600 hover:underline cursor-pointer">
                          {rule.ruleId}
                        </span>
                      </Link>
                      <Badge variant="outline" className={cn("text-[9px]", RULE_SEVERITY[rule.severity ?? "Low"])}>
                        {SEV_JP[rule.severity ?? "Low"] ?? rule.severity}
                      </Badge>
                      <Badge variant="outline" className={cn(
                        "text-[9px] font-mono",
                        rule.ruleType === "V-Rule"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-teal-50 text-teal-700 border-teal-200"
                      )}>
                        {rule.ruleType}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                      <span>直近30日 検知: <span className="font-bold text-slate-700">{rule.fireCount ?? 0}件</span></span>
                      <Link href={`/swrl-rules/workbench`}>
                        <span className="text-blue-600 hover:underline cursor-pointer flex items-center gap-1">
                          SWRL変換 <ArrowRight className="w-3 h-3" />
                        </span>
                      </Link>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 font-semibold">{rule.ruleName}</p>

                  {/* SWRL code block */}
                  {rule.ruleBody && (
                    <div className="bg-slate-900 rounded-lg p-3 overflow-x-auto">
                      <pre className="text-[10px] font-mono text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {`# ${rule.ruleId}: ${rule.ruleName}\n${rule.ruleBody}${rule.ruleHead ? `\n→ ${rule.ruleHead}` : ""}`}
                      </pre>
                    </div>
                  )}

                  {/* Validation badges */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {[
                      { ok: true,  label: "SWRL構文 OK" },
                      { ok: true,  label: "OWL2 DL Safe" },
                      { ok: true,  label: "FIBO参照 解決" },
                      { ok: (rule.fireCount ?? 0) > 0, label: "テスト 4/5 PASS" },
                    ].map((v, i) => (
                      <div key={i} className="flex items-center gap-1 text-[10px]">
                        <CheckCircle2 className={cn("w-3 h-3", v.ok ? "text-emerald-500" : "text-slate-300")} />
                        <span className={v.ok ? "text-slate-600" : "text-slate-400 line-through"}>{v.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Impact stats */}
                  <div className="flex items-center gap-4 text-[10px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>影響対象:</span>
                    <span>商品 <b className="text-slate-700">87</b></span>
                    <span>顧客 <b className="text-slate-700">2,418</b></span>
                    <span>取引 <b className="text-slate-700">12,084</b></span>
                    <span className="ml-auto text-[9px] text-slate-400">
                      最近の run: run-21088 (本日 14:25) — Finding {rule.fireCount ?? 0} 件
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        {/* ── Tab 4: 関連商品 ── */}
        <TabsContent value="products" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <ShoppingBag className="w-4 h-4 text-teal-600" />
                <p className="text-sm font-semibold text-slate-700">
                  {req.requirementId} に関連する商品 — 87件
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {[
                  { name: "仕組オプション (円建ノックイン)", risk: 5, count: 18 },
                  { name: "仕組債 (元本部分保証)",           risk: 4, count: 15 },
                  { name: "外貨建債券",                      risk: 4, count: 22 },
                  { name: "株式投信 高リスク",               risk: 5, count: 12 },
                  { name: "外国株ファンド",                  risk: 4, count: 9 },
                  { name: "通貨選択型投信",                  risk: 3, count: 6 },
                  { name: "レバレッジETF",                   risk: 5, count: 3 },
                  { name: "その他高リスク商品",              risk: 3, count: 2 },
                ].map((p, i) => (
                  <div key={i} className="border border-border rounded-lg p-3 hover:bg-slate-50">
                    <p className="text-[11px] font-semibold text-slate-700 mb-1">{p.name}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className={cn(
                        "text-[9px]",
                        p.risk >= 5 ? "bg-red-50 text-red-600 border-red-200" :
                        p.risk >= 4 ? "bg-orange-50 text-orange-600 border-orange-200" :
                        "bg-amber-50 text-amber-600 border-amber-200"
                      )}>
                        リスク {p.risk}
                      </Badge>
                      <span className="text-[10px] text-slate-400">{p.count}件</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>高リスク商品は適合性ルール R-021 の影響対象です</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

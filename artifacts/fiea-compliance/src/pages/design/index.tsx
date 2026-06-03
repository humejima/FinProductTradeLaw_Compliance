import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Server, Database, BrainCircuit, Shield, Layers, FileText,
  Network, GitBranch, Box, ArrowRight, ArrowDown, ChevronRight,
  Globe, Lock, Clock, Cpu, HardDrive, Zap, Users, AlertTriangle,
  CheckCircle2, Info, BookOpen, BarChart2, Code2, Link2,
} from "lucide-react";

const TABS = [
  { id: "overview", label: "システム概要", icon: Box },
  { id: "arch", label: "システム構成", icon: Server },
  { id: "data", label: "データモデル", icon: Database },
  { id: "inference", label: "推論エンジン", icon: BrainCircuit },
  { id: "api", label: "API設計", icon: Code2 },
  { id: "screens", label: "画面一覧", icon: BarChart2 },
  { id: "nonfunc", label: "非機能要件", icon: Shield },
];

/* ─── colour helpers ─── */
const dot = (c: string) => `inline-block w-2 h-2 rounded-full ${c} mr-1.5`;

/* ─────────────────────────── FIBO Classes ─────────────────────────── */
const FIBO_CLASSES = [
  { id: "FC-01", name: "Party", kind: "FIBO直接", color: "bg-blue-100 text-blue-700 border-blue-200", desc: "金融取引の当事者（顧客・業者）" },
  { id: "FC-02", name: "FinancialInstrument", kind: "FIBO直接", color: "bg-blue-100 text-blue-700 border-blue-200", desc: "金融商品の基底クラス" },
  { id: "FC-03", name: "Contract", kind: "FIBO直接", color: "bg-blue-100 text-blue-700 border-blue-200", desc: "金融契約・取引契約" },
  { id: "FC-04", name: "MonetaryAmount", kind: "FIBO直接", color: "bg-blue-100 text-blue-700 border-blue-200", desc: "金額・通貨単位" },
  { id: "FC-05", name: "RetailCustomer", kind: "FSA拡張", color: "bg-purple-100 text-purple-700 border-purple-200", desc: "一般投資家（個人顧客）" },
  { id: "FC-06", name: "InvestmentExperience", kind: "FSA拡張", color: "bg-purple-100 text-purple-700 border-purple-200", desc: "投資経験・知識レベル" },
  { id: "FC-07", name: "RiskTolerance", kind: "FSA拡張", color: "bg-purple-100 text-purple-700 border-purple-200", desc: "リスク許容度 (1〜5)" },
  { id: "FC-08", name: "SolicitationRecord", kind: "FSA独自", color: "bg-orange-100 text-orange-700 border-orange-200", desc: "勧誘記録（M1の中核データ）" },
  { id: "FC-09", name: "SuitabilityViolation", kind: "FSA独自", color: "bg-orange-100 text-orange-700 border-orange-200", desc: "適合性違反インスタンス" },
  { id: "FC-10", name: "DerivativeProduct", kind: "FSA拡張", color: "bg-purple-100 text-purple-700 border-purple-200", desc: "デリバティブ商品" },
  { id: "FC-11", name: "HighRiskProduct", kind: "FSA独自", color: "bg-orange-100 text-orange-700 border-orange-200", desc: "高リスク商品（グレード4-5）" },
  { id: "FC-12", name: "ElderlyCustomer", kind: "FSA独自", color: "bg-orange-100 text-orange-700 border-orange-200", desc: "高齢顧客（75歳以上）" },
  { id: "FC-13", name: "ExplanationRecord", kind: "FSA独自", color: "bg-orange-100 text-orange-700 border-orange-200", desc: "説明実施記録" },
  { id: "FC-14", name: "ComplianceFlag", kind: "FSA独自", color: "bg-orange-100 text-orange-700 border-orange-200", desc: "適合性判定フラグ" },
];

/* ─────────────────────────── SWRL Rules ─────────────────────────── */
const INFERENCE_RULES = [
  { id: "I-01", kind: "I", title: "高齢顧客フラグ生成", severity: "", cond: "顧客年齢 ≥ 75 → ElderlyCustomer フラグ", article: "内閣府令117条" },
  { id: "I-02", kind: "I", title: "デリバティブ未経験フラグ", severity: "", cond: "経験なし ∧ 商品種別=Derivative → NoDerivativeExp フラグ", article: "金商法第40条" },
  { id: "I-03", kind: "I", title: "資産不足フラグ", severity: "", cond: "年収/資産 < 商品リスクしきい値 → AssetInsufficient フラグ", article: "金商法第40条" },
  { id: "I-04", kind: "I", title: "説明未実施フラグ", severity: "", cond: "explanationProvided = false → NoExplanation フラグ", article: "金商法第37条" },
  { id: "I-05", kind: "I", title: "短期重複勧誘フラグ", severity: "", cond: "同一顧客 30日以内 2件以上 → FrequentSolicitation フラグ", article: "金商法第38条" },
  { id: "I-06", kind: "I", title: "高リスク商品フラグ", severity: "", cond: "riskGrade ≥ 4 → HighRisk フラグ", article: "金商法第40条" },
  { id: "I-07", kind: "I", title: "暗号資産関連フラグ", severity: "", cond: "商品カテゴリ = CryptoAsset → CryptoFlag フラグ", article: "金商法第40条の2" },
  { id: "V-01", kind: "V", title: "適合性欠如（基本）", severity: "high", cond: "リスク許容度 < 商品リスクグレード", article: "金商法第40条" },
  { id: "V-02", kind: "V", title: "投資経験不足", severity: "medium", cond: "NoDerivativeExp ∧ 商品=Derivative", article: "金商法第40条" },
  { id: "V-03", kind: "V", title: "資産基準未達", severity: "high", cond: "AssetInsufficient ∧ HighRisk", article: "金商法第40条" },
  { id: "V-04", kind: "V", title: "高齢顧客特則違反", severity: "critical", cond: "ElderlyCustomer ∧ HighRisk ∧ NoExplanation", article: "内閣府令117条" },
  { id: "V-05", kind: "V", title: "重大適合性違反", severity: "critical", cond: "V-01 ∧ V-02 ∧ V-03 複合", article: "金商法第40条" },
  { id: "V-06", kind: "V", title: "説明義務違反", severity: "medium", cond: "NoExplanation ∧ 交付文書未実施", article: "金商法第37条" },
  { id: "V-07", kind: "V", title: "書面交付義務違反", severity: "medium", cond: "documentProvided = false ∧ Contract確定", article: "金商法第37条の3" },
  { id: "V-08", kind: "V", title: "不招請勧誘", severity: "high", cond: "solicitationRequested = false ∧ 商品=Derivative", article: "金商法第38条" },
  { id: "V-09", kind: "V", title: "再勧誘禁止違反", severity: "high", cond: "FrequentSolicitation ∧ 断り記録あり", article: "金商法第38条" },
  { id: "V-10", kind: "V", title: "暗号資産適合性違反", severity: "critical", cond: "CryptoFlag ∧ 特別なリスク説明未実施", article: "金商法第40条の2" },
];

/* ─────────────────────────── API Endpoints ─────────────────────────── */
const API_ENDPOINTS = [
  { method: "GET", path: "/api/dashboard", desc: "KPI・統計サマリー取得", tag: "コア" },
  { method: "GET", path: "/api/solicitations", desc: "勧誘記録一覧取得（ページネーション）", tag: "データ" },
  { method: "POST", path: "/api/solicitations", desc: "勧誘記録新規登録", tag: "データ" },
  { method: "GET", path: "/api/solicitations/:id", desc: "勧誘記録詳細取得", tag: "データ" },
  { method: "GET", path: "/api/violations", desc: "違反一覧取得（フィルタ対応）", tag: "違反" },
  { method: "GET", path: "/api/violations/:id", desc: "違反詳細・SWRL条件明細", tag: "違反" },
  { method: "POST", path: "/api/violations/:id/resolve", desc: "違反是正措置登録", tag: "違反" },
  { method: "POST", path: "/api/inference/run", desc: "SWRL推論実行（対象範囲指定可）", tag: "推論" },
  { method: "GET", path: "/api/inference/jobs", desc: "推論ジョブ履歴一覧", tag: "推論" },
  { method: "GET", path: "/api/inference/explain/:id", desc: "XAI推論パス取得", tag: "推論" },
  { method: "GET", path: "/api/swrl-rules", desc: "SWRL I/Vルール一覧取得", tag: "法令" },
  { method: "GET", path: "/api/law/requirements", desc: "法令要件一覧取得", tag: "法令" },
  { method: "GET", path: "/api/fibo/classes", desc: "FIBOクラス一覧取得（14件）", tag: "オント" },
  { method: "GET", path: "/api/graph", desc: "Neo4j 全ノード・リレーション取得", tag: "オント" },
  { method: "POST", path: "/api/graph/sync", desc: "FIBOクラスをNeo4jに同期", tag: "オント" },
  { method: "GET", path: "/api/customers", desc: "顧客一覧取得", tag: "顧客" },
  { method: "POST", path: "/api/customers/pre-screening", desc: "事前適合性審査実行", tag: "顧客" },
  { method: "GET", path: "/api/audit/logs", desc: "操作ログ一覧", tag: "監査" },
  { method: "GET", path: "/api/healthz", desc: "ヘルスチェック", tag: "システム" },
];

/* ─────────────────────────── Screen list ─────────────────────────── */
const SCREENS = [
  { no: "P01", path: "/", title: "取引処理ダッシュボード", cat: "メイン", desc: "KPI・違反件数チャート・発火SWRLルール" },
  { no: "P02", path: "/transactions", title: "取引フロー監視", cat: "メイン", desc: "リアルタイム取引フロー" },
  { no: "P03", path: "/m2", title: "M2ダッシュボード", cat: "M2", desc: "説明義務（準備中）" },
  { no: "P04", path: "/solicitations", title: "勧誘記録一覧", cat: "データ取込", desc: "取込済み勧誘記録一覧・フィルタ" },
  { no: "P05", path: "/solicitations/new", title: "勧誘記録登録", cat: "データ取込", desc: "手動入力フォーム" },
  { no: "P06", path: "/solicitations/config", title: "取込設定", cat: "データ取込", desc: "CSVマッピング設定" },
  { no: "P07", path: "/solicitations/transform", title: "データ変換", cat: "データ取込", desc: "FIBO変換ルール設定" },
  { no: "P08", path: "/inference", title: "推論コンソール", cat: "推論実行", desc: "SWRL推論実行・モード選択" },
  { no: "P09", path: "/inference/jobs", title: "推論実行管理", cat: "推論実行", desc: "ジョブ履歴・実行時間" },
  { no: "P10", path: "/inference/detections", title: "検知一覧", cat: "推論実行", desc: "推論検知された違反一覧" },
  { no: "P11", path: "/inference/xai", title: "XAI推論パス", cat: "推論実行", desc: "違反根拠の条件明細（SWRL T/F/SKIP）" },
  { no: "P12", path: "/violations", title: "是正一覧", cat: "対応是正", desc: "違反一覧・ステータス管理" },
  { no: "P13", path: "/violations/alerts", title: "アラート管理", cat: "対応是正", desc: "コンプライアンスアラート" },
  { no: "P14", path: "/violations/audit-trail", title: "証跡管理", cat: "対応是正", desc: "違反対応証跡・SWRL条件ログ" },
  { no: "P15", path: "/violations/exceptions", title: "例外承認", cat: "対応是正", desc: "正当理由による例外除外フロー" },
  { no: "P16", path: "/violations/remediation", title: "是正措置", cat: "対応是正", desc: "是正アクション記録" },
  { no: "P17", path: "/violations/cases", title: "案件管理", cat: "対応是正", desc: "案件単位での進捗管理" },
  { no: "P18", path: "/law", title: "法令ダッシュボード", cat: "法令要件", desc: "条文・要件・SWRLカバレッジ統計" },
  { no: "P19", path: "/law/articles", title: "条文取込", cat: "法令要件", desc: "条文テキスト取込・分割" },
  { no: "P20", path: "/law/mapping", title: "要件×SWRLマッピング", cat: "法令要件", desc: "REQ↔I/V-Rule対応表" },
  { no: "P21", path: "/swrl-rules", title: "SWRLルール一覧", cat: "法令要件", desc: "I-01〜I-07 / V-01〜V-10 一覧・PDF出力" },
  { no: "P22", path: "/law/workbench", title: "変換ワークベンチ", cat: "法令要件", desc: "条文→SWRLインタラクティブ変換" },
  { no: "P23", path: "/law/pipeline", title: "パイプライン構造図", cat: "法令要件", desc: "条文→要件→ルール変換フロー図" },
  { no: "P24", path: "/law/matrix", title: "要件×ルールマトリクス", cat: "法令要件", desc: "網羅状況マトリクス" },
  { no: "P25", path: "/fibo", title: "FIBOビュー", cat: "オント", desc: "14クラス一覧・詳細・使用コンテキスト" },
  { no: "P26", path: "/fibo/management", title: "オントロジー管理", cat: "オント", desc: "クラス管理・グラフ図・Neo4j同期" },
  { no: "P27", path: "/graph", title: "GraphDB", cat: "オント", desc: "Neo4j全ノード・リレーション可視化" },
  { no: "P28", path: "/fibo/map", title: "FIBOマップ一覧", cat: "オント", desc: "FIBOクラス×M1要件マッピング" },
  { no: "P29", path: "/fibo/diff", title: "OWL差分", cat: "オント", desc: "バージョン間差分管理" },
  { no: "P30", path: "/audit", title: "監査ログ", cat: "監査影響", desc: "操作ログ時系列一覧" },
  { no: "P31", path: "/audit/fiea", title: "監査FIEA", cat: "監査影響", desc: "FIEA条文対応状況レポート" },
  { no: "P32", path: "/audit/impact", title: "影響範囲分析", cat: "監査影響", desc: "オント変更時の影響シミュレーション" },
  { no: "P33", path: "/instruments", title: "商品登録", cat: "業務オペ", desc: "金融商品・リスクグレード設定" },
  { no: "P34", path: "/customers/pre-screening", title: "事前審査", cat: "業務オペ", desc: "新規顧客適合性事前チェック" },
  { no: "P35", path: "/customers", title: "顧客管理", cat: "業務オペ", desc: "顧客プロフィール・投資経験管理" },
  { no: "P36", path: "/customers/ops", title: "業務オペレーション", cat: "業務オペ", desc: "日常業務ワークフロー管理" },
  { no: "P37", path: "/manual", title: "操作マニュアル", cat: "ドキュメント", desc: "機能別操作ガイド" },
  { no: "P38", path: "/design", title: "基本設計書", cat: "ドキュメント", desc: "本ページ" },
];

const CAT_COLORS: Record<string, string> = {
  メイン: "bg-emerald-50 text-emerald-700 border-emerald-200",
  M2: "bg-slate-50 text-slate-500 border-slate-200",
  データ取込: "bg-sky-50 text-sky-700 border-sky-200",
  推論実行: "bg-violet-50 text-violet-700 border-violet-200",
  対応是正: "bg-rose-50 text-rose-700 border-rose-200",
  法令要件: "bg-amber-50 text-amber-700 border-amber-200",
  オント: "bg-indigo-50 text-indigo-700 border-indigo-200",
  監査影響: "bg-teal-50 text-teal-700 border-teal-200",
  業務オペ: "bg-slate-50 text-slate-600 border-slate-200",
  ドキュメント: "bg-blue-50 text-blue-700 border-blue-200",
};

const TAG_COLORS: Record<string, string> = {
  コア: "bg-emerald-100 text-emerald-700",
  データ: "bg-sky-100 text-sky-700",
  違反: "bg-rose-100 text-rose-700",
  推論: "bg-violet-100 text-violet-700",
  法令: "bg-amber-100 text-amber-700",
  オント: "bg-indigo-100 text-indigo-700",
  顧客: "bg-orange-100 text-orange-700",
  監査: "bg-teal-100 text-teal-700",
  システム: "bg-slate-100 text-slate-600",
};

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-emerald-100 text-emerald-700 border-emerald-200",
  POST: "bg-blue-100 text-blue-700 border-blue-200",
  PUT: "bg-amber-100 text-amber-700 border-amber-200",
  DELETE: "bg-rose-100 text-rose-700 border-rose-200",
};

export default function DesignPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">基本設計書</h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">v1.0</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            金商法ナレッジDB — システム基本設計 / FIBO × SWRL コンプライアンスプラットフォーム
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-400 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          <Info className="w-3.5 h-3.5" />
          <span>作成日: 2026年6月</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 flex-wrap border-b border-slate-200">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors -mb-px",
              activeTab === tab.id
                ? "border-blue-500 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            )}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab: Overview ── */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 border-0 text-white shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-blue-200" />
                <span className="font-bold text-lg">システム目的</span>
              </div>
              <p className="text-blue-100 text-sm leading-relaxed">
                金融商品取引法（FIEA）第40条「適合性原則」をはじめとする法令要件をFIBOオントロジーと
                SWRL推論ルールとして形式化し、勧誘記録の自動コンプライアンス審査・違反検知・証跡管理を行う
                ナレッジベース型コンプライアンス支援システム。
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "対象法令", icon: FileText, value: "金融商品取引法（FIEA）\n内閣府令117条、金商法第37〜40条、第40条の2", color: "text-amber-600" },
              { label: "主要技術", icon: Layers, value: "React 18 + Vite / Express 5\nNeo4j (FIBO) + PostgreSQL\nSWRL推論エンジン", color: "text-violet-600" },
              { label: "オントロジー", icon: Network, value: "FIBO 国際金融オントロジー\n+ FSA拡張クラス 14クラス\n103ノード / 145リレーション", color: "text-indigo-600" },
              { label: "推論ルール", icon: BrainCircuit, value: "I-ルール 7件（推論生成）\nV-ルール 10件（違反検知）\nTotal 17 SWRLルール", color: "text-rose-600" },
            ].map((item) => (
              <Card key={item.label} className="bg-white border-border shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <item.icon className={cn("w-4 h-4", item.color)} />
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{item.label}</span>
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{item.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* System goals */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 主要機能要件
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="grid grid-cols-2 gap-2">
                {[
                  "勧誘記録の取込・管理（CSV/API）",
                  "SWRL推論エンジンによる自動違反検知",
                  "I-07ルール（推論生成）+ V-10ルール（違反検知）",
                  "XAI推論パス（違反根拠の可視化・説明）",
                  "FIBOオントロジー管理・Neo4j同期",
                  "条文→法令要件→SWRL変換パイプライン",
                  "是正措置・証跡管理・例外承認フロー",
                  "FIEA規制対応状況レポート出力",
                  "M1/M2 規制カテゴリ切替対応",
                  "影響範囲分析（オント変更時のリスク評価）",
                ].map((req, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[9px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    {req}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Tab: Architecture ── */}
      {activeTab === "arch" && (
        <div className="space-y-5">
          {/* Layer diagram */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700">レイヤー構成図</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <div className="space-y-1.5">
                {[
                  {
                    label: "プレゼンテーション層", color: "bg-blue-50 border-blue-200 text-blue-800",
                    items: ["React 18 + Vite", "Wouter (ルーティング)", "shadcn/ui + Tailwind CSS", "TanStack Query", "react-force-graph-2d"],
                  },
                  {
                    label: "API層 (BFF)", color: "bg-violet-50 border-violet-200 text-violet-800",
                    items: ["Express 5 (REST API)", "OpenAPI 3.0 スペック", "Orval コード生成", "Zod バリデーション"],
                  },
                  {
                    label: "ビジネスロジック層", color: "bg-emerald-50 border-emerald-200 text-emerald-800",
                    items: ["SWRLエンジン (Node.js実装)", "FIBOオントロジーサービス", "違反検知サービス", "推論ジョブキュー"],
                  },
                  {
                    label: "データ層", color: "bg-amber-50 border-amber-200 text-amber-800",
                    items: ["Neo4j (FIBO グラフDB)", "PostgreSQL (業務データ)", "Drizzle ORM", "In-memoryフォールバック"],
                  },
                ].map((layer, i) => (
                  <div key={layer.label}>
                    <div className={cn("rounded-xl border px-4 py-3 flex items-center gap-4", layer.color)}>
                      <span className="text-[10px] font-bold w-32 flex-shrink-0">{layer.label}</span>
                      <div className="flex flex-wrap gap-2">
                        {layer.items.map((item) => (
                          <span key={item} className="px-2 py-0.5 rounded-md bg-white/60 text-[11px] font-medium border border-current/10">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                    {i < 3 && (
                      <div className="flex justify-center">
                        <ArrowDown className="w-4 h-4 text-slate-300 my-0.5" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Services */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { title: "フロントエンド", port: "PORT (Vite)", icon: Globe, color: "text-blue-600", bg: "bg-blue-50",
                items: ["pnpm @workspace/fiea-compliance", "Base Path: /fiea-compliance", "HMR 対応", "OpenAPI自動生成フック使用"] },
              { title: "APIサーバー", port: "PORT 5000", icon: Server, color: "text-violet-600", bg: "bg-violet-50",
                items: ["pnpm @workspace/api-server", "Express 5 / esbuild", "Base Path: /api", "Pinoロガー"] },
              { title: "Neo4j DB", port: "bolt://7687", icon: Database, color: "text-emerald-600", bg: "bg-emerald-50",
                items: ["グラフDB（FIBOオント）", "103ノード / 145リレーション", "接続不可時 in-memory", "起動時シード自動実行"] },
            ].map((svc) => (
              <Card key={svc.title} className="bg-white border-border shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", svc.bg)}>
                      <svc.icon className={cn("w-4 h-4", svc.color)} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-700">{svc.title}</div>
                      <div className="text-[10px] font-mono text-slate-400">{svc.port}</div>
                    </div>
                  </div>
                  <ul className="space-y-1">
                    {svc.items.map((item) => (
                      <li key={item} className="text-[11px] text-slate-500 flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-slate-300 flex-shrink-0 mt-1.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Proxy routing */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Link2 className="w-4 h-4 text-sky-500" /> プロキシルーティング (Replit Shared Proxy)
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { path: "/", target: "fiea-compliance (Vite)", desc: "フロントエンドルート" },
                  { path: "/api/*", target: "api-server (Express 5)", desc: "REST API全般" },
                ].map((r) => (
                  <div key={r.path} className="flex items-center gap-2 text-xs bg-slate-50 rounded-lg px-3 py-2.5 border border-slate-100">
                    <span className="font-mono bg-white border border-slate-200 rounded px-2 py-0.5 text-slate-700">{r.path}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                    <div>
                      <div className="font-semibold text-slate-700">{r.target}</div>
                      <div className="text-[10px] text-slate-400">{r.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Tab: Data Model ── */}
      {activeTab === "data" && (
        <div className="space-y-5">
          {/* Legend */}
          <div className="flex gap-3 flex-wrap">
            {[
              { label: "FIBO直接使用", color: "bg-blue-100 text-blue-700 border-blue-200" },
              { label: "FSA拡張クラス", color: "bg-purple-100 text-purple-700 border-purple-200" },
              { label: "FSA独自定義", color: "bg-orange-100 text-orange-700 border-orange-200" },
            ].map((l) => (
              <span key={l.label} className={cn("text-[11px] font-semibold px-2.5 py-1 rounded-full border", l.color)}>
                {l.label}
              </span>
            ))}
          </div>

          {/* FIBO Classes table */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700">
                FIBOオントロジークラス一覧（14クラス）
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-0 overflow-hidden">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-100">
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-16">ID</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-40">クラス名</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-28">種別</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500">説明</th>
                  </tr>
                </thead>
                <tbody>
                  {FIBO_CLASSES.map((cls, i) => (
                    <tr key={cls.id} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                      <td className="px-4 py-2 font-mono text-slate-400">{cls.id}</td>
                      <td className="px-4 py-2 font-semibold text-slate-700">{cls.name}</td>
                      <td className="px-4 py-2">
                        <span className={cn("px-2 py-0.5 rounded-full border text-[10px] font-semibold", cls.color)}>
                          {cls.kind}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-slate-500">{cls.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Key relationships */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700">主要リレーション（Neo4j エッジ）</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { from: "RetailCustomer", rel: "hasRiskTolerance", to: "RiskTolerance" },
                  { from: "RetailCustomer", rel: "hasInvestmentExperience", to: "InvestmentExperience" },
                  { from: "SolicitationRecord", rel: "involvesParty", to: "RetailCustomer" },
                  { from: "SolicitationRecord", rel: "involvesInstrument", to: "FinancialInstrument" },
                  { from: "SuitabilityViolation", rel: "triggeredBy", to: "SolicitationRecord" },
                  { from: "SuitabilityViolation", rel: "violatesRule", to: "SWRLRule" },
                  { from: "ComplianceFlag", rel: "appliesTo", to: "SolicitationRecord" },
                  { from: "ElderlyCustomer", rel: "subClassOf", to: "RetailCustomer" },
                ].map((r, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[10px] bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                    <span className="font-semibold text-indigo-700">{r.from}</span>
                    <span className="text-slate-300">──</span>
                    <span className="font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">{r.rel}</span>
                    <span className="text-slate-300">──▶</span>
                    <span className="font-semibold text-indigo-700">{r.to}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Tab: Inference ── */}
      {activeTab === "inference" && (
        <div className="space-y-5">
          {/* Flow */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700">推論パイプライン</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { label: "勧誘記録取込", color: "bg-sky-100 text-sky-700" },
                  { label: "FIBOオントロジー変換", color: "bg-indigo-100 text-indigo-700" },
                  { label: "I-ルール実行（推論生成）", color: "bg-violet-100 text-violet-700" },
                  { label: "V-ルール実行（違反検知）", color: "bg-rose-100 text-rose-700" },
                  { label: "違反インスタンス生成", color: "bg-orange-100 text-orange-700" },
                  { label: "是正管理・証跡記録", color: "bg-amber-100 text-amber-700" },
                ].map((step, i, arr) => (
                  <div key={step.label} className="flex items-center gap-2">
                    <div className={cn("flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold", step.color)}>
                      <span className="w-4 h-4 rounded-full bg-white/60 text-[9px] font-bold flex items-center justify-center">{i + 1}</span>
                      {step.label}
                    </div>
                    {i < arr.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* SWRL rules table */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700">SWRLルール一覧 (I-07 + V-10 = 17件)</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-0 overflow-hidden">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-100">
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-16">ID</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-10">種</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-36">タイトル</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500">条件概要</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-28">根拠条文</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-20">重要度</th>
                  </tr>
                </thead>
                <tbody>
                  {INFERENCE_RULES.map((rule, i) => (
                    <tr key={rule.id} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                      <td className="px-4 py-2 font-mono font-bold text-slate-700">{rule.id}</td>
                      <td className="px-4 py-2">
                        <span className={cn(
                          "px-1.5 py-0.5 rounded text-[9px] font-bold",
                          rule.kind === "I" ? "bg-blue-100 text-blue-700" : "bg-rose-100 text-rose-700"
                        )}>
                          {rule.kind}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-semibold text-slate-700">{rule.title}</td>
                      <td className="px-4 py-2 text-slate-500">{rule.cond}</td>
                      <td className="px-4 py-2 font-mono text-[9px] text-slate-400">{rule.article}</td>
                      <td className="px-4 py-2">
                        {rule.severity && (
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[9px] font-semibold",
                            rule.severity === "critical" ? "bg-red-100 text-red-700" :
                            rule.severity === "high" ? "bg-orange-100 text-orange-700" :
                            "bg-yellow-100 text-yellow-700"
                          )}>
                            {rule.severity}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* XAI */}
          <Card className="bg-violet-50 border-violet-200 shadow-sm">
            <CardContent className="p-4 flex gap-3">
              <BrainCircuit className="w-4 h-4 text-violet-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-violet-800 space-y-1">
                <div className="font-bold">XAI推論パス（説明可能AI）</div>
                <p>
                  各違反に対して、発火した SWRL ルールの全条件（antecedent）を
                  <span className="font-semibold text-emerald-700"> TRUE（充足）</span>
                  <span className="font-semibold text-rose-700"> / FALSE（不充足）</span>
                  <span className="font-semibold text-slate-500"> / SKIP（評価不可）</span>
                  で表示。
                  コンプライアンス担当者が顧客への説明・監査当局への根拠提示に使用します。
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Tab: API ── */}
      {activeTab === "api" && (
        <div className="space-y-5">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-slate-700">REST API エンドポイント一覧</CardTitle>
                <div className="flex gap-2">
                  {Object.entries(METHOD_COLORS).map(([m, c]) => (
                    <span key={m} className={cn("text-[10px] font-bold px-2 py-0.5 rounded border", c)}>{m}</span>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-0 overflow-hidden">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-100">
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-14">Method</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-52">Path</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500">説明</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-16">タグ</th>
                  </tr>
                </thead>
                <tbody>
                  {API_ENDPOINTS.map((ep, i) => (
                    <tr key={ep.path} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                      <td className="px-4 py-2">
                        <span className={cn("px-2 py-0.5 rounded border text-[9px] font-bold", METHOD_COLORS[ep.method])}>
                          {ep.method}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-mono text-slate-600">{ep.path}</td>
                      <td className="px-4 py-2 text-slate-500">{ep.desc}</td>
                      <td className="px-4 py-2">
                        <span className={cn("px-2 py-0.5 rounded text-[9px] font-semibold", TAG_COLORS[ep.tag] ?? "bg-slate-100 text-slate-600")}>
                          {ep.tag}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card className="bg-slate-50 border-slate-200 shadow-sm">
            <CardContent className="p-4 flex gap-3">
              <Info className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 space-y-1">
                <div className="font-bold">コード生成（Orval）</div>
                <p>
                  OpenAPI 3.0 スペック（<code className="font-mono bg-white px-1 rounded">lib/api-spec/openapi.yaml</code>）から
                  Orval によって React Query フック・Zod スキーマを自動生成。
                  <code className="font-mono bg-white px-1 rounded ml-1">pnpm --filter @workspace/api-spec run codegen</code> で再生成します。
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Tab: Screens ── */}
      {activeTab === "screens" && (
        <div className="space-y-5">
          <div className="flex gap-2 flex-wrap">
            {Object.keys(CAT_COLORS).map((cat) => (
              <span key={cat} className={cn("text-[10px] font-semibold px-2.5 py-1 rounded-full border", CAT_COLORS[cat])}>
                {cat}
              </span>
            ))}
          </div>
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700">画面一覧（38画面）</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-0 overflow-hidden">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-100">
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-12">No.</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-20">カテゴリ</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-36">画面名</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-40">パス</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500">概要</th>
                  </tr>
                </thead>
                <tbody>
                  {SCREENS.map((sc, i) => (
                    <tr key={sc.no} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                      <td className="px-4 py-2 font-mono text-slate-400">{sc.no}</td>
                      <td className="px-4 py-2">
                        <span className={cn("px-1.5 py-0.5 rounded border text-[9px] font-semibold", CAT_COLORS[sc.cat] ?? "bg-slate-100 text-slate-500 border-slate-200")}>
                          {sc.cat}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-semibold text-slate-700">{sc.title}</td>
                      <td className="px-4 py-2 font-mono text-slate-400">{sc.path}</td>
                      <td className="px-4 py-2 text-slate-500">{sc.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Tab: Non-functional ── */}
      {activeTab === "nonfunc" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                title: "パフォーマンス要件", icon: Zap, color: "text-amber-600", bg: "bg-amber-50",
                items: [
                  "ダッシュボード初回表示: 2秒以内",
                  "SWRL推論実行: 100件/秒以上",
                  "Neo4j グラフ取得: 5秒以内（103ノード）",
                  "API レスポンスタイム: 500ms以内（P95）",
                ],
              },
              {
                title: "可用性・信頼性", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50",
                items: [
                  "Neo4j 接続失敗時 in-memory フォールバック",
                  "推論ジョブの失敗・再試行管理",
                  "エラーハンドリング：構造化エラーレスポンス",
                  "全 API エラーを Pino ロガーで記録",
                ],
              },
              {
                title: "セキュリティ要件", icon: Lock, color: "text-rose-600", bg: "bg-rose-50",
                items: [
                  "機密情報は環境変数で管理（NEO4J_PASSWORD等）",
                  "SESSION_SECRET によるセッション管理",
                  "入力値は Zod スキーマで全バリデーション",
                  "SQLインジェクション: Drizzle ORM パラメータバインド",
                ],
              },
              {
                title: "スケーラビリティ", icon: Cpu, color: "text-indigo-600", bg: "bg-indigo-50",
                items: [
                  "pnpm workspace モノレポ（サービス分離）",
                  "推論エンジン独立スケール対応",
                  "DB接続プーリング（pg Pool）",
                  "フロント: Vite コード分割・遅延ロード",
                ],
              },
              {
                title: "監査・コンプライアンス", icon: FileText, color: "text-teal-600", bg: "bg-teal-50",
                items: [
                  "全操作のタイムスタンプ付き監査ログ",
                  "SWRL推論条件の詳細証跡保存",
                  "FIEA条文別の対応状況レポート出力",
                  "7年間の記録保持（金商法義務）",
                ],
              },
              {
                title: "開発・運用要件", icon: HardDrive, color: "text-slate-600", bg: "bg-slate-100",
                items: [
                  "Node.js 24, TypeScript 5.9 strict mode",
                  "ESLint + Prettier 統一コーディング規約",
                  "`pnpm run typecheck` で全パッケージ型検査",
                  "Drizzle push でスキーマ変更をDBに反映",
                ],
              },
            ].map((cat) => (
              <Card key={cat.title} className="bg-white border-border shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", cat.bg)}>
                      <cat.icon className={cn("w-3.5 h-3.5", cat.color)} />
                    </div>
                    <span className="text-xs font-bold text-slate-700">{cat.title}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {cat.items.map((item) => (
                      <li key={item} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                        <ChevronRight className="w-3 h-3 text-slate-400 flex-shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Stack versions */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700">主要依存パッケージバージョン</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="grid grid-cols-4 gap-2">
                {[
                  ["Node.js", "24.x"], ["TypeScript", "5.9"], ["React", "18.x"], ["Vite", "最新"],
                  ["Express", "5.x"], ["Drizzle ORM", "最新"], ["Zod", "v4"], ["Wouter", "最新"],
                  ["shadcn/ui", "最新"], ["Tailwind CSS", "3.x"], ["TanStack Query", "v5"], ["Neo4j Driver", "5.x"],
                  ["Orval", "最新"], ["esbuild", "最新"], ["Pino", "最新"], ["react-force-graph", "最新"],
                ].map(([pkg, ver]) => (
                  <div key={pkg} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-700">{pkg}</span>
                    <span className="text-[10px] font-mono text-slate-400">{ver}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Footer */}
      <div className="text-center py-4 text-[11px] text-slate-400 space-y-1">
        <div className="flex items-center justify-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>金商法ナレッジDB 基本設計書 v1.0 — FIBO × SWRL Console</span>
        </div>
        <div>金融商品取引法第40条（適合性原則）対応システム | FSA準拠 | 機密文書</div>
      </div>
    </div>
  );
}

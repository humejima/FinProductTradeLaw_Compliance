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

/* ─────────────────────────── FIBO Meta (enhanced) ─────────────────────────── */
const FIBO_META: Record<string, { module: string; neo4j: string; props: string }> = {
  "FC-01": { module: "FND/AgentsPeople",    neo4j: "Party",                props: "id, name, role" },
  "FC-02": { module: "FBC/FinancialInstr",  neo4j: "FinancialInstrument",  props: "id, name, category, riskGrade" },
  "FC-03": { module: "FBC/Agreement",       neo4j: "Contract",             props: "id, effectiveDate, status" },
  "FC-04": { module: "FND/Accounting",      neo4j: "MonetaryAmount",       props: "amount, currency" },
  "FC-05": { module: "FSA-EXT/Customer",    neo4j: "Customer",             props: "id, name, age, riskTolerance" },
  "FC-06": { module: "FSA-EXT/Experience",  neo4j: "InvestmentExp",        props: "level, yearsOfExp" },
  "FC-07": { module: "FSA-EXT/Risk",        neo4j: "RiskTolerance",        props: "level(1-5), description" },
  "FC-08": { module: "FSA-OWN/M1",          neo4j: "SolicitationRecord",   props: "id, date, explanationProvided" },
  "FC-09": { module: "FSA-OWN/M1",          neo4j: "SuitabilityViolation", props: "id, violationType, severity" },
  "FC-10": { module: "FSA-EXT/Derivative",  neo4j: "DerivativeProduct",    props: "instrumentId, derivativeType" },
  "FC-11": { module: "FSA-OWN/M1",          neo4j: "HighRiskProduct",      props: "riskGrade(4-5)" },
  "FC-12": { module: "FSA-OWN/M1",          neo4j: "ElderlyCustomer",      props: "customerId, age(≥75)" },
  "FC-13": { module: "FSA-OWN/M1",          neo4j: "ExplanationRecord",    props: "id, date, documentProvided" },
  "FC-14": { module: "FSA-OWN/M1",          neo4j: "ComplianceFlag",       props: "flagType, triggeredAt" },
};

/* ─────────────────────────── Entity Properties ─────────────────────────── */
const ENTITY_PROPS = [
  {
    name: "CustomerAccountHolder", neo4j: "Customer",
    color: "border-blue-200", hdr: "bg-blue-600 text-white",
    props: [
      { name: "id",                   type: "String",    req: true,  desc: "顧客ID (C-xxxxx)" },
      { name: "name",                 type: "String",    req: true,  desc: "顧客氏名" },
      { name: "age",                  type: "Integer",   req: false, desc: "年齢（歳）" },
      { name: "ageBand",              type: "Enum",      req: false, desc: ":Age75Plus / :AgeMid / :AgeYoung" },
      { name: "riskTolerance",        type: "Enum",      req: true,  desc: ":RiskTolLow(1) ～ :RiskTolHigh(5)" },
      { name: "investmentObjective",  type: "Enum",      req: false, desc: ":ObjPreserve / :ObjBalance / :ObjGrowth" },
      { name: "investmentExperience", type: "Enum",      req: false, desc: ":ExpNone / :ExpBasic / :ExpAdvanced" },
      { name: "assetLevel",           type: "Enum",      req: false, desc: ":AssetLow / :AssetMid / :AssetHigh" },
      { name: "isElderly",            type: "Boolean",   req: false, desc: "推論生成フラグ（age≥75）" },
    ],
  },
  {
    name: "FinancialInstrument", neo4j: "FinancialInstrument",
    color: "border-emerald-200", hdr: "bg-emerald-600 text-white",
    props: [
      { name: "id",                  type: "String",  req: true,  desc: "商品ID" },
      { name: "name",                type: "String",  req: true,  desc: "商品名称" },
      { name: "category",            type: "Enum",    req: true,  desc: ":Derivative/:Bond/:Stock/:Fund/:Crypto" },
      { name: "riskGrade",           type: "Integer", req: true,  desc: "1(低リスク) ～ 5(高リスク)" },
      { name: "isHighRisk",          type: "Boolean", req: false, desc: "推論生成フラグ（riskGrade≥4）" },
      { name: "requiresExplanation", type: "Boolean", req: false, desc: "説明義務対象フラグ" },
    ],
  },
  {
    name: "SolicitationRecord", neo4j: "SolicitationRecord",
    color: "border-orange-200", hdr: "bg-orange-600 text-white",
    props: [
      { name: "id",                    type: "String",  req: true,  desc: "勧誘記録ID (SOL-xxx)" },
      { name: "customerId",            type: "String",  req: true,  desc: "→ Customer.id (FK)" },
      { name: "instrumentId",          type: "String",  req: true,  desc: "→ FinancialInstrument.id (FK)" },
      { name: "solicitationDate",      type: "Date",    req: true,  desc: "勧誘実施日" },
      { name: "explanationProvided",   type: "Boolean", req: true,  desc: "説明実施有無" },
      { name: "documentProvided",      type: "Boolean", req: true,  desc: "書面交付有無" },
      { name: "solicitationRequested", type: "Boolean", req: false, desc: "顧客要請フラグ（不招請勧誘判定用）" },
      { name: "outcome",               type: "Enum",    req: false, desc: ":Contracted / :Declined / :Pending" },
      { name: "method",                type: "Enum",    req: false, desc: ":FaceToFace / :Phone / :Online" },
    ],
  },
  {
    name: "SuitabilityViolation", neo4j: "SuitabilityViolation",
    color: "border-red-200", hdr: "bg-red-600 text-white",
    props: [
      { name: "id",             type: "String",    req: true,  desc: "違反ID (VIOL-xxx)" },
      { name: "violationType",  type: "String",    req: true,  desc: "V-01 ～ V-10" },
      { name: "severity",       type: "Enum",      req: true,  desc: "low / medium / high / critical" },
      { name: "status",         type: "Enum",      req: true,  desc: "open / investigating / resolved / excepted" },
      { name: "detectedAt",     type: "DateTime",  req: true,  desc: "検知日時（SWRL推論実行時）" },
      { name: "resolvedAt",     type: "DateTime?", req: false, desc: "是正完了日時" },
      { name: "swrlRuleId",     type: "String",    req: true,  desc: "発火SWRLルールID" },
      { name: "resolutionNote", type: "String",    req: false, desc: "是正措置内容" },
    ],
  },
  {
    name: "ComplianceAlert", neo4j: "ComplianceAlert",
    color: "border-amber-200", hdr: "bg-amber-600 text-white",
    props: [
      { name: "id",          type: "String",   req: true,  desc: "アラートID (ALT-xxx)" },
      { name: "alertType",   type: "String",   req: true,  desc: "アラート種別コード" },
      { name: "priority",    type: "Enum",     req: true,  desc: "low / medium / high / critical" },
      { name: "status",      type: "Enum",     req: true,  desc: "active / acknowledged / resolved" },
      { name: "createdAt",   type: "DateTime", req: true,  desc: "アラート生成日時" },
      { name: "violationId", type: "String?",  req: false, desc: "→ SuitabilityViolation.id" },
    ],
  },
];

/* ─────────────────────────── Neo4j Relations ─────────────────────────── */
const NEO4J_RELS = [
  { from: "Customer",            rel: "HAS_SOLICITATION",    to: "SolicitationRecord",   card: "1..*", desc: "顧客の勧誘記録一覧" },
  { from: "SolicitationRecord",  rel: "INVOLVES_INSTRUMENT", to: "FinancialInstrument",  card: "1..1", desc: "勧誘対象の金融商品" },
  { from: "SolicitationRecord",  rel: "TRIGGERED_VIOLATION", to: "SuitabilityViolation", card: "0..*", desc: "推論検知された適合性違反" },
  { from: "SuitabilityViolation",rel: "HAS_ALERT",           to: "ComplianceAlert",      card: "0..*", desc: "生成されたコンプライアンスアラート" },
  { from: "Customer",            rel: "HAS_RISK_TOLERANCE",  to: "RiskTolerance",        card: "1..1", desc: "顧客のリスク許容度（1〜5）" },
  { from: "Customer",            rel: "HAS_INVESTMENT_EXP",  to: "InvestmentExperience", card: "1..1", desc: "投資経験レベル" },
  { from: "SolicitationRecord",  rel: "HAS_EXPLANATION",     to: "ExplanationRecord",    card: "0..1", desc: "説明実施記録（任意）" },
  { from: "SuitabilityViolation",rel: "VIOLATES_RULE",       to: "SwrlRule",             card: "1..1", desc: "発火したSWRLルール参照" },
  { from: "RetailCustomer",      rel: "subClassOf",          to: "Party",                card: "1..1", desc: "FIBOサブクラス継承（OWL）" },
  { from: "ElderlyCustomer",     rel: "subClassOf",          to: "RetailCustomer",       card: "1..1", desc: "高齢顧客サブクラス（age≥75）" },
];

/* ─────────────────────────── Ontology Graph SVG ─────────────────────────── */
function OntologyGraphSVG() {
  const H = 34;

  const nodes = [
    // FIBO Base (cy=70)
    { id: "Party",  label: "Party",                cx: 80,  cy: 70,  w: 102, kind: "fibo" as const },
    { id: "FI",     label: "FinancialInstrument",   cx: 293, cy: 70,  w: 176, kind: "fibo" as const },
    { id: "CO",     label: "Contract",              cx: 518, cy: 70,  w: 106, kind: "fibo" as const },
    { id: "MA",     label: "MonetaryAmount",         cx: 716, cy: 70,  w: 150, kind: "fibo" as const },
    // FSA Extension (cy=195)
    { id: "RC",     label: "RetailCustomer",         cx: 80,  cy: 195, w: 134, kind: "ext" as const },
    { id: "DP",     label: "DerivativeProduct",      cx: 268, cy: 195, w: 156, kind: "ext" as const },
    { id: "RT",     label: "RiskTolerance",          cx: 488, cy: 195, w: 124, kind: "ext" as const },
    { id: "IE",     label: "InvestmentExperience",   cx: 716, cy: 195, w: 168, kind: "ext" as const },
    // FSA Custom (cy=320)
    { id: "EC",     label: "ElderlyCustomer",        cx: 80,  cy: 320, w: 136, kind: "own" as const },
    { id: "HP",     label: "HighRiskProduct",        cx: 413, cy: 320, w: 130, kind: "own" as const },
    { id: "SR",     label: "SolicitationRecord",     cx: 635, cy: 320, w: 158, kind: "own" as const },
    // FSA Violations (cy=450)
    { id: "SV",     label: "SuitabilityViolation",   cx: 188, cy: 450, w: 162, kind: "own" as const },
    { id: "CF",     label: "ComplianceFlag",         cx: 466, cy: 450, w: 130, kind: "own" as const },
    { id: "XR",     label: "ExplanationRecord",      cx: 714, cy: 450, w: 156, kind: "own" as const },
  ];

  const kindStyle = {
    fibo: { fill: "#dbeafe", stroke: "#93c5fd", text: "#1d4ed8",  tag: "FIBO" },
    ext:  { fill: "#ede9fe", stroke: "#c4b5fd", text: "#7c3aed",  tag: "FSA拡張" },
    own:  { fill: "#ffedd5", stroke: "#fdba74", text: "#c2410c",  tag: "FSA独自" },
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-100 bg-slate-50/40">
      <svg viewBox="0 0 840 510" width="840" height="510" style={{ fontFamily: "'Inter', 'ui-sans-serif', sans-serif", display: "block", margin: "0 auto" }}>
        <defs>
          <marker id="dsg-inh"  markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#94a3b8" /></marker>
          <marker id="dsg-prop" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#3b82f6" /></marker>
          <marker id="dsg-rel"  markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#8b5cf6" /></marker>
          <marker id="dsg-viol" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><polygon points="0 0,9 3.5,0 7" fill="#ef4444" /></marker>
        </defs>

        {/* Row band backgrounds */}
        <rect x={0} y={50} width={840} height={40} rx={3} fill="#eff6ff" opacity={0.8} />
        <rect x={0} y={175} width={840} height={40} rx={3} fill="#f5f3ff" opacity={0.8} />
        <rect x={0} y={300} width={840} height={40} rx={3} fill="#fff7ed" opacity={0.8} />
        <rect x={0} y={430} width={840} height={40} rx={3} fill="#fff7ed" opacity={0.8} />

        {/* Row labels */}
        <text x={6} y={46}  fontSize={9} fill="#93c5fd" fontWeight="700">FIBO基底クラス</text>
        <text x={6} y={171} fontSize={9} fill="#a78bfa" fontWeight="700">FSA拡張クラス</text>
        <text x={6} y={296} fontSize={9} fill="#fb923c" fontWeight="700">FSA独自クラス（業務）</text>
        <text x={6} y={426} fontSize={9} fill="#fb923c" fontWeight="700">FSA独自クラス（違反・記録）</text>

        {/* ── Inheritance edges (dashed gray, arrow at parent) ── */}
        {/* RC → Party */}
        <line x1={80}  y1={178} x2={80}  y2={87}  stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5,3" markerEnd="url(#dsg-inh)" />
        <text x={87}  y={135}  fontSize={8} fill="#94a3b8" fontStyle="italic">subClassOf</text>
        {/* EC → RC */}
        <line x1={80}  y1={303} x2={80}  y2={212} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5,3" markerEnd="url(#dsg-inh)" />
        <text x={87}  y={260}  fontSize={8} fill="#94a3b8" fontStyle="italic">subClassOf</text>
        {/* DP → FI */}
        <line x1={268} y1={178} x2={293} y2={87}  stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5,3" markerEnd="url(#dsg-inh)" />
        <text x={282} y={135}  fontSize={8} fill="#94a3b8" fontStyle="italic">subClassOf</text>
        {/* HP → FI (bezier) */}
        <path d="M413,303 Q413,150 381,87" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5,3" fill="none" markerEnd="url(#dsg-inh)" />
        <text x={420} y={210}  fontSize={8} fill="#94a3b8" fontStyle="italic">subClassOf</text>

        {/* ── Object properties (blue) ── */}
        {/* Contract → MonetaryAmount */}
        <line x1={571} y1={70}  x2={641} y2={70}  stroke="#3b82f6" strokeWidth={1.5} markerEnd="url(#dsg-prop)" />
        <text x={580} y={63}   fontSize={8} fill="#3b82f6">hasAmount</text>
        {/* RC → RT */}
        <line x1={147} y1={192} x2={426} y2={192} stroke="#3b82f6" strokeWidth={1.5} markerEnd="url(#dsg-prop)" />
        <text x={224} y={185}  fontSize={8} fill="#3b82f6">hasRiskTolerance</text>

        {/* ── Cross-entity relations (violet) ── */}
        {/* SR → RC (involvesParty): go up from SR left, left along top of row3, up to RC */}
        <polyline points="557,303 557,174 147,174" stroke="#8b5cf6" strokeWidth={1.5} fill="none" markerEnd="url(#dsg-rel)" />
        <text x={300} y={167} fontSize={8} fill="#8b5cf6">involvesParty</text>
        {/* SR → FI (involvesInstrument): bezier */}
        <path d="M618,303 Q478,162 381,87" stroke="#8b5cf6" strokeWidth={1.5} fill="none" markerEnd="url(#dsg-rel)" />
        <text x={500} y={198} fontSize={8} fill="#8b5cf6">involvesInstrument</text>

        {/* ── Violation edges (red) ── */}
        {/* SV → SR (triggeredBy): L-shape up then right */}
        <polyline points="188,433 188,320 557,320" stroke="#ef4444" strokeWidth={1.5} fill="none" markerEnd="url(#dsg-viol)" />
        <text x={200} y={380} fontSize={8} fill="#ef4444">triggeredBy</text>
        {/* CF → SR (appliesTo): diagonal */}
        <line x1={466} y1={433} x2={557} y2={320} stroke="#ef4444" strokeWidth={1.5} markerEnd="url(#dsg-viol)" />
        <text x={472} y={387} fontSize={8} fill="#ef4444">appliesTo</text>
        {/* XR → SR (records): near-vertical */}
        <line x1={714} y1={433} x2={713} y2={337} stroke="#ef4444" strokeWidth={1.5} markerEnd="url(#dsg-viol)" />
        <text x={718} y={388} fontSize={8} fill="#ef4444">records</text>

        {/* ── Nodes ── */}
        {nodes.map((n) => {
          const s = kindStyle[n.kind];
          return (
            <g key={n.id}>
              <rect x={n.cx - n.w / 2} y={n.cy - H / 2} width={n.w} height={H} rx={6}
                fill={s.fill} stroke={s.stroke} strokeWidth={1.5} />
              <text x={n.cx} y={n.cy - 3} textAnchor="middle" fontSize={8} fill={s.text}
                fontStyle="italic" opacity={0.7}>{s.tag}</text>
              <text x={n.cx} y={n.cy + 9} textAnchor="middle" fontSize={10.5}
                fontWeight="600" fill={s.text}>{n.label}</text>
            </g>
          );
        })}

        {/* ── Legend ── */}
        <g transform="translate(8, 482)" fontSize={9} fill="#64748b">
          <rect x={0}   y={0} width={12} height={12} rx={2} fill="#dbeafe" stroke="#93c5fd" strokeWidth={1} />
          <text x={16}  y={10}>FIBO基底</text>
          <rect x={80}  y={0} width={12} height={12} rx={2} fill="#ede9fe" stroke="#c4b5fd" strokeWidth={1} />
          <text x={96}  y={10}>FSA拡張</text>
          <rect x={160} y={0} width={12} height={12} rx={2} fill="#ffedd5" stroke="#fdba74" strokeWidth={1} />
          <text x={176} y={10}>FSA独自</text>
          <line x1={244} y1={6} x2={264} y2={6} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4,2" />
          <text x={268} y={10}>subClassOf</text>
          <line x1={345} y1={6} x2={365} y2={6} stroke="#3b82f6" strokeWidth={1.5} markerEnd="url(#dsg-prop)" />
          <text x={369} y={10}>hasXxx</text>
          <line x1={415} y1={6} x2={435} y2={6} stroke="#8b5cf6" strokeWidth={1.5} markerEnd="url(#dsg-rel)" />
          <text x={439} y={10}>involvesXxx</text>
          <line x1={520} y1={6} x2={540} y2={6} stroke="#ef4444" strokeWidth={1.5} markerEnd="url(#dsg-viol)" />
          <text x={544} y={10}>triggeredBy/appliesTo</text>
        </g>
      </svg>
    </div>
  );
}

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
        <div className="space-y-6">

          {/* ── 凡例 ── */}
          <div className="flex gap-3 flex-wrap items-center">
            {[
              { label: "FIBO直接使用", color: "bg-blue-100 text-blue-700 border-blue-200" },
              { label: "FSA拡張クラス", color: "bg-purple-100 text-purple-700 border-purple-200" },
              { label: "FSA独自定義", color: "bg-orange-100 text-orange-700 border-orange-200" },
            ].map((l) => (
              <span key={l.label} className={cn("text-[11px] font-semibold px-2.5 py-1 rounded-full border", l.color)}>
                {l.label}
              </span>
            ))}
            <span className="text-[11px] text-slate-400 ml-2">※ 14クラス / 103ノード / 140+リレーション (Neo4j)</span>
          </div>

          {/* ── オントロジーグラフ ── */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Network className="w-4 h-4 text-indigo-500" />
                オントロジー クラス階層図（FIBO × FSA拡張）
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <OntologyGraphSVG />
            </CardContent>
          </Card>

          {/* ── FIBOクラス詳細 ── */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700">
                FIBOオントロジークラス詳細（14クラス）
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-0 overflow-hidden">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-100">
                    <th className="text-left px-3 py-2 font-semibold text-slate-500 w-14">ID</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500 w-40">クラス名</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500 w-24">種別</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500 w-36">FIBOモジュール</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500 w-32">Neo4jラベル</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500 w-44">主要プロパティ</th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-500">説明</th>
                  </tr>
                </thead>
                <tbody>
                  {FIBO_CLASSES.map((cls, i) => {
                    const meta = FIBO_META[cls.id];
                    return (
                      <tr key={cls.id} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                        <td className="px-3 py-2 font-mono text-slate-400">{cls.id}</td>
                        <td className="px-3 py-2 font-semibold text-slate-700 font-mono text-[10px]">{cls.name}</td>
                        <td className="px-3 py-2">
                          <span className={cn("px-1.5 py-0.5 rounded-full border text-[9px] font-semibold", cls.color)}>
                            {cls.kind}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-mono text-[10px] text-slate-400">{meta?.module}</td>
                        <td className="px-3 py-2 font-mono text-[10px] text-indigo-600">{meta?.neo4j}</td>
                        <td className="px-3 py-2 font-mono text-[10px] text-slate-500">{meta?.props}</td>
                        <td className="px-3 py-2 text-slate-500">{cls.desc}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* ── エンティティ プロパティ定義 ── */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-4 h-4 text-slate-500" />
              <h3 className="text-sm font-semibold text-slate-700">エンティティ プロパティ定義</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {ENTITY_PROPS.map((ent) => (
                <Card key={ent.name} className={cn("border shadow-sm overflow-hidden", ent.color)}>
                  <div className={cn("px-4 py-2.5 flex items-center justify-between", ent.hdr)}>
                    <span className="text-xs font-bold font-mono">{ent.name}</span>
                    <span className="text-[10px] opacity-70">Neo4j: <span className="font-mono">{ent.neo4j}</span></span>
                  </div>
                  <div className="bg-white">
                    <table className="w-full text-[10px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="text-left px-3 py-1.5 font-semibold text-slate-500 w-32">プロパティ名</th>
                          <th className="text-left px-3 py-1.5 font-semibold text-slate-500 w-16">型</th>
                          <th className="text-left px-3 py-1.5 font-semibold text-slate-500 w-8">必須</th>
                          <th className="text-left px-3 py-1.5 font-semibold text-slate-500">説明</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ent.props.map((p, j) => (
                          <tr key={p.name} className={j % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                            <td className="px-3 py-1.5 font-mono font-semibold text-slate-700">{p.name}</td>
                            <td className="px-3 py-1.5 font-mono text-violet-600">{p.type}</td>
                            <td className="px-3 py-1.5 text-center">
                              {p.req
                                ? <span className="text-emerald-600 font-bold">✓</span>
                                : <span className="text-slate-300">—</span>}
                            </td>
                            <td className="px-3 py-1.5 text-slate-500">{p.desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* ── Neo4j リレーション定義 ── */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-emerald-500" />
                Neo4j リレーション定義（エッジ一覧）
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-0 overflow-hidden">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-100">
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-36">元ノード</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-44">リレーション名</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-36">先ノード</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500 w-16">多重度</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-500">説明</th>
                  </tr>
                </thead>
                <tbody>
                  {NEO4J_RELS.map((r, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                      <td className="px-4 py-2 font-semibold text-indigo-700 font-mono text-[10px]">{r.from}</td>
                      <td className="px-4 py-2">
                        <span className="font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 text-[10px]">
                          {r.rel}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-semibold text-indigo-700 font-mono text-[10px]">{r.to}</td>
                      <td className="px-4 py-2 font-mono text-[10px] text-slate-500">{r.card}</td>
                      <td className="px-4 py-2 text-slate-500">{r.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* ── Neo4j Cypherスキーマ ── */}
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-slate-500" />
                Neo4j スキーマ定義（Cypher）
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <pre className="bg-slate-900 text-slate-200 rounded-lg p-4 text-[10.5px] font-mono leading-relaxed overflow-x-auto">
{`// ── ユニーク制約（ノードインデックス）
CREATE CONSTRAINT IF NOT EXISTS FOR (c:Customer)
  REQUIRE c.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (i:FinancialInstrument)
  REQUIRE i.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (s:SolicitationRecord)
  REQUIRE s.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (v:SuitabilityViolation)
  REQUIRE v.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (a:ComplianceAlert)
  REQUIRE a.id IS UNIQUE;

// ── 顧客の適合性違反一覧クエリ
MATCH (c:Customer)-[:HAS_SOLICITATION]->(s:SolicitationRecord)
      -[:TRIGGERED_VIOLATION]->(v:SuitabilityViolation)
WHERE c.id = $customerId
RETURN c.name, s.id, s.solicitationDate,
       v.violationType, v.severity, v.status
ORDER BY v.detectedAt DESC;

// ── ルール別違反件数集計（SWRLルール発火ランキング）
MATCH (v:SuitabilityViolation)
RETURN v.swrlRuleId AS ruleId,
       COUNT(v)      AS violationCount,
       v.severity    AS maxSeverity
ORDER BY violationCount DESC;

// ── 高齢顧客×高リスク商品の勧誘記録（V-04対象）
MATCH (c:Customer {isElderly: true})
      -[:HAS_SOLICITATION]->(s:SolicitationRecord)
      -[:INVOLVES_INSTRUMENT]->(i:FinancialInstrument)
WHERE i.riskGrade >= 4 AND s.explanationProvided = false
RETURN c.id, c.name, c.age, i.name, i.riskGrade, s.id;`}
              </pre>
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

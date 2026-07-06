import { ReactNode, useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useGetDashboard } from "@workspace/api-client-react";
import {
  TrendingUp,
  Database,
  BrainCircuit,
  ClipboardList,
  Shield,
  FileText,
  Layers,
  ScanSearch,
  Briefcase,
  ChevronRight,
  ChevronDown,
  Database as DbIcon,
  BookOpen,
  Users,
} from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

interface NavChild {
  name: string;
  href: string;
  page?: string;
  star?: boolean;
}

interface NavItem {
  id: string;
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  sub?: string;
  badgeKey?: string;
  children?: NavChild[];
}

const M_CATEGORIES = ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"];

const M_META: Record<string, { label: string; href: string; article: string; active: boolean }> = {
  M1: { label: "M1 適合性原則",     href: "/",    article: "金商法 第40条",      active: true  },
  M2: { label: "M2 説明義務",       href: "/m2",  article: "金商法 第40条の2",   active: true  },
  M3: { label: "M3 広告規制",        href: "/m3",  article: "金商法 第37条",      active: true  },
  M4: { label: "M4 利益相反管理",    href: "/m4",  article: "金商法 第36条の2",   active: true  },
  M5: { label: "M5",                href: "/m5",  article: "—",                 active: false },
  M6: { label: "M6",                href: "/m6",  article: "—",                 active: false },
  M7: { label: "M7",                href: "/m7",  article: "—",                 active: false },
  M8: { label: "M8",                href: "/m8",  article: "—",                 active: false },
};

const B_CATEGORIES = ["B1", "B2", "B3", "B4"];

const B_META: Record<string, { label: string; href: string; article: string; active: boolean }> = {
  B1: { label: "B1 OTCデリバ適合性",  href: "/b1",  article: "金商法 第40条/38条の2", active: true  },
  B2: { label: "B2",              href: "/b2",  article: "—",                    active: false },
  B3: { label: "B3",              href: "/b3",  article: "—",                    active: false },
  B4: { label: "B4",              href: "/b4",  article: "—",                    active: false },
};

function getActiveM(location: string): string {
  if (location === "/m2" || location.startsWith("/m2/")) return "M2";
  if (location === "/m3" || location.startsWith("/m3/")) return "M3";
  if (location === "/m4" || location.startsWith("/m4/")) return "M4";
  if (location === "/b1" || location.startsWith("/b1/")) return "B1";
  return "M1";
}

const M2_MAIN_MENU: NavItem[] = [
  {
    id: "m2-dashboard",
    name: "説明義務ダッシュ",
    sub: "M2モニター",
    href: "/m2",
    icon: TrendingUp,
    children: [
      { name: "KPI・モニター", href: "/m2" },
      { name: "業務フロー監視", href: "/flow-monitor" },
    ],
  },
  {
    id: "m2-explanations",
    name: "説明記録管理",
    href: "/m2/explanations",
    icon: Database,
    children: [
      { name: "説明記録一覧", href: "/m2/explanations" },
      { name: "取込設定",     href: "/m2/pipeline" },
      { name: "データ変換",   href: "/m2/matrix" },
    ],
  },
  {
    id: "m2-inference",
    name: "推論実行（M2）",
    href: "/m2/inference",
    icon: BrainCircuit,
    children: [
      { name: "推論コンソール",   href: "/m2/inference",             star: true },
      { name: "推論実行管理",     href: "/m2/inference/management" },
      { name: "検知一覧",         href: "/m2/inference/detections" },
      { name: "XAI推論パス",      href: "/m2/inference/xai",        star: true },
      { name: "推論パス可視化",   href: "/m2/inference/path-vis" },
    ],
  },
  {
    id: "m2-response",
    name: "対応・是正",
    href: "/m2/violations",
    icon: ClipboardList,
    children: [
      { name: "是正一覧",         href: "/m2/violations" },
      { name: "アラート管理",     href: "/m2/alerts" },
      { name: "証跡管理",         href: "/m2/audit-trail" },
      { name: "デシジョンフロー", href: "/m2/decision-flow" },
      { name: "例外承認",         href: "/m2/exceptions" },
      { name: "是正措置",         href: "/m2/corrections" },
      { name: "案件管理",         href: "/m2/cases" },
    ],
  },
];

const M2_ADMIN_MENU: NavItem[] = [
  {
    id: "m2-law",
    name: "法令要件\u2192SWRL生成（M2）",
    href: "/m2/law",
    icon: FileText,
    children: [
      { name: "法令ダッシュ",                   href: "/m2/law",              star: true },
      { name: "条文取込",                       href: "/m2/articles" },
      { name: "SWRLルール生成",                 href: "/m2/swrl-workbench",   star: true },
      { name: "法令要件とSWRLルールマッピング", href: "/m2/requirements",     star: true },
      { name: "SWRLルール（I/V）一覧",          href: "/m2/rules",            star: true },
      { name: "パイプライン構造図",             href: "/m2/pipeline" },
      { name: "要件×ルール マトリクス",         href: "/m2/matrix" },
    ],
  },
  {
    id: "m2-ontology",
    name: "オントロジー（M2）",
    href: "/m2/ontology/map",
    icon: Layers,
    children: [
      { name: "マップ一覧",   href: "/m2/ontology/map" },
      { name: "オント管理",   href: "/m2/ontology/management" },
      { name: "FIBOビュー",   href: "/m2/ontology/fibo",   star: true },
      { name: "GraphDB",      href: "/m2/ontology/graph" },
      { name: "OWL差分",      href: "/fibo/diff" },
      { name: "バックアップ", href: "/fibo/backup" },
    ],
  },
  {
    id: "m2-audit",
    name: "監査・影響（M2）",
    href: "/m2/audit",
    icon: ScanSearch,
    children: [
      { name: "監査ログ",       href: "/m2/audit" },
      { name: "監査FIEA",       href: "/audit/fiea" },
      { name: "影響範囲分析",   href: "/audit/impact" },
    ],
  },
  {
    id: "m2-bizops",
    name: "業務オペレーション",
    href: "/customers",
    icon: Briefcase,
    children: [
      { name: "商品リスク設定", href: "/fibo/product-risk", star: true },
      { name: "事前審査",       href: "/customers/pre-screening" },
      { name: "顧客管理",       href: "/customers" },
      { name: "業務オペ",       href: "/customers/ops" },
    ],
  },
];

const M4_MAIN_MENU: NavItem[] = [
  {
    id: "m4-dashboard",
    name: "利益相反管理ダッシュ",
    sub: "M4モニター",
    href: "/m4",
    icon: TrendingUp,
    children: [
      { name: "KPI・モニター", href: "/m4" },
      { name: "業務フロー監視", href: "/flow-monitor" },
    ],
  },
  {
    id: "m4-transactions",
    name: "関連当事者取引",
    href: "/m4/transactions",
    icon: Database,
    children: [
      { name: "取引一覧", href: "/m4/transactions" },
      { name: "取込設定", href: "/m4/pipeline" },
      { name: "データ変換", href: "/m4/matrix" },
    ],
  },
  {
    id: "m4-inference",
    name: "推論実行（M4）",
    href: "/m4/inference",
    icon: BrainCircuit,
    children: [
      { name: "推論コンソール",   href: "/m4/inference",             star: true },
      { name: "推論実行管理",     href: "/m4/inference/management" },
      { name: "検知一覧",         href: "/m4/inference/detections" },
      { name: "XAI推論パス",      href: "/m4/inference/xai",        star: true },
      { name: "推論パス可視化",   href: "/m4/inference/path-vis" },
    ],
  },
  {
    id: "m4-response",
    name: "対応・是正",
    href: "/m4/violations",
    icon: ClipboardList,
    children: [
      { name: "是正一覧",         href: "/m4/violations" },
      { name: "アラート管理",     href: "/m4/alerts" },
      { name: "証跡管理",         href: "/m4/audit-trail" },
      { name: "デシジョンフロー", href: "/m4/decision-flow" },
      { name: "例外承認",         href: "/m4/exceptions" },
      { name: "是正措置",         href: "/m4/corrections" },
      { name: "案件管理",         href: "/m4/cases" },
    ],
  },
];

const M4_ADMIN_MENU: NavItem[] = [
  {
    id: "m4-law",
    name: "法令要件\u2192SWRL生成（M4）",
    href: "/m4/law",
    icon: FileText,
    children: [
      { name: "法令ダッシュ",                   href: "/m4/law",            star: true },
      { name: "条文取込",                       href: "/m4/articles" },
      { name: "SWRLルール生成",                 href: "/swrl-rules/workbench", star: true },
      { name: "法令要件とSWRLルールマッピング", href: "/m4/requirements",   star: true },
      { name: "SWRLルール（I/V）一覧",          href: "/m4/rules",          star: true },
      { name: "パイプライン構造図",             href: "/m4/pipeline" },
      { name: "要件×ルール マトリクス",         href: "/m4/matrix" },
    ],
  },
  {
    id: "m4-ontology",
    name: "オントロジー（M4）",
    href: "/m4/ontology/map",
    icon: Layers,
    children: [
      { name: "マップ一覧",   href: "/m4/ontology/map" },
      { name: "オント管理",   href: "/m4/ontology/management" },
      { name: "FIBOビュー",   href: "/m4/ontology/fibo",   star: true },
      { name: "GraphDB",      href: "/m4/ontology/graph" },
      { name: "OWL差分",      href: "/fibo/diff" },
      { name: "バックアップ", href: "/fibo/backup" },
    ],
  },
  {
    id: "m4-audit",
    name: "監査・影響（M4）",
    href: "/m4/audit",
    icon: ScanSearch,
    children: [
      { name: "監査ログ",     href: "/m4/audit" },
      { name: "監査FIEA",     href: "/audit/fiea" },
      { name: "影響範囲分析", href: "/audit/impact" },
    ],
  },
  {
    id: "m4-bizops",
    name: "業務オペレーション",
    href: "/customers",
    icon: Briefcase,
    children: [
      { name: "商品リスク設定", href: "/fibo/product-risk", star: true },
      { name: "事前審査",       href: "/customers/pre-screening" },
      { name: "顧客管理",       href: "/customers" },
      { name: "業務オペ",       href: "/customers/ops" },
    ],
  },
];

const M3_MAIN_MENU: NavItem[] = [
  {
    id: "m3-dashboard",
    name: "広告規制ダッシュ",
    sub: "M3モニター",
    href: "/m3",
    icon: TrendingUp,
    children: [
      { name: "KPI・モニター", href: "/m3" },
      { name: "業務フロー監視", href: "/flow-monitor" },
    ],
  },
  {
    id: "m3-advertisements",
    name: "広告管理",
    href: "/m3/advertisements",
    icon: Database,
    children: [
      { name: "広告一覧", href: "/m3/advertisements" },
      { name: "取込設定", href: "/m3/pipeline" },
      { name: "データ変換", href: "/m3/matrix" },
    ],
  },
  {
    id: "m3-inference",
    name: "推論実行（M3）",
    href: "/m3/inference",
    icon: BrainCircuit,
    children: [
      { name: "推論コンソール",   href: "/m3/inference",             star: true },
      { name: "推論実行管理",     href: "/m3/inference/management" },
      { name: "検知一覧",         href: "/m3/inference/detections" },
      { name: "XAI推論パス",      href: "/m3/inference/xai",        star: true },
      { name: "推論パス可視化",   href: "/m3/inference/path-vis" },
    ],
  },
  {
    id: "m3-response",
    name: "対応・是正",
    href: "/m3/violations",
    icon: ClipboardList,
    children: [
      { name: "是正一覧",         href: "/m3/violations" },
      { name: "アラート管理",     href: "/m3/alerts" },
      { name: "証跡管理",         href: "/m3/audit-trail" },
      { name: "デシジョンフロー", href: "/m3/decision-flow" },
      { name: "例外承認",         href: "/m3/exceptions" },
      { name: "是正措置",         href: "/m3/corrections" },
      { name: "案件管理",         href: "/m3/cases" },
    ],
  },
];

const M3_ADMIN_MENU: NavItem[] = [
  {
    id: "m3-law",
    name: "法令要件\u2192SWRL生成（M3）",
    href: "/m3/law",
    icon: FileText,
    children: [
      { name: "法令ダッシュ",                   href: "/m3/law",               star: true },
      { name: "条文取込",                       href: "/m3/articles" },
      { name: "SWRLルール生成",                 href: "/swrl-rules/workbench", star: true },
      { name: "法令要件とSWRLルールマッピング", href: "/m3/requirements",      star: true },
      { name: "SWRLルール（I/V）一覧",          href: "/m3/rules",             star: true },
      { name: "パイプライン構造図",             href: "/m3/pipeline" },
      { name: "要件×ルール マトリクス",         href: "/m3/matrix" },
    ],
  },
  {
    id: "m3-ontology",
    name: "オントロジー（M3）",
    href: "/m3/ontology/map",
    icon: Layers,
    children: [
      { name: "マップ一覧",   href: "/m3/ontology/map" },
      { name: "オント管理",   href: "/m3/ontology/management" },
      { name: "FIBOビュー",   href: "/m3/ontology/fibo",   star: true },
      { name: "GraphDB",      href: "/m3/ontology/graph" },
      { name: "OWL差分",      href: "/fibo/diff" },
      { name: "バックアップ", href: "/fibo/backup" },
    ],
  },
  {
    id: "m3-audit",
    name: "監査・影響（M3）",
    href: "/m3/audit",
    icon: ScanSearch,
    children: [
      { name: "監査ログ",     href: "/m3/audit" },
      { name: "監査FIEA",     href: "/audit/fiea" },
      { name: "影響範囲分析", href: "/audit/impact" },
    ],
  },
  {
    id: "m3-bizops",
    name: "業務オペレーション",
    href: "/customers",
    icon: Briefcase,
    children: [
      { name: "商品リスク設定", href: "/fibo/product-risk", star: true },
      { name: "事前審査",       href: "/customers/pre-screening" },
      { name: "顧客管理",       href: "/customers" },
      { name: "業務オペ",       href: "/customers/ops" },
    ],
  },
];

const B1_MAIN_MENU: NavItem[] = [
  {
    id: "b1-dashboard",
    name: "デリバ適合性ダッシュ",
    sub: "B1モニター",
    href: "/b1",
    icon: TrendingUp,
    children: [
      { name: "KPI・モニター", href: "/b1" },
    ],
  },
  {
    id: "b1-ingest",
    name: "データ取込（B1）",
    href: "/b1/ingest",
    icon: Database,
    children: [
      { name: "取込一覧",   href: "/b1/ingest" },
      { name: "取込設定",   href: "/b1/ingest/settings" },
      { name: "データ変換", href: "/b1/ingest/transform" },
    ],
  },
  {
    id: "b1-response",
    name: "対応・是正（B1）",
    href: "/b1/violations",
    icon: ClipboardList,
    children: [
      { name: "是正一覧",       href: "/b1/corrections" },
      { name: "アラート管理",   href: "/b1/alerts" },
      { name: "証跡管理",       href: "/b1/audit-trail" },
      { name: "デシジョンフロー",       href: "/b1/decision-flow-overview" },
      { name: "適合性チェックシート", href: "/b1/decision-flow" },
      { name: "適合性チェックシート（通貨OP）", href: "/b1/decision-flow-op" },
      { name: "例外承認",       href: "/b1/exceptions" },
      { name: "是正措置",       href: "/b1/measures" },
      { name: "案件管理",       href: "/b1/cases" },
    ],
  },
];

const B1_ADMIN_MENU: NavItem[] = [
  {
    id: "b1-ops",
    name: "業務オペレーション",
    href: "/b1/customers",
    icon: Users,
    children: [
      { name: "法人顧客一覧",   href: "/b1/customers" },
      { name: "法人顧客登録",   href: "/b1/customers/new" },
    ],
  },
  {
    id: "b1-law",
    name: "法令要件→SWRL生成（B1）",
    href: "/b1/law",
    icon: FileText,
    children: [
      { name: "法令ダッシュ",                   href: "/b1/law",              star: true },
      { name: "条文取込",                       href: "/b1/articles" },
      { name: "SWRLルール生成",                 href: "/b1/swrl-workbench",   star: true },
      { name: "法令要件とSWRLルールマッピング", href: "/b1/requirements",     star: true },
      { name: "SWRLルール（I/V）一覧",          href: "/b1/rules",            star: true },
      { name: "パイプライン構造図",             href: "/b1/pipeline" },
      { name: "要件×ルール マトリクス",         href: "/b1/matrix" },
    ],
  },
  {
    id: "b1-ontology",
    name: "オントロジー（B1）",
    href: "/b1/ontology",
    icon: Layers,
    children: [
      { name: "FIBO+拡張ビュー", href: "/b1/ontology",            star: true },
      { name: "マップ一覧",       href: "/b1/ontology/map" },
      { name: "オント管理",       href: "/b1/ontology/management" },
      { name: "GraphDB",          href: "/b1/ontology/graph" },
      { name: "OWL差分",          href: "/b1/ontology/diff" },
    ],
  },
];

const MAIN_MENU: NavItem[] = [
  {
    id: "dashboard",
    name: "取引処理ダッシュ",
    sub: "取引モニター",
    href: "/",
    icon: TrendingUp,
    children: [
      { name: "KPI・モニター", href: "/" },
      { name: "取引フロー監視", href: "/flow-monitor", page: "P6" },
    ],
  },
  {
    id: "ingest",
    name: "データ取込",
    href: "/solicitations",
    icon: Database,
    badgeKey: "totalSolicitations",
    children: [
      { name: "取込一覧", href: "/solicitations" },
      { name: "取込設定", href: "/solicitations/settings", page: "P28" },
      { name: "データ変換", href: "/solicitations/transform", page: "P29" },
    ],
  },
  {
    id: "inference",
    name: "推論実行",
    href: "/inference",
    icon: BrainCircuit,
    badgeKey: "pendingViolations",
    children: [
      { name: "推論コンソール", href: "/inference", page: "P31", star: true },
      { name: "推論実行管理", href: "/inference/management", page: "P30" },
      { name: "検知一覧", href: "/inference/detections", page: "P32" },
      { name: "XAI推論パス", href: "/inference/xai", page: "P34", star: true },
      { name: "推論パス可視化", href: "/inference/path-vis", page: "P34B" },
    ],
  },
  {
    id: "response",
    name: "対応・是正",
    href: "/violations",
    icon: ClipboardList,
    badgeKey: "pendingViolations",
    children: [
      { name: "是正一覧", href: "/violations" },
      { name: "アラート管理", href: "/alerts", page: "P35", star: true },
      { name: "証跡管理", href: "/violations/audit-trail", page: "P36" },
      { name: "デシジョンフロー", href: "/violations/decision-flow" },
      { name: "例外承認", href: "/violations/exceptions", page: "P37" },
      { name: "是正措置", href: "/violations/corrections", page: "P38" },
      { name: "案件管理", href: "/violations/cases", page: "P39" },
    ],
  },
];

const ADMIN_MENU: NavItem[] = [
  {
    id: "law",
    name: "法令要件\u2192SWRL生成",
    href: "/law",
    icon: FileText,
    children: [
      { name: "法令ダッシュ", href: "/law", page: "P8", star: true },
      { name: "条文取込", href: "/articles", page: "P9" },
      { name: "FIBO分類（条文×要件）", href: "/articles/requirements", page: "P10", star: true },
      { name: "SWRLルール生成", href: "/swrl-rules/workbench", page: "BR-03B", star: true },
      { name: "法令要件とSWRLルールマッピング", href: "/requirements", page: "P11", star: true },
      { name: "SWRLルール（I/V）一覧", href: "/swrl-rules", page: "P14", star: true },
      { name: "パイプライン構造図", href: "/swrl-rules/pipeline", page: "P15" },
      { name: "要件×ルール マトリクス", href: "/swrl-rules/matrix", page: "P15B" },
    ],
  },
  {
    id: "ontology",
    name: "オントロジー",
    href: "/fibo",
    icon: Layers,
    children: [
      { name: "マップ一覧", href: "/fibo/map", page: "P21" },
      { name: "オント管理", href: "/fibo/management", page: "P23" },
      { name: "FIBOビュー", href: "/fibo", page: "P25", star: true },
      { name: "GraphDB", href: "/graph", page: "P26" },
      { name: "OWL差分", href: "/fibo/diff", page: "P27" },
      { name: "バックアップ", href: "/fibo/backup", page: "P28b" },
    ],
  },
  {
    id: "audit",
    name: "監査・影響",
    href: "/audit",
    icon: ScanSearch,
    badgeKey: "openAlerts",
    children: [
      { name: "監査ログ", href: "/audit", page: "P40" },
      { name: "監査FIEA", href: "/audit/fiea", page: "P41" },
      { name: "影響範囲分析", href: "/audit/impact", page: "P42" },
    ],
  },
  {
    id: "bizops",
    name: "業務オペレーション",
    href: "/customers",
    icon: Briefcase,
    badgeKey: "totalCustomers",
    children: [
      { name: "商品リスク設定", href: "/fibo/product-risk", page: "P43", star: true },
      { name: "事前審査", href: "/customers/pre-screening", page: "P44" },
      { name: "顧客管理", href: "/customers", page: "P45" },
      { name: "業務オペ", href: "/customers/ops", page: "P46" },
    ],
  },
];

const PAGE_NAMES: Record<string, string> = {
  "/": "取引処理ダッシュボード",
  "/flow-monitor": "取引フロー監視",
  "/solicitations": "データ取込",
  "/solicitations/new": "勧誘記録 新規登録",
  "/solicitations/settings": "取込設定",
  "/solicitations/transform": "データ変換",
  "/inference": "推論コンソール",
  "/inference/management": "推論実行管理",
  "/inference/detections": "検知一覧",
  "/inference/xai": "XAI推論パス",
  "/violations": "対応・是正",
  "/alerts": "アラート管理",
  "/violations/audit-trail": "証跡管理",
  "/violations/decision-flow": "デシジョンフロー",
  "/m2/decision-flow": "デシジョンフロー（M2）",
  "/m3/decision-flow": "デシジョンフロー（M3）",
  "/m4/decision-flow": "デシジョンフロー（M4）",
  "/b1": "B1 OTCデリバ適合性ダッシュボード",
  "/b1/ingest":           "OTCデリバ取引データ取込（B1）",
  "/b1/ingest/settings":  "取込設定（B1）",
  "/b1/ingest/transform": "データ変換（B1）",
  "/b1/violations": "B1 違反一覧（V-B1-11〜V-B1-16 + V-B1-OPT）",
  "/b1/decision-flow-overview": "デシジョンフロー（B1: OTCデリバ適合性）",
  "/b1/decision-flow": "適合性チェックシート（B1: OTCデリバ適合性）",
  "/b1/decision-flow-op": "適合性チェックシート（通貨OP）",
  "/b1/rules": "B1 SWRLルール一覧",
  "/b1/law":            "法令ダッシュボード（B1）",
  "/b1/articles":      "条文取込（B1）",
  "/b1/requirements":  "法令要件とSWRLルールマッピング（B1）",
  "/b1/swrl-workbench": "SWRLルール生成（B1）",
  "/b1/pipeline":      "パイプライン構造図（B1）",
  "/b1/matrix":              "要件×ルール マトリクス（B1）",
  "/b1/ontology/map":        "マップ一覧（B1）",
  "/b1/ontology/management": "オント管理（B1）",
  "/b1/ontology/graph":      "GraphDB（B1）",
  "/b1/ontology/diff":       "OWL差分（B1）",
  "/violations/exceptions": "例外承認",
  "/violations/corrections": "是正措置",
  "/violations/cases": "案件管理",
  "/law": "法令ダッシュボード",
  "/articles": "条文取込",
  "/requirements": "FIBO明細",
  "/swrl-rules": "SWRL変換",
  "/fibo": "FIBOビュー",
  "/fibo/map": "マップ一覧",
  "/fibo/management": "オント管理",
  "/fibo/product-risk": "商品リスクレベル設定",
  "/fibo/diff": "OWL差分",
  "/fibo/backup": "バックアップ",
  "/graph": "GraphDB",
  "/audit": "監査ログ",
  "/audit/fiea": "監査FIEA",
  "/audit/impact": "影響範囲分析",
  "/customers": "顧客管理",
  "/customers/pre-screening": "事前審査",
  "/customers/ops": "業務オペ",
  "/instruments": "商品登録",
  "/inference/path-vis": "推論パス可視化",
  "/manual": "操作マニュアル",
  "/design": "基本設計書",
  "/screen-flow": "画面遷移図",
  "/m2": "説明義務ダッシュボード",
  "/m2/explanations": "説明記録一覧",
  "/m2/violations":      "説明義務違反一覧（V-M2-01〜V-M2-12）",
  "/m2/swrl-workbench":  "SWRLルール生成（M2）",
  "/m2/rules":           "SWRLルール（I/V）一覧（M2）",
  "/m2/audit": "第40条の2 監査レポート",
  "/m2/law": "法令ダッシュボード（M2）",
  "/m2/articles": "条文取込（M2）",
  "/m2/requirements": "法令要件とSWRLルールマッピング（M2）",
  "/m2/pipeline": "パイプライン構造図（M2）",
  "/m2/matrix": "要件×ルール マトリクス（M2）",
  "/m2/inference": "推論コンソール（M2）",
  "/m2/inference/management": "推論実行管理（M2）",
  "/m2/inference/detections": "検知一覧（M2）",
  "/m2/inference/xai": "XAI推論パス（M2）",
  "/m2/inference/path-vis": "推論パス可視化（M2）",
  "/m2/ontology/map":        "オントロジー マップ一覧（M2）",
  "/m2/ontology/management": "オント管理（M2）",
  "/m2/ontology/fibo":       "FIBOビュー（M2）",
  "/m2/ontology/graph":      "GraphDB（M2）",
  "/m2/alerts":      "アラート管理（M2）",
  "/m2/audit-trail": "証跡管理（M2）",
  "/m2/exceptions":  "例外承認（M2）",
  "/m2/corrections": "是正措置（M2）",
  "/m2/cases":       "案件管理（M2）",
  // M4 利益相反管理
  "/m4":                     "利益相反管理ダッシュボード（M4）",
  "/m4/transactions":        "関連当事者取引一覧",
  "/m4/violations":          "利益相反違反一覧（V-M4-01〜V-M4-12）",
  "/m4/rules":               "SWRLルール詳細（M4）",
  "/m4/audit":               "第36条の2 監査レポート",
  "/m4/law":                 "法令ダッシュボード（M4）",
  "/m4/articles":            "条文取込（M4）",
  "/m4/requirements":        "法令要件とSWRLルールマッピング（M4）",
  "/m4/pipeline":            "パイプライン構造図（M4）",
  "/m4/matrix":              "要件×ルール マトリクス（M4）",
  "/m4/inference":           "推論コンソール（M4）",
  "/m4/inference/management":"推論実行管理（M4）",
  "/m4/inference/detections":"検知一覧（M4）",
  "/m4/inference/xai":       "XAI推論パス（M4）",
  "/m4/inference/path-vis":  "推論パス可視化（M4）",
  "/m4/ontology/map":        "オントロジー マップ一覧（M4）",
  "/m4/ontology/management": "オント管理（M4）",
  "/m4/ontology/fibo":       "FIBOビュー（M4）",
  "/m4/ontology/graph":      "GraphDB（M4）",
  "/m4/alerts":              "アラート管理（M4）",
  "/m4/audit-trail":         "証跡管理（M4）",
  "/m4/exceptions":          "例外承認（M4）",
  "/m4/corrections":         "是正措置（M4）",
  "/m4/cases":               "案件管理（M4）",
  // M3 広告規制
  "/m3":                     "広告規制ダッシュボード（M3）",
  "/m3/advertisements":      "広告一覧",
  "/m3/violations":          "広告規制違反一覧（V-M3-01〜V-M3-12）",
  "/m3/rules":               "SWRLルール詳細（M3）",
  "/m3/audit":               "第37条 監査レポート",
  "/m3/law":                 "法令ダッシュボード（M3）",
  "/m3/articles":            "条文取込（M3）",
  "/m3/requirements":        "法令要件とSWRLルールマッピング（M3）",
  "/m3/pipeline":            "パイプライン構造図（M3）",
  "/m3/matrix":              "要件×ルール マトリクス（M3）",
  "/m3/inference":           "推論コンソール（M3）",
  "/m3/inference/management":"推論実行管理（M3）",
  "/m3/inference/detections":"検知一覧（M3）",
  "/m3/inference/xai":       "XAI推論パス（M3）",
  "/m3/inference/path-vis":  "推論パス可視化（M3）",
  "/m3/ontology/map":        "オントロジー マップ一覧（M3）",
  "/m3/ontology/management": "オント管理（M3）",
  "/m3/ontology/fibo":       "FIBOビュー（M3）",
  "/m3/ontology/graph":      "GraphDB（M3）",
  "/m3/alerts":              "アラート管理（M3）",
  "/m3/audit-trail":         "証跡管理（M3）",
  "/m3/exceptions":          "例外承認（M3）",
  "/m3/corrections":         "是正措置（M3）",
  "/m3/cases":               "案件管理（M3）",
};

function isChildActive(href: string, location: string): boolean {
  if (href === "/") return location === "/";
  return location === href || location.startsWith(href + "/");
}

function isSectionActive(item: NavItem, location: string): boolean {
  if (isChildActive(item.href, location)) return true;
  if (item.children) {
    return item.children.some((c) => isChildActive(c.href, location));
  }
  return false;
}

function getMenus(activeM: string) {
  if (activeM === "M2") return { main: M2_MAIN_MENU, admin: M2_ADMIN_MENU };
  if (activeM === "M3") return { main: M3_MAIN_MENU, admin: M3_ADMIN_MENU };
  if (activeM === "M4") return { main: M4_MAIN_MENU, admin: M4_ADMIN_MENU };
  if (activeM === "B1") return { main: B1_MAIN_MENU, admin: B1_ADMIN_MENU };
  return { main: MAIN_MENU, admin: ADMIN_MENU };
}

function getInitialExpanded(location: string): Set<string> {
  const expanded = new Set<string>();
  const activeM = getActiveM(location);
  const { main, admin } = getMenus(activeM);
  for (const item of [...main, ...admin]) {
    if (isSectionActive(item, location)) expanded.add(item.id);
  }
  return expanded;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { data: dashboard } = useGetDashboard();
  const activeM = getActiveM(location);
  const activeMeta = activeM.startsWith("B") ? B_META[activeM] : M_META[activeM];

  const [expandedSections, setExpandedSections] = useState<Set<string>>(() =>
    getInitialExpanded(location)
  );

  // ── サイドバーのスクロール位置を保持 ──────────────────────────────────────
  const navRef = useRef<HTMLDivElement>(null);
  const savedScrollTop = useRef<number>(0);

  // スクロールのたびに位置を記録
  const handleNavScroll = () => {
    if (navRef.current) {
      savedScrollTop.current = navRef.current.scrollTop;
    }
  };

  // ルート変更後、記録済みの位置を復元（レンダリング完了後に実行）
  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    // requestAnimationFrame で DOM 描画完了後に復元
    const raf = requestAnimationFrame(() => {
      el.scrollTop = savedScrollTop.current;
    });
    return () => cancelAnimationFrame(raf);
  }, [location]);

  useEffect(() => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      const { main, admin } = getMenus(activeM);
      for (const item of [...main, ...admin]) {
        if (isSectionActive(item, location)) next.add(item.id);
      }
      return next;
    });
  }, [location, activeM]);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getBadge = (key?: string): number | null => {
    if (!key || !dashboard) return null;
    return (dashboard as Record<string, number>)[key] ?? null;
  };

  const getPageName = () => {
    if (PAGE_NAMES[location]) return PAGE_NAMES[location];
    const sorted = Object.entries(PAGE_NAMES)
      .filter(([p]) => p !== "/")
      .sort((a, b) => b[0].length - a[0].length);
    for (const [path, name] of sorted) {
      if (location.startsWith(path)) return name;
    }
    return "";
  };

  const SectionItem = ({ item }: { item: NavItem }) => {
    const active = isSectionActive(item, location);
    const open = expandedSections.has(item.id);
    const badge = getBadge(item.badgeKey);

    return (
      <div>
        {/* Header row */}
        <div
          className={cn(
            "flex items-center rounded-lg border group transition-all duration-100",
            active
              ? "bg-blue-50 border-blue-200"
              : "border-transparent hover:bg-slate-50"
          )}
        >
          {/* Navigate zone */}
          <Link href={item.href} className="flex items-center gap-2.5 flex-1 px-2.5 py-2 cursor-pointer min-w-0">
            <item.icon
              className={cn(
                "flex-shrink-0 h-4 w-4",
                active ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
              )}
            />
            <span
              className={cn(
                "flex-1 text-[12.5px] font-medium leading-tight truncate",
                active ? "text-blue-700" : "text-slate-600"
              )}
            >
              {item.name}
            </span>
            {badge != null && badge > 0 && !open && (
              <span className="min-w-[18px] h-[18px] rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center px-1 flex-shrink-0">
                {badge > 99 ? "99+" : badge}
              </span>
            )}
          </Link>
          {/* Toggle chevron */}
          {item.children && (
            <button
              onClick={(e) => { e.preventDefault(); toggleSection(item.id); }}
              className={cn(
                "px-1.5 py-2 flex-shrink-0 rounded-r-lg",
                active ? "text-blue-400 hover:text-blue-600" : "text-slate-300 hover:text-slate-500"
              )}
            >
              <ChevronDown
                className={cn("w-3 h-3 transition-transform duration-200", open && "rotate-180")}
              />
            </button>
          )}
        </div>

        {/* Sub-items */}
        {item.children && open && (
          <div className="ml-[22px] mt-0.5 mb-1 pl-2.5 border-l-2 border-slate-100 space-y-0.5">
            {item.children.map((child) => {
              const childActive = isChildActive(child.href, location);
              return (
                <Link key={child.href} href={child.href}>
                  <div
                    className={cn(
                      "flex items-center gap-1.5 px-2 py-1.5 rounded cursor-pointer text-[11.5px] transition-colors",
                      childActive
                        ? "bg-blue-50 text-blue-700 font-medium"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <span className="flex-1">{child.name}</span>
                    {child.page && (
                      <span className="text-[9px] text-slate-300 font-mono flex-shrink-0">
                        {child.page}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-800">
      {/* Sidebar */}
      <div className="w-[230px] flex-shrink-0 flex flex-col bg-white border-r border-slate-200 h-full shadow-sm">

        {/* Logo */}
        <div className="px-4 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-200">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-slate-800 text-[13px] tracking-tight leading-tight">
                金商法ナレッジDB
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                FIBO × SWRL Console
              </div>
            </div>
          </div>
        </div>

        {/* M Regulation Category */}
        <div className="px-3 py-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5 mb-2">
            <Shield className="w-3 h-3 text-slate-400" />
            <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
              M規制カテゴリ
            </span>
          </div>
          <div
            className="h-7 rounded-md mb-2 flex items-center justify-center text-xs font-semibold text-white shadow-sm"
            style={{ background: "linear-gradient(to right, #f97316, #a855f7)" }}
          >
            M1〜M8 全規制対応
          </div>
          <div className="grid grid-cols-4 gap-1">
            {M_CATEGORIES.map((m) => {
              const meta = M_META[m];
              const isActive = m === activeM;
              const isClickable = meta.active;
              if (isClickable) {
                return (
                  <Link key={m} href={meta.href}>
                    <div
                      className={cn(
                        "h-7 rounded text-[11px] font-semibold flex items-center justify-center border cursor-pointer transition-all",
                        isActive
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
                      )}
                    >
                      {m}
                    </div>
                  </Link>
                );
              }
              return (
                <div
                  key={m}
                  className="h-7 rounded text-[11px] font-semibold flex items-center justify-center border bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed"
                  title="準備中"
                >
                  {m}
                </div>
              );
            })}
          </div>
        </div>

        {/* B Regulation Category */}
        <div className="px-3 py-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5 mb-2">
            <Layers className="w-3 h-3 text-violet-400" />
            <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
              B規則カテゴリ
            </span>
          </div>
          <div
            className="h-7 rounded-md mb-2 flex items-center justify-center text-xs font-semibold text-white shadow-sm"
            style={{ background: "linear-gradient(to right, #7c3aed, #2563eb)" }}
          >
            B1〜B4 デリバ特則対応
          </div>
          <div className="grid grid-cols-4 gap-1">
            {B_CATEGORIES.map((b) => {
              const meta = B_META[b];
              const isActive = b === activeM;
              const isClickable = meta.active;
              if (isClickable) {
                return (
                  <Link key={b} href={meta.href}>
                    <div
                      className={cn(
                        "h-7 rounded text-[11px] font-semibold flex items-center justify-center border cursor-pointer transition-all",
                        isActive
                          ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                          : "bg-violet-50 text-violet-600 border-violet-200 hover:bg-violet-100"
                      )}
                    >
                      {b}
                    </div>
                  </Link>
                );
              }
              return (
                <div
                  key={b}
                  className="h-7 rounded text-[11px] font-semibold flex items-center justify-center border bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed"
                  title="準備中"
                >
                  {b}
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <div ref={navRef} onScroll={handleNavScroll} className="flex-1 overflow-y-auto py-2 px-2 space-y-3">
          {/* Main menu */}
          <div>
            <div className="px-2 mb-1.5">
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
                メインメニュー
              </span>
            </div>
            <div className="space-y-0.5">
              {getMenus(activeM).main.map((item) => (
                <SectionItem key={item.id} item={item} />
              ))}
            </div>
          </div>

          {/* Admin menu */}
          <div>
            <div className="px-2 mb-1.5">
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
                管理者メニュー
              </span>
            </div>
            <div className="space-y-0.5">
              {getMenus(activeM).admin.map((item) => (
                <SectionItem key={item.id} item={item} />
              ))}
            </div>
            {(activeM === "M2" || activeM === "M3") && (
              <div className="mx-2 mt-2 px-2.5 py-1.5 rounded-md bg-blue-50 border border-blue-200 flex items-center gap-1.5">
                <span className="text-[9px] leading-tight text-blue-600 font-semibold">
                  オントロジーはM1共通
                </span>
              </div>
            )}
          </div>

          {/* Docs: Manual + Design + Screen Flow */}
          <div className="pt-1 space-y-0.5">
            {[
              { href: "/manual", label: "操作マニュアル", badge: "v1.0" },
              { href: "/design", label: "基本設計書", badge: "v1.0" },
              { href: "/screen-flow", label: "画面遷移図", badge: "v1.0" },
            ].map((doc) => (
              <div key={doc.href}>
                <Link href={doc.href}>
                  <div
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-2 rounded-lg border transition-all",
                      location === doc.href
                        ? "bg-blue-50 border-blue-200"
                        : "border-transparent hover:bg-slate-50"
                    )}
                  >
                    <BookOpen
                      className={cn(
                        "flex-shrink-0 h-4 w-4",
                        location === doc.href ? "text-blue-600" : "text-slate-400"
                      )}
                    />
                    <span
                      className={cn(
                        "text-[12.5px] font-medium leading-tight",
                        location === doc.href ? "text-blue-700" : "text-slate-600"
                      )}
                    >
                      {doc.label}
                    </span>
                    <span className="ml-auto text-[9px] font-mono text-slate-300">{doc.badge}</span>
                  </div>
                </Link>
                {doc.href === "/screen-flow" && (
                  <Link href="/screen-flow?tab=decision">
                    <div
                      className={cn(
                        "flex items-center gap-2 pl-7 pr-2.5 py-1.5 rounded-lg border transition-all ml-1",
                        location === "/screen-flow" && typeof window !== "undefined" && window.location.search.includes("tab=decision")
                          ? "bg-blue-50 border-blue-200"
                          : "border-transparent hover:bg-slate-50"
                      )}
                    >
                      <span className="text-[10px] text-slate-400">└</span>
                      <span className="text-[12px] text-slate-500 hover:text-slate-700">デシジョンフロー</span>
                    </div>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom: Neo4j status */}
        <div className="p-3 border-t border-slate-100 flex items-center gap-2.5 bg-slate-50">
          <DbIcon className="w-4 h-4 text-blue-500" />
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-[11px] font-medium text-slate-700">Neo4j 接続済</span>
            <span className="text-[9px] text-slate-400 truncate">bolt://localhost:7687</span>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Header */}
        <header className="h-12 border-b border-slate-200 bg-white flex items-center px-6 justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{activeMeta.label}</span>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-sm font-semibold text-slate-700">{getPageName()}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-[10px] px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md border border-blue-200 font-mono font-semibold">
              {activeMeta.article}
            </div>
          </div>
        </header>

        {/* Main scrollable area */}
        <main className="flex-1 overflow-y-auto bg-slate-100 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

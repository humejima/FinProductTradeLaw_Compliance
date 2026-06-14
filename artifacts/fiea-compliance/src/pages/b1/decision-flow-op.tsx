import { useState, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  ChevronDown, ChevronRight, Database, Building2, User,
  CheckCircle2, XCircle, AlertTriangle, HelpCircle, FileDown,
  Shield, Loader2,
} from "lucide-react";

// ── 顧客マスタ型 ──────────────────────────────────────────────────────────────

interface CorporateCustomer {
  id: string; corporateId: string; companyName: string;
  industry: string; capital: string; employees: number; hq: string;
  rank: "A" | "B" | "C"; isProfessional: boolean; isHedgePurpose: boolean;
  derivativeExp: "ExpNone" | "ExpLow" | "ExpMedium" | "ExpHigh";
  riskTolBand: string; creditLineApproved: boolean; latestProduct: string;
  suitabilityProfile: { hedgePurposeVerified: boolean; solicitationConsentDate: string | null; consentStatus: "confirmed" | "pending" | "refused" };
  violations: number; status: "ok" | "warning" | "alert";
}

// ── OPプロファイル ──────────────────────────────────────────────────────────

interface OPProfile {
  id: string; name: string; latestProduct: string; derivativeExp: string;
  isProfessional: boolean; isHedgePurpose: boolean; hedgePurposeVerified: boolean;
  consentStatus: "confirmed" | "pending" | "refused";
  capital?: string; rank?: "A" | "B" | "C"; employees?: number; creditLineApproved?: boolean;
  firedV: Set<string>; firedI: Set<string>;
}

function deriveOPProfile(c: CorporateCustomer): OPProfile {
  const firedV = new Set<string>();
  const firedI = new Set<string>();
  if (c.isProfessional) firedI.add("I-B1-09");
  if (c.isHedgePurpose && c.suitabilityProfile.hedgePurposeVerified) firedI.add("I-B1-08");
  if (c.suitabilityProfile.consentStatus === "refused") firedV.add("V-B1-11");
  if (c.suitabilityProfile.consentStatus === "refused" && !c.isHedgePurpose && !c.isProfessional) firedV.add("V-B1-12");
  if (!c.isProfessional && c.latestProduct.includes("オプション") && c.derivativeExp === "ExpNone") firedV.add("V-B1-13");
  return {
    id: c.corporateId, name: c.companyName, latestProduct: c.latestProduct,
    derivativeExp: c.derivativeExp, isProfessional: c.isProfessional,
    isHedgePurpose: c.isHedgePurpose, hedgePurposeVerified: c.suitabilityProfile.hedgePurposeVerified,
    consentStatus: c.suitabilityProfile.consentStatus, capital: c.capital,
    rank: c.rank, employees: c.employees, creditLineApproved: c.creditLineApproved,
    firedV, firedI,
  };
}

// ── 型定義 ────────────────────────────────────────────────────────────────────

type ItemStatus = "ok" | "violation" | "warning" | "manual" | "registered" | "na";

interface OPItem {
  id: string; name: string; description: string; required: boolean;
  vRules?: string[]; iRules?: string[];
  registryValue?: (p: OPProfile) => string | undefined;
  autoStatus?: (p: OPProfile) => ItemStatus;
}
interface OPSection { id: string; title: string; color: string; bg: string; items: OPItem[] }

// ── ラベル定義 ────────────────────────────────────────────────────────────────

const DERIV_EXP_LABELS: Record<string, string> = {
  ExpNone: "経験なし", ExpLow: "低（1〜3件）", ExpMedium: "中（4〜9件）", ExpHigh: "高（10件以上）",
};
const CONSENT_LABELS: Record<string, string> = {
  confirmed: "同意確認済", pending: "確認待ち", refused: "拒否",
};

// ── セクション定義 ────────────────────────────────────────────────────────────

const SECTIONS_OP: OPSection[] = [
  {
    id: "op-product", title: "通貨OP商品条件",
    color: "text-blue-700", bg: "bg-blue-50",
    items: [
      { id: "currency-pair", name: "通貨ペア", description: "例：USD/JPY。", required: true,
        registryValue: (p) => p.latestProduct.includes("USD") ? "USD/JPY" : undefined },
      { id: "option-type", name: "オプション種別", description: "コール／プット／バリア等。", required: true },
      { id: "notional", name: "通貨OP想定元本", description: "通貨オプションの想定元本金額。", required: true },
      { id: "notional-ccy", name: "通貨OP想定元本通貨", description: "通貨コード（例：USD）。", required: true },
      { id: "strike", name: "権利行使価格", description: "ストライク（例：USD/JPY 150.00）。", required: true },
      { id: "maturity", name: "満期日", description: "通貨オプションの満期日。", required: true },
      { id: "exercise-period", name: "行使期間", description: "行使期間又は行使可能期間。", required: false },
      { id: "premium-amt", name: "プレミアム金額", description: "プレミアム金額。", required: true },
      { id: "premium-ccy", name: "プレミアム通貨", description: "プレミアム支払通貨。", required: true },
      { id: "premium-cond", name: "プレミアム支払条件", description: "前払／後払等の支払条件。", required: true },
    ],
  },
  {
    id: "op-solicitation", title: "通貨OP勧誘規制",
    color: "text-orange-700", bg: "bg-orange-50",
    items: [
      { id: "op-prior-request", name: "OP事前要請有無", description: "顧客から事前勧誘要請があったか。", required: true },
      { id: "op-no-unsolicited", name: "OP不招請勧誘非該当確認",
        description: "不招請勧誘に該当しないか。V-B1-12 発火で違反。",
        required: true, vRules: ["V-B1-12"],
        autoStatus: (p) => p.firedV.has("V-B1-12") ? "violation" : "ok" },
      { id: "op-hedge-purpose", name: "法人ヘッジ目的確認",
        description: "法人の為替ヘッジ目的に該当するか。I-B1-08 発火で除外適用。",
        required: true, iRules: ["I-B1-08"],
        registryValue: (p) => p.isHedgePurpose ? "ヘッジ目的あり" : "ヘッジ目的なし",
        autoStatus: (p) => p.firedI.has("I-B1-08") ? "ok" : "na" },
      { id: "op-professional", name: "特定投資家該当性_OP",
        description: "通貨OPに関する特定投資家該当性。I-B1-09 発火で適用除外。",
        required: true, iRules: ["I-B1-09"],
        registryValue: (p) => p.isProfessional ? "該当" : "非該当",
        autoStatus: (p) => p.isProfessional ? "ok" : "na" },
      { id: "op-consent", name: "OP勧誘受託意思確認済",
        description: "通貨OP勧誘の受託意思を確認済か。",
        required: true,
        registryValue: (p) => CONSENT_LABELS[p.consentStatus] ?? p.consentStatus,
        autoStatus: (p) => p.consentStatus === "confirmed" ? "ok" : p.consentStatus === "refused" ? "violation" : "warning" },
      { id: "op-no-resumption", name: "OP再勧誘禁止違反有無",
        description: "拒絶後に再勧誘していないか。V-B1-11 発火で違反。",
        required: true, vRules: ["V-B1-11"],
        autoStatus: (p) => p.firedV.has("V-B1-11") ? "violation" : "ok" },
    ],
  },
  {
    id: "op-disclosure", title: "通貨OP説明義務",
    color: "text-emerald-700", bg: "bg-emerald-50",
    items: [
      { id: "doc-delivered", name: "OP交付書面交付済", description: "通貨OP用契約締結前交付書面を交付済か。", required: true },
      { id: "doc-date", name: "OP交付書面交付日", description: "交付日。", required: true },
      { id: "explain-product", name: "OP商品特性説明実施", description: "通貨OPの権利性・非線形損益等を説明したか。", required: true },
      { id: "explain-fx", name: "OP為替感応度説明実施", description: "為替水準と損益の関係を説明したか。", required: true },
      { id: "explain-premium", name: "OPプレミアム説明実施", description: "プレミアムの意味・支払時点等を説明したか。", required: true },
      { id: "explain-barrier", name: "OPバリア条件説明実施", description: "ノックイン・ノックアウト条件を説明したか。", required: false },
      { id: "explain-simulation", name: "OPシミュレーション説明実施", description: "為替水準別損益シミュレーションを提示したか。", required: true },
      { id: "explain-unwind", name: "OP中途解約時価説明実施", description: "中途解約時の時価評価・清算損益を説明したか。", required: true },
    ],
  },
  {
    id: "op-understanding", title: "顧客理解・実需",
    color: "text-violet-700", bg: "bg-violet-50",
    items: [
      { id: "op-exp", name: "通貨OP取引経験有無", description: "通貨オプション取引経験の有無。", required: true,
        registryValue: (p) => DERIV_EXP_LABELS[p.derivativeExp] ?? p.derivativeExp,
        autoStatus: () => "registered" },
      { id: "fx-exp", name: "為替取引経験有無", description: "外貨建取引や為替予約等の経験有無。", required: true,
        registryValue: (p) => p.isHedgePurpose ? "あり（ヘッジ取引）" : undefined,
        autoStatus: (p) => p.isHedgePurpose ? "registered" : "manual" },
      { id: "fx-risk-understanding", name: "為替リスク理解度", description: "為替変動リスクの理解度。", required: true,
        registryValue: (p) => {
          if (p.isProfessional) return "高（特定投資家）";
          const m: Record<string, string> = { ExpNone: "低", ExpLow: "一部", ExpMedium: "中程度", ExpHigh: "高" };
          return m[p.derivativeExp];
        },
        autoStatus: (p) => p.isProfessional || p.derivativeExp !== "ExpNone" ? "registered" : "manual" },
      { id: "op-pnl-understanding", name: "OP損益構造理解度", description: "通貨OPの損益構造の理解度。", required: true },
      { id: "real-demand", name: "実需確認結果", description: "外貨債権債務等との対応関係の確認結果。", required: true,
        registryValue: (p) => p.hedgePurposeVerified ? "実需確認済" : p.isHedgePurpose ? "ヘッジ目的あり" : undefined,
        autoStatus: (p) => p.hedgePurposeVerified ? "registered" : "manual" },
      { id: "ccy-risk-mgmt", name: "通貨リスク管理体制有無", description: "通貨リスク管理体制の有無。", required: true,
        registryValue: (p) => p.rank === "A" ? "整備済（Aランク）" : p.rank === "B" ? "一部整備（Bランク）" : undefined,
        autoStatus: (p) => p.rank ? "registered" : "manual" },
    ],
  },
  {
    id: "op-judgment", title: "通貨OP追加判定・承認",
    color: "text-slate-700", bg: "bg-slate-50",
    items: [
      { id: "op-violation-check", name: "OP勧誘規制抵触有無",
        description: "不招請勧誘、再勧誘等の違反有無。V-B1-11/12/13 いずれか発火で抵触。",
        required: true, vRules: ["V-B1-11", "V-B1-12", "V-B1-13"],
        autoStatus: (p) => (p.firedV.has("V-B1-11") || p.firedV.has("V-B1-12") || p.firedV.has("V-B1-13")) ? "violation" : "ok" },
      { id: "op-disclosure-eval", name: "OP説明義務履行評価", description: "通貨OP説明義務履行状況の評価。", required: true },
      { id: "op-real-demand-eval", name: "OP実需整合性評価",
        description: "実需ヘッジ等との整合性評価。I-B1-08 発火で整合確認済。",
        required: true, iRules: ["I-B1-08"],
        autoStatus: (p) => p.firedI.has("I-B1-08") ? "ok" : "manual" },
      { id: "op-overall-judgment", name: "OP追加総合判定", description: "通貨OPについての追加適合性判定。", required: true },
      { id: "op-conditional", name: "OP条件付き適合条件", description: "条件付き適合の場合の条件。", required: false },
      { id: "op-reject-reason", name: "OP不適合理由", description: "不適合とした場合の理由。", required: false },
      { id: "annex-author", name: "別紙A作成者", description: "別紙Aの作成者氏名。", required: true },
      { id: "annex-reviewer", name: "別紙A内容確認者", description: "内容確認者氏名。", required: true },
      { id: "annex-approver", name: "別紙A承認者", description: "承認者氏名。", required: true },
      { id: "annex-date", name: "別紙A確認日", description: "確認日。", required: true },
      { id: "annex-note", name: "別紙A備考", description: "その他特記事項。", required: false },
    ],
  },
];

// ── ステータス計算 ─────────────────────────────────────────────────────────────

function computeStatus(item: OPItem, p: OPProfile): ItemStatus {
  if (item.autoStatus) return item.autoStatus(p);
  if (item.registryValue?.(p)) return "registered";
  return "manual";
}

// ── レンダリング部品 ──────────────────────────────────────────────────────────

const COL = "grid-cols-[14px_160px_1fr_96px_108px_60px]";

function StatusBadge({ status }: { status: ItemStatus }) {
  if (status === "ok")         return <span className="inline-flex items-center gap-0.5 text-[10px] text-green-600 bg-green-50 border border-green-200 rounded px-1.5 py-0.5 font-semibold"><CheckCircle2 className="w-2.5 h-2.5" />適合</span>;
  if (status === "violation")  return <span className="inline-flex items-center gap-0.5 text-[10px] text-red-600 bg-red-50 border border-red-200 rounded px-1.5 py-0.5 font-semibold"><XCircle className="w-2.5 h-2.5" />違反</span>;
  if (status === "warning")    return <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-600 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 font-semibold"><AlertTriangle className="w-2.5 h-2.5" />要確認</span>;
  if (status === "registered") return <span className="inline-flex items-center gap-0.5 text-[10px] text-violet-600 bg-violet-50 border border-violet-200 rounded px-1.5 py-0.5 font-semibold"><Database className="w-2.5 h-2.5" />登録済</span>;
  if (status === "manual")     return <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 bg-white border border-slate-200 rounded px-1.5 py-0.5"><HelpCircle className="w-2.5 h-2.5" />手入力</span>;
  return <span className="text-[10px] text-slate-300">N/A</span>;
}

function RuleBadge({ id }: { id: string }) {
  const isV = id.startsWith("V-");
  return (
    <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none",
      isV ? "bg-red-50 text-red-600 border-red-200" : "bg-teal-50 text-teal-700 border-teal-200"
    )}>{id}</span>
  );
}

function TableHeader() {
  return (
    <div className={cn("grid gap-0 border-b border-slate-200 bg-slate-50", COL)}>
      <div className="px-2 py-1" />
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">チェック項目</div>
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">確認内容</div>
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">入力値</div>
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">根拠ルール</div>
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide text-center">判定</div>
    </div>
  );
}

function ItemRow({ item, profile }: { item: OPItem; profile: OPProfile }) {
  const status = computeStatus(item, profile);
  const regVal = item.registryValue?.(profile);
  return (
    <div className={cn(
      "grid gap-0 border-b border-slate-100 last:border-0 transition-colors items-center",
      COL,
      status === "violation"  ? "bg-red-50/50"    :
      status === "registered" ? "bg-violet-50/20" :
      "hover:bg-slate-50/50",
    )}>
      <div className="px-1 py-1 flex items-center justify-center">
        {item.required
          ? <span className="text-[8.5px] text-red-400 font-bold leading-none">必</span>
          : <span className="text-[8.5px] text-slate-200 leading-none">任</span>}
      </div>
      <div className="px-2 py-1 flex items-center gap-1 min-w-0">
        <span className="text-[11.5px] font-semibold text-slate-800 leading-tight truncate">{item.name}</span>
      </div>
      <div className="px-2 py-1 min-w-0">
        <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">{item.description}</p>
      </div>
      <div className="px-2 py-1 min-w-0">
        {regVal ? (
          <span className="text-[10px] font-semibold text-violet-700 bg-violet-50 border border-violet-200 rounded px-1.5 py-0.5 inline-flex items-center gap-1">
            <Database className="w-2.5 h-2.5 flex-shrink-0" />{regVal}
          </span>
        ) : status === "manual" ? (
          <span className="text-[10px] text-slate-300 italic">手入力</span>
        ) : (
          <span className="text-[10px] text-slate-300">—</span>
        )}
      </div>
      <div className="px-2 py-1 flex flex-wrap gap-1 items-center">
        {(item.vRules ?? []).map((r) => <RuleBadge key={r} id={r} />)}
        {(item.iRules ?? []).map((r) => <RuleBadge key={r} id={r} />)}
        {!item.vRules?.length && !item.iRules?.length && <span className="text-[9px] text-slate-200">—</span>}
      </div>
      <div className="px-1 py-1 flex items-center justify-center">
        <StatusBadge status={status} />
      </div>
    </div>
  );
}

function SectionCard({ section, profile, defaultOpen }: { section: OPSection; profile: OPProfile; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const violations = section.items.filter((it) => computeStatus(it, profile) === "violation").length;
  const registered = section.items.filter((it) => computeStatus(it, profile) === "registered").length;
  return (
    <Card className="overflow-hidden shadow-sm">
      <CardHeader className="p-0">
        <button
          className={cn("w-full flex items-center gap-2 px-3 py-1.5 text-left hover:opacity-90 transition-opacity", section.bg)}
          onClick={() => setOpen(!open)}
        >
          {open ? <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />}
          <span className={cn("text-[12px] font-bold", section.color)}>{section.title}</span>
          <span className="text-[10px] text-slate-400">（{section.items.length} 項目）</span>
          {violations > 0 && (
            <span className="text-[9px] font-bold text-red-600 bg-red-100 border border-red-200 px-1.5 py-0 rounded">
              {violations} 件違反
            </span>
          )}
          {registered > 0 && (
            <span className="text-[9px] font-semibold text-violet-600 bg-violet-50 border border-violet-200 px-1.5 py-0 rounded flex items-center gap-0.5">
              <Database className="w-2.5 h-2.5" />{registered} 件登録済
            </span>
          )}
        </button>
      </CardHeader>
      {open && (
        <CardContent className="p-0">
          <TableHeader />
          {section.items.map((item) => <ItemRow key={item.id} item={item} profile={profile} />)}
        </CardContent>
      )}
    </Card>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function B1DecisionFlowOP() {
  const [customers, setCustomers] = useState<OPProfile[]>([]);
  const [customerId, setCustomerId] = useState<string>("");
  const [apiLoading, setApiLoading] = useState(true);
  const [apiSource, setApiSource] = useState<"neo4j" | "memory" | null>(null);

  useEffect(() => {
    fetch("/api/b1/customers")
      .then((r) => r.json() as Promise<{ data: CorporateCustomer[]; source: "neo4j" | "memory" }>)
      .then((json) => {
        const profiles = json.data
          .filter((c) => c.latestProduct.includes("オプション"))
          .map(deriveOPProfile);
        setCustomers(profiles);
        if (profiles.length > 0) setCustomerId(profiles[0].id);
        setApiSource(json.source);
      })
      .catch(() => {})
      .finally(() => setApiLoading(false));
  }, []);

  const profile = useMemo(() => customers.find((c) => c.id === customerId) ?? customers[0], [customers, customerId]);

  const totalFiredV = profile ? profile.firedV.size : 0;
  const totalFiredI = profile ? profile.firedI.size : 0;

  const registeredCount = useMemo(() => {
    if (!profile) return 0;
    return SECTIONS_OP.flatMap((s) => s.items).filter((it) => computeStatus(it, profile) === "registered").length;
  }, [profile]);

  const totalViolations = useMemo(() => {
    if (!profile) return 0;
    return SECTIONS_OP.flatMap((s) => s.items).filter((it) => computeStatus(it, profile) === "violation").length;
  }, [profile]);

  if (apiLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span className="text-sm">顧客マスタ取得中…</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      {/* ヘッダー */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Shield className="w-7 h-7 text-blue-500" />
              適合性チェックシート（通貨OP）
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">FIEA 金商法</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            通貨オプション取引に係る追加適合性チェック — 別紙A（通貨OP勧誘規制・説明義務）
          </p>
        </div>
        <div className="flex items-center gap-2">
          {apiSource && (
            <span className={cn(
              "flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full border",
              apiSource === "neo4j" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"
            )}>
              <Database className="w-3 h-3" />
              {apiSource === "neo4j" ? "Neo4j" : "In-Memory"}
            </span>
          )}
          <Button variant="outline" size="sm" className="text-xs" onClick={() => window.print()}>
            <FileDown className="w-3.5 h-3.5 mr-1" />PDF出力
          </Button>
        </div>
      </div>

      {/* 顧客セレクタ */}
      <Card className="bg-white shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex-shrink-0">
              <Building2 className="w-3.5 h-3.5" />評価対象顧客
            </div>
            <div className="flex gap-2 flex-wrap">
              {customers.length === 0 ? (
                <span className="text-[11px] text-slate-400">通貨OP取引顧客が見つかりません</span>
              ) : customers.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCustomerId(c.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-all",
                    c.id === customerId
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                  )}
                >
                  <User className="w-3 h-3" />
                  <span>{c.name}</span>
                  <span className="font-mono text-[10px] opacity-70">{c.id}</span>
                </button>
              ))}
            </div>
          </div>

          {profile && (
            <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">商品名</div>
                <div className="font-medium text-slate-700">{profile.latestProduct}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">商品類型</div>
                <div className="font-medium text-slate-700">通貨オプション</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">V-Rule 発火</div>
                <div className={cn("font-bold", totalFiredV > 0 ? "text-red-600" : "text-emerald-600")}>{totalFiredV} 件</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">I-Rule 適用</div>
                <div className="font-bold text-teal-600">{totalFiredI} 件</div>
              </div>
            </div>
          )}
          {registeredCount > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[10px] text-violet-600">
              <Database className="w-3 h-3" />
              <span>顧客マスタから <strong>{registeredCount} 項目</strong> を自動入力済み（手入力不要）</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* サマリー */}
      {profile && (
        <div className="grid grid-cols-3 gap-3">
          <div className={cn("border-2 rounded-lg px-4 py-3 space-y-1",
            totalViolations > 0 ? "border-red-300 bg-red-50" : "border-green-300 bg-green-50"
          )}>
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">総合判定</div>
            <div className={cn("text-[14px] font-extrabold", totalViolations > 0 ? "text-red-600" : "text-green-600")}>
              {totalViolations > 0 ? "要対応あり" : "条件付き適合"}
            </div>
            <div className="text-[10px] text-slate-500 leading-snug">
              {totalViolations > 0 ? `${totalViolations} 件の違反検知。是正対応が必要です。` : "通貨OP適合条件を確認の上、別紙A承認を行ってください。"}
            </div>
          </div>
          <div className="border rounded-lg px-4 py-3 space-y-1 bg-white">
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">発火 V-Rules</div>
            <div className={cn("text-2xl font-bold", totalFiredV > 0 ? "text-red-600" : "text-emerald-600")}>{totalFiredV}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {[...profile.firedV].map((r) => <RuleBadge key={r} id={r} />)}
              {totalFiredV === 0 && <span className="text-[10px] text-slate-400">なし（全条件クリア）</span>}
            </div>
          </div>
          <div className="border rounded-lg px-4 py-3 space-y-1 bg-white">
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">適用 I-Rules</div>
            <div className="text-2xl font-bold text-teal-600">{totalFiredI}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {[...profile.firedI].map((r) => <RuleBadge key={r} id={r} />)}
              {totalFiredI === 0 && <span className="text-[10px] text-slate-400">分類なし</span>}
            </div>
          </div>
        </div>
      )}

      {/* 凡例 */}
      <div className="flex items-center gap-4 flex-wrap text-[10px] text-slate-500">
        <span className="font-semibold">凡例：</span>
        <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-green-500" />適合</span>
        <span className="flex items-center gap-1"><XCircle className="w-3 h-3 text-red-500" />違反検知</span>
        <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-amber-500" />要確認</span>
        <span className="flex items-center gap-1"><HelpCircle className="w-3 h-3 text-slate-400" />手入力</span>
        <span className="flex items-center gap-1"><Database className="w-3 h-3 text-violet-500" />登録済</span>
        <span className="ml-2 flex items-center gap-1">
          <span className="text-[9px] bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.5 rounded font-bold font-mono">V-XXX</span>違反検出ルール
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[9px] bg-teal-50 text-teal-700 border border-teal-200 px-1.5 py-0.5 rounded font-bold font-mono">I-XXX</span>中間推論ルール
        </span>
      </div>

      {/* チェックシート本体 */}
      <div className="space-y-3">
        {profile ? SECTIONS_OP.map((section, i) => (
          <SectionCard
            key={section.id}
            section={section}
            profile={profile}
            defaultOpen={i < 2 || section.items.some((it) => computeStatus(it, profile) === "violation")}
          />
        )) : (
          <p className="text-sm text-slate-400 text-center py-8">顧客を選択してください</p>
        )}
      </div>
    </div>
  );
}

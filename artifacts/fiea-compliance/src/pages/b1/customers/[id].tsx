import { useRoute, Link } from "wouter";
import {
  Building2, ArrowLeft, Shield, BadgeCheck, Star, AlertTriangle, CheckCircle2,
  Database, ExternalLink, ChevronRight, Layers, Box, GitBranch, Info, Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

type CorporateCustomer = {
  id: string;
  corporateId: string;
  companyName: string;
  industry: string;
  capital: string;
  employees: number;
  hq: string;
  rank: "A" | "B" | "C";
  isProfessional: boolean;
  isHedgePurpose: boolean;
  derivativeExp: "ExpNone" | "ExpLow" | "ExpMedium" | "ExpHigh";
  riskTolBand: string;
  creditLineApproved: boolean;
  latestProduct: string;
  fiboClass: string;
  intermediateClasses: string[];
  suitabilityProfile: {
    hedgePurposeVerified: boolean;
    solicitationConsentDate: string | null;
    consentStatus: "confirmed" | "pending" | "refused";
  };
  violations: number;
  status: "ok" | "warning" | "alert";
  registeredDate: string;
  createdAt: string;
};

const DERIV_EXP_LABELS: Record<string, string> = {
  ExpNone: "経験なし",
  ExpLow: "低（1〜3件）",
  ExpMedium: "中（4〜9件）",
  ExpHigh: "高（10件以上）",
};

const RISK_TOL_LABELS: Record<string, string> = {
  RiskTolNone: "許容度ゼロ",
  RiskTolLow: "低",
  RiskTolMedium: "中",
  RiskTolHigh: "高",
};

const RANK_COLORS: Record<string, string> = {
  A: "bg-emerald-100 text-emerald-700 border-emerald-200",
  B: "bg-blue-100 text-blue-700 border-blue-200",
  C: "bg-amber-100 text-amber-700 border-amber-200",
};

const STATUS_CONFIG = {
  alert:   { label: "違反あり",   cls: "text-red-600 bg-red-50 border-red-200",    icon: AlertTriangle },
  warning: { label: "要確認",     cls: "text-amber-600 bg-amber-50 border-amber-200", icon: AlertTriangle },
  ok:      { label: "適合",       cls: "text-emerald-600 bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
};

// FIBO class hierarchy mapping for CorporateCustomer
const FIBO_CLASS_CHAIN = [
  { uri: "fibo-fbc-pas-caa:CustomerAccountHolder", label: "顧客口座保有者", module: "FIBO FBC", color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  { uri: "fsa:CorporateAccountHolder", label: "法人顧客", module: "FSA拡張 v2.0", color: "text-violet-700 bg-violet-50 border-violet-200" },
  { uri: "fsa:CorporateCustomer", label: "法人顧客マスタ（インスタンス）", module: "B1 実データ", color: "text-blue-700 bg-blue-50 border-blue-200" },
];

const INTERMEDIATE_CLASS_META: Record<string, { label: string; desc: string; fiboUri: string; color: string }> = {
  CorporateAccountHolder: {
    label: "法人顧客",
    desc: "取引権限・機関意思決定確認対象。B1全V-Rulesのドメイン。",
    fiboUri: "fsa:CorporateAccountHolder",
    color: "text-violet-700 bg-violet-50 border-violet-200",
  },
  ProfessionalInvestorAccountHolder: {
    label: "特定投資家",
    desc: "金商法第45条適用除外対象。V-B1-12/16の主要トリガー無効化。",
    fiboUri: "fsa:ProfessionalInvestorAccountHolder",
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  LowDerivativeExpAccountHolder: {
    label: "デリバ低経験顧客",
    desc: "ExpNone/Lowの法人顧客。V-B1-16（デリバ無経験×Grade4+）のトリガー条件。",
    fiboUri: "fsa:LowDerivativeExpAccountHolder",
    color: "text-amber-700 bg-amber-50 border-amber-200",
  },
};

const CONSENT_CONFIG = {
  confirmed: { label: "同意確認済", cls: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  pending:   { label: "確認待ち",   cls: "text-amber-700 bg-amber-50 border-amber-200" },
  refused:   { label: "拒否",       cls: "text-red-700 bg-red-50 border-red-200" },
};

// ── FIBO Ontology View ─────────────────────────────────────────────────────────

function FiboOntologyView({ customer }: { customer: CorporateCustomer }) {
  return (
    <div className="space-y-4">
      {/* クラス継承チェーン */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="bg-violet-700 text-white px-4 py-2.5 flex items-center gap-2">
          <Layers className="w-4 h-4 opacity-80" />
          <span className="text-[12.5px] font-semibold">FIBOクラス継承チェーン（SUB_CLASS_OF）</span>
        </div>
        <div className="p-4 space-y-2">
          {FIBO_CLASS_CHAIN.map((cls, i) => (
            <div key={cls.uri} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div className={cn("w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold", cls.color)}>
                  {i + 1}
                </div>
                {i < FIBO_CLASS_CHAIN.length - 1 && (
                  <div className="w-0.5 h-5 bg-slate-200 mt-1" />
                )}
              </div>
              <div className={cn("flex-1 rounded-lg border px-3 py-2", cls.color)}>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold">{cls.uri}</span>
                  <span className="text-[9px] opacity-70">{cls.module}</span>
                </div>
                <div className="text-[11px] font-medium mt-0.5">{cls.label}</div>
                {i === FIBO_CLASS_CHAIN.length - 1 && (
                  <div className="mt-1 text-[10px] opacity-80 font-mono">
                    corporateId: "{customer.corporateId}" | companyName: "{customer.companyName}"
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 推論で付与された中間クラス */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="bg-blue-700 text-white px-4 py-2.5 flex items-center gap-2">
          <GitBranch className="w-4 h-4 opacity-80" />
          <span className="text-[12.5px] font-semibold">推論付与 中間クラス（B1 I-Rules）</span>
          <span className="ml-auto text-[10px] bg-white/20 px-2 py-0.5 rounded-full">
            {customer.intermediateClasses.length}クラス付与
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {customer.intermediateClasses.length === 0 ? (
            <div className="px-4 py-4 text-[11px] text-slate-400">中間クラスなし — B1 I-Rulesトリガーなし</div>
          ) : (
            customer.intermediateClasses.map((cls) => {
              const meta = INTERMEDIATE_CLASS_META[cls];
              return (
                <div key={cls} className="px-4 py-3 flex items-start gap-3">
                  <Box className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-bold text-slate-700">{cls}</span>
                      {meta && (
                        <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded-full border", meta.color)}>
                          {meta.fiboUri}
                        </span>
                      )}
                    </div>
                    {meta && (
                      <div className="text-[11px] text-slate-500 mt-0.5">{meta.desc}</div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* OWLプロパティ値 */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="bg-slate-700 text-white px-4 py-2.5 flex items-center gap-2">
          <Info className="w-4 h-4 opacity-80" />
          <span className="text-[12.5px] font-semibold">OWLデータプロパティ（実値）</span>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            { prop: "fsa:derivativeExperience",  type: "enum",        val: customer.derivativeExp },
            { prop: "fsa:riskToleranceBand",      type: "enum",        val: customer.riskTolBand },
            { prop: "fsa:isProfessionalInvestor", type: "xsd:boolean", val: String(customer.isProfessional) },
            { prop: "fsa:isHedgePurpose",         type: "xsd:boolean", val: String(customer.isHedgePurpose) },
            { prop: "fsa:hasCreditLineApproved",  type: "xsd:boolean", val: String(customer.creditLineApproved) },
            { prop: "fsa:violationCount",         type: "xsd:integer", val: String(customer.violations) },
            { prop: "fibo-be-le:hasLegalName",    type: "xsd:string",  val: customer.companyName },
            { prop: "fibo-be-le:hasPrincipalPlace",type: "xsd:string", val: customer.hq },
          ].map((p) => (
            <div key={p.prop} className="grid grid-cols-[1fr_100px_1fr] min-h-[36px] items-center">
              <div className="px-4 py-2 border-r border-slate-100">
                <span className="text-[10.5px] font-mono text-slate-700">{p.prop}</span>
              </div>
              <div className="px-3 py-2 border-r border-slate-100 text-center">
                <span className="text-[9px] text-slate-400 font-mono">{p.type}</span>
              </div>
              <div className="px-4 py-2">
                <span className="text-[11px] font-semibold text-violet-700 font-mono">"{p.val}"</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 適合性プロファイル */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="bg-amber-700 text-white px-4 py-2.5 flex items-center gap-2">
          <Shield className="w-4 h-4 opacity-80" />
          <span className="text-[12.5px] font-semibold">CorporateSuitabilityProfile（B1 v2.0）</span>
        </div>
        <div className="p-4 grid grid-cols-3 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-3">
            <div className="text-[10px] text-slate-500 mb-1">ヘッジ目的確認</div>
            <div className={cn("text-[11px] font-semibold", customer.suitabilityProfile.hedgePurposeVerified ? "text-emerald-600" : "text-amber-600")}>
              {customer.suitabilityProfile.hedgePurposeVerified ? "確認済み" : "未確認"}
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-3">
            <div className="text-[10px] text-slate-500 mb-1">勧誘同意日</div>
            <div className="text-[11px] font-semibold text-slate-700">
              {customer.suitabilityProfile.solicitationConsentDate ?? "—"}
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-3">
            <div className="text-[10px] text-slate-500 mb-1">同意ステータス</div>
            <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", CONSENT_CONFIG[customer.suitabilityProfile.consentStatus].cls)}>
              {CONSENT_CONFIG[customer.suitabilityProfile.consentStatus].label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Detail Page ───────────────────────────────────────────────────────────

export default function B1CustomerDetail() {
  const [, params] = useRoute("/b1/customers/:id");
  const id = params?.id ?? "";
  const [customer, setCustomer] = useState<CorporateCustomer | null>(null);
  const [source, setSource] = useState<"neo4j" | "memory" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "fibo">("profile");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetch(`/api/b1/customers/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<{ data: CorporateCustomer; source: "neo4j" | "memory" }>;
      })
      .then((json) => {
        setCustomer(json.data);
        setSource(json.source);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span className="text-sm">データ取得中…</span>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg px-5 py-8 text-center">
          <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-3" />
          <div className="text-sm font-semibold text-red-700 mb-1">顧客が見つかりません</div>
          <div className="text-xs text-red-500 mb-4">{error ?? `ID: ${id}`}</div>
          <Link href="/b1/customers">
            <button className="text-sm text-blue-600 hover:underline">← 顧客一覧に戻る</button>
          </Link>
        </div>
      </div>
    );
  }

  const status = STATUS_CONFIG[customer.status];
  const StatusIcon = status.icon;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* パンくず */}
      <div className="flex items-center gap-2 text-[11px] text-slate-400">
        <Link href="/b1/customers">
          <span className="hover:text-violet-600 cursor-pointer flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> 法人顧客マスタ
          </span>
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-600 font-medium">{customer.corporateId}</span>
      </div>

      {/* ヘッダー */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className={cn("w-12 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-bold flex-shrink-0", RANK_COLORS[customer.rank])}>
              {customer.rank}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h1 className="text-lg font-bold text-slate-800">{customer.companyName}</h1>
                {customer.isProfessional && (
                  <span className="flex items-center gap-1 text-[10px] bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full border border-violet-200">
                    <BadgeCheck className="w-3 h-3" /> 特定投資家
                  </span>
                )}
                {customer.isHedgePurpose && (
                  <span className="flex items-center gap-1 text-[10px] bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded-full border border-blue-200">
                    <Shield className="w-3 h-3" /> ヘッジ目的
                  </span>
                )}
                {customer.creditLineApproved && (
                  <span className="flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded-full border border-slate-200">
                    <Star className="w-3 h-3" /> 与信承認済
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500">
                {customer.corporateId} | {customer.industry} | {customer.hq}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                資本金: {customer.capital} | 従業員: {customer.employees.toLocaleString()}名
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            {source && (
              <span className={cn(
                "flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full border",
                source === "neo4j"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              )}>
                <Database className="w-3 h-3" />
                {source === "neo4j" ? "Neo4j" : "In-Memory"}
              </span>
            )}
            <span className={cn("flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full border", status.cls)}>
              <StatusIcon className="w-3.5 h-3.5" />
              {status.label}
            </span>
          </div>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100">
          {[
            { label: "デリバ経験", value: customer.derivativeExp === "ExpNone" ? "経験なし" : customer.derivativeExp === "ExpLow" ? "低" : customer.derivativeExp === "ExpMedium" ? "中" : "高", cls: customer.derivativeExp === "ExpNone" ? "text-red-600" : customer.derivativeExp === "ExpLow" ? "text-amber-600" : "text-emerald-600" },
            { label: "リスク許容度", value: RISK_TOL_LABELS[customer.riskTolBand] ?? customer.riskTolBand, cls: "text-slate-700" },
            { label: "違反件数", value: String(customer.violations), cls: customer.violations > 0 ? "text-red-600" : "text-emerald-600" },
            { label: "登録日", value: customer.registeredDate, cls: "text-slate-600" },
          ].map((k) => (
            <div key={k.label} className="text-center">
              <div className={cn("text-base font-bold", k.cls)}>{k.value}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{k.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* タブ */}
      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
        {([["profile", "顧客プロファイル"], ["fibo", "FIBO+拡張ビュー"]] as const).map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-1.5 rounded-md text-xs font-semibold transition-colors",
              activeTab === tab
                ? "bg-white text-violet-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            {tab === "fibo" && <ExternalLink className="w-3 h-3 inline mr-1" />}
            {label}
          </button>
        ))}
      </div>

      {/* プロファイルタブ */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-2 gap-4">
          {/* 基本情報 */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-slate-700 text-white px-4 py-2.5 flex items-center gap-2">
              <Building2 className="w-4 h-4 opacity-80" />
              <span className="text-[12.5px] font-semibold">法人基本情報</span>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                ["法人名", customer.companyName],
                ["業種", customer.industry],
                ["所在地", customer.hq],
                ["資本金", customer.capital],
                ["従業員数", `${customer.employees.toLocaleString()}名`],
                ["最終取引商品", customer.latestProduct],
                ["FIBOクラス", customer.fiboClass],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[120px_1fr] min-h-[36px] items-center">
                  <div className="px-4 py-2 text-[10px] font-semibold text-slate-500 border-r border-slate-100">{k}</div>
                  <div className="px-4 py-2 text-[11px] text-slate-700">{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 適合性プロファイル */}
          <div className="space-y-3">
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <div className="bg-violet-600 text-white px-4 py-2.5 flex items-center gap-2">
                <Shield className="w-4 h-4 opacity-80" />
                <span className="text-[12.5px] font-semibold">適合性プロファイル</span>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  ["デリバ経験", customer.derivativeExp],
                  ["リスク許容度", RISK_TOL_LABELS[customer.riskTolBand] ?? customer.riskTolBand],
                  ["特定投資家", customer.isProfessional ? "該当" : "非該当"],
                  ["ヘッジ目的", customer.isHedgePurpose ? "あり" : "なし"],
                  ["ヘッジ目的確認", customer.suitabilityProfile.hedgePurposeVerified ? "確認済み" : "未確認"],
                  ["与信承認", customer.creditLineApproved ? "承認済み" : "未承認"],
                  ["同意ステータス", CONSENT_CONFIG[customer.suitabilityProfile.consentStatus].label],
                  ["勧誘同意日", customer.suitabilityProfile.solicitationConsentDate ?? "—"],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[140px_1fr] min-h-[34px] items-center">
                    <div className="px-4 py-2 text-[10px] font-semibold text-slate-500 border-r border-slate-100">{k}</div>
                    <div className="px-4 py-2 text-[11px] text-slate-700">{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 中間クラス */}
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <div className="bg-blue-600 text-white px-4 py-2.5 flex items-center gap-2">
                <Layers className="w-4 h-4 opacity-80" />
                <span className="text-[12.5px] font-semibold">中間クラス（I-Rules推論）</span>
              </div>
              <div className="p-3 flex flex-wrap gap-2">
                {customer.intermediateClasses.length === 0 ? (
                  <span className="text-[11px] text-slate-400">なし</span>
                ) : (
                  customer.intermediateClasses.map((cls) => {
                    const meta = INTERMEDIATE_CLASS_META[cls];
                    return (
                      <span key={cls} className={cn("text-[10px] font-semibold px-2 py-1 rounded-full border", meta?.color ?? "bg-slate-100 text-slate-600 border-slate-200")}>
                        {meta?.label ?? cls}
                      </span>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FIBO+拡張ビュータブ */}
      {activeTab === "fibo" && <FiboOntologyView customer={customer} />}

      <p className="text-[10px] text-slate-400 text-right">
        データソース: {source === "neo4j" ? "Neo4j GraphDB（実データ）" : "In-Memory（フォールバック）"}
        {" | "}FIBO+FSA拡張オントロジー v2.0
      </p>
    </div>
  );
}

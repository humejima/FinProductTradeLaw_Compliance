import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import {
  Map, Layers, GitBranch, Search, ArrowRight, ExternalLink,
  ChevronDown, ChevronRight, Code2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

// ── B1専用 FIBOクラスマップデータ ─────────────────────────────────────────────

const USAGE_STYLE: Record<string, string> = {
  "FIBO直接使用": "bg-blue-50 text-blue-700 border-blue-200",
  "FSA拡張":      "bg-purple-50 text-purple-700 border-purple-200",
  "FSA独自定義":  "bg-amber-50 text-amber-700 border-amber-200",
};

interface MapClass {
  id: string;
  localName: string;
  jp: string;
  fiboUri: string;
  module: string;
  usageType: "FIBO直接使用" | "FSA拡張" | "FSA独自定義";
  parent?: string;
  b1Rules: string[];
  definition: string;
  properties: Array<{ name: string; type: string; desc: string }>;
}

const B1_CLASSES: MapClass[] = [
  {
    id: "bc-01", localName: "CorporateCustomer", jp: "法人顧客",
    fiboUri: "fsa:CorporateCustomer",
    module: "FSA拡張 / Party",
    usageType: "FSA拡張",
    parent: "CustomerAccountHolder",
    b1Rules: ["I-B1-08", "I-B1-09", "V-B1-16"],
    definition: "金商法上のOTCデリバ取引における法人顧客。CorporateAccountHolderを継承しデリバ固有属性（経験・ヘッジ目的・リスクグレード）を拡張。",
    properties: [
      { name: "fsa:derivativeExperience",  type: "enum",         desc: "デリバ取引経験（ExperienceNone/Low/Medium/High）" },
      { name: "fsa:corporateNetAssets",    type: "xsd:decimal",  desc: "純資産額（円）" },
      { name: "fsa:hasHedgePurpose",       type: "xsd:boolean",  desc: "ヘッジ目的フラグ（I-B1-08の根拠）" },
      { name: "fsa:isProfessionalInvestor", type: "xsd:boolean", desc: "特定投資家区分（I-B1-09の根拠）" },
      { name: "fsa:creditLineAmount",      type: "xsd:decimal",  desc: "与信枠（円）" },
    ],
  },
  {
    id: "bc-02", localName: "CorporateDerivativeTransaction", jp: "法人デリバ取引",
    fiboUri: "fsa:CorporateDerivativeTransaction",
    module: "FSA独自定義 / Derivatives",
    usageType: "FSA独自定義",
    parent: "DerivativeInstrument",
    b1Rules: ["I-B1-07", "V-B1-11", "V-B1-12", "V-B1-13", "V-B1-15", "V-B1-16"],
    definition: "B1モジュールで管理するOTC店頭デリバ取引レコード。法人顧客×OTC商品の組合せ。適合性評価の評価単位。",
    properties: [
      { name: "fsa:hasCustomer",            type: "CorporateCustomer",      desc: "取引法人顧客" },
      { name: "fsa:hasInstrument",          type: "OTCDerivativeProduct",   desc: "OTCデリバ商品" },
      { name: "fsa:hasSolicitationConsentRecord", type: "SolicitationConsentRecord", desc: "勧誘受託意思確認書" },
      { name: "fsa:containsDeterministicJudgment", type: "xsd:boolean",    desc: "断定的判断提供フラグ（V-B1-13）" },
      { name: "fsa:hasLossCompensationPromise",    type: "xsd:boolean",    desc: "損失補填約束フラグ（V-B1-15）" },
      { name: "fsa:solicitationAfterRefusal",      type: "xsd:boolean",    desc: "拒否後再勧誘フラグ（V-B1-11）" },
    ],
  },
  {
    id: "bc-03", localName: "OTCDerivativeProduct", jp: "店頭デリバ商品",
    fiboUri: "fsa:OTCDerivativeProduct",
    module: "FSA拡張 / FinancialInstruments",
    usageType: "FSA拡張",
    parent: "DerivativeInstrument",
    b1Rules: ["V-B1-16", "V-B1-OPT-03"],
    definition: "FIEA第38条の2第2号が適用される店頭デリバティブ商品。リスクグレード（Grade1〜5）を保有し通貨オプションを含む。",
    properties: [
      { name: "fsa:productRiskGrade",    type: "xsd:integer",   desc: "リスクグレード（1〜5）" },
      { name: "fsa:underlyingAssetType", type: "enum",          desc: "原資産区分（FX/IR/CDS/EQ）" },
      { name: "fsa:isCurrencyOption",    type: "xsd:boolean",   desc: "通貨オプション区分フラグ" },
      { name: "fsa:hasBarrierFeature",   type: "xsd:boolean",   desc: "バリア条件有無（V-B1-OPT-01）" },
    ],
  },
  {
    id: "bc-04", localName: "CurrencyOptionTransaction", jp: "通貨オプション取引",
    fiboUri: "fsa:CurrencyOptionTransaction",
    module: "FSA独自定義 / CurrencyDerivatives",
    usageType: "FSA独自定義",
    parent: "CorporateDerivativeTransaction",
    b1Rules: ["V-B1-14", "V-B1-OPT-01", "V-B1-OPT-02", "V-B1-OPT-03"],
    definition: "通貨オプション固有のOTC取引。非線形損益・バリア条件・プレミアム説明義務（第40条の2）の追加判定対象。",
    properties: [
      { name: "fsa:hasCurrencyOptionExplanationRecord", type: "CurrencyOptionExplanationRecord", desc: "通貨OPT説明記録" },
      { name: "fsa:barrierConditionExplained",          type: "xsd:boolean",   desc: "バリア条件説明済フラグ" },
      { name: "fsa:premiumExplained",                   type: "xsd:boolean",   desc: "プレミアム説明済フラグ" },
      { name: "fsa:nonLinearPayoffExplained",           type: "xsd:boolean",   desc: "非線形損益説明済フラグ" },
      { name: "fsa:hasRealDemandVerification",          type: "xsd:boolean",   desc: "実需確認フラグ（V-B1-OPT-03）" },
    ],
  },
  {
    id: "bc-05", localName: "SolicitationConsentRecord", jp: "勧誘受託意思確認書",
    fiboUri: "fsa:SolicitationConsentRecord",
    module: "FSA独自定義 / SolicitationManagement",
    usageType: "FSA独自定義",
    parent: "SolicitationRecord",
    b1Rules: ["I-B1-07", "V-B1-12"],
    definition: "第38条の2第2号に基づく勧誘受託意思確認書。OTCデリバ勧誘開始前に法人顧客から取得必須。",
    properties: [
      { name: "fsa:consentObtained",   type: "xsd:boolean",  desc: "意思確認取得フラグ（I-B1-07の根拠）" },
      { name: "fsa:consentDate",       type: "xsd:dateTime", desc: "取得日時" },
      { name: "fsa:consentMethod",     type: "enum",         desc: "取得方法（書面/電子/口頭）" },
    ],
  },
  {
    id: "bc-06", localName: "HedgePurposeRecord", jp: "ヘッジ目的記録",
    fiboUri: "fsa:HedgePurposeRecord",
    module: "FSA独自定義 / SuitabilityManagement",
    usageType: "FSA独自定義",
    parent: "CorporateSuitabilityProfile",
    b1Rules: ["I-B1-08"],
    definition: "法人顧客のOTCデリバ取引におけるヘッジ目的を証跡化する記録クラス。I-B1-08 CorporateHedgeExemptCandidateの推論根拠。",
    properties: [
      { name: "fsa:hedgePurposeVerified", type: "xsd:boolean",  desc: "ヘッジ目的確認済フラグ" },
      { name: "fsa:hedgeTargetExposure",  type: "xsd:string",   desc: "対象エクスポージャー（例：USD建債務）" },
      { name: "fsa:hedgeRatioPercent",    type: "xsd:decimal",  desc: "ヘッジ比率（%）" },
    ],
  },
  {
    id: "bc-07", localName: "CorporateSuitabilityProfile", jp: "法人適合性プロファイル",
    fiboUri: "fsa:CorporateSuitabilityProfile",
    module: "FSA独自定義 / SuitabilityManagement",
    usageType: "FSA独自定義",
    b1Rules: ["V-B1-16", "V-B1-JUDGE-01", "V-B1-JUDGE-02", "V-B1-JUDGE-03"],
    definition: "B1モジュールにおける法人顧客の適合性評価プロファイル。最終判定（適合/条件付き/不適合）を保持。",
    properties: [
      { name: "fsa:suitabilityJudgment",   type: "enum",         desc: "最終判定（Suitable/ConditionalSuitable/Unsuitable）" },
      { name: "fsa:riskGradeCompatibility", type: "xsd:boolean", desc: "リスクグレード整合性" },
      { name: "fsa:assessmentDate",        type: "xsd:dateTime", desc: "評価日時" },
      { name: "fsa:nextReviewDate",        type: "xsd:dateTime", desc: "次回再評価期限" },
    ],
  },
  {
    id: "bc-08", localName: "LossCompensationAgreement", jp: "損失補填合意",
    fiboUri: "fsa:LossCompensationAgreement",
    module: "FSA独自定義 / ProhibitedConduct",
    usageType: "FSA独自定義",
    parent: "CorporateDerivativeTransaction",
    b1Rules: ["V-B1-15"],
    definition: "第39条違反となる損失補填の約束・提供を記録するクラス。V-B1-15 Critical違反の即時トリガー根拠。",
    properties: [
      { name: "fsa:compensationPromised",  type: "xsd:boolean",  desc: "補填約束フラグ" },
      { name: "fsa:compensationAmount",    type: "xsd:decimal",  desc: "補填額（円）" },
      { name: "fsa:detectionTimestamp",    type: "xsd:dateTime", desc: "検知日時（Critical即時エスカレ）" },
    ],
  },
];

const HIERARCHY: Array<{ child: string; parent: string }> = [
  { child: "CorporateCustomer",              parent: "CustomerAccountHolder" },
  { child: "CorporateDerivativeTransaction", parent: "DerivativeInstrument" },
  { child: "OTCDerivativeProduct",           parent: "DerivativeInstrument" },
  { child: "CurrencyOptionTransaction",      parent: "CorporateDerivativeTransaction" },
  { child: "SolicitationConsentRecord",      parent: "SolicitationRecord" },
  { child: "HedgePurposeRecord",             parent: "CorporateSuitabilityProfile" },
  { child: "LossCompensationAgreement",      parent: "CorporateDerivativeTransaction" },
];

const MODULES = [...new Set(B1_CLASSES.map((c) => c.module.split(" / ")[0]))];

export default function B1OntologyMap() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filterModule, setFilterModule] = useState<string>("all");

  const filtered = B1_CLASSES.filter((c) => {
    const q = search.toLowerCase();
    const match = !q || c.localName.toLowerCase().includes(q) || c.jp.includes(q) || c.fiboUri.toLowerCase().includes(q);
    const mod = filterModule === "all" || c.module.startsWith(filterModule);
    return match && mod;
  });

  const usageCounts = {
    "FIBO直接使用": B1_CLASSES.filter((c) => c.usageType === "FIBO直接使用").length,
    "FSA拡張":      B1_CLASSES.filter((c) => c.usageType === "FSA拡張").length,
    "FSA独自定義":  B1_CLASSES.filter((c) => c.usageType === "FSA独自定義").length,
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Map className="w-5 h-5 text-blue-600" />
          <h1 className="text-lg font-bold text-slate-800">マップ一覧（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — FIBOクラス・FSA拡張クラスのマッピング一覧（{B1_CLASSES.length}クラス）
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総クラス数",    value: B1_CLASSES.length, color: "text-slate-700",  bg: "bg-slate-50 border-slate-200" },
          { label: "FIBO直接使用",  value: usageCounts["FIBO直接使用"], color: "text-blue-700",   bg: "bg-blue-50 border-blue-100" },
          { label: "FSA拡張",       value: usageCounts["FSA拡張"],      color: "text-purple-700", bg: "bg-purple-50 border-purple-100" },
          { label: "FSA独自定義",   value: usageCounts["FSA独自定義"],  color: "text-amber-700",  bg: "bg-amber-50 border-amber-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* 継承ツリー */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-violet-500" />
            B1クラス継承ツリー（subClassOf）
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1.5 font-mono text-[11.5px]">
            {/* 疑似ツリー表示 */}
            {[
              { depth: 0, name: "CustomerAccountHolder", b1: false, note: "M1共通" },
              { depth: 1, name: "CorporateCustomer", b1: true, note: "B1専用 bc-01" },
              { depth: 0, name: "DerivativeInstrument", b1: false, note: "M1共通" },
              { depth: 1, name: "OTCDerivativeProduct", b1: true, note: "B1専用 bc-03" },
              { depth: 1, name: "CorporateDerivativeTransaction", b1: true, note: "B1専用 bc-02" },
              { depth: 2, name: "CurrencyOptionTransaction", b1: true, note: "B1専用 bc-04" },
              { depth: 2, name: "LossCompensationAgreement", b1: true, note: "B1専用 bc-08" },
              { depth: 0, name: "SolicitationRecord", b1: false, note: "M1共通" },
              { depth: 1, name: "SolicitationConsentRecord", b1: true, note: "B1専用 bc-05" },
              { depth: 0, name: "CorporateSuitabilityProfile", b1: true, note: "B1専用 bc-07" },
              { depth: 1, name: "HedgePurposeRecord", b1: true, note: "B1専用 bc-06" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-1.5" style={{ paddingLeft: `${item.depth * 20}px` }}>
                {item.depth > 0 && <span className="text-slate-300">└─</span>}
                <span className={cn("font-bold", item.b1 ? "text-violet-700" : "text-blue-700")}>{item.name}</span>
                <span className={cn("text-[9px] px-1.5 py-0.5 rounded border",
                  item.b1 ? "bg-violet-50 text-violet-600 border-violet-200" : "bg-blue-50 text-blue-600 border-blue-200"
                )}>{item.note}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* フィルター & 一覧 */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            className="pl-8 h-8 text-xs"
            placeholder="クラス名・URI検索..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1">
          {["all", "FIBO直接使用", "FSA拡張", "FSA独自定義"].map((m) => (
            <button
              key={m}
              onClick={() => setFilterModule(m)}
              className={cn(
                "text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-colors",
                filterModule === m
                  ? "bg-violet-600 text-white border-violet-600"
                  : "bg-white text-slate-600 border-slate-200 hover:border-violet-300"
              )}
            >
              {m === "all" ? "全て" : m}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((cls) => {
          const open = expanded === cls.id;
          return (
            <div key={cls.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <button
                className="w-full text-left px-5 py-3.5 hover:bg-slate-50 transition-colors"
                onClick={() => setExpanded(open ? null : cls.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-mono text-slate-400">{cls.id}</span>
                      <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", USAGE_STYLE[cls.usageType])}>{cls.usageType}</span>
                      {cls.parent && (
                        <span className="text-[9.5px] text-slate-400 flex items-center gap-0.5">
                          <GitBranch className="w-3 h-3" /> {cls.parent}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold text-slate-800">{cls.localName}</span>
                      <span className="text-[11px] text-slate-500">{cls.jp}</span>
                    </div>
                    <div className="text-[10px] font-mono text-violet-600 mt-0.5">{cls.fiboUri}</div>
                    <div className="flex gap-1 mt-1.5 flex-wrap">
                      {cls.b1Rules.map((r) => (
                        <span key={r} className={cn(
                          "text-[9px] font-mono font-bold px-1.5 py-0.5 rounded",
                          r.startsWith("I-") ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"
                        )}>{r}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] text-slate-400">{cls.properties.length} props</span>
                    {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-3">
                  <p className="text-[12px] text-slate-700 leading-relaxed">{cls.definition}</p>
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-2">プロパティ（{cls.properties.length}件）</div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px]">
                        <thead>
                          <tr className="bg-white border-b border-slate-100">
                            <th className="text-left px-3 py-1.5 font-semibold text-slate-500">プロパティ名</th>
                            <th className="text-left px-3 py-1.5 font-semibold text-slate-500">型</th>
                            <th className="text-left px-3 py-1.5 font-semibold text-slate-500">説明</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cls.properties.map((p) => (
                            <tr key={p.name} className="border-b border-slate-50">
                              <td className="px-3 py-2 font-mono text-violet-700">{p.name}</td>
                              <td className="px-3 py-2 font-mono text-blue-600 text-[10px]">{p.type}</td>
                              <td className="px-3 py-2 text-slate-600">{p.desc}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400">モジュール: {cls.module}</div>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-8 text-slate-400 text-sm">クラスが見つかりません</div>
        )}
      </div>
    </div>
  );
}

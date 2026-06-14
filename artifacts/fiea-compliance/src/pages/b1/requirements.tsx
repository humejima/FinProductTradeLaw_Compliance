import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { ArrowRight, Code2, Scale, Share2 } from "lucide-react";

interface Req {
  id: string;
  article: string;
  articleColor: string;
  title: string;
  description: string;
  iRuleIds: string[];
  vRuleIds: string[];
  condition: string;
  fibo: string;
  scope: "b1" | "m1";
}

const M1_REQUIREMENTS: Req[] = [
  {
    id: "Req-M1-01",
    scope: "m1",
    article: "第40条（適合性原則）",
    articleColor: "bg-blue-100 text-blue-700 border-blue-200",
    title: "基本的適合性確認（個人・法人共通）",
    description:
      "顧客の知識・経験・財産・目的に照らして適当でない勧誘を禁止する適合性原則の基本要件。M1の個人向けV-Rules（V-M1-01 経験不整合・V-M1-02 高リスク×低資産）はB1でも共通ベースとして継承される。B1では法人顧客のデリバ経験区分（V-B1-16）として拡張されている。",
    iRuleIds: ["I-M1-01", "I-M1-02", "I-M1-03", "I-M1-05", "I-M1-06"],
    vRuleIds: ["V-M1-01", "V-M1-02", "V-M1-05"],
    condition:
      "CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧ UltraHighRiskInstrument(?p) → V-M1-01（High）",
    fibo: "fibo-fbc-pas-caa:CustomerAccountHolder / fsa:SuitabilityAssessment / fsa:HighRiskInstrument / fsa:UltraHighRiskInstrument",
  },
  {
    id: "Req-M1-08",
    scope: "m1",
    article: "第37条の3（書面交付義務）",
    articleColor: "bg-amber-100 text-amber-700 border-amber-200",
    title: "契約締結前書面の交付義務（共通）",
    description:
      "契約締結前に所定書面を交付する義務。M1・B1共通の義務であり、V-M1-08（書面未交付 High）がB1でも継承される（tag: MOD）。B1では書面の有効期限管理（V-B1-08B）として追加拡張されている。",
    iRuleIds: [],
    vRuleIds: ["V-M1-08"],
    condition:
      "SolicitationRecord(?s) ∧ not(disclosureDocDelivered(?s, true)) → V-M1-08（High）/ 書面未交付違反",
    fibo: "fibo-fbc-fi-fi:SolicitationRecord / fsa:DisclosureObligation / fsa:ContractDisclosureDocument",
  },
  {
    id: "Req-M1-09",
    scope: "m1",
    article: "第40条の2（説明義務）",
    articleColor: "bg-violet-100 text-violet-700 border-violet-200",
    title: "顧客への十分な説明義務（共通）",
    description:
      "顧客の知識・経験に応じた十分な説明を行う義務。V-M1-09（説明不足 Medium）はB1でも共通適用される（tag: MOD）。B1では通貨オプション固有の追加説明義務（V-B1-14・V-B1-OPT-01/02）として拡張されている。",
    iRuleIds: [],
    vRuleIds: ["V-M1-09"],
    condition:
      "CustomerAccountHolder(?c) ∧ knowledgeLevel(?c, :KnowledgeLow) ∧ ComplexFinancialInstrument(?p) ∧ not(customerComprehensionConfirmed(?e, true)) → V-M1-09（Medium）",
    fibo: "fibo-fbc-fi-fi:SolicitationRecord / fsa:ExplanationRecord / fsa:ComplexFinancialInstrument / fsa:SuitabilityAssessment",
  },
];

const B1_REQUIREMENTS: Req[] = [
  {
    id: "Req-B1-01",
    scope: "b1",
    article: "第40条（適合性原則）",
    articleColor: "bg-blue-100 text-blue-700 border-blue-200",
    title: "法人顧客の適合性評価（Iルール中間分類）",
    description:
      "全OTCデリバ取引勧誘について、Iルール4要件（ヘッジ目的・プロ投資家・リスクグレード・取引経験）を評価し、適格性の前提区分を確定する。I-B1-08でヘッジ目的除外、I-B1-09でプロ投資家除外を判定する。",
    iRuleIds: ["I-B1-07", "I-B1-08", "I-B1-09"],
    vRuleIds: ["V-B1-16", "V-B1-JUDGE-01", "V-B1-JUDGE-02", "V-B1-JUDGE-03"],
    condition:
      "CorporateDerivativeTransaction(?t) ∧ hasCustomer(?t, ?c) ∧ CorporateCustomer(?c) → IルールによるPreClassification評価",
    fibo: "fsa:CorporateDerivativeTransaction / fsa:CorporateSuitabilityProfile / fsa:HedgePurposeRecord / fsa:ProfessionalInvestorStatus",
  },
  {
    id: "Req-B1-02",
    scope: "b1",
    article: "第40条（適合性原則）",
    articleColor: "bg-blue-100 text-blue-700 border-blue-200",
    title: "デリバ経験×リスクグレードの整合性確認",
    description:
      "OTCデリバ取引のリスクグレード（Grade1〜5）と、法人顧客のデリバ取引経験区分（低・中・高）の整合性を確認する。デリバ無経験×Grade4/5商品は原則不適合（V-B1-16）。通貨オプション×実需なしも不適合（V-B1-OPT-03）。",
    iRuleIds: ["I-B1-08"],
    vRuleIds: ["V-B1-16", "V-B1-OPT-03"],
    condition:
      "derivativeExperience(?c, :ExperienceNone) ∧ productRiskGrade(?p, ?g) ∧ swrlb:greaterThan(?g, 3) → V-B1-16（High）",
    fibo: "fsa:DerivativeExperienceRecord / fsa:OTCDerivativeProduct / fsa:RiskGrade / fsa:HedgePurposeVerification",
  },
  {
    id: "Req-B1-03",
    scope: "b1",
    article: "第38条の2（不招請勧誘禁止・再勧誘禁止）",
    articleColor: "bg-orange-100 text-orange-700 border-orange-200",
    title: "勧誘受託意思確認と不招請勧誘・再勧誘管理",
    description:
      "OTCデリバ勧誘開始前に、法人顧客の勧誘受託意思確認書（SolicitationConsentRecord）を取得することが必要（I-B1-07）。未取得での勧誘開始は不招請勧誘（V-B1-12）。顧客が拒否した後の再勧誘は再勧誘禁止違反（V-B1-11）。",
    iRuleIds: ["I-B1-07"],
    vRuleIds: ["V-B1-11", "V-B1-12"],
    condition:
      "CorporateDerivativeTransaction(?t) ∧ NOT hasSolicitationConsentRecord(?t, ?r) → I-B1-07（SolicitationConsentMissing） → V-B1-12（High）",
    fibo: "fsa:SolicitationConsentRecord / fsa:CorporateDerivativeTransaction / fsa:SolicitationRefusalRecord",
  },
  {
    id: "Req-B1-04",
    scope: "b1",
    article: "第38条第2号（禁止行為：断定的判断提供）",
    articleColor: "bg-red-100 text-red-700 border-red-200",
    title: "断定的判断提供の禁止（Critical違反）",
    description:
      "勧誘記録に不確実な事項に関する断定的判断の提供が検知された場合、V-B1-13（Critical）を即時トリガー。「必ず○○になる」「確実に利益が出る」等の発言・記録が対象。エスカレーション必須。",
    iRuleIds: [],
    vRuleIds: ["V-B1-13"],
    condition:
      "SolicitationRecord(?sr) ∧ containsDeterministicJudgment(?sr, true) → V-B1-13（Critical）/ 即時エスカレーション",
    fibo: "fsa:SolicitationRecord / fsa:DeterministicJudgmentProvision / fsa:ComplianceViolation",
  },
  {
    id: "Req-B1-05",
    scope: "b1",
    article: "第39条（損失補填等の禁止）",
    articleColor: "bg-red-100 text-red-700 border-red-200",
    title: "損失補填・特別利益提供の禁止（Critical違反）",
    description:
      "顧客に対する損失補填の約束・提供、特別利益の提供約束・提供が検知された場合、V-B1-15（Critical）を即時トリガー。口頭・書面・電子媒体を問わず検知対象。エスカレーション必須。",
    iRuleIds: [],
    vRuleIds: ["V-B1-15"],
    condition:
      "CorporateDerivativeTransaction(?t) ∧ hasLossCompensationPromise(?t, true) → V-B1-15（Critical）/ 即時エスカレーション",
    fibo: "fsa:LossCompensationAgreement / fsa:SpecialProfitProvision / fsa:ComplianceViolation",
  },
  {
    id: "Req-B1-06",
    scope: "b1",
    article: "第40条の2（説明義務）+ 第37条の3（書面交付）",
    articleColor: "bg-violet-100 text-violet-700 border-violet-200",
    title: "通貨オプション追加説明義務・書面管理",
    description:
      "通貨オプション取引については、非線形損益説明（V-B1-14）・バリア条件説明（V-B1-OPT-01）・プレミアム説明（V-B1-OPT-02）の追加記録が必要。契約締結前書面の有効期限管理（V-B1-08B）も必須。",
    iRuleIds: [],
    vRuleIds: ["V-B1-14", "V-B1-OPT-01", "V-B1-OPT-02", "V-B1-08B"],
    condition:
      "CurrencyOptionTransaction(?t) ∧ NOT hasCurrencyOptionExplanationRecord(?t, ?r) → 各説明記録の欠如に応じてV-B1-14/OPT-01/02が発火",
    fibo: "fsa:CurrencyOptionTransaction / fsa:CurrencyOptionExplanationRecord / fsa:NonLinearPayoffExplanation / fsa:BarrierConditionRecord / fsa:PremiumExplanationRecord",
  },
  {
    id: "Req-B1-07",
    scope: "b1",
    article: "第45条（特定投資家適用除外）",
    articleColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    title: "特定投資家の適用除外管理",
    description:
      "特定投資家（I-B1-09：ProfessionalInvestorExempt）に該当する法人顧客を相手方とする場合、適合性原則（第40条）・不招請勧誘禁止（第38条の2第1号）等の主要V-Rulesが適用除外となる。除外要件の事前確認が必要。",
    iRuleIds: ["I-B1-09"],
    vRuleIds: ["V-B1-JUDGE-01"],
    condition:
      "CorporateCustomer(?c) ∧ isProfessionalInvestor(?c, true) → I-B1-09（ProfessionalInvestorExempt）→ V-B1-12・V-B1-16スキップ",
    fibo: "fsa:ProfessionalInvestorStatus / fsa:QualifiedInstitutionalInvestor / fsa:SuitabilityExemption",
  },
];

const ALL_REQUIREMENTS = [...M1_REQUIREMENTS, ...B1_REQUIREMENTS];

type Tab = "all" | "b1" | "m1";

function ReqCard({ req }: { req: Req }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <button
        className={cn(
          "w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors",
          req.scope === "m1" && "bg-blue-50/30 hover:bg-blue-50/60"
        )}
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-[10px] font-mono font-bold text-slate-400">{req.id}</span>
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded border", req.articleColor)}>{req.article}</span>
              {req.scope === "m1" && (
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded border bg-blue-100 text-blue-700 border-blue-200 flex items-center gap-1">
                  <Share2 className="w-2.5 h-2.5" /> M1共通
                </span>
              )}
            </div>
            <div className="text-[13px] font-bold text-slate-800 mb-1">{req.title}</div>
            <div className="flex gap-1 flex-wrap">
              {req.iRuleIds.map((r) => (
                <span key={r} className="text-[9.5px] font-mono font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">{r}</span>
              ))}
              {req.vRuleIds.map((r) => (
                <span key={r} className={cn(
                  "text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded",
                  r.startsWith("V-M1") ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"
                )}>{r}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 text-right">
            <div>
              {req.iRuleIds.length > 0 && <div className="text-[10px] text-indigo-600 font-medium">I×{req.iRuleIds.length}</div>}
              <div className="text-[10px] text-amber-600 font-medium">V×{req.vRuleIds.length}</div>
            </div>
            {open ? <Code2 className="w-4 h-4 text-violet-400" /> : <ArrowRight className="w-4 h-4 text-slate-300" />}
          </div>
        </div>
      </button>
      {open && (
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-3">
          <p className="text-[12.5px] text-slate-700 leading-relaxed">{req.description}</p>
          <div className="bg-slate-900 text-green-300 rounded-lg px-4 py-3">
            <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">SWRL条件式</div>
            <code className="text-[11.5px] leading-relaxed whitespace-pre-wrap font-mono">{req.condition}</code>
          </div>
          <div>
            <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">FIBOオントロジークラス</div>
            <code className="text-[10.5px] text-violet-700 font-mono">{req.fibo}</code>
          </div>
          <div className="flex gap-2">
            <Link href="/b1/swrl-workbench">
              <span className="text-[11px] text-amber-600 hover:underline cursor-pointer flex items-center gap-1">
                SWRLルール生成 <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
            <span className="text-slate-300">|</span>
            <Link href="/b1/matrix">
              <span className="text-[11px] text-violet-600 hover:underline cursor-pointer flex items-center gap-1">
                マトリクス確認 <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function B1Requirements() {
  const [tab, setTab] = useState<Tab>("all");

  const displayed = tab === "all" ? ALL_REQUIREMENTS : ALL_REQUIREMENTS.filter((r) => r.scope === tab);

  const allIRules  = [...new Set(ALL_REQUIREMENTS.flatMap((r) => r.iRuleIds))];
  const allVRules  = [...new Set(ALL_REQUIREMENTS.flatMap((r) => r.vRuleIds))];

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Scale className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">法令要件とSWRLルールマッピング（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 法令要件（Req-B1-01〜07）＋ M1共通要件（Req-M1）からI-Rules・V-Rulesへのマッピング
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "要件数（全）",   value: ALL_REQUIREMENTS.length,  color: "text-violet-700", bg: "bg-violet-50 border-violet-100" },
          { label: "うち B1専用",    value: B1_REQUIREMENTS.length,   color: "text-amber-700",  bg: "bg-amber-50 border-amber-100"   },
          { label: "うち M1共通",    value: M1_REQUIREMENTS.length,   color: "text-blue-700",   bg: "bg-blue-50 border-blue-100"     },
          { label: "I/V-Rules 合計", value: allIRules.length + allVRules.length, color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* タブ */}
      <div className="flex gap-2">
        {([
          { key: "all", label: `全表示（${ALL_REQUIREMENTS.length}件）` },
          { key: "b1",  label: `B1専用（${B1_REQUIREMENTS.length}件）` },
          { key: "m1",  label: `M1共通（${M1_REQUIREMENTS.length}件）` },
        ] as const).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "text-[11px] font-semibold px-3.5 py-1.5 rounded-lg border transition-colors",
              tab === t.key
                ? t.key === "m1" ? "bg-blue-600 text-white border-blue-600"
                  : t.key === "b1" ? "bg-amber-600 text-white border-amber-600"
                  : "bg-violet-600 text-white border-violet-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* M1共通バナー */}
      {tab === "all" && (
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg text-[11.5px] text-blue-700">
          <Share2 className="w-3.5 h-3.5 flex-shrink-0" />
          <span><span className="font-bold">M1共通</span>バッジの要件はM1モジュールで定義された法令要件がB1でも共通適用されます。B1専用ルールはM1共通要件をさらに法人OTCデリバ向けに拡張しています。</span>
        </div>
      )}
      {tab === "m1" && (
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg text-[11.5px] text-blue-700">
          <Share2 className="w-3.5 h-3.5 flex-shrink-0" />
          <span>以下はM1（個人向け適合性原則）で定義された法令要件のうち、B1（法人OTCデリバ）でも共通適用されるものです。B1では関連するV-Rulesが継承（INH）または修正（MOD）されています。</span>
        </div>
      )}

      {/* 要件カード */}
      <div className="space-y-3">
        {displayed.map((req) => (
          <ReqCard key={req.id} req={req} />
        ))}
      </div>
    </div>
  );
}

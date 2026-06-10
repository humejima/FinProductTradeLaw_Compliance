import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Code2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// ── 型 ────────────────────────────────────────────────────────────────────────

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
}

// ── 静的データ（seed-data.ts と同期） ─────────────────────────────────────────

const REQUIREMENTS: Req[] = [
  {
    id: "Req-M2-01",
    article: "第37条の3（書面交付義務）",
    articleColor: "bg-blue-100 text-blue-700 border-blue-200",
    title: "書面交付義務（取引開始前・契約前・契約締結時）",
    description:
      "全勧誘記録（fsa:SolicitationRecord）に対し、第37条の2の取引開始前書面・第37条の3の契約前書面・第37条の4の契約締結時書面の交付が適式に行われていることを確認する。電子交付の場合は承諾型/告知型の手続要件（第37条の3第3項・2025年改正）も充足すること。",
    iRuleIds: ["I-M2-01"],
    vRuleIds: ["V-M2-01", "V-M2-02", "V-M2-03", "V-M2-04", "V-M2-09", "V-M2-10", "V-M2-12"],
    condition:
      "ExplanationObligation(?s) が発生 ∧ documentDeliveryStatus ∈ {DocNotDelivered, DocExpired} or hasPreContractDocument missing または形式不備",
    fibo: "fsa:SolicitationRecord / fsa:PreContractDisclosureDocument / fsa:TransactionInitiationDocument / fsa:ContractConclusionDocument",
  },
  {
    id: "Req-M2-02",
    article: "第37条の3第2項（実質的説明義務）",
    articleColor: "bg-indigo-100 text-indigo-700 border-indigo-200",
    title: "実質的説明義務（説明水準の充足）",
    description:
      "全勧誘記録に対し、説明実施記録（fsa:ExplanationRecord）を作成・保存すること。I-M2-02で強化説明要求（KnowledgeLow/None×ComplexFI）、I-M2-03で高齢者強化説明要求（75歳以上）が推論された場合は各々ExplEnhanced/ExplElderlyEnhancedが必要。I-M2-04で確認書取得義務が推論された場合は理解確認書を別途取得すること。",
    iRuleIds: ["I-M2-01", "I-M2-02", "I-M2-03", "I-M2-04"],
    vRuleIds: ["V-M2-05", "V-M2-06", "V-M2-07", "V-M2-08"],
    condition:
      "explanationLevelAchieved ∈ {:ExplNone, :ExplDocumentOnly} または EnhancedExplanationRequired が推論済みで ExplStandard のまま、または確認書未取得",
    fibo: "fsa:ExplanationRecord / fsa:ComplexFinancialInstrument / fsa:ElderlyCustomerAccountHolder / fsa:ComprehensionConfirmationRecord",
  },
  {
    id: "Req-M2-03",
    article: "第45条（特定投資家除外）",
    articleColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    title: "特定投資家の説明義務適用除外管理",
    description:
      "特定投資家（fsa:isProfessionalInvestor=true）を相手方とする勧誘では、I-M2-05により説明義務（DisclosureExemptionApplies）が適用除外になる。ただし照会回答体制（inquiryResponseSystemEstablished）の整備が前提。未整備の場合はV-M2-11（High）を検出する。",
    iRuleIds: ["I-M2-05"],
    vRuleIds: ["V-M2-11"],
    condition:
      "isProfessionalInvestor(?c, true) ∧ inquiryResponseSystemEstablished(?c, false) → ExemptionViolation",
    fibo: "fibo-fbc-pas-caa:CustomerAccountHolder / fsa:DisclosureExemptionApplies / fsa:ExemptionViolation",
  },
  {
    id: "Req-M2-04",
    article: "内閣府令117条（強化説明義務）",
    articleColor: "bg-amber-100 text-amber-700 border-amber-200",
    title: "高齢顧客・低知識顧客の強化説明プロセス管理",
    description:
      "内閣府令117条1項1号に基づき、低知識顧客（KnowledgeLow/None）×複雑商品および75歳以上高齢顧客への勧誘では強化説明（ExplEnhanced/ExplElderlyEnhanced）を実施すること。高齢顧客は繰り返し確認（repeatConfirmationCount≥2）が必要。",
    iRuleIds: ["I-M2-02", "I-M2-03", "I-M2-04"],
    vRuleIds: ["V-M2-06", "V-M2-07", "V-M2-08"],
    condition:
      "EnhancedExplanationRequired または ElderlyExplanationRequired が推論済みで explanationLevelAchieved が基準未達、または確認書未取得",
    fibo: "fsa:ElderlyCustomerAccountHolder / fsa:ComplexFinancialInstrument / fsa:EnhancedExplanationRequired / fsa:ElderlyExplanationRequired",
  },
  {
    id: "Req-M2-05",
    article: "第45条ただし書（照会回答体制）",
    articleColor: "bg-teal-100 text-teal-700 border-teal-200",
    title: "特定投資家の照会回答体制整備確認",
    description:
      "第45条ただし書・内閣府令156条1号に基づき、特定投資家顧客への適用除外には照会回答体制整備（inquiryResponseSystemEstablished=true）が必須。未整備の場合は除外不適用としてV-M2-11を発動する。",
    iRuleIds: ["I-M2-05"],
    vRuleIds: ["V-M2-11"],
    condition:
      "isProfessionalInvestor(?c, true) ∧ inquiryResponseSystemEstablished(?c, false) → ExemptionViolation（V-M2-11）",
    fibo: "fibo-fbc-pas-caa:CustomerAccountHolder / fsa:ExemptionViolation",
  },
];

// ── I-Rule ラベル ──────────────────────────────────────────────────────────────

const I_RULE_LABEL: Record<string, string> = {
  "I-M2-01": "説明義務発生判定（標準説明要求）",
  "I-M2-02": "強化説明要求判定（低知識×複雑商品）",
  "I-M2-03": "高齢者強化説明要求判定（75歳以上）",
  "I-M2-04": "確認書取得義務発生判定（仕組み債・複雑投信）",
  "I-M2-05": "特定投資家の説明義務適用除外判定",
};

const V_RULE_LABEL: Record<string, string> = {
  "V-M2-01": "取引開始前書面の未交付",
  "V-M2-02": "契約前書面の未提供・期限切れ",
  "V-M2-03": "契約前書面の必須記載項目欠如",
  "V-M2-04": "電子交付の手続要件違反",
  "V-M2-05": "実質的説明義務違反（説明未実施・書面のみ）",
  "V-M2-06": "強化説明不足（低知識×複雑商品）",
  "V-M2-07": "高齢者向け強化説明の未実施・不足",
  "V-M2-08": "確認書の未取得",
  "V-M2-09": "契約締結時書面の未交付",
  "V-M2-10": "契約締結時書面の遅延交付",
  "V-M2-11": "特定投資家除外要件の未充足",
  "V-M2-12": "電子交付の形式要件違反",
};

const V_RULE_SEV: Record<string, string> = {
  "V-M2-01": "High", "V-M2-02": "Critical", "V-M2-03": "Critical",
  "V-M2-04": "High",  "V-M2-05": "Critical", "V-M2-06": "High",
  "V-M2-07": "High",  "V-M2-08": "High",     "V-M2-09": "High",
  "V-M2-10": "Medium","V-M2-11": "High",     "V-M2-12": "Medium",
};

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-300",
  High:     "bg-orange-100 text-orange-700 border-orange-300",
  Medium:   "bg-amber-100 text-amber-700 border-amber-300",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

// ── コンポーネント ─────────────────────────────────────────────────────────────

export default function M2Requirements() {
  const totalI = [...new Set(REQUIREMENTS.flatMap((r) => r.iRuleIds))].length;
  const totalV = [...new Set(REQUIREMENTS.flatMap((r) => r.vRuleIds))].length;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">
          法令要件とSWRLルールマッピング（M2）
        </h1>
        <p className="text-muted-foreground text-sm">
          第37条の2・第37条の3・第37条の4・第45条・内閣府令117条 の法令要件 → I-Rules / V-Rules 対応表
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "法令要件",    count: REQUIREMENTS.length, cls: "bg-blue-50 border-blue-200 text-blue-700" },
          { label: "マッピング済", count: REQUIREMENTS.length, cls: "bg-green-50 border-green-200 text-green-700" },
          { label: "I-Rules使用", count: totalI,              cls: "bg-teal-50 border-teal-200 text-teal-700" },
          { label: "V-Rules使用", count: totalV,              cls: "bg-red-50 border-red-200 text-red-700" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-xl border p-4 flex items-center gap-3", s.cls)}>
            <div className="text-3xl font-bold tabular-nums">{s.count}</div>
            <div className="text-[12px] font-semibold">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Mapping cards */}
      <div className="space-y-4">
        {REQUIREMENTS.map((req) => (
          <Card key={req.id} className="border-border shadow-sm bg-white">
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] font-bold text-slate-500">{req.id}</span>
                  <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold border", req.articleColor)}>
                    {req.article}
                  </span>
                  <CardTitle className="text-sm font-semibold text-slate-800">{req.title}</CardTitle>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-green-100 text-green-700 border-green-200 flex-shrink-0">
                  <CheckCircle2 className="w-3 h-3" />マッピング済
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <p className="text-[12px] text-slate-600 leading-relaxed">{req.description}</p>

              {/* Condition → Rules flow */}
              <div className="flex items-start gap-3 flex-wrap">
                {/* Condition */}
                <div className="flex-1 min-w-[200px] bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    法令要件トリガー条件
                  </div>
                  <div className="font-mono text-[10px] text-slate-700 leading-relaxed">{req.condition}</div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0 mt-6" />

                {/* Rules */}
                <div className="flex-1 min-w-[200px] space-y-2">
                  {/* I-Rules */}
                  {req.iRuleIds.length > 0 && (
                    <div className="bg-teal-50 border border-teal-200 rounded-lg p-3">
                      <div className="text-[10px] font-semibold text-teal-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                        <Code2 className="w-2.5 h-2.5" /> I-Rules（中間推論）
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {req.iRuleIds.map((id) => (
                          <Link key={id} href={`/swrl-rules/${id}`}>
                            <div className="inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity bg-white border border-teal-300 rounded px-1.5 py-0.5">
                              <span className="font-mono text-[10px] font-bold text-teal-700">{id}</span>
                              <span className="text-[9px] text-teal-600 max-w-[140px] truncate">
                                {I_RULE_LABEL[id] ?? ""}
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* V-Rules */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="text-[10px] font-semibold text-red-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                      <Code2 className="w-2.5 h-2.5" /> V-Rules（違反検出）
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {req.vRuleIds.map((id) => {
                        const sev = V_RULE_SEV[id];
                        return (
                          <Link key={id} href={`/swrl-rules/${id}`}>
                            <div className="inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity bg-white border border-red-200 rounded px-1.5 py-0.5">
                              <span className="font-mono text-[10px] font-bold text-red-700">{id}</span>
                              {sev && (
                                <Badge variant="outline" className={cn("text-[8px] px-1 py-0 leading-tight", SEV_CLS[sev])}>
                                  {SEV_JP[sev]}
                                </Badge>
                              )}
                              <span className="text-[9px] text-red-600 max-w-[120px] truncate hidden sm:inline">
                                {V_RULE_LABEL[id] ?? ""}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* FIBO classes */}
              <div className="text-[10px] text-slate-400">
                <span className="font-semibold">FIBOクラス参照：</span>
                <span className="font-mono text-blue-600 ml-1">{req.fibo}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action link */}
      <div className="flex justify-end">
        <Link href="/m2/rules">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-[12px] font-semibold hover:bg-blue-700 transition-colors cursor-pointer">
            SWRLルール（I/V）一覧へ <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}

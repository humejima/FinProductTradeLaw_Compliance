import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scale, ArrowRight, CheckCircle2, AlertTriangle, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { m4SwrlRules } from "@/data/m4-swrl-rules";

const M4_REQUIREMENTS = [
  {
    id: "req-m4-01", requirementId: "Req-M4-01",
    articleNumber: "第36条の2第1項",
    articleId: "ART-36-2",
    title: "利益相反識別・管理義務",
    description: "金融商品取引業者等は、自己取引やグループ関連会社取引において利益相反状況（fsa:ConflictOfInterestSituation）を識別し、conflictIdentificationDateを記録しなければならない。識別体制・管理規程（coiPolicyEstablished）の整備義務も含む。",
    ruleIds: ["I-M4-01", "V-M4-01", "V-M4-07"],
    fibo: "fsa:RelatedPartyTransaction / fsa:ConflictOfInterestSituation / fsa:conflictIdentificationDate",
    condition: "fsa:RelatedPartyTransaction(?t) ∧ transactionType ≠ :ThirdParty ∧ ¬conflictIdentificationDate → V-M4-01（重大）",
  },
  {
    id: "req-m4-02", requirementId: "Req-M4-02",
    articleNumber: "第36条の2",
    articleId: "ART-36-2",
    title: "情報遮断義務（チャイニーズウォール）",
    description: "インサイダー情報接触者が関与する取引においては情報遮断措置（fsa:InformationBarrier）を設置しなければならない。遮断措置が設置されていない場合（V-M4-02）、または設置後に情報共有が発生した場合（V-M4-06）のいずれも重大違反となる。プロプリエタリー取引部門との組織分離（V-M4-09）も含む。",
    ruleIds: ["I-M4-02", "V-M4-02", "V-M4-06", "V-M4-09"],
    fibo: "fsa:InformationBarrier / fsa:informationBarrierInPlace / fsa:barrierBreachDetected",
    condition: "fsa:InformationBarrierRequired(?t) ∧ informationBarrierInPlace=false → V-M4-02（重大）\nfsa:InformationBarrierRequired(?t) ∧ infoBarrierInPlace=true ∧ barrierBreachDetected=true → V-M4-06（重大）",
  },
  {
    id: "req-m4-03", requirementId: "Req-M4-03",
    articleNumber: "第36条の2第2項",
    articleId: "ART-36-2",
    title: "顧客開示義務",
    description: "会社側に有利（FirmFavorable）な利益相反取引は、顧客に対して取引前に開示しなければならない（conflictDisclosed=true）。開示のみで実質的な緩和措置を伴わない場合（V-M4-11）や、未開示のまま誠実義務に違反する場合（V-M4-08）も検出対象。",
    ruleIds: ["I-M4-03", "V-M4-03", "V-M4-08", "V-M4-11"],
    fibo: "fsa:ConflictDisclosureRecord / fsa:conflictDisclosed / fsa:mitigationMeasureApplied",
    condition: "fsa:ConflictDisclosureObligation(?t) ∧ conflictDisclosed=false → V-M4-03（高）\nfsa:ConflictDisclosureObligation(?t) ∧ FirmFavorable ∧ conflictDisclosed=false → V-M4-08（高）\nDisclosed ∧ ¬mitigationApplied ∧ FirmFavorable → V-M4-11（中）",
  },
  {
    id: "req-m4-04", requirementId: "Req-M4-04",
    articleNumber: "第36条の2",
    articleId: "ART-36-2",
    title: "同意取得義務（自己取引）",
    description: "重大な利益相反（conflictType=SelfDealingConflict）については、顧客の事前同意（customerConsentObtained=true）を取得せずに取引を実施することは禁止される。同意取得が義務付けられているにもかかわらず未取得で取引した場合は重大違反（V-M4-04）。",
    ruleIds: ["I-M4-04", "V-M4-04"],
    fibo: "fsa:ConflictOfInterestSituation / fsa:conflictType / fsa:customerConsentObtained",
    condition: "fsa:CustomerConsentRequired(?t) ∧ customerConsentObtained=false → V-M4-04（重大）",
  },
  {
    id: "req-m4-05", requirementId: "Req-M4-05",
    articleNumber: "第40条",
    articleId: "ART-40",
    title: "誠実義務（顧客利益最優先）",
    description: "金融商品取引業者等は顧客の利益を最優先に業務を遂行しなければならない（誠実義務）。グループ取引で会社側に有利な取引条件を設定した場合（GroupFavoritism）は高重篤度違反（V-M4-05）、IPO配分の不当操作は高重篤度（V-M4-12）となる。",
    ruleIds: ["I-M4-05", "V-M4-05", "V-M4-08", "V-M4-12"],
    fibo: "fsa:RelatedPartyTransaction / fsa:groupTransactionBenefit / fsa:isIPOOrNewIssue",
    condition: "fsa:GroupFavoritismDetected(?t) ∧ FirmFavorable → V-M4-05（高）\nGroupAffiliate ∧ IPO ∧ FirmFavorable → V-M4-12（高）",
  },
  {
    id: "req-m4-06", requirementId: "Req-M4-06",
    articleNumber: "内閣府令70条の4",
    articleId: "CAB-70-4",
    title: "利益相反記録の保存義務（5年）",
    description: "識別した全ての利益相反状況（ConflictOfInterestSituation）について、管理記録を5年間保存しなければならない。recordRetentionCompliant=true が設定されていない場合に中重篤度違反（V-M4-10）として検出する。",
    ruleIds: ["V-M4-10"],
    fibo: "fsa:ConflictOfInterestSituation / fsa:recordRetentionCompliant / fsa:conflictIdentificationDate",
    condition: "fsa:ConflictOfInterestSituation(?t) ∧ conflictIdentificationDate exists ∧ ¬recordRetentionCompliant=true → V-M4-10（中）",
  },
];

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

export default function M4Requirements() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Scale className="w-6 h-6 text-violet-500" />
          法令要件 ↔ SWRLルール マッピング（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          金商法第36条の2・第40条・内閣府令70条の4 ← 法令要件 → I-Rules / V-Rules の対応を一覧表示
        </p>
      </div>

      {M4_REQUIREMENTS.map((req) => {
        const rules = m4SwrlRules.filter((r) => req.ruleIds.includes(r.ruleId));
        const iRules = rules.filter((r) => r.ruleType === "I-Rule");
        const vRules = rules.filter((r) => r.ruleType === "V-Rule");
        return (
          <Card key={req.id} className="bg-white border-border shadow-sm">
            <CardHeader className="pb-3 border-b border-border/60">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="px-2 py-1 bg-blue-100 text-blue-700 rounded font-mono text-xs font-bold border border-blue-200">
                    {req.requirementId}
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold">{req.title}</CardTitle>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">{req.articleNumber}</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {req.ruleIds.map((rid) => {
                    const r = m4SwrlRules.find((x) => x.ruleId === rid);
                    const isI = r?.ruleType === "I-Rule";
                    return (
                      <span key={rid} className={cn(
                        "text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border",
                        isI ? "bg-teal-100 text-teal-700 border-teal-200"
                            : cn("border", SEV_CLS[r?.severity ?? ""] ?? "bg-slate-100 text-slate-600 border-slate-200"),
                      )}>
                        {rid}
                        {!isI && r?.severity && r.severity !== "None" && ` (${SEV_JP[r.severity]})`}
                      </span>
                    );
                  })}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">{req.description}</p>
                <div className="bg-slate-50 rounded-lg p-3 space-y-1">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">FIBOクラス</div>
                  <code className="text-[9.5px] text-violet-700 font-mono">{req.fibo}</code>
                </div>
                <div className="bg-slate-900 rounded-lg p-3 mt-2">
                  <div className="text-[9px] text-slate-400 font-semibold mb-1">条件式（SWRL/OWL）</div>
                  <pre className="text-[8.5px] text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">{req.condition}</pre>
                </div>
              </div>
              <div className="space-y-3">
                {iRules.length > 0 && (
                  <div>
                    <div className="text-[10px] font-semibold text-teal-600 mb-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> I-Rules（中間推論）
                    </div>
                    <div className="space-y-2">
                      {iRules.map((r) => (
                        <div key={r.ruleId} className="rounded-lg border border-teal-200 bg-teal-50 p-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[9px] font-bold text-teal-700">{r.ruleId}</span>
                            <ArrowRight className="w-3 h-3 text-teal-400" />
                            <span className="text-[9px] text-teal-800">{r.ruleName}</span>
                          </div>
                          <div className="text-[8.5px] text-slate-500 font-mono">{r.triggerCondition} → {r.inferenceResult}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {vRules.length > 0 && (
                  <div>
                    <div className="text-[10px] font-semibold text-red-600 mb-2 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> V-Rules（違反検知）
                    </div>
                    <div className="space-y-2">
                      {vRules.map((r) => (
                        <div key={r.ruleId} className="rounded-lg border border-red-200 bg-red-50 p-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[9px] font-bold text-red-700">{r.ruleId}</span>
                            <span className={cn("text-[8px] font-bold px-1 py-0 rounded border", SEV_CLS[r.severity] ?? "")}>
                              {SEV_JP[r.severity] ?? r.severity}
                            </span>
                            <span className="text-[9px] text-red-800">{r.ruleName}</span>
                          </div>
                          <div className="text-[8.5px] text-slate-500 font-mono">{r.inferenceResult}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                  <div className="flex items-center gap-1 mb-1 text-[10px] font-semibold text-slate-500">
                    <Code2 className="w-3 h-3" /> SWRLコード断片
                  </div>
                  {rules[0] && (
                    <pre className="text-[7.5px] font-mono text-slate-600 bg-slate-900 text-slate-300 rounded p-2 whitespace-pre-wrap">
                      {rules[0].ruleBody.slice(0, 180)}{rules[0].ruleBody.length > 180 ? "…" : ""}
                    </pre>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

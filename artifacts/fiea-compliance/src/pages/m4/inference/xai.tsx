import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, ArrowRight } from "lucide-react";

const XAI_PATHS = [
  {
    ruleId: "V-M4-04",
    title: "同意未取得での自己取引実施",
    steps: [
      "fsa:RelatedPartyTransaction(TX-001)",
      "fsa:transactionType(TX-001, :SelfDealing) → I-M4-01",
      "fsa:ConflictOfInterestSituation(TX-001)",
      "fsa:conflictType(TX-001, :SelfDealingConflict) → I-M4-04",
      "fsa:CustomerConsentRequired(TX-001)",
      "fsa:customerConsentObtained(TX-001, false) → V-M4-04",
      "fsa:ConflictOfInterestViolation(TX-001) [Critical]",
    ],
  },
  {
    ruleId: "V-M4-07",
    title: "利益相反管理規程の未整備",
    steps: [
      "fibo-fbc-pas-caa:CustomerAccountHolder(全顧客)",
      "fsa:conflictManagementPolicyEstablished(顧客, false)",
      "→ V-M4-07 直接適用",
      "fsa:ConflictOfInterestViolation(全顧客) [Critical]",
    ],
  },
];

export default function M4XaiView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-violet-500" />
          XAI推論パス（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          推論の根拠を段階的に説明するXAIビュー — SWRL推論チェーンの可視化
        </p>
      </div>
      {XAI_PATHS.map((path) => (
        <Card key={path.ruleId} className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <span className="font-mono text-red-700 bg-red-100 px-1.5 py-0.5 rounded border border-red-200 text-[10px]">{path.ruleId}</span>
              {path.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="flex flex-col gap-1">
              {path.steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`px-3 py-1.5 rounded font-mono text-[9.5px] ${
                    step.includes("Violation") ? "bg-red-900 text-red-300 border border-red-700"
                    : step.includes("→") ? "bg-violet-900 text-violet-300 border border-violet-700"
                    : "bg-slate-800 text-slate-300 border border-slate-700"
                  }`}>
                    {step}
                  </div>
                  {i < path.steps.length - 1 && <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

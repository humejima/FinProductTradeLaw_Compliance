import { useListRequirements } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scale, ArrowRight, CheckCircle2, AlertTriangle, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

// ── M1要件ごとのトリガー条件・FIBOクラス参照 (静的補足データ) ─────────────────

const REQ_DETAIL: Record<string, { condition: string; fibo: string }> = {
  "REQ-M1-001": {
    condition: "CustomerAccountHolder の ageBand / financialAssetBand / knowledgeLevel / riskToleranceBand / investmentObjective が未記録または不正値の場合",
    fibo: "fibo-fbc-fct-fse:CustomerAccountHolder / fsa:ageBand / fsa:knowledgeLevel",
  },
  "REQ-M1-002": {
    condition: "FinancialInstrument の riskGrade / complexityLevel / liquidityLevel が未設定または範囲外の場合",
    fibo: "fibo-fbc-fi-fi:FinancialInstrument / fsa:ProductRiskGrade / fsa:complexityLevel",
  },
  "REQ-M1-003": {
    condition: "ElderlyCustomerAccountHolder（age ≥ 75）が複雑性高商品 (ComplexFinancialInstrument) に勧誘される場合",
    fibo: "fsa:ElderlyCustomerAccountHolder / fibo-fbc-fi-fi:ComplexFinancialInstrument / fsa:SolicitationRecord",
  },
  "REQ-M1-004": {
    condition: "SolicitationRecord が存在するが、対応する ExplanationRecord が存在しない場合",
    fibo: "fsa:ExplanationRecord / fsa:SolicitationRecord",
  },
  "REQ-M1-005": {
    condition: "knowledgeLevel = KnowledgeLow ∧ ComplexFinancialInstrument ∧ explanationLevel = ExplanationStandard",
    fibo: "fsa:knowledgeLevel / fibo-fbc-fi-fi:ComplexFinancialInstrument / fsa:ExplanationRecord.explanationLevel",
  },
  "REQ-M1-006": {
    condition: "SolicitationRecord の顧客属性と商品リスクが不一致の場合（適合性スコアが閾値未満）",
    fibo: "fsa:SolicitationRecord / fsa:SuitabilityViolation / fsa:ComplianceAlert",
  },
};

// ── 条文バッジのカラーマッピング ──────────────────────────────────────────────

function articleColor(num: string | undefined): string {
  if (!num) return "bg-slate-100 text-slate-600 border-slate-200";
  if (num.includes("40条の2")) return "bg-violet-100 text-violet-700 border-violet-200";
  if (num.includes("40条"))    return "bg-blue-100 text-blue-700 border-blue-200";
  if (num.includes("37条"))    return "bg-teal-100 text-teal-700 border-teal-200";
  if (num.includes("内閣府令")) return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

// ── ルールIDのバッジスタイル ──────────────────────────────────────────────────

function ruleStyle(ruleId: string): string {
  if (ruleId.startsWith("V-")) return "bg-red-50 text-red-700 border-red-200";
  if (ruleId.startsWith("I-")) return "bg-teal-50 text-teal-700 border-teal-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
}

export default function Requirements() {
  const { data: requirements, isLoading } = useListRequirements();

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-5xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-20 w-full rounded-xl" />
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-44 w-full rounded-xl" />)}
      </div>
    );
  }

  const mapped   = requirements?.filter((r) => r.ruleIds.length > 0) ?? [];
  const unmapped = requirements?.filter((r) => r.ruleIds.length === 0) ?? [];

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Scale className="w-6 h-6 text-primary" /> 法令要件とSWRLルールマッピング（M1）
        </h1>
        <p className="text-sm text-muted-foreground">
          第40条・第40条の2・内閣府令117条 の法令要件 → I-Rules / V-Rules SWRLルール対応表
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "マッピング済",  count: mapped.length,   cls: "bg-green-50 border-green-200 text-green-700" },
          { label: "一部マッピング", count: 0,               cls: "bg-amber-50 border-amber-200 text-amber-700" },
          { label: "未マッピング",   count: unmapped.length, cls: "bg-slate-50 border-slate-200 text-slate-600" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-xl border p-4 flex items-center gap-3", s.cls)}>
            <div className="text-3xl font-bold tabular-nums">{s.count}</div>
            <div className="text-[12px] font-semibold">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Requirement cards */}
      <div className="space-y-4">
        {requirements?.map((req) => {
          const isMapped = req.ruleIds.length > 0;
          const detail = REQ_DETAIL[req.requirementId];

          return (
            <Card key={req.id} className="border-border shadow-sm bg-white">
              <CardHeader className="pb-3 border-b border-slate-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={`/requirements/${req.id}`}>
                      <span className="font-mono text-[11px] font-bold text-slate-500 hover:text-primary cursor-pointer">
                        {req.requirementId}
                      </span>
                    </Link>
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                      articleColor(req.articleNumber),
                    )}>
                      {req.articleNumber || req.articleId}
                    </span>
                    <CardTitle className="text-sm font-semibold text-slate-800">{req.title}</CardTitle>
                  </div>
                  {isMapped ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0 bg-green-100 text-green-700 border-green-200">
                      <CheckCircle2 className="w-3 h-3" /> マッピング済
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0 bg-slate-100 text-slate-500 border-slate-200">
                      <AlertTriangle className="w-3 h-3" /> 未マッピング
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-3">
                <p className="text-[12px] text-slate-600 leading-relaxed">{req.description}</p>

                {/* Trigger → Rule mapping */}
                <div className="flex items-start gap-4">
                  <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      法令要件トリガー条件
                    </div>
                    <div className="font-mono text-[11px] text-slate-700 leading-relaxed">
                      {detail?.condition ?? req.description}
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0 mt-4" />

                  {isMapped ? (
                    <div className="flex-1 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="text-[10px] font-semibold text-blue-400 uppercase tracking-wide mb-1.5">
                        対応SWRLルール
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {req.ruleIds.map((ruleId) => (
                          <Link key={ruleId} href={`/swrl-rules/${ruleId}`}>
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-bold border cursor-pointer hover:opacity-80 transition-opacity",
                              ruleStyle(ruleId),
                            )}>
                              <Code2 className="w-3 h-3" />
                              {ruleId}
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-2 flex justify-end">
                        <Link href={`/swrl-rules/${req.ruleIds[0]}`}>
                          <span className="text-[10px] text-blue-500 hover:underline cursor-pointer flex items-center gap-0.5">
                            ルール詳細 <ArrowRight className="w-2.5 h-2.5" />
                          </span>
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                        SWRLルール
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[11px] text-slate-400">未割当</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* FIBO class reference */}
                {detail?.fibo && (
                  <div className="text-[10px] text-slate-400">
                    <span className="font-semibold">FIBOクラス参照：</span>
                    <span className="font-mono text-blue-600 ml-1">{detail.fibo}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action link */}
      <div className="flex justify-end">
        <Link href="/swrl-rules">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-[12px] font-semibold hover:bg-blue-700 transition-colors cursor-pointer">
            SWRLルール一覧へ <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}

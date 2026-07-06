import { useListArticles, useListRequirements } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, BookOpen, Scale, CheckCircle2, AlertTriangle, Code2, ArrowRight, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const REQ_DETAIL: Record<string, { condition: string; fibo: string }> = {
  "Req-M1-01": {
    condition: "CustomerAccountHolder の ageBand / financialAssetBand / knowledgeLevel / riskToleranceBand / investmentObjective が未記録または不正値",
    fibo: "fibo-fbc-fct-fse:CustomerAccountHolder / fsa:ageBand / fsa:knowledgeLevel",
  },
  "Req-M1-02": {
    condition: "FinancialInstrument の riskGrade / complexityLevel / liquidityLevel が未設定または範囲外",
    fibo: "fibo-fbc-fi-fi:FinancialInstrument / fsa:ProductRiskGrade / fsa:complexityLevel",
  },
  "Req-M1-03": {
    condition: "ElderlyCustomerAccountHolder（age ≥ 75）が ComplexFinancialInstrument に勧誘される場合",
    fibo: "fsa:ElderlyCustomerAccountHolder / fibo-fbc-fi-fi:ComplexFinancialInstrument / fsa:SolicitationRecord",
  },
  "Req-M1-04": {
    condition: "SolicitationRecord が存在するが、対応する ExplanationRecord が存在しない場合",
    fibo: "fsa:ExplanationRecord / fsa:SolicitationRecord",
  },
  "Req-M1-05": {
    condition: "knowledgeLevel = KnowledgeLow ∧ ComplexFinancialInstrument ∧ explanationLevel = ExplanationStandard",
    fibo: "fsa:knowledgeLevel / fibo-fbc-fi-fi:ComplexFinancialInstrument / fsa:ExplanationRecord.explanationLevel",
  },
  "Req-M1-06": {
    condition: "SolicitationRecord の顧客属性と商品リスクが不一致（適合性スコアが閾値未満）",
    fibo: "fsa:SolicitationRecord / fsa:SuitabilityViolation / fsa:ComplianceAlert",
  },
};

function articleBadgeStyle(num: string | undefined): string {
  if (!num) return "bg-slate-100 text-slate-600 border-slate-200";
  if (num.includes("40条の2")) return "bg-violet-100 text-violet-700 border-violet-200";
  if (num.includes("40条"))    return "bg-blue-100 text-blue-700 border-blue-200";
  if (num.includes("37条"))    return "bg-teal-100 text-teal-700 border-teal-200";
  if (num.includes("内閣府令")) return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

function ruleStyle(ruleId: string): string {
  if (ruleId.startsWith("V-")) return "bg-red-50 text-red-700 border-red-200";
  if (ruleId.startsWith("I-")) return "bg-teal-50 text-teal-700 border-teal-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
}

export default function ArticleRelatedRequirements() {
  const { data: articles, isLoading: aLoading } = useListArticles();
  const { data: requirements, isLoading: rLoading } = useListRequirements();
  const isLoading = aLoading || rLoading;

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
      </div>
    );
  }

  const reqMap = new Map((requirements ?? []).map((r) => [r.requirementId, r]));

  const totalReqs   = requirements?.length ?? 0;
  const fiboMapped  = Object.keys(REQ_DETAIL).length;
  const swrlMapped  = requirements?.filter((r) => r.ruleIds.length > 0).length ?? 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Link href="/law" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-3">
          <ArrowLeft className="w-4 h-4" /> 法令ダッシュボード
        </Link>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Scale className="w-7 h-7 text-blue-600" />
          条文配下 Related Requirements
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          法令条文ごとの要件一覧 — 法令要件 × FIBO分類 × SWRLマッピング対応表
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "取込条文数",      value: articles?.length ?? 0, color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
          { label: "総要件数",        value: totalReqs,              color: "text-blue-700",  bg: "bg-blue-50 border-blue-200" },
          { label: "SWRLルール紐付済", value: swrlMapped,            color: "text-green-700", bg: "bg-green-50 border-green-200" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-xl border p-4 text-center", s.bg)}>
            <div className={cn("text-3xl font-bold", s.color)}>{s.value}</div>
            <div className="text-xs font-semibold text-slate-600 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Usage hint */}
      <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-800">
        <Info className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-500" />
        <span>
          <span className="font-bold">要件ID</span>（例：<span className="font-mono font-bold">Req-M1-01</span>）をクリックすると、
          その要件の <span className="font-bold">FIBO明細</span>（FIBOクラス参照・SWRLルール詳細）にジャンプします。
        </span>
      </div>

      {/* Per-article sections */}
      <div className="space-y-5">
        {articles?.map((article) => {
          const reqs = (requirements ?? []).filter((r) => r.articleId === article.id || r.articleNumber === article.articleNumber);

          return (
            <div key={article.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              {/* Article header */}
              <div className="flex items-center gap-3 px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                <BookOpen className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span className={cn("px-2 py-0.5 rounded-full text-[11px] font-bold border", articleBadgeStyle(article.articleNumber))}>
                  {article.articleNumber}
                </span>
                <span className="font-bold text-sm text-slate-800">{article.title}</span>
                <Badge variant="secondary" className="ml-2 text-xs">{article.category}</Badge>
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">{reqs.length} 要件</span>
                  <Link href={`/articles/${article.id}`}>
                    <span className="text-[11px] text-primary hover:underline flex items-center gap-0.5 cursor-pointer">
                      全文 <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                </div>
              </div>

              {reqs.length === 0 ? (
                <div className="px-5 py-5 text-sm text-slate-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> この条文に紐付く要件はありません
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500">
                        <th className="px-4 py-2.5 text-left font-semibold w-28">要件ID</th>
                        <th className="px-4 py-2.5 text-left font-semibold w-48">タイトル</th>
                        <th className="px-4 py-2.5 text-left font-semibold">法令要件トリガー条件</th>
                        <th className="px-4 py-2.5 text-left font-semibold w-72">FIBOクラス参照</th>
                        <th className="px-4 py-2.5 text-center font-semibold w-36">SWRLルール</th>
                        <th className="px-4 py-2.5 text-center font-semibold w-24">状態</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reqs.map((req) => {
                        const detail  = REQ_DETAIL[req.requirementId];
                        const isMapped = req.ruleIds.length > 0;
                        const fiboClasses = detail?.fibo?.split(" / ") ?? [];

                        return (
                          <tr key={req.id} className="hover:bg-blue-50/30 transition-colors">
                            {/* 要件ID */}
                            <td className="px-4 py-3 align-top">
                              <Link href={`/requirements/${req.id}`}>
                                <span className="font-mono font-bold text-blue-700 hover:underline cursor-pointer text-[11px]">
                                  {req.requirementId}
                                </span>
                              </Link>
                            </td>

                            {/* タイトル */}
                            <td className="px-4 py-3 align-top">
                              <span className="font-semibold text-slate-800">{req.title}</span>
                            </td>

                            {/* トリガー条件 */}
                            <td className="px-4 py-3 align-top">
                              <p className="text-slate-600 leading-relaxed">
                                {detail?.condition ?? req.description}
                              </p>
                            </td>

                            {/* FIBOクラス */}
                            <td className="px-4 py-3 align-top">
                              {fiboClasses.length > 0 ? (
                                <div className="flex flex-col gap-1">
                                  {fiboClasses.map((cls, i) => (
                                    <span key={i} className="font-mono text-[10px] text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded leading-tight">
                                      {cls.trim()}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-slate-300 italic">—</span>
                              )}
                            </td>

                            {/* SWRLルール */}
                            <td className="px-4 py-3 align-top">
                              {isMapped ? (
                                <div className="flex flex-wrap gap-1 justify-center">
                                  {req.ruleIds.map((rId) => (
                                    <Link key={rId} href={`/swrl-rules/${rId}`}>
                                      <span className={cn(
                                        "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded font-mono font-bold border cursor-pointer hover:opacity-80 text-[10px]",
                                        ruleStyle(rId),
                                      )}>
                                        <Code2 className="w-2.5 h-2.5" />{rId}
                                      </span>
                                    </Link>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-center text-slate-300 italic text-[10px]">未割当</div>
                              )}
                            </td>

                            {/* 状態 */}
                            <td className="px-4 py-3 align-top">
                              <div className="flex justify-center">
                                {isMapped ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border bg-green-50 text-green-700 border-green-200">
                                    <CheckCircle2 className="w-3 h-3" /> 完了
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border bg-amber-50 text-amber-600 border-amber-200">
                                    <AlertTriangle className="w-3 h-3" /> 未
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer action */}
      <div className="flex justify-end gap-3">
        <Link href="/requirements">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:border-slate-300 cursor-pointer">
            要件×SWRLマッピング詳細 <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
        <Link href="/swrl-rules">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer">
            SWRLルール一覧へ <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>
    </div>
  );
}

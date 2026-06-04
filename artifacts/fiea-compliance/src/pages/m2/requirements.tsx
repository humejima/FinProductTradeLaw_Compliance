import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type MappingStatus = "mapped" | "partial" | "unmapped";

const REQUIREMENTS: {
  id: string;
  code: string;
  article: string;
  articleColor: string;
  title: string;
  description: string;
  swrlRule: string | null;
  swrlTitle: string | null;
  status: MappingStatus;
  fibo: string;
  condition: string;
}[] = [
  {
    id: "REQ-M2-001",
    code: "REQ-M2-001",
    article: "第40条の2",
    articleColor: "bg-violet-100 text-violet-700 border-violet-200",
    title: "説明記録の作成・保存",
    description: "勧誘を行ったすべての顧客に対し、説明実施の記録（ExplanationRecord）を作成・保存しなければならない。",
    swrlRule: "V-08",
    swrlTitle: "説明記録なし → ExplanationDeficiency（High）",
    status: "mapped",
    fibo: "fsa:ExplanationRecord / fsa:SolicitationRecord",
    condition: "SolicitationRecord が存在するが、対応する ExplanationRecord が存在しない場合",
  },
  {
    id: "REQ-M2-002",
    code: "REQ-M2-002",
    article: "第37条の3",
    articleColor: "bg-blue-100 text-blue-700 border-blue-200",
    title: "契約締結前書面の交付",
    description: "金融商品取引契約締結前に、リスク・手数料等を記載した書面を顧客に交付しなければならない。",
    swrlRule: "V-08",
    swrlTitle: "説明記録なし → ExplanationDeficiency（High）",
    status: "mapped",
    fibo: "fsa:ExplanationRecord.documentDelivered / fibo-fbc-fi-fi:FinancialInstrument",
    condition: "ExplanationRecord.documentDelivered = false の場合",
  },
  {
    id: "REQ-M2-003",
    code: "REQ-M2-003",
    article: "第40条の2",
    articleColor: "bg-violet-100 text-violet-700 border-violet-200",
    title: "知識レベルに応じた適切な説明",
    description: "顧客の知識・経験に照らして必要な方法・程度で説明しなければならない。低知識顧客には拡充説明（ExplanationEnhanced）を要する。",
    swrlRule: "V-09",
    swrlTitle: "低知識×複雑商品×標準説明 → EnhancedExplanationRequired（Medium）",
    status: "mapped",
    fibo: "fsa:knowledgeLevel / fibo-fbc-fi-fi:ComplexFinancialInstrument / fsa:ExplanationRecord.explanationLevel",
    condition: "knowledgeLevel = KnowledgeLow ∧ ComplexFinancialInstrument ∧ explanationLevel = ExplanationStandard",
  },
  {
    id: "REQ-M2-004",
    code: "REQ-M2-004",
    article: "内閣府令117条",
    articleColor: "bg-amber-100 text-amber-700 border-amber-200",
    title: "高齢顧客理解度確認",
    description: "70歳以上高齢顧客に複雑な金融商品を勧誘する場合、理解度確認を実施しなければならない。",
    swrlRule: "V-09",
    swrlTitle: "低知識×複雑商品×標準説明 → EnhancedExplanationRequired（Medium）",
    status: "partial",
    fibo: "fsa:ExplanationRecord.comprehensionConfirmed / fsa:Customer.age",
    condition: "age ≥ 70 ∧ ComplexFinancialInstrument ∧ comprehensionConfirmed = false",
  },
  {
    id: "REQ-M2-005",
    code: "REQ-M2-005",
    article: "内閣府令117条",
    articleColor: "bg-amber-100 text-amber-700 border-amber-200",
    title: "家族同席推奨",
    description: "必要に応じて家族等の同席を推奨しなければならない。",
    swrlRule: null,
    swrlTitle: null,
    status: "unmapped",
    fibo: "fsa:ExplanationRecord（familyPresence フィールド未実装）",
    condition: "（V-10 候補）age ≥ 70 ∧ 単独来店",
  },
];

const STATUS_META: Record<MappingStatus, { label: string; cls: string; icon: React.ElementType }> = {
  mapped:   { label: "マッピング済",   cls: "bg-green-100 text-green-700 border-green-200", icon: CheckCircle2  },
  partial:  { label: "一部マッピング", cls: "bg-amber-100 text-amber-700 border-amber-200", icon: AlertTriangle },
  unmapped: { label: "未マッピング",   cls: "bg-slate-100 text-slate-500 border-slate-200", icon: AlertTriangle },
};

export default function M2Requirements() {
  const mappedCount   = REQUIREMENTS.filter((r) => r.status === "mapped").length;
  const partialCount  = REQUIREMENTS.filter((r) => r.status === "partial").length;
  const unmappedCount = REQUIREMENTS.filter((r) => r.status === "unmapped").length;

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">
          法令要件とSWRLルールマッピング（M2）
        </h1>
        <p className="text-muted-foreground text-sm">
          第37条の3・第40条の2・内閣府令117条 の法令要件 → V-08/V-09 SWRLルール対応表
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "マッピング済",   count: mappedCount,   cls: "bg-green-50 border-green-200 text-green-700" },
          { label: "一部マッピング", count: partialCount,  cls: "bg-amber-50 border-amber-200 text-amber-700" },
          { label: "未マッピング",   count: unmappedCount, cls: "bg-slate-50 border-slate-200 text-slate-600" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-xl border p-4 flex items-center gap-3", s.cls)}>
            <div className="text-3xl font-bold tabular-nums">{s.count}</div>
            <div className="text-[12px] font-semibold">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Mapping table */}
      <div className="space-y-4">
        {REQUIREMENTS.map((req) => {
          const sm = STATUS_META[req.status];
          return (
            <Card key={req.id} className="border-border shadow-sm bg-white">
              <CardHeader className="pb-3 border-b border-slate-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[11px] font-bold text-slate-500">{req.code}</span>
                    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold border", req.articleColor)}>
                      {req.article}
                    </span>
                    <CardTitle className="text-sm font-semibold text-slate-800">{req.title}</CardTitle>
                  </div>
                  <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0", sm.cls)}>
                    <sm.icon className="w-3 h-3" />
                    {sm.label}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-3">
                <p className="text-[12px] text-slate-600 leading-relaxed">{req.description}</p>

                {/* SWRL mapping */}
                <div className="flex items-start gap-4">
                  <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">法令要件トリガー条件</div>
                    <div className="font-mono text-[11px] text-slate-700">{req.condition}</div>
                  </div>

                  {req.swrlRule ? (
                    <>
                      <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0 mt-4" />
                      <div className="flex-1 bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="text-[10px] font-semibold text-blue-400 uppercase tracking-wide mb-1.5">対応SWRLルール</div>
                        <Link href="/m2/rules">
                          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
                            <span className="font-mono text-sm font-bold text-blue-700">{req.swrlRule}</span>
                            <span className="text-[11px] text-blue-600">{req.swrlTitle}</span>
                            <ArrowRight className="w-3 h-3 text-blue-400 ml-auto" />
                          </div>
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0 mt-4" />
                      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">SWRLルール</div>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-[11px] text-slate-400">未割当（V-10候補）</span>
                          <Link href="/m2/swrl-workbench">
                            <span className="ml-2 text-[11px] text-blue-600 hover:underline cursor-pointer">生成ワークベンチへ →</span>
                          </Link>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* FIBO class */}
                <div className="text-[10px] text-slate-400">
                  <span className="font-semibold">FIBOクラス参照：</span>
                  <span className="font-mono text-blue-600 ml-1">{req.fibo}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action link */}
      <div className="flex justify-end">
        <Link href="/m2/swrl-workbench">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-[12px] font-semibold hover:bg-blue-700 transition-colors cursor-pointer">
            SWRLルール生成ワークベンチへ <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { Zap, ChevronRight, Copy, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const GENERATED_RULES = [
  {
    id: "V-M2-01",
    title: "説明記録なし → ExplanationDeficiency（High）",
    article: "第40条の2 / 第37条の3",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-M2-01 + Req-M2-02",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    swrl: `SolicitationRecord(?sr) ^
hasSolicitationStatus(?sr, :Solicited) ^
NOT hasExplanationRecord(?sr, ?er)
→
ExplanationDeficiency(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?sr)`,
    testCase: "sol-020（田中義雄 × EB債）: 説明記録なし → V-M2-01 発火 ✓",
  },
  {
    id: "V-M2-02",
    title: "低知識×複雑商品×標準説明 → EnhancedExplanationRequired（Medium）",
    article: "第40条の2 / 内閣府令117条",
    severity: "Medium",
    severityCls: "bg-amber-100 text-amber-700 border-amber-200",
    source: "Req-M2-03 + Req-M2-04",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    swrl: `SolicitationRecord(?sr) ^
hasExplanationRecord(?sr, ?er) ^
ExplanationRecord(?er) ^
hasExplanationLevel(?er, :ExplanationStandard) ^
hasCustomer(?sr, ?c) ^
knowledgeLevel(?c, :KnowledgeLow) ^
hasInstrument(?sr, ?p) ^
ComplexFinancialInstrument(?p)
→
EnhancedExplanationRequired(?vio) ^
hasViolationSeverity(?vio, :Medium) ^
isTriggeredBy(?vio, ?sr)`,
    testCase: "sol-025（鈴木美咲 × 仕組債）: KnowledgeLow × Complex × Standard → V-M2-02 発火 ✓",
  },
  {
    id: "V-M2-03",
    title: "高齢顧客×家族同席なし → FamilyPresenceRequired（候補）",
    article: "内閣府令117条",
    severity: "Low",
    severityCls: "bg-slate-100 text-slate-600 border-slate-200",
    source: "Req-M2-05",
    status: "ドラフト",
    statusCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `SolicitationRecord(?sr) ^
hasCustomer(?sr, ?c) ^
customerAge(?c, ?age) ^
swrlb:greaterThanOrEqual(?age, 70) ^
hasInstrument(?sr, ?p) ^
ComplexFinancialInstrument(?p) ^
hasExplanationRecord(?sr, ?er) ^
familyPresent(?er, false)
→
FamilyPresenceRequired(?vio) ^
hasViolationSeverity(?vio, :Low) ^
isTriggeredBy(?vio, ?sr)`,
    testCase: "（テストケース未定義 — 実装予定）",
  },
];

export default function M2SwrlWorkbench() {
  const [copied, setCopied] = useState<string | null>(null);

  function handleCopy(id: string, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">
          SWRLルール生成（M2）
        </h1>
        <p className="text-muted-foreground text-sm">
          第37条の3・第40条の2・内閣府令117条 法令要件から生成した SWRL ルール一覧 / V-08・V-09・V-10（候補）
        </p>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-[12px] text-slate-400 flex-wrap">
        <Link href="/m2/articles">
          <span className="hover:text-blue-600 cursor-pointer">条文取込</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/m2/requirements">
          <span className="hover:text-blue-600 cursor-pointer">要件マッピング</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-600 font-semibold">SWRLルール生成</span>
      </div>

      {/* Rule cards */}
      <div className="space-y-5">
        {GENERATED_RULES.map((rule) => (
          <Card key={rule.id} className="border-border shadow-sm bg-white">
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Zap className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <span className="font-mono text-sm font-bold text-slate-800">{rule.id}</span>
                  <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold border", rule.severityCls)}>
                    {rule.severity}
                  </span>
                  <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold border", rule.statusCls)}>
                    {rule.status}
                  </span>
                </div>
                <Link href="/m2/rules">
                  <span className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 cursor-pointer flex-shrink-0">
                    詳細 <ChevronRight className="w-3 h-3" />
                  </span>
                </Link>
              </div>
              <CardTitle className="text-sm font-semibold text-slate-700 mt-1">{rule.title}</CardTitle>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-[10px] font-mono font-semibold bg-blue-50 border border-blue-200 text-blue-700 px-2 py-0.5 rounded">
                  {rule.article}
                </span>
                <span className="text-[10px] text-slate-400">ソース要件：{rule.source}</span>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-3">
              {/* SWRL code */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">生成SWRLルール</div>
                  <button
                    onClick={() => handleCopy(rule.id, rule.swrl)}
                    className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {copied === rule.id ? (
                      <><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> コピー済</>
                    ) : (
                      <><Copy className="w-3.5 h-3.5" /> コピー</>
                    )}
                  </button>
                </div>
                <div className="bg-slate-950 rounded-lg px-4 py-3 text-[11px] font-mono text-green-300 leading-relaxed overflow-x-auto">
                  <pre className="whitespace-pre-wrap">{rule.swrl}</pre>
                </div>
              </div>

              {/* Test case */}
              <div className="flex items-start gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="text-[11px] text-blue-700">
                  <span className="font-semibold">テストケース：</span>{rule.testCase}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action note */}
      <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800">
        <Zap className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span>
          <strong>V-10（家族同席）</strong> はドラフト段階です。
          Req-M2-05（内閣府令117条）の要件に基づき、
          <code className="font-mono mx-1">fsa:ExplanationRecord.familyPresent</code>
          フィールドの実装後に確定予定。
        </span>
      </div>
    </div>
  );
}

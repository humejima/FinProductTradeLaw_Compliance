import { cn } from "@/lib/utils";
import { Code2, AlertTriangle, BookOpen, ChevronRight } from "lucide-react";

const RULES = [
  {
    id: "V-08",
    title: "説明記録なし → ExplanationDeficiency（High）",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    article: "金商法第40条の2 / 第37条の3",
    description: "勧誘記録に対応する説明実施記録（fsa:ExplanationRecord）が存在しない場合、ExplanationDeficiency（High）を生成する。",
    antecedent: [
      "fsa:SolicitationRecord(?sr)",
      "fsa:hasSolicitationStatus(?sr, :Solicited)",
      "NOT fsa:hasExplanationRecord(?sr, ?er)",
    ],
    consequent: [
      "fsa:ExplanationDeficiency(?vio)",
      "fsa:hasViolationSeverity(?vio, :High)",
      "fsa:isTriggeredBy(?vio, ?sr)",
    ],
    fibo: "fsa:ExplanationRecord（M2独自） / fsa:ExplanationDeficiency（SuitabilityViolation サブクラス）",
    action: "ActionRequireExplanationRecord — 説明記録の即時作成・保存",
    color: "border-l-orange-500 bg-orange-50/40",
    codeCls: "bg-orange-950/5 border-orange-200",
  },
  {
    id: "V-09",
    title: "低知識×複雑商品×標準説明 → EnhancedExplanationRequired（Medium）",
    severity: "Medium",
    severityCls: "bg-amber-100 text-amber-700 border-amber-200",
    article: "金商法第40条の2 / 内閣府令117条",
    description: "金融知識が低い顧客（KnowledgeLow）に複雑な金融商品（ComplexFinancialInstrument）を標準説明のみで勧誘した場合、EnhancedExplanationRequired（Medium）を生成する。",
    antecedent: [
      "fsa:SolicitationRecord(?sr)",
      "fsa:hasExplanationRecord(?sr, ?er)",
      "fsa:ExplanationRecord(?er)",
      "fsa:hasExplanationLevel(?er, :ExplanationStandard)",
      "fsa:hasCustomer(?sr, ?c)",
      "fsa:knowledgeLevel(?c, :KnowledgeLow)",
      "fsa:hasInstrument(?sr, ?p)",
      "fibo-fbc-fi-fi:ComplexFinancialInstrument(?p)",
    ],
    consequent: [
      "fsa:EnhancedExplanationRequired(?vio)",
      "fsa:hasViolationSeverity(?vio, :Medium)",
      "fsa:isTriggeredBy(?vio, ?sr)",
    ],
    fibo: "fibo-fbc-fi-fi:ComplexFinancialInstrument（FIBO直接使用）/ fsa:ExplanationRecord（M2独自）",
    action: "ActionUpgradeExplanation — 拡充説明（ExplanationEnhanced）への格上げ",
    color: "border-l-amber-500 bg-amber-50/40",
    codeCls: "bg-amber-950/5 border-amber-200",
  },
];

export default function M2Rules() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">SWRLルール詳細（V-08 / V-09）</h1>
        <p className="text-sm text-slate-500 mt-1">M2 説明義務モジュール SWRL知識モデル — 金商法「説明義務」SWRL知識モデルに基づく</p>
      </div>

      {/* FIBO共用説明 */}
      <div className="flex items-start gap-2 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800">
        <ChevronRight className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
        <span>
          <strong>スキーマ共用方針：</strong>
          fibo-fbc-fi-fi:ComplexFinancialInstrument 等の FIBO クラスは M1 と共用。
          fsa:ExplanationRecord / fsa:ExplanationDeficiency / fsa:EnhancedExplanationRequired は M2 固有クラスとして FSA独自定義。
        </span>
      </div>

      {RULES.map((rule) => (
        <div key={rule.id} className={cn("rounded-xl border-l-4 border border-slate-200 shadow-sm p-0 overflow-hidden", rule.color)}>
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200/60 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 shadow-sm">
                <AlertTriangle className="w-5 h-5 text-slate-500" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm font-bold text-slate-800">{rule.id}</span>
                  <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border", rule.severityCls)}>
                    {rule.severity}
                  </span>
                </div>
                <div className="text-[13px] font-semibold text-slate-700">{rule.title}</div>
                <div className="text-[11px] text-slate-500 mt-1">{rule.description}</div>
              </div>
            </div>
          </div>

          {/* SWRL body */}
          <div className="px-6 py-4 space-y-4">
            {/* Antecedent */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Code2 className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">前件（Antecedent）</span>
              </div>
              <div className={cn("rounded-lg border font-mono text-[11px] p-3 space-y-1", rule.codeCls)}>
                {rule.antecedent.map((line, i) => (
                  <div key={i} className={cn("pl-2", line.startsWith("NOT") ? "text-red-600 font-bold" : "text-slate-700")}>
                    {i > 0 && <span className="text-slate-400 mr-2">∧</span>}
                    {line}
                  </div>
                ))}
              </div>
            </div>

            {/* Arrow */}
            <div className="text-center text-slate-400 font-bold text-lg">⟹</div>

            {/* Consequent */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Code2 className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">後件（Consequent）</span>
              </div>
              <div className={cn("rounded-lg border font-mono text-[11px] p-3 space-y-1", rule.codeCls)}>
                {rule.consequent.map((line, i) => (
                  <div key={i} className="pl-2 text-slate-700">
                    {i > 0 && <span className="text-slate-400 mr-2">∧</span>}
                    {line}
                  </div>
                ))}
              </div>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-2">
                <BookOpen className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-[10px] font-semibold text-slate-400 uppercase">根拠条文</div>
                  <div className="text-[11px] font-mono font-semibold text-slate-700 mt-0.5">{rule.article}</div>
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase">必要措置</div>
                <div className="text-[11px] font-mono text-slate-700 mt-0.5">{rule.action}</div>
              </div>
              <div className="col-span-2">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">FIBOクラス参照</div>
                <div className="text-[11px] font-mono text-blue-700 mt-0.5">{rule.fibo}</div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

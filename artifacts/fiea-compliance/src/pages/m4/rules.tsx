import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";
import { m4SwrlRules } from "@/data/m4-swrl-rules";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  None:     "bg-slate-100 text-slate-500 border-slate-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中", None: "—" };

export default function M4Rules() {
  const iRules = m4SwrlRules.filter((r) => r.ruleType === "I-Rule");
  const vRules = m4SwrlRules.filter((r) => r.ruleType === "V-Rule");

  const RuleCard = ({ rule }: { rule: typeof m4SwrlRules[number] }) => (
    <Card className="bg-white border-border shadow-sm">
      <CardHeader className="pb-2 border-b border-border/60">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-700">{rule.ruleId}</span>
            <Badge variant="outline" className={cn(
              "text-[9px] font-mono",
              rule.ruleType === "I-Rule"
                ? "bg-teal-100 text-teal-700 border-teal-200"
                : "bg-red-100 text-red-700 border-red-200",
            )}>
              {rule.ruleType}
            </Badge>
            {rule.severity !== "None" && (
              <Badge variant="outline" className={cn("text-[9px]", SEV_CLS[rule.severity])}>
                {SEV_JP[rule.severity]}
              </Badge>
            )}
          </div>
          <span className="text-xs font-semibold text-slate-700">{rule.ruleName}</span>
        </div>
      </CardHeader>
      <CardContent className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">根拠条文</div>
            <div className="text-xs text-violet-700 font-mono">{rule.legalBasis}</div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">説明</div>
            <p className="text-xs text-slate-600 leading-relaxed">{rule.description}</p>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">トリガー条件</div>
            <code className="text-[10px] text-slate-600 font-mono bg-slate-50 px-2 py-1 rounded block">{rule.triggerCondition}</code>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">推論結果</div>
            <code className="text-[10px] text-slate-600 font-mono bg-slate-50 px-2 py-1 rounded block">{rule.inferenceResult}</code>
          </div>
        </div>
        <div className="rounded-lg bg-slate-900 p-3 space-y-3">
          <div>
            <div className="text-[9px] font-semibold text-teal-400 uppercase tracking-wider mb-1">Rule Body</div>
            <pre className="text-[8.5px] font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">{rule.ruleBody}</pre>
          </div>
          <div className="border-t border-slate-700 pt-2">
            <div className="text-[9px] font-semibold text-violet-400 uppercase tracking-wider mb-1">Rule Head</div>
            <pre className="text-[8.5px] font-mono text-violet-300 whitespace-pre-wrap leading-relaxed">{rule.ruleHead}</pre>
          </div>
          {rule.requiredAction && (
            <div className="border-t border-slate-700 pt-2">
              <div className="text-[9px] font-semibold text-orange-400 uppercase tracking-wider mb-1">必要アクション</div>
              <code className="text-[8.5px] font-mono text-orange-300">{rule.requiredAction}</code>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-violet-500" />
          SWRLルール詳細（M4）— I-M4-01〜I-M4-05 / V-M4-01〜V-M4-12
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          利益相反管理の全SWRLルール定義 — Rule Body / Rule Head / 必要アクション
        </p>
      </div>

      <div>
        <h2 className="text-sm font-bold text-teal-700 mb-3 flex items-center gap-2">
          <span className="px-2 py-0.5 bg-teal-100 rounded text-[10px] font-mono border border-teal-200">I-Rules</span>
          中間推論ルール（{iRules.length}件）
        </h2>
        <div className="space-y-3">
          {iRules.map((r) => <RuleCard key={r.ruleId} rule={r} />)}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold text-red-700 mb-3 flex items-center gap-2">
          <span className="px-2 py-0.5 bg-red-100 rounded text-[10px] font-mono border border-red-200">V-Rules</span>
          違反検知ルール（{vRules.length}件）
        </h2>
        <div className="space-y-3">
          {vRules.map((r) => <RuleCard key={r.ruleId} rule={r} />)}
        </div>
      </div>
    </div>
  );
}

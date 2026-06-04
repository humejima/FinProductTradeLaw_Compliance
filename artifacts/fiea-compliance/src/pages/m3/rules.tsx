import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Zap, BookOpen, ChevronRight } from "lucide-react";
import { useState } from "react";
import { m3SwrlRules, type M3SwrlRule } from "../../data/m3-swrl-rules";

const SEV_CLS: Record<string, string> = {
  None:     "bg-slate-100 text-slate-500 border-slate-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Critical: "bg-red-100 text-red-700 border-red-200",
};
const SEV_JP: Record<string, string> = {
  None: "なし", Medium: "中", High: "高", Critical: "重大",
};

export default function M3Rules() {
  const [expanded, setExpanded] = useState<string | null>(null);

  const iRules = m3SwrlRules.filter((r) => r.ruleType === "I-Rule");
  const vRules = m3SwrlRules.filter((r) => r.ruleType === "V-Rule");

  const RuleCard = ({ rule }: { rule: M3SwrlRule }) => {
    const isOpen = expanded === rule.ruleId;
    return (
      <Card className={cn(
        "border shadow-sm transition-shadow hover:shadow-md cursor-pointer",
        rule.ruleType === "V-Rule" ? "border-red-100" : "border-violet-100",
      )} onClick={() => setExpanded(isOpen ? null : rule.ruleId)}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Zap className={cn("w-4 h-4 mt-0.5 shrink-0",
              rule.ruleType === "V-Rule" ? "text-red-400" : "text-violet-400")} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                <span className={cn("font-mono text-xs font-bold",
                  rule.ruleType === "V-Rule" ? "text-red-600" : "text-violet-600")}>{rule.ruleId}</span>
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded border font-semibold", SEV_CLS[rule.severity])}>
                  {SEV_JP[rule.severity]}
                </span>
                <span className="text-[10px] text-slate-400">{rule.legalBasis}</span>
              </div>
              <p className="text-sm font-semibold text-foreground">{rule.ruleName}</p>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{rule.description}</p>
            </div>
            <ChevronRight className={cn("w-4 h-4 text-slate-400 shrink-0 transition-transform",
              isOpen && "rotate-90")} />
          </div>

          {isOpen && (
            <div className="mt-4 pt-3 border-t border-border space-y-3">
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">トリガー条件</p>
                <p className="text-xs font-mono bg-slate-50 border border-slate-200 rounded p-2 text-slate-700 whitespace-pre-wrap">{rule.triggerCondition}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">推論本体（SWRL Body）</p>
                <pre className="text-xs font-mono bg-violet-50 border border-violet-200 rounded p-2 text-violet-800 overflow-x-auto whitespace-pre-wrap">{rule.ruleBody}</pre>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">推論結果（SWRL Head）</p>
                <pre className="text-xs font-mono bg-green-50 border border-green-200 rounded p-2 text-green-800 overflow-x-auto whitespace-pre-wrap">{rule.ruleHead}</pre>
              </div>
              {rule.requiredAction && (
                <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded p-2">
                  <span className="text-[10px] font-semibold text-orange-700">是正措置:</span>
                  <span className="text-xs text-orange-800">{rule.requiredAction}</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Zap className="w-6 h-6 text-amber-500" />
          SWRLルール詳細（M3 広告規制）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          金商法 第37条・第38条・内閣府令70〜73条 ／ I-Rules × 5 + V-Rules × 12 = 17 規則
        </p>
      </div>

      {/* I-Rules */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-violet-500" />
          <h2 className="text-sm font-semibold text-slate-700">中間推論ルール（I-Rules）× {iRules.length}</h2>
        </div>
        <div className="space-y-2">
          {iRules.map((r) => <RuleCard key={r.ruleId} rule={r} />)}
        </div>
      </div>

      {/* V-Rules */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-red-500" />
          <h2 className="text-sm font-semibold text-slate-700">違反検出ルール（V-Rules）× {vRules.length}</h2>
        </div>
        <div className="space-y-2">
          {vRules.map((r) => <RuleCard key={r.ruleId} rule={r} />)}
        </div>
      </div>
    </div>
  );
}

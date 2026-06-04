import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GitBranch, ArrowDown, CheckCircle2, XCircle, ChevronDown, ChevronRight, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import M2PathVisFlow from "./path-vis-flow";

interface RuleNode {
  ruleId: string;
  fired: boolean;
  label: string;
  condition: string;
  conclusion: string;
  kind: "I-Rule" | "V-Rule";
}

const EXAMPLE_TRACE: RuleNode[] = [
  {
    ruleId: "I-M2-01", fired: true, kind: "I-Rule",
    label: "低知識顧客判定",
    condition: "CustomerAccountHolder(?c) ∧ hasKnowledgeLevel(?c, :Beginner)",
    conclusion: "LowKnowledgeCustomer(?c)",
  },
  {
    ruleId: "I-M2-02", fired: true, kind: "I-Rule",
    label: "複雑商品判定（FIBO直接参照）",
    condition: "fibo-fbc-fi:ComplexFinancialInstrument(?p) ∧ relatedProduct(?sr, ?p)",
    conclusion: "ComplexInstrumentSolicited(?sr)",
  },
  {
    ruleId: "I-M2-03", fired: true, kind: "I-Rule",
    label: "高齢顧客判定",
    condition: "CustomerAccountHolder(?c) ∧ hasAge(?c, ?a) ∧ swrlb:greaterThanOrEqual(?a, 70)",
    conclusion: "ElderlyCustomer(?c)",
  },
  {
    ruleId: "I-M1-01",    fired: false, kind: "I-Rule",
    label: "低資産判定（非発火）",
    condition: "CustomerAccountHolder(?c) ∧ hasFinancialAssetBand(?c, :Low)",
    conclusion: "LowAssetCustomer(?c)",
  },
  {
    ruleId: "V-M2-01", fired: true, kind: "V-Rule",
    label: "説明記録なし → ExplanationDeficiency",
    condition: "SolicitationRecord(?sr) ∧ hasSolicitationStatus(?sr, :Solicited) ∧ NOT hasExplanationRecord(?sr, ?er)",
    conclusion: "ExplanationDeficiency(?vio) ∧ hasViolationSeverity(?vio, :High)",
  },
  {
    ruleId: "V-M2-02", fired: true, kind: "V-Rule",
    label: "低知識×複雑商品×標準説明 → EnhancedExplanationRequired",
    condition: "LowKnowledgeCustomer(?c) ∧ ComplexInstrumentSolicited(?sr) ∧ hasExplanationLevel(?e, :Standard)",
    conclusion: "EnhancedExplanationRequired(?vio) ∧ hasViolationSeverity(?vio, :Medium)",
  },
];

const VIOLATIONS = [
  { id: "M2-VIO-0031", ruleId: "V-M2-01", severity: "High" },
  { id: "M2-VIO-0032", ruleId: "V-M2-02", severity: "Medium" },
  { id: "M2-VIO-0033", ruleId: "V-M2-01", severity: "High" },
  { id: "M2-VIO-0028", ruleId: "V-M2-02", severity: "Medium" },
  { id: "M2-VIO-0027", ruleId: "V-M2-01", severity: "High" },
];

const TABS = [
  { id: "chain", label: "発火チェーン" },
  { id: "flow",  label: "フロー図" },
] as const;
type TabId = typeof TABS[number]["id"];

export default function M2XaiView() {
  const [selected, setSelected] = useState(VIOLATIONS[0].id);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["V-M2-01", "V-M2-02"]));
  const [activeTab, setActiveTab] = useState<TabId>("chain");

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const currentViol = VIOLATIONS.find((v) => v.id === selected) ?? VIOLATIONS[0];

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
          <GitBranch className="w-6 h-6 text-blue-600" /> M2 XAI 推論パス
        </h1>
        <p className="text-sm text-slate-500">説明可能AI — M2説明義務SWRLルール（V-08/V-09）の発火チェーンと根拠条件の可視化</p>
      </div>

      {/* Violation selector */}
      <div className="bg-white border border-border rounded-lg shadow-sm p-3 flex items-center gap-4 flex-wrap">
        <span className="text-xs font-medium text-slate-600">違反を選択:</span>
        <select value={selected} onChange={(e) => setSelected(e.target.value)}
          className="h-8 rounded-md border border-input bg-background px-3 text-xs font-mono flex-1 max-w-xs">
          {VIOLATIONS.map((v) => (
            <option key={v.id} value={v.id}>{v.id} — {v.ruleId} ({v.severity})</option>
          ))}
        </select>
        {currentViol && (
          <Badge variant="outline" className={cn("text-xs",
            currentViol.severity === "High"
              ? "bg-orange-50 text-orange-700 border-orange-200"
              : "bg-amber-50 text-amber-700 border-amber-200")}>
            {currentViol.severity}
          </Badge>
        )}
        <Badge variant="outline" className="font-mono text-[9px] ml-auto text-slate-400">{currentViol.ruleId}</Badge>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 max-w-xs">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={cn(
              "flex-1 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5",
              activeTab === t.id ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}>
            {t.id === "flow" && <Zap className="w-3 h-3" />}
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: 発火チェーン */}
      {activeTab === "chain" && (
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-blue-600" /> 推論発火チェーン（M2 説明義務）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-1.5">
            {EXAMPLE_TRACE.map((node, i) => {
              const isOpen = expanded.has(node.ruleId);
              return (
                <div key={node.ruleId}>
                  <div
                    onClick={() => toggle(node.ruleId)}
                    className={cn(
                      "border rounded-lg px-4 py-2 cursor-pointer hover:bg-muted/20 transition-colors flex items-center gap-3",
                      node.fired
                        ? "border-blue-200 bg-blue-50/30"
                        : "border-slate-200 bg-slate-50/30 opacity-50"
                    )}>
                    {node.fired
                      ? <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      : <XCircle className="w-4 h-4 text-slate-300 flex-shrink-0" />}
                    <Badge variant="outline" className={cn("text-[9px] font-mono flex-shrink-0",
                      node.kind === "V-Rule"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : "bg-teal-50 text-teal-700 border-teal-200")}>
                      {node.ruleId}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-700">{node.label}</span>
                    {node.fired
                      ? <Badge variant="outline" className="ml-auto text-[9px] bg-blue-50 text-blue-600 border-blue-200">発火</Badge>
                      : <Badge variant="outline" className="ml-auto text-[9px] bg-slate-50 text-slate-400 border-slate-200">非発火</Badge>}
                    {isOpen
                      ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                  </div>
                  {isOpen && (
                    <div className="ml-7 mt-1 mb-1.5 p-3 bg-white border border-slate-100 rounded-md text-xs space-y-1">
                      <div>
                        <span className="text-slate-400 font-medium">条件 (If): </span>
                        <span className="font-mono text-slate-700">{node.condition}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium">推論 (Then): </span>
                        <span className="font-mono text-blue-700">{node.conclusion}</span>
                      </div>
                    </div>
                  )}
                  {i < EXAMPLE_TRACE.length - 1 && node.fired && (
                    <div className="flex justify-center py-0.5">
                      <ArrowDown className="w-3.5 h-3.5 text-blue-300" />
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Tab: フロー図 */}
      {activeTab === "flow" && <M2PathVisFlow />}
    </div>
  );
}

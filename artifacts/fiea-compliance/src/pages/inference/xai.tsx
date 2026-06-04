import { useState } from "react";
import { useListViolations, useListSwrlRules } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GitBranch, ArrowDown, CheckCircle2, XCircle, ChevronDown, ChevronRight, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import PathVisFlow from "./path-vis-flow";

interface RuleNode {
  ruleId: string;
  fired: boolean;
  label: string;
  condition: string;
  conclusion: string;
  kind: "I-Rule" | "V-Rule";
}

const EXAMPLE_TRACE: RuleNode[] = [
  { ruleId: "I-M1-01", fired: true,  kind: "I-Rule", label: "高齢口座保有者判定", condition: "CustomerAccountHolder ∧ Age75Plus(?c)", conclusion: "ElderlyCustomerAccountHolder(?c)" },
  { ruleId: "I-M1-02", fired: true,  kind: "I-Rule", label: "低知識顧客分類",      condition: "CustomerAccountHolder ∧ KnowledgeLow(?c)", conclusion: "LowKnowledgeCustomer(?c)" },
  { ruleId: "I-M1-05", fired: true,  kind: "I-Rule", label: "複雑商品分類",        condition: "FinancialInstrument ∧ ComplexityComplex(?p)", conclusion: "ComplexFinancialInstrument(?p)" },
  { ruleId: "I-M1-03", fired: false, kind: "I-Rule", label: "高リスク口座判定",    condition: "RiskTolerance(?c, :Low) ∧ ProductRiskGrade(?p, :Grade4Plus)", conclusion: "HighRiskMismatch(?c,?p)" },
  { ruleId: "V-M1-04", fired: true,  kind: "V-Rule", label: "高齢顧客追加説明義務", condition: "ElderlyCustomerAccountHolder(?c) ∧ ComplexFinancialInstrument(?p) ∧ SolicitationRecord(?s)", conclusion: "SuitabilityViolation: ExplanationEnhanced必須" },
  { ruleId: "V-M2-02", fired: true,  kind: "V-Rule", label: "低知識×複雑商品",    condition: "LowKnowledgeCustomer(?c) ∧ ComplexFinancialInstrument(?p) ∧ ExplanationStandard(?e)", conclusion: "SuitabilityViolation: 拡充説明不足" },
];

const TABS = [
  { id: "chain", label: "発火チェーン" },
  { id: "flow",  label: "フロー図" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function XaiView() {
  const { data: violations } = useListViolations();
  const { data: swrlRules }  = useListSwrlRules();
  const [selected, setSelected] = useState(violations?.[0]?.violationId ?? "");
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["V-M1-04", "V-M2-02"]));
  const [activeTab, setActiveTab] = useState<TabId>("chain");

  const toggleNode = (id: string) => setExpanded(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const currentViol = violations?.find(v => v.violationId === selected) ?? violations?.[0];

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <GitBranch className="w-7 h-7 text-primary" />XAI 推論パス
          </h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P34</Badge>
        </div>
        <p className="text-muted-foreground text-sm">説明可能AI — SWRL推論の発火チェーンと根拠条件の可視化</p>
      </div>

      {/* Violation selector */}
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="p-4 flex items-center gap-4">
          <span className="text-xs font-medium text-slate-600">違反を選択:</span>
          <select value={selected} onChange={(e) => setSelected(e.target.value)}
            className="h-8 rounded-md border border-input bg-background px-3 text-xs font-mono flex-1 max-w-xs">
            {violations?.map(v => <option key={v.violationId} value={v.violationId}>{v.violationId} — {v.ruleId} ({v.severity})</option>)}
          </select>
          {currentViol && (
            <Badge variant="outline" className={cn("text-xs",
              currentViol.severity === "Critical" ? "bg-red-50 text-red-700 border-red-200" : "bg-amber-50 text-amber-700 border-amber-200")}>
              {currentViol.severity}
            </Badge>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 max-w-xs">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "flex-1 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-1.5",
              activeTab === t.id
                ? "bg-white text-blue-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            {t.id === "flow" && <Zap className="w-3 h-3" />}
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: 発火チェーン */}
      {activeTab === "chain" && (
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-primary" />推論発火チェーン
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-2">
            {EXAMPLE_TRACE.map((node, i) => {
              const isOpen = expanded.has(node.ruleId);
              return (
                <div key={node.ruleId}>
                  <div
                    onClick={() => toggleNode(node.ruleId)}
                    className={cn("border rounded-lg px-4 py-2.5 cursor-pointer hover:bg-muted/20 transition-colors flex items-center gap-3",
                      node.fired ? "border-blue-200 bg-blue-50/30" : "border-slate-200 bg-slate-50/30 opacity-50")}
                  >
                    {node.fired
                      ? <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      : <XCircle className="w-4 h-4 text-slate-300 flex-shrink-0" />}
                    <Badge variant="outline" className={cn("text-[10px] font-mono flex-shrink-0",
                      node.kind === "V-Rule" ? "bg-red-50 text-red-700 border-red-200" : "bg-teal-50 text-teal-700 border-teal-200")}>
                      {node.ruleId}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-700">{node.label}</span>
                    {node.fired
                      ? <Badge variant="outline" className="ml-auto text-[9px] bg-blue-50 text-blue-600 border-blue-200">発火</Badge>
                      : <Badge variant="outline" className="ml-auto text-[9px] bg-slate-50 text-slate-400 border-slate-200">非発火</Badge>}
                    {isOpen ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                  </div>
                  {isOpen && (
                    <div className="ml-7 mt-1 mb-2 p-3 bg-white border border-slate-100 rounded-md text-xs space-y-1.5">
                      <div><span className="text-slate-400 font-medium">条件 (If): </span><span className="font-mono text-slate-700">{node.condition}</span></div>
                      <div><span className="text-slate-400 font-medium">推論 (Then): </span><span className="font-mono text-blue-700">{node.conclusion}</span></div>
                    </div>
                  )}
                  {i < EXAMPLE_TRACE.length - 1 && node.fired && (
                    <div className="flex justify-center py-0.5"><ArrowDown className="w-3.5 h-3.5 text-blue-300" /></div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Tab: フロー図 */}
      {activeTab === "flow" && <PathVisFlow />}
    </div>
  );
}

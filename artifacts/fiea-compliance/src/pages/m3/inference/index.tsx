import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Zap, CheckCircle2, ArrowRight, Play } from "lucide-react";
import { Link } from "wouter";
import { useListM3Violations, useListM3Advertisements } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { m3SwrlRules } from "@/data/m3-swrl-rules";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  None:     "bg-slate-100 text-slate-500 border-slate-200",
};

export default function M3InferenceConsole() {
  const { data: ads }  = useListM3Advertisements();
  const { data: viols } = useListM3Violations();

  const iRules = m3SwrlRules.filter((r) => r.ruleType === "I-Rule");
  const vRules = m3SwrlRules.filter((r) => r.ruleType === "V-Rule");

  const violsByCode = (viols ?? []).reduce<Record<string, number>>((acc, v) => {
    const ruleId = v.violationCode.split("-").slice(0, 1)[0] + "-" +
      v.violationCode.split("-").slice(1, 2)[0].replace(/[A-C]$/, "");
    acc[ruleId] = (acc[ruleId] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-violet-500" />
          推論コンソール（M3 広告規制）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          SWRL 17ルール推論 ／ 対象: {ads?.length ?? 0} 広告 → {viols?.length ?? 0} 件違反検出
        </p>
      </div>

      {/* 推論サマリー */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "推論実行ルール数", count: m3SwrlRules.length, cls: "text-violet-700", bg: "bg-violet-50", border: "border-violet-200" },
          { label: "広告スキャン数",   count: ads?.length ?? 0,  cls: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-200"   },
          { label: "違反検出数",       count: viols?.length ?? 0, cls: "text-red-700",   bg: "bg-red-50",    border: "border-red-200"    },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.border, s.bg)}>
            <CardContent className="p-4">
              <p className={cn("text-2xl font-bold", s.cls)}>{s.count}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* I-Rules */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <Zap className="w-4 h-4 text-violet-500" />
            中間推論（I-Rules）× {iRules.length} — 実行済
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {iRules.map((r) => (
              <div key={r.ruleId} className="px-5 py-3 flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                <span className="font-mono text-xs font-bold text-violet-600 w-14 shrink-0">{r.ruleId}</span>
                <span className="text-sm text-foreground flex-1">{r.ruleName}</span>
                <span className="text-xs text-muted-foreground text-right shrink-0 max-w-[200px] truncate">{r.inferenceResult}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* V-Rules */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <Play className="w-4 h-4 text-red-500" />
            違反検出（V-Rules）× {vRules.length} — 実行済
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {vRules.map((r) => {
              const fired = viols?.filter((v) => v.violationCode.startsWith(r.ruleId.replace("V-A", "VA")))?.length ?? 0;
              return (
                <div key={r.ruleId} className="px-5 py-3 flex items-center gap-3">
                  <Zap className={cn("w-4 h-4 shrink-0", fired > 0 ? "text-red-500" : "text-slate-300")} />
                  <span className={cn("font-mono text-xs font-bold w-14 shrink-0",
                    r.severity === "Critical" ? "text-red-600" : r.severity === "High" ? "text-orange-600" : "text-amber-600")}>{r.ruleId}</span>
                  <span className="text-sm text-foreground flex-1">{r.ruleName}</span>
                  <span className={cn("text-[10px] px-1.5 py-0.5 rounded border shrink-0", SEV_CLS[r.severity])}>
                    {r.severity}
                  </span>
                  <span className={cn("text-xs font-bold w-12 text-right shrink-0", fired > 0 ? "text-red-600" : "text-slate-400")}>
                    {fired > 0 ? `${fired} 件` : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 text-sm">
        <Link href="/m3/violations">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            違反一覧<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
        <Link href="/m3/rules">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            ルール詳細<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

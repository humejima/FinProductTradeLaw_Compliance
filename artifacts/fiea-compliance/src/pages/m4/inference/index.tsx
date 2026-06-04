import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Play, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { m4SwrlRules } from "@/data/m4-swrl-rules";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  None:     "bg-slate-100 text-slate-500 border-slate-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中", None: "—" };

export default function M4InferenceConsole() {
  const iRules = m4SwrlRules.filter((r) => r.ruleType === "I-Rule");
  const vRules = m4SwrlRules.filter((r) => r.ruleType === "V-Rule");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-violet-500" />
          推論コンソール（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          利益相反管理SWRLルールの推論実行・結果確認・違反検知 — I-M4-01〜I-M4-05 / V-M4-01〜V-M4-12
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "SWRLルール総数", value: m4SwrlRules.length, color: "text-violet-600 bg-violet-50 border-violet-200" },
          { label: "I-Rules（推論）", value: iRules.length,      color: "text-teal-600 bg-teal-50 border-teal-200"     },
          { label: "V-Rules（検知）", value: vRules.length,      color: "text-red-600 bg-red-50 border-red-200"        },
        ].map((k) => (
          <Card key={k.label} className={`border shadow-sm ${k.color}`}>
            <CardContent className="p-3 text-center">
              <div className={`text-3xl font-bold ${k.color.split(" ")[0]}`}>{k.value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{k.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Play className="w-4 h-4 text-violet-500" /> 推論実行フロー
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap text-xs">
            {["取引データ取込", "I-Rules推論（中間クラス生成）", "V-Rules推論（違反検知）", "ConflictOfInterestViolation生成", "是正措置生成"].map((step, i, arr) => (
              <div key={step} className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-lg bg-violet-50 border border-violet-200 text-violet-700 font-medium">{step}</div>
                {i < arr.length - 1 && <ArrowRight className="w-3 h-3 text-slate-300" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
            <CardTitle className="text-xs font-semibold text-teal-600 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> I-Rules（中間推論）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {iRules.map((r) => (
                <div key={r.ruleId} className="px-4 py-2 flex items-center gap-3">
                  <span className="font-mono text-[10px] font-bold text-teal-600 w-12">{r.ruleId}</span>
                  <div className="flex-1">
                    <div className="text-[11px] font-semibold text-slate-700">{r.ruleName}</div>
                    <div className="text-[9px] text-slate-400 font-mono mt-0.5">{r.inferenceResult}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
            <CardTitle className="text-xs font-semibold text-red-600 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> V-Rules（違反検知）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {vRules.map((r) => (
                <div key={r.ruleId} className="px-4 py-2 flex items-center gap-3">
                  <span className="font-mono text-[10px] font-bold text-red-600 w-12">{r.ruleId}</span>
                  <span className={cn("text-[8px] font-bold px-1 py-0.5 rounded border flex-shrink-0", SEV_CLS[r.severity])}>
                    {SEV_JP[r.severity]}
                  </span>
                  <div className="flex-1">
                    <div className="text-[11px] font-semibold text-slate-700">{r.ruleName}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "推論実行管理", href: "/m4/inference/management" },
          { label: "検知一覧",     href: "/m4/inference/detections" },
          { label: "XAI推論パス", href: "/m4/inference/xai" },
          { label: "推論パス可視化", href: "/m4/inference/path-vis" },
        ].map((l) => (
          <Link key={l.href} href={l.href}>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-700 hover:border-violet-300 hover:bg-violet-50 transition-colors cursor-pointer text-center">
              {l.label}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

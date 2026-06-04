import { useListM3Violations } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Radar, ShieldAlert, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};

export default function M3InferenceDetections() {
  const { data: viols } = useListM3Violations();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Radar className="w-6 h-6 text-violet-500" />
          検知一覧（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">SWRL推論による広告規制違反検知結果</p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">検知結果（{viols?.length ?? 0} 件）</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {(viols ?? []).map((v) => (
            <div key={v.violationId} className="px-5 py-3.5 border-b border-border/60 last:border-0 flex items-center gap-3">
              <ShieldAlert className={cn("w-4 h-4 shrink-0", v.severity === "Critical" ? "text-red-500" : v.severity === "High" ? "text-orange-500" : "text-amber-500")} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={cn("text-[10px] px-1.5 py-0.5 rounded border font-semibold", SEV_CLS[v.severity])}>{v.severity}</span>
                  <span className="font-mono text-xs text-slate-400">{v.violationCode}</span>
                </div>
                <p className="text-sm text-foreground truncate">{v.description}</p>
                <p className="text-xs text-muted-foreground">{v.advertisementId} ／ {v.productName}</p>
              </div>
              <span className="text-xs text-slate-400 shrink-0">{v.detectedAt.slice(0, 10)}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      <div className="flex gap-3 text-sm">
        <Link href="/m3/violations"><span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">違反一覧<ArrowRight className="w-3 h-3" /></span></Link>
      </div>
    </div>
  );
}

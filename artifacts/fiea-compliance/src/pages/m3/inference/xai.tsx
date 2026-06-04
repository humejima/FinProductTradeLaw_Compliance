import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, ArrowRight, Zap } from "lucide-react";
import { useListM3Violations } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const SEV_CLS: Record<string, string> = {
  Critical: "border-red-200 bg-red-50",
  High:     "border-orange-200 bg-orange-50",
  Medium:   "border-amber-200 bg-amber-50",
};

export default function M3XaiView() {
  const { data: viols } = useListM3Violations();
  const sample = (viols ?? []).find((v) => v.severity === "Critical") ?? (viols ?? [])[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-violet-500" />
          XAI推論パス（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">SWRL推論の説明可能AI（XAI）パス可視化</p>
      </div>
      {sample && (
        <Card className={cn("border shadow-sm", SEV_CLS[sample.severity])}>
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold text-slate-600">推論パス例: {sample.violationCode}</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="text-violet-600">fsa:Advertisement({sample.advertisementId})</span>
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <span className="text-blue-600">fsa:AdvertisementReviewRequired</span>
              </div>
              <div className="flex items-center gap-2 pl-4">
                <Zap className="w-3 h-3 text-amber-500" />
                <span className="text-amber-700">SWRL Rule: {sample.violationCode.split("-")[0]}</span>
                <ArrowRight className="w-3 h-3 text-slate-400" />
                <span className="text-red-600">fsa:AdvertisingViolation</span>
              </div>
              <div className="flex items-center gap-2 pl-8">
                <span className="text-slate-500">法的根拠: {sample.legalBasis}</span>
              </div>
              <div className="flex items-center gap-2 pl-8">
                <span className="text-orange-700">是正措置: {sample.requiredAction}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="py-12 text-center text-muted-foreground">
          <BrainCircuit className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          <p className="text-sm font-medium">XAI推論パス可視化</p>
          <p className="text-xs mt-1">各違反の推論根拠・SWRL規則・FIBOクラスの連鎖を可視化します</p>
        </CardContent>
      </Card>
    </div>
  );
}

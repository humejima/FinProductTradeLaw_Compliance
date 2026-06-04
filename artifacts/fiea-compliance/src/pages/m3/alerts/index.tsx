import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, AlertTriangle, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useListM3Violations } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

export default function M3Alerts() {
  const { data: viols } = useListM3Violations();
  const openViols = (viols ?? []).filter((v) => v.status === "Open");

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Bell className="w-7 h-7 text-orange-500" />
          アラート管理（M3 広告規制）
        </h1>
        <p className="text-muted-foreground text-sm">
          V-M3-01〜V-M3-12 広告規制違反の即時対応アラート ／ 金商法 第37条・第38条・内閣府令70〜73条
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "未対応アラート",  count: openViols.length,                                           color: "text-red-600",  bg: "bg-red-50",  border: "border-red-200",  icon: Bell         },
          { label: "Critical（重大）", count: openViols.filter((v) => v.severity === "Critical").length, color: "text-red-600",  bg: "bg-red-100", border: "border-red-300",  icon: AlertTriangle },
          { label: "High（高）",       count: openViols.filter((v) => v.severity === "High").length,     color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200", icon: AlertTriangle },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.border, s.bg)}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
              </div>
              <s.icon className={cn("w-6 h-6 opacity-50", s.color)} />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <Bell className="w-4 h-4 text-orange-500" />
            未対応アラート（{openViols.length} 件）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {openViols.map((v) => (
              <div key={v.violationId} className="flex items-start gap-4 px-5 py-4 hover:bg-muted/30 transition-colors">
                <Bell className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border", SEV_CLS[v.severity])}>
                      {SEV_JP[v.severity]}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{v.violationCode}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded border bg-red-50 text-red-600 border-red-200">未対応</span>
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">{v.description}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span>媒体: {v.advertisementType}</span>
                    <span>商品: {v.productName}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{v.detectedAt.slice(0, 10)}</span>
                  </div>
                  <p className="text-[11px] text-orange-700 font-medium mt-1">是正: {v.requiredAction}</p>
                </div>
              </div>
            ))}
            {openViols.length === 0 && (
              <div className="flex items-center justify-center gap-2 py-10 text-green-600">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-medium">未対応アラートなし</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 text-sm">
        <Link href="/m3/violations">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            違反一覧（V-M3-01〜V-M3-12）<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
        <Link href="/m3/corrections">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            是正措置<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

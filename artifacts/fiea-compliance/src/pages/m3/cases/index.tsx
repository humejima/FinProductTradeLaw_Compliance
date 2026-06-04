import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderOpen, Clock, ArrowRight, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { useListM3Violations } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

export default function M3Cases() {
  const { data: viols } = useListM3Violations();
  const critical = (viols ?? []).filter((v) => v.severity === "Critical");

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <FolderOpen className="w-7 h-7 text-violet-500" />
          案件管理（M3 広告規制）
        </h1>
        <p className="text-muted-foreground text-sm">
          Critical 重大違反案件の追跡・エスカレーション管理 ／ 金商法 第37条・第38条
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[
          { label: "重大（Critical）案件", count: critical.length,                                          color: "text-red-700",  bg: "bg-red-50",  border: "border-red-200"  },
          { label: "未解決",               count: critical.filter((v) => v.status !== "Resolved").length, color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200" },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.border, s.bg)}>
            <CardContent className="p-4">
              <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            重大違反案件一覧（{critical.length} 件）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {critical.map((v, i) => (
              <div key={v.violationId} className="px-5 py-4 flex items-start gap-3">
                <div className="font-bold text-sm text-slate-400 w-8 shrink-0 pt-0.5">#{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] px-1.5 py-0.5 rounded border bg-red-100 text-red-700 border-red-200 font-bold">Critical</span>
                    <span className="font-mono text-xs text-slate-400">{v.violationCode}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded border",
                      v.status === "Open" ? "bg-red-50 text-red-600 border-red-200" :
                      v.status === "InReview" ? "bg-amber-50 text-amber-700 border-amber-200" :
                      "bg-green-50 text-green-700 border-green-200")}>
                      {v.status === "Open" ? "未対応" : v.status === "InReview" ? "審査中" : "解決済"}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{v.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {v.advertisementId} ／ {v.advertisementType} ／ {v.productName}
                  </p>
                  <p className="text-xs text-orange-700 font-medium mt-1">{v.requiredAction}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3" />{v.detectedAt.slice(0, 10)}
                </span>
              </div>
            ))}
            {critical.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-10">重大違反案件なし</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 text-sm">
        <Link href="/m3/violations">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            全違反一覧<ArrowRight className="w-3 h-3" />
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

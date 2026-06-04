import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench, ArrowRight, Clock, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { useListM3Violations } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};

export default function M3Corrections() {
  const { data: viols } = useListM3Violations();
  const open     = (viols ?? []).filter((v) => v.status === "Open");
  const inReview = (viols ?? []).filter((v) => v.status === "InReview");
  const resolved = (viols ?? []).filter((v) => v.status === "Resolved");

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Wrench className="w-7 h-7 text-orange-500" />
          是正措置（M3 広告規制）
        </h1>
        <p className="text-muted-foreground text-sm">
          広告規制違反（V-M3-01〜V-M3-12）の是正アクション管理 ／ 金商法 第37条・第38条・内閣府令70〜73条
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "是正中（未対応）", count: open.length,     color: "text-red-700",    bg: "bg-red-50",    border: "border-red-200"    },
          { label: "審査中",           count: inReview.length, color: "text-amber-700",  bg: "bg-amber-50",  border: "border-amber-200"  },
          { label: "是正完了",         count: resolved.length, color: "text-green-700",  bg: "bg-green-50",  border: "border-green-200"  },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.border, s.bg)}>
            <CardContent className="p-4">
              <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {[
        { title: "是正中（未対応）", items: open, emptyMsg: "未対応の是正措置なし" },
        { title: "審査中", items: inReview, emptyMsg: "審査中の是正措置なし" },
        { title: "是正完了", items: resolved, emptyMsg: "完了した是正措置なし" },
      ].map(({ title, items, emptyMsg }) => items.length > 0 ? (
        <Card key={title} className="bg-white border-border shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold text-slate-600">{title}（{items.length} 件）</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {items.map((v) => (
                <div key={v.violationId} className="px-5 py-4 flex items-start gap-3">
                  <div className={cn("text-[10px] px-1.5 py-0.5 rounded border font-semibold mt-0.5 shrink-0", SEV_CLS[v.severity])}>
                    {v.severity}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{v.description}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      広告: <span className="font-mono">{v.advertisementId}</span> ／ {v.productName}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] font-mono text-slate-400">{v.violationCode}</span>
                      <span className="text-xs text-orange-700 font-medium">{v.requiredAction}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{v.detectedAt.slice(0, 10)}</span>
                    {v.resolvedAt && (
                      <span className="flex items-center gap-1 text-green-600 mt-0.5">
                        <CheckCircle2 className="w-3 h-3" />{v.resolvedAt.slice(0, 10)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null)}

      <div className="flex gap-3 text-sm">
        <Link href="/m3/violations">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            違反一覧<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

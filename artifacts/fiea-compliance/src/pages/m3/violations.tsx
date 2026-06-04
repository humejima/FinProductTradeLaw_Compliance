import { useListM3Violations } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ShieldAlert, Clock, CheckCircle2 } from "lucide-react";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

const STATUS_CLS: Record<string, string> = {
  Open:     "bg-red-50 text-red-600 border-red-200",
  InReview: "bg-amber-50 text-amber-700 border-amber-200",
  Resolved: "bg-green-50 text-green-700 border-green-200",
};
const STATUS_JP: Record<string, string> = {
  Open: "未対応", InReview: "審査中", Resolved: "解決済",
};

const TYPE_COLOR: Record<string, string> = {
  Web:   "bg-blue-100 text-blue-700",
  SNS:   "bg-violet-100 text-violet-700",
  Print: "bg-slate-100 text-slate-700",
  DM:    "bg-amber-100 text-amber-700",
  TV:    "bg-rose-100 text-rose-700",
};

export default function M3Violations() {
  const { data: viols, isLoading } = useListM3Violations();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72 rounded-lg" />
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
    );
  }

  const open     = (viols ?? []).filter((v) => v.status === "Open").length;
  const inReview = (viols ?? []).filter((v) => v.status === "InReview").length;
  const resolved = (viols ?? []).filter((v) => v.status === "Resolved").length;
  const critical = (viols ?? []).filter((v) => v.severity === "Critical").length;

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-red-500" />
          広告規制違反一覧
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          SWRL V-M3-01〜V-M3-12 推論結果 ／ 金商法 第37条・第38条・内閣府令70〜73条
        </p>
      </div>

      {/* サマリーカード */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "総違反数",     count: viols?.length ?? 0, cls: "text-slate-700",  border: "border-slate-200",  bg: "bg-slate-50"  },
          { label: "未対応",       count: open,               cls: "text-red-700",    border: "border-red-200",    bg: "bg-red-50"    },
          { label: "審査中",       count: inReview,           cls: "text-amber-700",  border: "border-amber-200",  bg: "bg-amber-50"  },
          { label: "重大（Critical）", count: critical,       cls: "text-red-700",    border: "border-red-300",    bg: "bg-red-100"   },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.border, s.bg)}>
            <CardContent className="p-4">
              <p className={cn("text-2xl font-bold", s.cls)}>{s.count}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 違反一覧テーブル */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">
            違反詳細（{viols?.length ?? 0} 件）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {(viols ?? []).map((v) => (
              <div key={v.violationId} className="px-5 py-4 hover:bg-muted/30 flex items-start gap-4">
                {/* 左: アイコン＋重篤度 */}
                <div className="flex flex-col items-center gap-1 shrink-0 w-14">
                  <ShieldAlert className={cn("w-5 h-5",
                    v.severity === "Critical" ? "text-red-500" :
                    v.severity === "High" ? "text-orange-500" : "text-amber-500")} />
                  <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full border font-bold", SEV_CLS[v.severity])}>
                    {SEV_JP[v.severity]}
                  </span>
                </div>

                {/* 中: 詳細 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-mono text-xs font-bold text-slate-500">{v.violationCode}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded border", STATUS_CLS[v.status])}>
                      {STATUS_JP[v.status]}
                    </span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium", TYPE_COLOR[v.advertisementType])}>
                      {v.advertisementType}
                    </span>
                  </div>
                  <p className="text-sm text-foreground leading-snug">{v.description}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground flex-wrap">
                    <span>広告: <span className="font-mono">{v.advertisementId}</span></span>
                    <span>商品: {v.productName}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />{v.detectedAt.slice(0, 10)}
                    </span>
                    {v.resolvedAt && (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle2 className="w-3 h-3" />解決: {v.resolvedAt.slice(0, 10)}
                      </span>
                    )}
                  </div>
                </div>

                {/* 右: 法的根拠・是正措置 */}
                <div className="text-right shrink-0 max-w-[180px]">
                  <p className="text-[10px] text-slate-400">{v.legalBasis}</p>
                  <p className="text-[11px] font-medium text-orange-700 mt-1">{v.requiredAction}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

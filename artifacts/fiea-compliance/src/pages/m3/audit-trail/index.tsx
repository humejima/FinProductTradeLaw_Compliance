import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollText, CheckCircle2, Clock, FileSearch } from "lucide-react";
import { useListM3Advertisements } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const TYPE_COLOR: Record<string, string> = {
  Web:   "bg-blue-100 text-blue-700",
  SNS:   "bg-violet-100 text-violet-700",
  Print: "bg-slate-100 text-slate-700",
  DM:    "bg-amber-100 text-amber-700",
  TV:    "bg-rose-100 text-rose-700",
};

export default function M3AuditTrail() {
  const { data: ads } = useListM3Advertisements();
  const reviewed = (ads ?? []).filter((a) => a.reviewApprovalStatus !== "NotSubmitted" && a.reviewDate);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <ScrollText className="w-7 h-7 text-indigo-500" />
          証跡管理（M3 広告規制）
        </h1>
        <p className="text-muted-foreground text-sm">
          広告審査記録（fsa:AdvertisementRecord）の保存・管理 ／ 金商法 第37条・内閣府令70条
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "審査済広告数",     count: reviewed.length,                           color: "text-green-700",  bg: "bg-green-50",  border: "border-green-200"  },
          { label: "SNS審査証跡あり",  count: reviewed.filter((a) => a.advertisementType === "SNS").length, color: "text-violet-700", bg: "bg-violet-50", border: "border-violet-200" },
          { label: "審査未提出",        count: (ads ?? []).filter((a) => a.reviewApprovalStatus === "NotSubmitted").length, color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200" },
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
            <FileSearch className="w-4 h-4 text-indigo-500" />
            広告審査証跡一覧（{reviewed.length} 件）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {reviewed.map((a) => (
              <div key={a.advertisementId} className="px-5 py-3.5 flex items-center gap-4 hover:bg-muted/30">
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-xs text-slate-400">{a.advertisementId}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium", TYPE_COLOR[a.advertisementType])}>
                      {a.advertisementType}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{a.productName}</p>
                </div>
                <div className="text-right shrink-0">
                  {a.reviewedBy && <p className="text-xs text-muted-foreground">{a.reviewedBy}</p>}
                  <p className="text-xs flex items-center gap-1 justify-end mt-0.5 text-slate-500">
                    <Clock className="w-3 h-3" />{a.reviewDate}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

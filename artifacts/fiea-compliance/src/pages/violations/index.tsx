import { useListViolations } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, AlertOctagon, ShieldAlert, ArrowRight } from "lucide-react";

const SEVERITY_CLS: Record<string, string> = {
  Critical: "bg-destructive/20 text-destructive border-destructive/30",
  High:     "bg-warning/20 text-warning border-warning/30",
  Medium:   "bg-chart-5/20 text-chart-5 border-chart-5/30",
};
const SEVERITY_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};
const STATUS_CLS: Record<string, string> = {
  Open:     "bg-destructive text-destructive-foreground",
  InReview: "bg-warning text-warning-foreground",
  Escalated:"bg-chart-5 text-white",
  Resolved: "bg-chart-4/20 text-chart-4 border-chart-4/30 border",
};
const STATUS_JP: Record<string, string> = {
  Open: "未対応", InReview: "審査中", Escalated: "エスカレ済", Resolved: "対応済",
};

export default function Violations() {
  const { data: violations, isLoading } = useListViolations();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <AlertOctagon className="w-7 h-7 text-destructive" /> 適合性違反一覧
        </h1>
        <p className="text-muted-foreground text-sm">
          SWRLエンジンが検出した金商法第40条違反の確認・対応
        </p>
      </div>

      <div className="border border-border rounded-xl bg-card shadow-sm flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-4 bg-muted/20">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="違反を検索..."
              className="w-full bg-background border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">ステータス / 重要度</th>
                <th className="px-6 py-4">違反コード</th>
                <th className="px-6 py-4">顧客 / 金融商品</th>
                <th className="px-6 py-4">適用SWRLルール</th>
                <th className="px-6 py-4">検出日時</th>
                <th className="px-6 py-4">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {violations?.map((v) => (
                <tr
                  key={v.id}
                  className={`hover:bg-muted/30 transition-colors ${v.status === "Open" ? "bg-destructive/5" : ""}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-2 items-start">
                      <Badge className={`font-semibold tracking-wider text-[10px] ${STATUS_CLS[v.status] ?? ""}`}>
                        {STATUS_JP[v.status] ?? v.status}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`font-semibold uppercase tracking-wider text-[10px] ${SEVERITY_CLS[v.severity] ?? ""}`}
                      >
                        {SEVERITY_JP[v.severity] ?? v.severity}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-mono text-sm font-bold text-foreground">{v.violationCode}</div>
                    <div className="text-xs text-muted-foreground mt-1 max-w-[200px] truncate" title={v.legalBasis}>
                      {v.legalBasis}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{v.customerName}</div>
                    <div className="text-xs text-muted-foreground mt-1">{v.instrumentName}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/swrl-rules/${v.ruleId}`}>
                      <Badge
                        variant="outline"
                        className="font-mono hover:bg-primary/10 hover:text-primary cursor-pointer bg-card"
                      >
                        {v.ruleId}
                      </Badge>
                    </Link>
                    <div className="text-xs text-muted-foreground mt-1 max-w-[200px] truncate">
                      {v.ruleName}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">
                    {new Date(v.detectedAt).toLocaleString("ja-JP")}
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/violations/${v.id}`}>
                      <div className="text-sm font-medium text-primary hover:underline flex items-center cursor-pointer">
                        {v.status === "Resolved" ? "レポート表示" : "対応"}{" "}
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </div>
                    </Link>
                  </td>
                </tr>
              ))}
              {violations?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    <ShieldAlert className="w-8 h-8 mx-auto mb-2 text-chart-4 opacity-50" />
                    違反は検出されていません。システムは適合状態です。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

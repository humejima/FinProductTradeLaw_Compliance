import { useListSolicitations } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ClipboardCheck, Search, PlayCircle } from "lucide-react";

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  Pending:   { label: "審査待",  cls: "bg-muted text-muted-foreground border-border" },
  Assessed:  { label: "審査済",  cls: "bg-chart-5/20 text-chart-5 border-chart-5/30" },
  Compliant: { label: "適合",    cls: "bg-primary/20 text-primary border-primary/30" },
  Violation: { label: "違反",    cls: "bg-destructive/20 text-destructive border-destructive/30" },
};

export default function Solicitations() {
  const { data: solicitations, isLoading } = useListSolicitations();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-primary" /> 勧誘記録
          </h1>
          <p className="text-muted-foreground text-sm">
            適合性チェック対象の勧誘記録一覧
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/inference">
            <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
              <PlayCircle className="w-4 h-4 mr-2" /> 推論実行
            </Button>
          </Link>
          <Link href="/solicitations/new">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" /> 新規登録
            </Button>
          </Link>
        </div>
      </div>

      <div className="border border-border rounded-xl bg-card shadow-sm flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-4 bg-muted/20">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="勧誘記録を検索..."
              className="w-full bg-background border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">記録ID / 日付</th>
                <th className="px-6 py-4">顧客</th>
                <th className="px-6 py-4">金融商品</th>
                <th className="px-6 py-4">チャネル / 担当</th>
                <th className="px-6 py-4">説明義務</th>
                <th className="px-6 py-4">ステータス</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {solicitations?.map((sol) => {
                const s = STATUS_MAP[sol.status] ?? { label: sol.status, cls: "bg-secondary text-secondary-foreground" };
                return (
                  <tr key={sol.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <Link href={`/solicitations/${sol.id}`}>
                        <div className="font-mono text-sm font-medium text-foreground hover:text-primary hover:underline cursor-pointer">
                          {sol.solicitationId}
                        </div>
                      </Link>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(sol.solicitationDate).toLocaleString("ja-JP")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/customers/${sol.customerId}`}>
                        <div className="font-medium hover:text-primary cursor-pointer">
                          {sol.customerName}
                        </div>
                      </Link>
                      <div className="text-xs text-muted-foreground mt-1 font-mono">{sol.customerId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/instruments/${sol.instrumentId}`}>
                        <div className="font-medium hover:text-primary cursor-pointer">
                          {sol.instrumentName}
                        </div>
                      </Link>
                      <div className="text-xs text-muted-foreground mt-1 font-mono">{sol.instrumentId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{sol.channel}</div>
                      <div className="text-xs text-muted-foreground mt-1">担当: {sol.salesRepId}</div>
                    </td>
                    <td className="px-6 py-4">
                      {sol.hasExplanationRecord ? (
                        <Badge variant="outline" className="bg-chart-4/10 text-chart-4 border-chart-4/20 text-[10px]">
                          記録済
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-muted text-muted-foreground text-[10px]">
                          未記録
                        </Badge>
                      )}
                      {sol.explanationLevel && (
                        <div className="text-xs text-muted-foreground mt-1">
                          {sol.explanationLevel.replace("Explanation", "")}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={`font-semibold uppercase tracking-wider text-[10px] ${s.cls}`}>
                        {s.label}
                      </Badge>
                      {sol.violationIds && sol.violationIds.length > 0 && (
                        <div className="text-xs text-destructive mt-1 font-medium">
                          {sol.violationIds.length}件の違反
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {solicitations?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    勧誘記録がありません。「新規登録」から追加してください。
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

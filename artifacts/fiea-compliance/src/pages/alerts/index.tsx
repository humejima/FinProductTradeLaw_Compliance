import { useListAlerts, useUpdateAlert } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Bell, CheckCircle2 } from "lucide-react";
import { getListAlertsQueryKey, getGetDashboardQueryKey, AlertUpdateStatus } from "@workspace/api-client-react";

const SEVERITY_CLS: Record<string, string> = {
  Critical: "bg-destructive text-destructive-foreground",
  High:     "bg-warning text-warning-foreground",
};
const SEVERITY_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};

export default function Alerts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: alerts, isLoading } = useListAlerts();
  const updateAlert = useUpdateAlert();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const handleAcknowledge = (id: string) => {
    updateAlert.mutate(
      { id, data: { status: AlertUpdateStatus.Acknowledged } },
      {
        onSuccess: () => {
          toast({ title: "アラートを確認しました" });
          queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
        },
      }
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Bell className="w-7 h-7 text-warning" /> コンプライアンスアラート
        </h1>
        <p className="text-muted-foreground text-sm">
          即時対応が必要な高優先度違反のシステム通知
        </p>
      </div>

      <div className="space-y-4">
        {alerts?.map((alert) => (
          <Card
            key={alert.id}
            className={`bg-card border-border shadow-sm overflow-hidden ${
              alert.status === "Open" ? "border-l-4 border-l-warning" : "opacity-70"
            }`}
          >
            <CardContent className="p-0 flex flex-col sm:flex-row">
              <div className="p-6 flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <Badge
                    className={`uppercase tracking-wider font-bold text-[10px] ${
                      SEVERITY_CLS[alert.severity] ?? "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {SEVERITY_JP[alert.severity] ?? alert.severity}
                  </Badge>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {alert.alertType}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(alert.createdAt).toLocaleString("ja-JP")}
                  </span>
                </div>
                <p className="font-medium text-foreground text-base mb-2">{alert.message}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>
                    顧客:{" "}
                    <Link
                      href={`/customers/${alert.customerId}`}
                      className="text-primary hover:underline"
                    >
                      {alert.customerName}
                    </Link>
                  </span>
                  <span>•</span>
                  <span>
                    違反:{" "}
                    <Link
                      href={`/violations/${alert.violationId}`}
                      className="font-mono hover:text-primary hover:underline"
                    >
                      {alert.violationId.substring(0, 8)}
                    </Link>
                  </span>
                </div>
              </div>
              <div className="bg-muted/30 p-6 sm:w-48 border-t sm:border-t-0 sm:border-l border-border flex flex-col justify-center items-center gap-3">
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  ステータス
                </div>
                <Badge
                  variant="outline"
                  className={
                    alert.status === "Open"
                      ? "bg-destructive/10 text-destructive border-destructive/20"
                      : "bg-emerald-50 text-emerald-600 border-emerald-200"
                  }
                >
                  {alert.status === "Open" ? "未確認" : "確認済"}
                </Badge>
                {alert.status === "Open" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full mt-2 border-primary/30 text-primary hover:bg-primary/10"
                    onClick={() => handleAcknowledge(alert.id)}
                    disabled={updateAlert.isPending}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" /> 確認
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {alerts?.length === 0 && (
          <div className="text-center py-16 border border-dashed border-border rounded-xl bg-card/50">
            <Bell className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
            <h3 className="text-lg font-medium text-foreground">アラートなし</h3>
            <p className="text-sm text-muted-foreground mt-1">すべて確認済みです。</p>
          </div>
        )}
      </div>
    </div>
  );
}

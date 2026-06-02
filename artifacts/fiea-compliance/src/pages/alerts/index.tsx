import { useListAlerts, useUpdateAlert } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Bell, ShieldAlert, CheckCircle2, Search } from "lucide-react";
import { getListAlertsQueryKey, getGetDashboardQueryKey, AlertUpdateStatus } from "@workspace/api-client-react";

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
    updateAlert.mutate({ id, data: { status: AlertUpdateStatus.Acknowledged } }, {
      onSuccess: () => {
        toast({ title: "Alert Acknowledged" });
        queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
      }
    });
  };

  const formatSeverity = (severity: string) => {
    switch(severity) {
      case 'Critical': return 'bg-destructive text-destructive-foreground';
      case 'High': return 'bg-warning text-warning-foreground';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Bell className="w-7 h-7 text-warning" /> Compliance Alerts
        </h1>
        <p className="text-muted-foreground text-sm">System notifications for high-priority violations requiring immediate attention.</p>
      </div>

      <div className="space-y-4">
        {alerts?.map((alert) => (
          <Card key={alert.id} className={`bg-card border-border shadow-sm overflow-hidden ${alert.status === 'Open' ? 'border-l-4 border-l-warning' : 'opacity-70'}`}>
            <CardContent className="p-0 flex flex-col sm:flex-row">
              <div className="p-6 flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <Badge className={`uppercase tracking-wider font-bold text-[10px] ${formatSeverity(alert.severity)}`}>
                    {alert.severity}
                  </Badge>
                  <Badge variant="outline" className="font-mono text-[10px] bg-background">
                    {alert.alertType}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(alert.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="font-medium text-foreground text-base mb-2">{alert.message}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Customer: <Link href={`/customers/${alert.customerId}`} className="text-primary hover:underline">{alert.customerName}</Link></span>
                  <span>•</span>
                  <span>Violation: <Link href={`/violations/${alert.violationId}`} className="font-mono hover:text-primary hover:underline">{alert.violationId.substring(0,8)}</Link></span>
                </div>
              </div>
              <div className="bg-muted/20 p-6 sm:w-48 border-t sm:border-t-0 sm:border-l border-border flex flex-col justify-center items-center gap-3">
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</div>
                <Badge variant="outline" className={alert.status === 'Open' ? 'bg-destructive/10 text-destructive border-destructive/20' : 'bg-chart-4/10 text-chart-4 border-chart-4/20'}>
                  {alert.status}
                </Badge>
                {alert.status === 'Open' && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full mt-2"
                    onClick={() => handleAcknowledge(alert.id)}
                    disabled={updateAlert.isPending}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Ack
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {alerts?.length === 0 && (
          <div className="text-center py-16 border border-dashed border-border rounded-xl bg-card/50">
            <Bell className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
            <h3 className="text-lg font-medium text-foreground">No Alerts</h3>
            <p className="text-sm text-muted-foreground mt-1">
              You're all caught up.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
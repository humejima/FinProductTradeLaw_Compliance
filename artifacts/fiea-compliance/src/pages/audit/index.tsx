import { useListSolicitations, useListViolations } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, ShieldAlert, Filter } from "lucide-react";

interface AuditEvent {
  type: "SOLICITATION" | "VIOLATION";
  id: string;
  description: string;
  timestamp: string;
  status?: string;
  severity?: string;
}

export default function AuditLog() {
  const { data: solicitations } = useListSolicitations();
  const { data: violations } = useListViolations();

  const events: AuditEvent[] = [
    ...(solicitations?.map((s) => ({
      type: "SOLICITATION" as const,
      id: s.solicitationId,
      description: `勧誘記録登録: ${s.customerName} × ${s.instrumentName}`,
      timestamp: s.solicitationDate,
      status: s.status,
    })) ?? []),
    ...(violations?.map((v) => ({
      type: "VIOLATION" as const,
      id: v.violationCode,
      description: `違反検出: ${v.customerName} × ${v.instrumentName} — ルール ${v.ruleId}`,
      timestamp: v.detectedAt,
      severity: v.severity,
    })) ?? []),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const STATUS_JP: Record<string, string> = {
    Pending: "審査待", Assessed: "審査済", Compliant: "適合", Violation: "違反",
  };
  const SEV_JP: Record<string, string> = {
    Critical: "重大", High: "高", Medium: "中", Low: "低",
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">監査ログ</h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P40</Badge>
        </div>
        <p className="text-muted-foreground text-sm">
          システム操作・推論処理・違反検出の監査証跡
        </p>
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/50 flex flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            監査イベント一覧
          </CardTitle>
          <Badge variant="secondary">{events.length}件</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
                <tr>
                  <th className="px-6 py-3">種別</th>
                  <th className="px-6 py-3">イベントID</th>
                  <th className="px-6 py-3">内容</th>
                  <th className="px-6 py-3">発生日時</th>
                  <th className="px-6 py-3">判定</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {events.slice(0, 30).map((event, i) => (
                  <tr key={i} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-3">
                      {event.type === "VIOLATION" ? (
                        <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200 text-[10px]">
                          <ShieldAlert className="w-3 h-3 mr-1" />違反
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-[10px]">
                          <ClipboardList className="w-3 h-3 mr-1" />勧誘
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-slate-600">{event.id}</td>
                    <td className="px-6 py-3 text-slate-700">{event.description}</td>
                    <td className="px-6 py-3 text-muted-foreground text-xs">
                      {new Date(event.timestamp).toLocaleString("ja-JP")}
                    </td>
                    <td className="px-6 py-3">
                      {event.type === "VIOLATION" && event.severity ? (
                        <Badge variant="outline" className="text-[10px] bg-red-50 text-red-600 border-red-200">
                          {SEV_JP[event.severity] ?? event.severity}
                        </Badge>
                      ) : event.status ? (
                        <Badge variant="outline" className="text-[10px]">
                          {STATUS_JP[event.status] ?? event.status}
                        </Badge>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

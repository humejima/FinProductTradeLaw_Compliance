import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BadgeCheck, Clock, CheckCircle2, XCircle, AlertTriangle, User } from "lucide-react";
import { cn } from "@/lib/utils";

const EXCEPTIONS = [
  { id: "EXC-2026-005", violationId: "VIO-2026-005", applicant: "田中 一郎", reviewer: "部長承認待ち", reason: "顧客が十分な説明を受けた上で本人意志で申請", severity: "High",    status: "pending",  appliedAt: "2026-06-02 10:30", expiry: "2026-06-09" },
  { id: "EXC-2026-004", violationId: "VIO-2026-004", applicant: "山田 太郎", reviewer: "佐藤 部長",   reason: "既存優良顧客。過去5年間リスク許容実績あり",  severity: "Medium",  status: "approved", appliedAt: "2026-06-01 14:00", expiry: "2026-06-30" },
  { id: "EXC-2026-003", violationId: "VIO-2026-003", applicant: "鈴木 次郎", reviewer: "佐藤 部長",   reason: "顧客の書面同意取得済み",                      severity: "Critical", status: "rejected", appliedAt: "2026-06-01 09:00", expiry: "—" },
  { id: "EXC-2026-002", violationId: "VIO-2026-002", applicant: "田中 一郎", reviewer: "佐藤 部長",   reason: "本人確認済み。説明記録は翌日提出で合意",     severity: "Medium",  status: "approved", appliedAt: "2026-05-31 11:30", expiry: "2026-06-07" },
];

const STATUS_STYLE: Record<string, string> = {
  pending:  "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};
const STATUS_LABEL: Record<string, string> = { pending: "審査中", approved: "承認済", rejected: "却下" };
const SEV_STYLE: Record<string, string> = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function ExceptionApproval() {
  const [filter, setFilter] = useState<string | null>(null);
  const filtered = filter ? EXCEPTIONS.filter(e => e.status === filter) : EXCEPTIONS;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <BadgeCheck className="w-7 h-7 text-primary" />例外承認
          </h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P37</Badge>
        </div>
        <p className="text-muted-foreground text-sm">コンプライアンス例外申請の審査・承認ワークフロー管理</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "審査中", value: EXCEPTIONS.filter(e => e.status === "pending").length,  icon: Clock,        color: "text-amber-600", bg: "bg-amber-50" },
          { label: "承認済", value: EXCEPTIONS.filter(e => e.status === "approved").length, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
          { label: "却下",   value: EXCEPTIONS.filter(e => e.status === "rejected").length, icon: XCircle,      color: "text-red-600",   bg: "bg-red-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm cursor-pointer" onClick={() => setFilter(filter === s.label ? null : s.label)}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
              <div><p className="text-2xl font-bold">{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60 flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold">例外申請一覧</CardTitle>
          <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white h-7">+ 例外申請</Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3">申請ID</th><th className="px-5 py-3">対象違反</th>
                <th className="px-5 py-3">申請者</th><th className="px-5 py-3">深刻度</th>
                <th className="px-5 py-3">申請理由</th><th className="px-5 py-3">承認者</th>
                <th className="px-5 py-3">有効期限</th><th className="px-5 py-3">状態</th>
                <th className="px-5 py-3">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-primary">{e.id}</td>
                  <td className="px-5 py-3 font-mono text-xs">{e.violationId}</td>
                  <td className="px-5 py-3 text-xs flex items-center gap-1 pt-3.5"><User className="w-3 h-3 text-slate-400" />{e.applicant}</td>
                  <td className="px-5 py-3">
                    <Badge variant="outline" className={cn("text-[10px]", SEV_STYLE[e.severity])}>{e.severity}</Badge>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600 max-w-[200px]">{e.reason}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">{e.reviewer}</td>
                  <td className="px-5 py-3 text-xs font-mono text-slate-500">{e.expiry}</td>
                  <td className="px-5 py-3">
                    <Badge variant="outline" className={cn("text-[10px]", STATUS_STYLE[e.status])}>
                      {e.status === "pending" && <Clock className="w-2.5 h-2.5 mr-1" />}
                      {e.status === "approved" && <CheckCircle2 className="w-2.5 h-2.5 mr-1" />}
                      {e.status === "rejected" && <XCircle className="w-2.5 h-2.5 mr-1" />}
                      {STATUS_LABEL[e.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    {e.status === "pending" && (
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm" className="h-6 text-[10px] px-2 text-green-600 border-green-200 hover:bg-green-50">承認</Button>
                        <Button variant="outline" size="sm" className="h-6 text-[10px] px-2 text-red-600 border-red-200 hover:bg-red-50">却下</Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

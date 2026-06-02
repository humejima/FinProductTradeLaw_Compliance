import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileCheck, Download, Eye, CheckCircle2, Clock, AlertTriangle, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

const REPORTS = [
  { id: "RPT-2026-Q2", title: "2026年Q2 適合性原則 監査報告書",        period: "2026/04〜06",  submittedAt: null,          dueDate: "2026-07-31", status: "draft",     violations: 8,  compliantRate: "87.2%" },
  { id: "RPT-2026-Q1", title: "2026年Q1 適合性原則 監査報告書",        period: "2026/01〜03",  submittedAt: "2026-04-28",  dueDate: "2026-04-30", status: "submitted", violations: 5,  compliantRate: "92.1%" },
  { id: "RPT-2025-Q4", title: "2025年Q4 適合性原則 監査報告書",        period: "2025/10〜12",  submittedAt: "2026-01-29",  dueDate: "2026-01-31", status: "submitted", violations: 12, compliantRate: "84.6%" },
  { id: "RPT-2025-Q3", title: "2025年Q3 適合性原則 監査報告書",        period: "2025/07〜09",  submittedAt: "2025-10-30",  dueDate: "2025-10-31", status: "submitted", violations: 7,  compliantRate: "90.3%" },
  { id: "RPT-2025-ANN", title: "2025年度 金融商品取引業 年次報告書",   period: "2025/04〜2026/03", submittedAt: null,      dueDate: "2026-06-30", status: "in_progress", violations: null, compliantRate: "—" },
];

const STATUS_STYLE: Record<string, string> = {
  draft:       "bg-slate-50 text-slate-600 border-slate-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-200",
  submitted:   "bg-green-50 text-green-700 border-green-200",
};
const STATUS_LABEL: Record<string, string> = { draft: "草稿", in_progress: "作成中", submitted: "提出済" };

export default function AuditFiea() {
  const submitted = REPORTS.filter(r => r.status === "submitted").length;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <FileCheck className="w-7 h-7 text-primary" />FIEA 監査レポート
          </h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P41</Badge>
        </div>
        <p className="text-muted-foreground text-sm">金融商品取引法（FIEA）準拠の監査報告書・当局提出書類管理</p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総レポート数",    value: REPORTS.length,    color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "提出済",          value: submitted,          color: "text-green-600", bg: "bg-green-50" },
          { label: "作成中/草稿",     value: REPORTS.length - submitted, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Q2適合率（暫定）", value: "87.2%",          color: "text-teal-600",  bg: "bg-teal-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><FileCheck className={`w-4 h-4 ${s.color}`} /></div>
              <div><p className="text-2xl font-bold">{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3">レポートID</th><th className="px-5 py-3">タイトル</th>
                <th className="px-5 py-3">対象期間</th><th className="px-5 py-3">提出期限</th>
                <th className="px-5 py-3">提出日</th><th className="px-5 py-3">違反件数</th>
                <th className="px-5 py-3">適合率</th><th className="px-5 py-3">状態</th>
                <th className="px-5 py-3">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {REPORTS.map((r) => (
                <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-primary">{r.id}</td>
                  <td className="px-5 py-3 text-xs font-medium text-slate-700">{r.title}</td>
                  <td className="px-5 py-3 text-xs text-slate-500">{r.period}</td>
                  <td className="px-5 py-3 text-xs font-mono text-slate-500">{r.dueDate}</td>
                  <td className="px-5 py-3 text-xs">
                    {r.submittedAt
                      ? <span className="text-green-600 font-mono">{r.submittedAt}</span>
                      : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-5 py-3 text-xs">
                    {r.violations != null
                      ? <span className={r.violations > 10 ? "text-amber-600 font-semibold" : "text-slate-600"}>{r.violations}</span>
                      : <span className="text-slate-400">集計中</span>}
                  </td>
                  <td className="px-5 py-3 text-xs font-semibold text-blue-700">{r.compliantRate}</td>
                  <td className="px-5 py-3">
                    <Badge variant="outline" className={cn("text-[10px]", STATUS_STYLE[r.status])}>
                      {r.status === "submitted" && <CheckCircle2 className="w-2.5 h-2.5 mr-1" />}
                      {r.status === "in_progress" && <Clock className="w-2.5 h-2.5 mr-1" />}
                      {STATUS_LABEL[r.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm" className="h-6 text-[10px] px-2"><Eye className="w-2.5 h-2.5 mr-1" />表示</Button>
                      <Button variant="outline" size="sm" className="h-6 text-[10px] px-2"><Download className="w-2.5 h-2.5" /></Button>
                    </div>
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

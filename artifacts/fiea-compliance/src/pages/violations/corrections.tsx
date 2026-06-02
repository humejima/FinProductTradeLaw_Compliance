import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wrench, CheckCircle2, Clock, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";

const CORRECTIONS = [
  { id: "COR-001", violationId: "VIO-2026-001", title: "説明記録の作成・再提出",                  assignee: "山田 太郎",  deadline: "2026-06-05", completedAt: "2026-06-03",  status: "completed", priority: "High" },
  { id: "COR-002", violationId: "VIO-2026-002", title: "顧客へのフォローアップ説明（Enhanced）",  assignee: "佐藤 花子",  deadline: "2026-06-06", completedAt: null,          status: "in_progress", priority: "Critical" },
  { id: "COR-003", violationId: "VIO-2026-003", title: "営業担当者への再研修（高齢顧客対応）",    assignee: "研修部門",   deadline: "2026-06-10", completedAt: null,          status: "planned",     priority: "Medium" },
  { id: "COR-004", violationId: "VIO-2026-004", title: "リスクプロファイル再確認・更新",          assignee: "田中 一郎",  deadline: "2026-06-07", completedAt: null,          status: "in_progress", priority: "High" },
  { id: "COR-005", violationId: "VIO-2026-005", title: "適合性評価プロセスの見直し",              assignee: "コンプラ部門", deadline: "2026-06-15", completedAt: null,         status: "planned",     priority: "Medium" },
];

const STATUS_STYLE: Record<string, string> = {
  completed:    "bg-green-50 text-green-700 border-green-200",
  in_progress:  "bg-blue-50 text-blue-700 border-blue-200",
  planned:      "bg-slate-50 text-slate-600 border-slate-200",
};
const STATUS_LABEL: Record<string, string> = { completed: "完了", in_progress: "対応中", planned: "計画中" };
const PRIORITY_STYLE: Record<string, string> = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High:     "bg-orange-50 text-orange-700 border-orange-200",
  Medium:   "bg-amber-50 text-amber-700 border-amber-200",
};

export default function Corrections() {
  const completed = CORRECTIONS.filter(c => c.status === "completed").length;
  const progress  = CORRECTIONS.filter(c => c.status === "in_progress").length;
  const planned   = CORRECTIONS.filter(c => c.status === "planned").length;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Wrench className="w-7 h-7 text-primary" />是正措置
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P38</Badge>
          </div>
          <p className="text-muted-foreground text-sm">違反に対する是正措置の計画・実施・完了追跡管理</p>
        </div>
        <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white"><Plus className="w-3.5 h-3.5 mr-1" />是正措置追加</Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "完了",   value: completed, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
          { label: "対応中", value: progress,  icon: Wrench,       color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "計画中", value: planned,   icon: Clock,        color: "text-slate-500", bg: "bg-slate-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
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
                <th className="px-5 py-3">ID</th><th className="px-5 py-3">対象違反</th>
                <th className="px-5 py-3">是正内容</th><th className="px-5 py-3">担当者</th>
                <th className="px-5 py-3">期限</th><th className="px-5 py-3">優先度</th>
                <th className="px-5 py-3">状態</th><th className="px-5 py-3">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {CORRECTIONS.map((c) => (
                <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-slate-500">{c.id}</td>
                  <td className="px-5 py-3 font-mono text-xs text-primary">{c.violationId}</td>
                  <td className="px-5 py-3 text-xs font-medium text-slate-700">{c.title}</td>
                  <td className="px-5 py-3 text-xs flex items-center gap-1 pt-3.5"><User className="w-3 h-3 text-slate-400" />{c.assignee}</td>
                  <td className="px-5 py-3 text-xs font-mono text-slate-500">
                    {c.completedAt ? <span className="text-green-600">{c.completedAt}</span> : c.deadline}
                  </td>
                  <td className="px-5 py-3">
                    <Badge variant="outline" className={cn("text-[10px]", PRIORITY_STYLE[c.priority])}>{c.priority}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    <Badge variant="outline" className={cn("text-[10px]", STATUS_STYLE[c.status])}>
                      {c.status === "completed" && <CheckCircle2 className="w-2.5 h-2.5 mr-1" />}
                      {c.status === "in_progress" && <Wrench className="w-2.5 h-2.5 mr-1" />}
                      {STATUS_LABEL[c.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    {c.status !== "completed" && <Button variant="outline" size="sm" className="h-6 text-[10px] px-2">更新</Button>}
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

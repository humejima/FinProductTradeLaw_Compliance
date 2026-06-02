import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FolderOpen, Plus, Clock, CheckCircle2, AlertTriangle, User, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

const CASES = [
  { id: "CASE-2026-015", title: "高齢顧客への複雑商品勧誘 — 2件連続違反", violationCount: 2, assignee: "山田 太郎",    deadline: "2026-06-07", priority: "Critical", status: "open",       createdAt: "2026-06-02" },
  { id: "CASE-2026-014", title: "低知識顧客への説明不足 — 是正措置追跡",   violationCount: 1, assignee: "佐藤 花子",    deadline: "2026-06-06", priority: "High",     status: "in_progress", createdAt: "2026-06-01" },
  { id: "CASE-2026-013", title: "リスクグレード不一致 — 商品マスタ確認",   violationCount: 3, assignee: "田中 一郎",    deadline: "2026-06-10", priority: "High",     status: "in_progress", createdAt: "2026-05-31" },
  { id: "CASE-2026-012", title: "説明記録欠如 — 月次一括対応",             violationCount: 5, assignee: "コンプラ部門", deadline: "2026-06-15", priority: "Medium",   status: "in_progress", createdAt: "2026-05-30" },
  { id: "CASE-2026-011", title: "高齢顧客追加確認プロセス未実施",           violationCount: 1, assignee: "山田 太郎",    deadline: "2026-05-31", priority: "High",     status: "closed",     createdAt: "2026-05-25" },
  { id: "CASE-2026-010", title: "派生商品経験値不一致 — 4月分",            violationCount: 2, assignee: "鈴木 次郎",    deadline: "2026-05-28", priority: "Medium",   status: "closed",     createdAt: "2026-05-20" },
];

const STATUS_STYLE: Record<string, string> = {
  open:        "bg-red-50 text-red-700 border-red-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-200",
  closed:      "bg-green-50 text-green-700 border-green-200",
};
const STATUS_LABEL: Record<string, string> = { open: "未着手", in_progress: "対応中", closed: "完了" };
const PRIORITY_STYLE: Record<string, string> = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High:     "bg-orange-50 text-orange-700 border-orange-200",
  Medium:   "bg-amber-50 text-amber-700 border-amber-200",
};

export default function CaseManagement() {
  const [filter, setFilter] = useState<string | null>(null);
  const filtered = filter ? CASES.filter(c => c.status === filter) : CASES;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <FolderOpen className="w-7 h-7 text-primary" />案件管理
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P39</Badge>
          </div>
          <p className="text-muted-foreground text-sm">コンプライアンス対応案件の進捗・担当者・期限管理</p>
        </div>
        <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white"><Plus className="w-3.5 h-3.5 mr-1" />案件作成</Button>
      </div>

      {/* Status filters */}
      <div className="flex gap-2">
        {[null, "open", "in_progress", "closed"].map((s) => {
          const count = s ? CASES.filter(c => c.status === s).length : CASES.length;
          const label = s ? STATUS_LABEL[s] : "全件";
          return (
            <button key={s ?? "all"} onClick={() => setFilter(s)}
              className={cn("px-3 py-1.5 rounded-md text-xs font-medium border transition-colors",
                filter === s ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
              {label} ({count})
            </button>
          );
        })}
      </div>

      {/* Case cards */}
      <div className="space-y-3">
        {filtered.map((c) => (
          <Card key={c.id} className={cn("bg-white border-border shadow-sm transition-all hover:shadow-md",
            c.status === "closed" && "opacity-70")}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-mono text-xs font-bold text-slate-400">{c.id}</span>
                    <Badge variant="outline" className={cn("text-[10px]", PRIORITY_STYLE[c.priority])}>{c.priority}</Badge>
                    <Badge variant="outline" className={cn("text-[10px]", STATUS_STYLE[c.status])}>
                      {c.status === "open" && <AlertTriangle className="w-2.5 h-2.5 mr-1" />}
                      {c.status === "in_progress" && <Clock className="w-2.5 h-2.5 mr-1 animate-pulse" />}
                      {c.status === "closed" && <CheckCircle2 className="w-2.5 h-2.5 mr-1" />}
                      {STATUS_LABEL[c.status]}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 mb-2">{c.title}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3" />違反 {c.violationCount} 件</span>
                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{c.assignee}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />期限: {c.deadline}</span>
                    <span className="flex items-center gap-1 text-slate-400"><Clock className="w-3 h-3" />作成: {c.createdAt}</span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <Button variant="outline" size="sm" className="text-xs h-7">詳細</Button>
                  {c.status !== "closed" && <Button variant="outline" size="sm" className="text-xs h-7">更新</Button>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Clock, CheckCircle2, AlertTriangle, FileX, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const MOCK_CASES = [
  {
    id: "CASE-M2-001",
    title: "V-08 連続違反（説明記録未作成 3件）",
    violations: ["VIO-M2-001", "VIO-M2-002", "VIO-M2-003"],
    customer: "田中 太郎",
    rules: ["V-M2-01"],
    openedAt: "2026-05-15",
    status: "対応中",
    priority: "高",
    assignee: "山田 課長",
    summary: "同一顧客に対する勧誘記録3件について説明記録が未作成。内部調査実施中。",
  },
  {
    id: "CASE-M2-002",
    title: "V-09 高齢顧客・複雑商品説明不十分",
    violations: ["VIO-M2-006", "VIO-M2-009"],
    customer: "鈴木 花子",
    rules: ["V-M2-02"],
    openedAt: "2026-05-20",
    status: "審査中",
    priority: "中",
    assignee: "佐藤 係長",
    summary: "高齢顧客（79歳）への仕組債説明について府令117条の追加説明要件を満たしていない疑義。",
  },
  {
    id: "CASE-M2-003",
    title: "V-08/V-09 複合違反案件",
    violations: ["VIO-M2-004", "VIO-M2-007"],
    customer: "小林 三郎",
    rules: ["V-M2-01", "V-M2-02"],
    openedAt: "2026-06-01",
    status: "完了",
    priority: "低",
    assignee: "田中 担当",
    summary: "説明記録の不備と説明内容の不十分さが複合。是正完了・証跡保存済み。",
  },
];

const STATUS_CLS: Record<string, string> = {
  対応中: "bg-blue-50 text-blue-700 border-blue-200",
  審査中: "bg-amber-50 text-amber-700 border-amber-200",
  完了:   "bg-green-50 text-green-700 border-green-200",
};
const PRI_CLS: Record<string, string> = {
  高: "bg-red-100 text-red-700 border-red-200",
  中: "bg-amber-100 text-amber-700 border-amber-200",
  低: "bg-slate-100 text-slate-600 border-slate-200",
};
const STATUS_ICON: Record<string, React.ReactNode> = {
  対応中: <Briefcase className="w-4 h-4 text-blue-500" />,
  審査中: <Clock className="w-4 h-4 text-amber-500" />,
  完了:   <CheckCircle2 className="w-4 h-4 text-green-500" />,
};

export default function M2Cases() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Briefcase className="w-7 h-7 text-indigo-600" />
          案件管理（M2 説明義務）
        </h1>
        <p className="text-muted-foreground text-sm">
          複数違反をまとめた案件単位の管理・エスカレーション ／ 金商法 第40条の2・内閣府令117条
        </p>
      </div>

      {/* サマリーバー */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "対応中", count: 1, color: "text-blue-700",  bg: "bg-blue-50",  border: "border-blue-200",  icon: Briefcase },
          { label: "審査中", count: 1, color: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", icon: Clock },
          { label: "完了",   count: 1, color: "text-green-700", bg: "bg-green-50", border: "border-green-200", icon: CheckCircle2 },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.border, s.bg)}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
              </div>
              <s.icon className={cn("w-6 h-6 opacity-50", s.color)} />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 案件一覧 */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-indigo-600" />
            案件一覧
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {MOCK_CASES.map((c) => (
              <div key={c.id} className="px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {STATUS_ICON[c.status]}
                    <span className={cn("px-2 py-0.5 rounded text-[10px] font-semibold border", STATUS_CLS[c.status])}>
                      {c.status}
                    </span>
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border", PRI_CLS[c.priority])}>
                      優先度:{c.priority}
                    </span>
                    {c.rules.map((r) => (
                      <span key={r} className="text-[10px] font-mono text-muted-foreground border border-dashed border-slate-300 px-1.5 py-0.5 rounded">
                        {r}
                      </span>
                    ))}
                    <Badge variant="outline" className="text-[10px] font-mono">{c.id}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3" />{c.openedAt}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-foreground">{c.title}</p>
                  <p className="text-sm text-slate-600 bg-slate-50 rounded px-3 py-2 border border-slate-100">
                    {c.summary}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                    <span>顧客: {c.customer}</span>
                    <span>担当: {c.assignee}</span>
                    <span className="flex items-center gap-1">
                      {c.rules.includes("V-M2-01")
                        ? <FileX className="w-3 h-3 text-red-400" />
                        : <AlertTriangle className="w-3 h-3 text-amber-400" />}
                      関連違反: {c.violations.join(", ")}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 text-sm">
        <Link href="/m2/violations">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            違反一覧<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
        <Link href="/m2/corrections">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            是正措置<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
        <Link href="/m2/exceptions">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            例外承認<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

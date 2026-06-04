import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wrench, Clock, CheckCircle2, FileCheck, BookOpen, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const MOCK_CORRECTIONS = [
  {
    id: "COR-M2-001",
    violation: "VIO-M2-008",
    rule: "V-M2-01",
    customer: "田中 太郎",
    product: "グローバル株式ファンドB",
    measure: "書面交付（第37条の3）・説明記録作成",
    assignee: "佐藤 担当",
    deadline: "2026-06-10",
    status: "対応中",
    progress: 60,
  },
  {
    id: "COR-M2-002",
    violation: "VIO-M2-006",
    rule: "V-M2-02",
    customer: "鈴木 花子",
    product: "仕組債C",
    measure: "追加説明実施・理解確認書再取得（府令117条）",
    assignee: "山田 担当",
    deadline: "2026-06-08",
    status: "完了",
    progress: 100,
  },
  {
    id: "COR-M2-003",
    violation: "VIO-M2-004",
    rule: "V-M2-01",
    customer: "小林 三郎",
    product: "外貨建て保険D",
    measure: "説明記録遡及作成・コンプライアンス部確認",
    assignee: "田中 担当",
    deadline: "2026-06-15",
    status: "未着手",
    progress: 0,
  },
];

const STATUS_CLS: Record<string, string> = {
  対応中: "bg-blue-50 text-blue-700 border-blue-200",
  完了:   "bg-green-50 text-green-700 border-green-200",
  未着手: "bg-slate-50 text-slate-600 border-slate-200",
};
const PROGRESS_COLOR: Record<string, string> = {
  対応中: "bg-blue-500",
  完了:   "bg-green-500",
  未着手: "bg-slate-300",
};

export default function M2Corrections() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Wrench className="w-7 h-7 text-blue-600" />
          是正措置（M2 説明義務）
        </h1>
        <p className="text-muted-foreground text-sm">
          V-08・V-09 違反に対する是正措置の進捗管理 ／ 書面交付（第37条の3）・理解確認（府令117条）
        </p>
      </div>

      {/* サマリーバー */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "未着手", count: 1, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200", icon: Clock },
          { label: "対応中", count: 1, color: "text-blue-700",  bg: "bg-blue-50",  border: "border-blue-200",  icon: Wrench },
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

      {/* 是正措置一覧 */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <Wrench className="w-4 h-4 text-blue-600" />
            是正措置一覧
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {MOCK_CORRECTIONS.map((c) => (
              <div key={c.id} className="px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={cn("px-2 py-0.5 rounded text-[10px] font-semibold border", STATUS_CLS[c.status])}>
                      {c.status}
                    </span>
                    <Badge variant="outline" className="text-[10px] font-mono">{c.id}</Badge>
                    <span className="text-[10px] text-muted-foreground font-mono">{c.rule}</span>
                  </div>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />期限: {c.deadline}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">顧客:</span> {c.customer}　
                    <span className="font-semibold text-slate-700">商品:</span> {c.product}
                  </p>
                  <p className="text-sm text-slate-700 flex items-center gap-2">
                    {c.rule === "V-M2-01"
                      ? <FileCheck className="w-4 h-4 text-violet-500 shrink-0" />
                      : <BookOpen className="w-4 h-4 text-slate-500 shrink-0" />}
                    {c.measure}
                  </p>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>担当: {c.assignee}</span>
                      <span>{c.progress}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all", PROGRESS_COLOR[c.status])}
                        style={{ width: `${c.progress}%` }}
                      />
                    </div>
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
        <Link href="/m2/exceptions">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            例外承認<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

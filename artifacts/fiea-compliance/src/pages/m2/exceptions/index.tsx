import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck, Clock, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const MOCK_EXCEPTIONS = [
  {
    id: "EX-M2-001",
    violation: "VIO-M2-009",
    rule: "V-M2-02",
    customer: "田中 太郎",
    reason: "高齢顧客（84歳）のため熟慮期間延長・補足説明済み。理解確認書に署名取得。",
    requestedBy: "田中 担当",
    requestedAt: "2026-06-02 16:30",
    status: "審査中",
    approver: "山田 部長",
  },
  {
    id: "EX-M2-002",
    violation: "VIO-M2-005",
    rule: "V-M2-01",
    customer: "佐藤 次郎",
    reason: "システム障害により説明記録の電子保存が不可。書面による代替記録を提出済み。",
    requestedBy: "鈴木 担当",
    requestedAt: "2026-05-28 10:15",
    status: "承認済",
    approver: "山田 部長",
  },
  {
    id: "EX-M2-003",
    violation: "VIO-M2-003",
    rule: "V-M2-02",
    customer: "小林 三郎",
    reason: "顧客の強い要望により書面交付を省略。口頭説明を録音保存。",
    requestedBy: "佐藤 担当",
    requestedAt: "2026-05-20 14:00",
    status: "却下",
    approver: "山田 部長",
  },
];

const STATUS_CLS: Record<string, string> = {
  審査中: "bg-amber-50 text-amber-700 border-amber-200",
  承認済: "bg-green-50 text-green-700 border-green-200",
  却下:   "bg-red-50 text-red-700 border-red-200",
};
const STATUS_ICON: Record<string, React.ReactNode> = {
  審査中: <Clock className="w-4 h-4 text-amber-500" />,
  承認済: <CheckCircle2 className="w-4 h-4 text-green-500" />,
  却下:   <XCircle className="w-4 h-4 text-red-500" />,
};

export default function M2Exceptions() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <ClipboardCheck className="w-7 h-7 text-amber-600" />
          例外承認（M2 説明義務）
        </h1>
        <p className="text-muted-foreground text-sm">
          V-08・V-09 違反に対する例外事由の申請・審査・承認管理 ／ 金商法 第40条の2
        </p>
      </div>

      {/* サマリーバー */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "審査中",  count: 1, color: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", icon: Clock },
          { label: "承認済",  count: 1, color: "text-green-700", bg: "bg-green-50", border: "border-green-200", icon: CheckCircle2 },
          { label: "却下",    count: 1, color: "text-red-700",   bg: "bg-red-50",   border: "border-red-200",   icon: XCircle },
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

      {/* 例外申請一覧 */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-amber-600" />
            例外承認申請一覧
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {MOCK_EXCEPTIONS.map((ex) => (
              <div key={ex.id} className="px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {STATUS_ICON[ex.status]}
                    <span className={cn("px-2 py-0.5 rounded text-[10px] font-semibold border", STATUS_CLS[ex.status])}>
                      {ex.status}
                    </span>
                    <Badge variant="outline" className="text-[10px] font-mono">{ex.id}</Badge>
                    <span className="text-[10px] text-muted-foreground font-mono">{ex.rule}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{ex.requestedAt}</span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">違反ID:</span> {ex.violation}　
                    <span className="font-semibold text-slate-700">顧客:</span> {ex.customer}
                  </p>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded px-3 py-2 border border-slate-100">
                    {ex.reason}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    申請者: {ex.requestedBy}　承認者: {ex.approver}
                  </p>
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
      </div>
    </div>
  );
}

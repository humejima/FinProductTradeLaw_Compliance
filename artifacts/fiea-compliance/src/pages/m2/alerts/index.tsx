import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, AlertTriangle, FileX, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const MOCK_ALERTS = [
  {
    id: "A-M2-001",
    title: "V-08 説明記録未作成（高優先）",
    rule: "V-M2-01",
    customer: "田中 太郎",
    product: "グローバル株式ファンドB",
    detectedAt: "2026-06-03 14:22",
    severity: "Critical",
    status: "未確認",
  },
  {
    id: "A-M2-002",
    title: "V-09 説明不十分（高齢顧客・複雑商品）",
    rule: "V-M2-02",
    customer: "鈴木 花子",
    product: "仕組債C",
    detectedAt: "2026-06-03 11:05",
    severity: "High",
    status: "未確認",
  },
  {
    id: "A-M2-003",
    title: "V-08 複数件一括検知（勧誘記録なし）",
    rule: "V-M2-01",
    customer: "（一括 3件）",
    product: "-",
    detectedAt: "2026-06-02 09:40",
    severity: "High",
    status: "確認済",
  },
];

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High: "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

export default function M2Alerts() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Bell className="w-7 h-7 text-orange-500" />
          アラート管理（M2 説明義務）
        </h1>
        <p className="text-muted-foreground text-sm">
          V-08（説明記録なし）・V-09（説明不十分）の即時対応アラート ／ 金商法 第40条の2
        </p>
      </div>

      {/* サマリーバー */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "未確認アラート", count: 2, color: "text-red-600", bg: "bg-red-50", border: "border-red-200", icon: Bell },
          { label: "V-08 関連",      count: 2, color: "text-red-600",  bg: "bg-red-50",   border: "border-red-200",   icon: FileX },
          { label: "V-09 関連",      count: 1, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200", icon: AlertTriangle },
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

      {/* アラート一覧 */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <Bell className="w-4 h-4 text-orange-500" />
            アラート一覧
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {MOCK_ALERTS.map((a) => (
              <div key={a.id} className="flex items-start gap-4 px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="mt-0.5">
                  {a.status === "未確認"
                    ? <Bell className="w-5 h-5 text-orange-500" />
                    : <CheckCircle2 className="w-5 h-5 text-green-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border", SEV_CLS[a.severity] ?? "bg-slate-100 text-slate-600 border-slate-200")}>
                      {SEV_JP[a.severity] ?? a.severity}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{a.rule}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded border",
                      a.status === "未確認" ? "bg-red-50 text-red-600 border-red-200" : "bg-green-50 text-green-600 border-green-200")}>
                      {a.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">{a.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span>顧客: {a.customer}</span>
                    {a.product !== "-" && <span>商品: {a.product}</span>}
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{a.detectedAt}</span>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px] shrink-0">{a.id}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 関連リンク */}
      <div className="flex gap-3 text-sm">
        <Link href="/m2/violations">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            違反一覧（V-08/V-09）<ArrowRight className="w-3 h-3" />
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

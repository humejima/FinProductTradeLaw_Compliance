import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Clock, User, FileText, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const MOCK_TRAIL = [
  {
    id: "TR-M2-001",
    action: "説明記録 作成",
    actor: "山田 係長",
    target: "勧誘記録 SOL-2026-0142",
    timestamp: "2026-06-03 15:10:22",
    category: "説明記録",
    result: "成功",
  },
  {
    id: "TR-M2-002",
    action: "V-08 是正完了 登録",
    actor: "佐藤 担当",
    target: "違反 VIO-M2-008",
    timestamp: "2026-06-03 14:55:08",
    category: "是正",
    result: "成功",
  },
  {
    id: "TR-M2-003",
    action: "SWRL推論 実行",
    actor: "システム（自動）",
    target: "全件バッチ 25件",
    timestamp: "2026-06-03 09:00:00",
    category: "推論",
    result: "成功",
  },
  {
    id: "TR-M2-004",
    action: "例外承認 申請",
    actor: "田中 担当",
    target: "違反 VIO-M2-009",
    timestamp: "2026-06-02 16:30:44",
    category: "例外",
    result: "審査中",
  },
  {
    id: "TR-M2-005",
    action: "説明記録 更新",
    actor: "鈴木 担当",
    target: "勧誘記録 SOL-2026-0138",
    timestamp: "2026-06-02 11:22:15",
    category: "説明記録",
    result: "成功",
  },
];

const CAT_CLS: Record<string, string> = {
  説明記録: "bg-blue-50 text-blue-700 border-blue-200",
  是正:     "bg-green-50 text-green-700 border-green-200",
  推論:     "bg-violet-50 text-violet-700 border-violet-200",
  例外:     "bg-amber-50 text-amber-700 border-amber-200",
};
const RES_CLS: Record<string, string> = {
  成功:   "bg-green-50 text-green-700 border-green-200",
  審査中: "bg-amber-50 text-amber-700 border-amber-200",
  失敗:   "bg-red-50 text-red-700 border-red-200",
};

export default function M2AuditTrail() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-violet-600" />
          証跡管理（M2 説明義務）
        </h1>
        <p className="text-muted-foreground text-sm">
          説明記録・是正・推論実行の操作ログ ／ 金商法 第40条の2・第25条（5年縦覧）
        </p>
      </div>

      {/* サマリーバー */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "本日の操作",   count: 3, color: "text-violet-700", bg: "bg-violet-50", border: "border-violet-200" },
          { label: "説明記録操作", count: 2, color: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-200"   },
          { label: "是正操作",     count: 1, color: "text-green-700",  bg: "bg-green-50",  border: "border-green-200"  },
          { label: "審査中",       count: 1, color: "text-amber-700",  bg: "bg-amber-50",  border: "border-amber-200"  },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.border, s.bg)}>
            <CardContent className="p-4">
              <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 証跡ログ */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-violet-600" />
            操作ログ（直近）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {MOCK_TRAIL.map((t) => (
              <div key={t.id} className="flex items-start gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors">
                <div className="mt-0.5 p-1.5 rounded-full bg-muted">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border", CAT_CLS[t.category] ?? "bg-slate-100 text-slate-600 border-slate-200")}>
                      {t.category}
                    </span>
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] border", RES_CLS[t.result] ?? "")}>
                      {t.result}
                    </span>
                    <Badge variant="outline" className="text-[10px]">{t.id}</Badge>
                  </div>
                  <p className="text-sm font-medium text-foreground">{t.action}</p>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><User className="w-3 h-3" />{t.actor}</span>
                    <span>{t.target}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{t.timestamp}</span>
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
        <Link href="/m2/audit">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            監査レポート<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

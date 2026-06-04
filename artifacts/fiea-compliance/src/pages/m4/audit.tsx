import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScanSearch } from "lucide-react";

const AUDIT_ITEMS = [
  { date: "2026-06-04", action: "推論実行", rule: "V-M4-07", result: "違反検出", operator: "System" },
  { date: "2026-06-03", action: "是正措置確認", rule: "V-M4-01", result: "InReview → Open", operator: "compliance@example.jp" },
  { date: "2026-05-28", action: "推論実行", rule: "V-M4-02 / V-M4-04", result: "違反検出 2件", operator: "System" },
  { date: "2026-05-20", action: "SWRLルール更新", rule: "V-M4-10 / V-M4-11", result: "ルール追加", operator: "admin@example.jp" },
  { date: "2026-05-15", action: "推論実行", rule: "V-M4-05 / V-M4-12", result: "違反検出 2件 → Resolved", operator: "System" },
];

export default function M4Audit() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ScanSearch className="w-6 h-6 text-violet-500" />
          監査レポート（M4）— 第36条の2 利益相反管理
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          利益相反管理コンプライアンス監査ログ — 推論実行・是正措置・ルール更新の履歴
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">監査ログ</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {AUDIT_ITEMS.map((item, i) => (
              <div key={i} className="px-4 py-3 flex items-center gap-4 text-xs">
                <span className="font-mono text-slate-400 w-24 flex-shrink-0">{item.date}</span>
                <span className="font-semibold text-slate-700 w-32 flex-shrink-0">{item.action}</span>
                <span className="font-mono text-violet-600 flex-1">{item.rule}</span>
                <span className="text-slate-600">{item.result}</span>
                <span className="text-slate-400">{item.operator}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollText, Search, Download, User, Zap, Edit, FileCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const TRAIL_EVENTS = [
  { id: "E-001", time: "2026-06-02 15:12", actor: "山田 太郎", action: "violation_resolved", target: "VIO-2026-001", detail: "是正完了として解決", category: "是正" },
  { id: "E-002", time: "2026-06-02 14:55", actor: "推論エンジン", action: "violation_detected", target: "VIO-2026-002", detail: "V-04 発火: 高齢顧客追加説明義務違反", category: "検知" },
  { id: "E-003", time: "2026-06-02 14:40", actor: "佐藤 花子", action: "exception_approved", target: "EXC-2026-003", detail: "例外申請を承認（理由: 特別顧客承認済み）", category: "承認" },
  { id: "E-004", time: "2026-06-02 14:30", actor: "推論エンジン", action: "violation_detected", target: "VIO-2026-003", detail: "V-09 発火: 低知識顧客×複雑商品説明不足", category: "検知" },
  { id: "E-005", time: "2026-06-02 13:20", actor: "田中 一郎", action: "case_created", target: "CASE-2026-012", detail: "コンプライアンス案件を新規作成", category: "案件" },
  { id: "E-006", time: "2026-06-02 12:00", actor: "システム", action: "backup_created", target: "BK-009", detail: "オントロジーバックアップ自動実行", category: "システム" },
  { id: "E-007", time: "2026-06-01 16:00", actor: "鈴木 次郎", action: "rule_updated", target: "V-04", detail: "SWRLルール: triggerCondition を更新", category: "変更" },
];

const CATEGORY_STYLE: Record<string, string> = {
  "検知": "bg-red-50 text-red-700 border-red-200",
  "是正": "bg-green-50 text-green-700 border-green-200",
  "承認": "bg-blue-50 text-blue-700 border-blue-200",
  "案件": "bg-purple-50 text-purple-700 border-purple-200",
  "変更": "bg-amber-50 text-amber-700 border-amber-200",
  "システム": "bg-slate-50 text-slate-600 border-slate-200",
};

const ACTOR_ICON = (actor: string) => {
  if (actor === "推論エンジン" || actor === "システム") return <Zap className="w-3 h-3" />;
  return <User className="w-3 h-3" />;
};

export default function AuditTrail() {
  const [search, setSearch] = useState("");
  const filtered = TRAIL_EVENTS.filter(e =>
    !search || e.actor.includes(search) || e.target.includes(search) || e.detail.includes(search));

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <ScrollText className="w-7 h-7 text-primary" />証跡管理
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P36</Badge>
          </div>
          <p className="text-muted-foreground text-sm">違反対応における全操作ログ・証跡文書の管理・保管（改ざん防止）</p>
        </div>
        <Button variant="outline" size="sm" className="text-xs"><Download className="w-3.5 h-3.5 mr-1" />CSV出力</Button>
      </div>

      <Card className="bg-white border-border shadow-sm">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="操作者・対象・詳細で検索..." className="pl-8 h-8 text-xs" />
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} 件</span>
        </div>
        <div className="divide-y divide-border">
          {filtered.map((e) => (
            <div key={e.id} className="px-5 py-3 hover:bg-muted/20 transition-colors flex items-start gap-4">
              <div className="text-[10px] text-slate-400 font-mono whitespace-nowrap mt-0.5 min-w-[120px]">{e.time}</div>
              <div className="flex items-center gap-1.5 min-w-[120px]">
                <span className="text-slate-400">{ACTOR_ICON(e.actor)}</span>
                <span className="text-xs text-slate-600 font-medium">{e.actor}</span>
              </div>
              <Badge variant="outline" className={cn("text-[10px] flex-shrink-0", CATEGORY_STYLE[e.category])}>{e.category}</Badge>
              <div className="flex-1">
                <span className="font-mono text-xs font-bold text-primary">{e.target}</span>
                <span className="text-xs text-slate-600 ml-2">{e.detail}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

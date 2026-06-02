import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight, CheckCircle2, AlertTriangle, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const TRANSFORM_RULES = [
  { id: "TR-01", srcField: "customer_id",        rule: "そのままマッピング",                   dstField: "customerId",           status: "ok" },
  { id: "TR-02", srcField: "product_code",        rule: "FIBOクラスURIへ変換",                  dstField: "instrumentId",         status: "ok" },
  { id: "TR-03", srcField: "call_date",           rule: "ISO8601形式に正規化",                  dstField: "solicitationDate",     status: "ok" },
  { id: "TR-04", srcField: "sales_staff_id",      rule: "社員IDプレフィックス付与 (EMP-)",       dstField: "salesRepId",           status: "ok" },
  { id: "TR-05", srcField: "channel_type",        rule: "コードテーブル参照 (TEL→Phone 等)",     dstField: "channel",              status: "ok" },
  { id: "TR-06", srcField: "explanation_flag",    rule: "0/1 → boolean変換",                   dstField: "hasExplanationRecord", status: "ok" },
  { id: "TR-07", srcField: "explanation_level",   rule: "Standard/Enhanced/Null マッピング",    dstField: "explanationLevel",     status: "warn", note: "Nullの扱いを要確認" },
  { id: "TR-08", srcField: "assessment_result",   rule: "Suitable/Unsuitable/null マッピング", dstField: "assessmentId",         status: "ok" },
];

export default function DataTransform() {
  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <ArrowLeftRight className="w-7 h-7 text-primary" />データ変換ルール
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P29</Badge>
          </div>
          <p className="text-muted-foreground text-sm">取込データの正規化・型変換・フィールドマッピング設定</p>
        </div>
        <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white"><Plus className="w-3.5 h-3.5 mr-1" />ルール追加</Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "変換ルール数",  value: TRANSFORM_RULES.length,                                    color: "text-blue-600", bg: "bg-blue-50" },
          { label: "正常",          value: TRANSFORM_RULES.filter(r => r.status === "ok").length,    color: "text-green-600", bg: "bg-green-50" },
          { label: "要確認",        value: TRANSFORM_RULES.filter(r => r.status === "warn").length,  color: "text-amber-600", bg: "bg-amber-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><ArrowLeftRight className={`w-4 h-4 ${s.color}`} /></div>
              <div><p className="text-2xl font-bold">{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">フィールドマッピング定義</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3">ID</th><th className="px-5 py-3">ソースフィールド</th>
                <th className="px-5 py-3">変換ルール</th><th className="px-5 py-3">出力フィールド</th>
                <th className="px-5 py-3">状態</th><th className="px-5 py-3">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {TRANSFORM_RULES.map((r) => (
                <tr key={r.id} className={cn("hover:bg-muted/20 transition-colors", r.status === "warn" && "bg-amber-50/30")}>
                  <td className="px-5 py-3 font-mono text-xs font-bold text-slate-500">{r.id}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-700 bg-slate-50/50">{r.srcField}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">{r.rule}
                    {r.note && <div className="text-[10px] text-amber-600 mt-0.5">⚠ {r.note}</div>}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-blue-700">{r.dstField}</td>
                  <td className="px-5 py-3">
                    {r.status === "ok"
                      ? <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-2.5 h-2.5 mr-1" />正常</Badge>
                      : <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200"><AlertTriangle className="w-2.5 h-2.5 mr-1" />要確認</Badge>}
                  </td>
                  <td className="px-5 py-3">
                    <Button variant="outline" size="sm" className="h-6 text-[10px] px-2">編集</Button>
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

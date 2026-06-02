import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClipboardCheck, CheckCircle2, XCircle, AlertTriangle, Play, User, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

const CHECKLIST = [
  { id: "SC-01", category: "顧客属性", label: "顧客リスク許容度の確認",      required: true },
  { id: "SC-02", category: "顧客属性", label: "投資知識・経験水準の確認",    required: true },
  { id: "SC-03", category: "顧客属性", label: "高齢顧客（75歳以上）確認",   required: true },
  { id: "SC-04", category: "商品属性", label: "商品リスクグレードの確認",    required: true },
  { id: "SC-05", category: "商品属性", label: "商品複雑性水準の確認",        required: true },
  { id: "SC-06", category: "商品属性", label: "デリバティブ経験要否の確認",  required: false },
  { id: "SC-07", category: "適合性", label: "リスク許容度 × 商品リスクの照合", required: true },
  { id: "SC-08", category: "適合性", label: "知識水準 × 商品複雑性の照合",   required: true },
  { id: "SC-09", category: "説明義務", label: "必要説明レベルの決定",         required: true },
  { id: "SC-10", category: "説明義務", label: "高齢顧客追加確認の要否判定",  required: false },
];

type CheckStatus = "pass" | "fail" | "pending";

export default function PreScreening() {
  const [customerId, setCustomerId] = useState("CUST-001");
  const [instrumentId, setInstrumentId] = useState("INST-001");
  const [checks, setChecks] = useState<Record<string, CheckStatus>>({
    "SC-01": "pass", "SC-02": "pass", "SC-03": "pass", "SC-04": "pass", "SC-05": "fail",
    "SC-06": "pass", "SC-07": "fail", "SC-08": "pending", "SC-09": "pending", "SC-10": "pending",
  });

  const passCount = Object.values(checks).filter(v => v === "pass").length;
  const failCount = Object.values(checks).filter(v => v === "fail").length;
  const pendingCount = Object.values(checks).filter(v => v === "pending").length;
  const overallResult = failCount > 0 ? "不適合" : pendingCount > 0 ? "審査中" : "適合";

  const categories = [...new Set(CHECKLIST.map(c => c.category))];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-primary" />事前スクリーニング
          </h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P44</Badge>
        </div>
        <p className="text-muted-foreground text-sm">勧誘前の適合性事前チェック — SWRL推論と照合</p>
      </div>

      {/* Input */}
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="p-5 flex items-end gap-4">
          <div className="flex-1">
            <Label className="text-xs font-medium text-slate-600 mb-1 block">顧客ID</Label>
            <Input value={customerId} onChange={e => setCustomerId(e.target.value)} className="h-8 text-xs font-mono" />
          </div>
          <div className="flex-1">
            <Label className="text-xs font-medium text-slate-600 mb-1 block">金融商品ID</Label>
            <Input value={instrumentId} onChange={e => setInstrumentId(e.target.value)} className="h-8 text-xs font-mono" />
          </div>
          <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white h-8">
            <Play className="w-3.5 h-3.5 mr-1" />スクリーニング実行
          </Button>
        </CardContent>
      </Card>

      {/* Result summary */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "適合",     value: passCount,    color: "text-green-600", bg: "bg-green-50", icon: CheckCircle2 },
          { label: "不適合",   value: failCount,    color: "text-red-600",   bg: "bg-red-50",   icon: XCircle },
          { label: "審査中",   value: pendingCount, color: "text-slate-500", bg: "bg-slate-50", icon: AlertTriangle },
          { label: "総合判定", value: overallResult, color: failCount > 0 ? "text-red-600" : pendingCount > 0 ? "text-amber-600" : "text-green-600",
            bg: failCount > 0 ? "bg-red-50" : pendingCount > 0 ? "bg-amber-50" : "bg-green-50", icon: ClipboardCheck },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
              <div><p className={cn("text-2xl font-bold", s.color)}>{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Checklist */}
      {categories.map(cat => (
        <Card key={cat} className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-xs font-semibold text-slate-600">{cat}</CardTitle>
          </CardHeader>
          <div className="divide-y divide-slate-50">
            {CHECKLIST.filter(c => c.category === cat).map(c => {
              const status = checks[c.id] ?? "pending";
              return (
                <div key={c.id} className="px-5 py-2.5 flex items-center gap-3">
                  {status === "pass"    && <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />}
                  {status === "fail"    && <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                  {status === "pending" && <div className="w-4 h-4 rounded-full border-2 border-slate-300 flex-shrink-0" />}
                  <span className="text-xs text-slate-700 flex-1">{c.label}</span>
                  {!c.required && <Badge variant="outline" className="text-[9px] text-slate-400 border-slate-200">任意</Badge>}
                  <Badge variant="outline" className={cn("text-[10px]",
                    status === "pass" ? "bg-green-50 text-green-700 border-green-200" :
                    status === "fail" ? "bg-red-50 text-red-700 border-red-200" :
                    "bg-slate-50 text-slate-500 border-slate-200")}>
                    {status === "pass" ? "適合" : status === "fail" ? "不適合" : "審査中"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>
      ))}
    </div>
  );
}

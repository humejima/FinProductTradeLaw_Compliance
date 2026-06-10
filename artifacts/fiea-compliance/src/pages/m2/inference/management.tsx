import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings2, Play, Clock, CheckCircle2, AlertTriangle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const JOB_HISTORY = [
  { id: "M2-JOB-0012", startTime: "2026-06-04 15:00", endTime: "2026-06-04 15:00:01", rules: 17, records: 18, violations: 2, status: "completed" },
  { id: "M2-JOB-0011", startTime: "2026-06-04 14:00", endTime: "2026-06-04 14:00:02", rules: 17, records: 25, violations: 4, status: "completed" },
  { id: "M2-JOB-0010", startTime: "2026-06-04 13:00", endTime: "2026-06-04 13:00:01", rules: 17, records: 12, violations: 1, status: "completed" },
  { id: "M2-JOB-0009", startTime: "2026-06-04 12:00", endTime: "2026-06-04 12:00:02", rules: 17, records: 31, violations: 6, status: "completed" },
  { id: "M2-JOB-0008", startTime: "2026-06-04 11:00", endTime: "—",                   rules: 17, records: 0,  violations: 0, status: "failed"    },
];

const RULE_SUMMARY = [
  // I-Rules（中間推論）5本
  { id: "I-M2-01", type: "I-Rule", label: "説明義務発生判定（標準説明要求）",       active: true },
  { id: "I-M2-02", type: "I-Rule", label: "強化説明要求判定（低知識×複雑商品）",    active: true },
  { id: "I-M2-03", type: "I-Rule", label: "高齢者強化説明要求判定（75歳以上）",     active: true },
  { id: "I-M2-04", type: "I-Rule", label: "確認書取得義務発生判定（仕組み債・複雑投信）", active: true },
  { id: "I-M2-05", type: "I-Rule", label: "特定投資家の説明義務適用除外判定",        active: true },
  // V-Rules（違反検出）12本
  { id: "V-M2-01", type: "V-Rule", label: "取引開始前書面の未交付（High）",                        active: true },
  { id: "V-M2-02", type: "V-Rule", label: "契約前書面の未提供・期限切れ（Critical）",              active: true },
  { id: "V-M2-03", type: "V-Rule", label: "契約前書面の必須記載項目欠如（Critical）",              active: true },
  { id: "V-M2-04", type: "V-Rule", label: "電子交付の手続要件違反（High・2025年改正）",            active: true },
  { id: "V-M2-05", type: "V-Rule", label: "実質的説明義務違反（説明未実施・書面のみ/Critical）",   active: true },
  { id: "V-M2-06", type: "V-Rule", label: "強化説明不足（低知識×複雑商品への標準説明/High）",      active: true },
  { id: "V-M2-07", type: "V-Rule", label: "高齢者向け強化説明の未実施・不足（High）",              active: true },
  { id: "V-M2-08", type: "V-Rule", label: "確認書の未取得（仕組み債・複雑投信/High）",             active: true },
  { id: "V-M2-09", type: "V-Rule", label: "契約締結時書面の未交付（High）",                        active: true },
  { id: "V-M2-10", type: "V-Rule", label: "契約締結時書面の遅延交付（Medium）",                    active: true },
  { id: "V-M2-11", type: "V-Rule", label: "特定投資家除外要件の未充足（High）",                    active: true },
  { id: "V-M2-12", type: "V-Rule", label: "電子交付の形式要件違反（重要事項の強調表示等/Medium）", active: true },
];

export default function M2InferenceManagement() {
  const [schedule, setSchedule] = useState("毎時0分");

  const iRules = RULE_SUMMARY.filter((r) => r.type === "I-Rule" && r.active).length;
  const vRules = RULE_SUMMARY.filter((r) => r.type === "V-Rule" && r.active).length;

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
            <Settings2 className="w-6 h-6 text-blue-600" /> M2 推論実行管理
          </h1>
          <p className="text-sm text-slate-500">
            説明義務SWRLルールエンジン（I-M2-01〜05 / V-M2-01〜12）のスケジュール・実行履歴・ルール状態管理
          </p>
        </div>
        <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white h-8">
          <Play className="w-3.5 h-3.5 mr-1" />今すぐ実行
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "ロード済みルール",  value: RULE_SUMMARY.filter(r => r.active).length, color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "I-Rule（中間推論）", value: iRules,  color: "text-teal-600",   bg: "bg-teal-50" },
          { label: "V-Rule（違反検出）", value: vRules,  color: "text-rose-600",   bg: "bg-rose-50" },
          { label: "平均実行時間",        value: "1.3s",  color: "text-violet-600", bg: "bg-violet-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-3 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><Zap className={`w-4 h-4 ${s.color}`} /></div>
              <div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-[10px] text-slate-400">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Loaded rules */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600" /> ロード済みルール（M2モジュール: {RULE_SUMMARY.length}本）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3">
          <div className="space-y-1">
            {RULE_SUMMARY.map((rule) => (
              <div key={rule.id} className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px]",
                rule.active ? "bg-white border-slate-200" : "bg-slate-50 border-slate-200 opacity-60"
              )}>
                <Badge variant="outline" className={cn(
                  "font-mono text-[9px] shrink-0",
                  rule.type === "I-Rule" ? "bg-teal-50 text-teal-700 border-teal-200" : "bg-red-50 text-red-700 border-red-200"
                )}>{rule.id}</Badge>
                <span className={cn("flex-1", rule.active ? "text-slate-700" : "text-slate-400")}>{rule.label}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Schedule */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" /> 実行スケジュール
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex items-center gap-4 flex-wrap">
          <span className="text-xs font-medium text-slate-600">スケジュール:</span>
          <select value={schedule} onChange={(e) => setSchedule(e.target.value)}
            className="h-8 rounded-md border border-input bg-background px-3 text-xs">
            {["毎時0分", "毎時30分", "6時間毎", "日次 03:00"].map((v) => <option key={v}>{v}</option>)}
          </select>
          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse inline-block" />稼働中
          </Badge>
          <span className="text-xs text-slate-400 ml-auto">次回実行: 2026-06-04 16:00:00</span>
          <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white h-7">保存</Button>
        </CardContent>
      </Card>

      {/* Job history */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">実行履歴</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-400 text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-4 py-2.5">ジョブID</th>
                <th className="px-4 py-2.5">開始時刻</th>
                <th className="px-4 py-2.5">終了時刻</th>
                <th className="px-4 py-2.5">ルール数</th>
                <th className="px-4 py-2.5">対象件数</th>
                <th className="px-4 py-2.5">検出違反</th>
                <th className="px-4 py-2.5">状態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {JOB_HISTORY.map((j) => (
                <tr key={j.id} className={cn("hover:bg-slate-50/50 transition-colors", j.status === "failed" && "bg-red-50/20")}>
                  <td className="px-4 py-2.5 font-mono text-xs font-bold text-blue-600">{j.id}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{j.startTime}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{j.endTime}</td>
                  <td className="px-4 py-2.5 text-xs">{j.rules}</td>
                  <td className="px-4 py-2.5 text-xs">{j.records || "—"}</td>
                  <td className="px-4 py-2.5 text-xs">
                    {j.violations > 0
                      ? <span className="text-amber-600 font-semibold">{j.violations}</span>
                      : <span className="text-slate-300">0</span>}
                  </td>
                  <td className="px-4 py-2.5">
                    {j.status === "completed"
                      ? <Badge variant="outline" className="text-[9px] bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-2.5 h-2.5 mr-1" />完了</Badge>
                      : <Badge variant="outline" className="text-[9px] bg-red-50 text-red-700 border-red-200"><AlertTriangle className="w-2.5 h-2.5 mr-1" />失敗</Badge>}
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

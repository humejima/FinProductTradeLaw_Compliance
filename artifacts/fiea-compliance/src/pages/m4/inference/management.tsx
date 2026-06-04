import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit } from "lucide-react";

const RUNS = [
  { id: "RUN-M4-001", date: "2026-06-04 09:00", rules: 17, detections: 5, duration: "1.2s", status: "完了" },
  { id: "RUN-M4-002", date: "2026-05-28 09:00", rules: 17, detections: 3, duration: "1.1s", status: "完了" },
  { id: "RUN-M4-003", date: "2026-05-22 09:00", rules: 17, detections: 4, duration: "1.3s", status: "完了" },
  { id: "RUN-M4-004", date: "2026-05-15 09:00", rules: 17, detections: 2, duration: "0.9s", status: "完了" },
];

export default function M4InferenceManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-violet-500" />
          推論実行管理（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M4 利益相反管理の推論実行履歴 — スケジュール管理・実行ログ
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">推論実行履歴</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="px-4 py-2 text-left text-slate-500">実行ID</th>
                  <th className="px-4 py-2 text-left text-slate-500">実行日時</th>
                  <th className="px-4 py-2 text-center text-slate-500">適用ルール数</th>
                  <th className="px-4 py-2 text-center text-slate-500">検知件数</th>
                  <th className="px-4 py-2 text-center text-slate-500">処理時間</th>
                  <th className="px-4 py-2 text-center text-slate-500">ステータス</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RUNS.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono text-violet-600">{r.id}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-500">{r.date}</td>
                    <td className="px-4 py-2.5 text-center">{r.rules}</td>
                    <td className="px-4 py-2.5 text-center font-bold text-red-600">{r.detections}</td>
                    <td className="px-4 py-2.5 text-center text-slate-500">{r.duration}</td>
                    <td className="px-4 py-2.5 text-center">
                      <span className="bg-green-100 text-green-700 border border-green-200 text-[10px] font-bold px-1.5 py-0.5 rounded">{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

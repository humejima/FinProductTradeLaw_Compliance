import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const DETECTIONS = [
  { runId: "RUN-M4-001", ruleId: "V-M4-07", txId: "—",      severity: "Critical", date: "2026-06-04" },
  { runId: "RUN-M4-001", ruleId: "V-M4-01", txId: "TX-001", severity: "Critical", date: "2026-06-04" },
  { runId: "RUN-M4-001", ruleId: "V-M4-04", txId: "TX-001", severity: "Critical", date: "2026-06-04" },
  { runId: "RUN-M4-001", ruleId: "V-M4-03", txId: "TX-001", severity: "High",     date: "2026-06-04" },
  { runId: "RUN-M4-001", ruleId: "V-M4-08", txId: "TX-001", severity: "High",     date: "2026-06-04" },
];

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高" };

export default function M4InferenceDetections() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-violet-500" />
          検知一覧（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          直近の推論実行で検知された利益相反違反一覧
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">最新実行（RUN-M4-001）検知結果</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {DETECTIONS.map((d, i) => (
              <div key={i} className="px-4 py-3 flex items-center gap-4 text-xs">
                <span className="font-mono text-violet-600 w-20">{d.ruleId}</span>
                <span className="text-slate-500">{d.txId}</span>
                <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", SEV_CLS[d.severity])}>
                  {SEV_JP[d.severity]}
                </span>
                <span className="text-slate-400 ml-auto">{d.date}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutGrid, CheckCircle2, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

const ROWS = [
  { req: "Req-M3-01", label: "広告審査承認義務",       rules: { "V-M3-01": true,  "V-M3-02": false, "V-M3-03": false, "V-M3-04": false, "V-M3-05": false, "V-M3-06": true,  "V-M3-07": false, "V-M3-08": false, "V-M3-09": false, "V-M3-10": false, "V-M3-11": false, "V-M3-12": false } },
  { req: "Req-M3-02", label: "禁止表現の使用禁止",     rules: { "V-M3-01": false, "V-M3-02": true,  "V-M3-03": false, "V-M3-04": false, "V-M3-05": false, "V-M3-06": false, "V-M3-07": false, "V-M3-08": false, "V-M3-09": false, "V-M3-10": false, "V-M3-11": true,  "V-M3-12": false } },
  { req: "Req-M3-03", label: "手数料表示義務",         rules: { "V-M3-01": false, "V-M3-02": false, "V-M3-03": true,  "V-M3-04": false, "V-M3-05": false, "V-M3-06": false, "V-M3-07": false, "V-M3-08": true,  "V-M3-09": false, "V-M3-10": false, "V-M3-11": false, "V-M3-12": false } },
  { req: "Req-M3-04", label: "リスク表示義務",         rules: { "V-M3-01": false, "V-M3-02": false, "V-M3-03": false, "V-M3-04": true,  "V-M3-05": false, "V-M3-06": false, "V-M3-07": true,  "V-M3-08": false, "V-M3-09": false, "V-M3-10": false, "V-M3-11": false, "V-M3-12": false } },
  { req: "Req-M3-05", label: "過去実績免責文言",       rules: { "V-M3-01": false, "V-M3-02": false, "V-M3-03": false, "V-M3-04": false, "V-M3-05": true,  "V-M3-06": false, "V-M3-07": false, "V-M3-08": false, "V-M3-09": false, "V-M3-10": false, "V-M3-11": false, "V-M3-12": true  } },
  { req: "Req-M3-06", label: "SNS審査証跡保存",       rules: { "V-M3-01": false, "V-M3-02": false, "V-M3-03": false, "V-M3-04": false, "V-M3-05": false, "V-M3-06": true,  "V-M3-07": false, "V-M3-08": false, "V-M3-09": false, "V-M3-10": false, "V-M3-11": false, "V-M3-12": false } },
  { req: "Req-M3-07", label: "電子広告表示形式",       rules: { "V-M3-01": false, "V-M3-02": false, "V-M3-03": false, "V-M3-04": false, "V-M3-05": false, "V-M3-06": false, "V-M3-07": false, "V-M3-08": false, "V-M3-09": false, "V-M3-10": true,  "V-M3-11": false, "V-M3-12": false } },
];

const RULE_IDS = ["V-M3-01","V-M3-02","V-M3-03","V-M3-04","V-M3-05","V-M3-06","V-M3-07","V-M3-08","V-M3-09","V-M3-10","V-M3-11","V-M3-12"];

export default function M3Matrix() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LayoutGrid className="w-6 h-6 text-indigo-500" />
          要件×ルール マトリクス（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          法令要件（REQ-A）× SWRLルール（V-M3-01〜V-M3-12）対応マトリクス
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm overflow-x-auto">
        <CardContent className="p-0">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-slate-600 min-w-[160px]">要件</th>
                {RULE_IDS.map((r) => (
                  <th key={r} className="px-2 py-3 font-mono font-bold text-slate-500 text-center min-w-[56px]">{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.req} className="border-b border-border/60 hover:bg-muted/20">
                  <td className="px-4 py-3">
                    <p className="font-mono text-[10px] text-indigo-600 mb-0.5">{row.req}</p>
                    <p className="font-medium text-slate-700">{row.label}</p>
                  </td>
                  {RULE_IDS.map((r) => (
                    <td key={r} className="px-2 py-3 text-center">
                      {(row.rules as Record<string, boolean>)[r]
                        ? <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" />
                        : <Minus className="w-3 h-3 text-slate-200 mx-auto" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

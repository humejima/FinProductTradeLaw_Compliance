import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutGrid, CheckCircle2, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

const ROWS = [
  { req: "REQ-A01", label: "広告審査承認義務",       rules: { "V-A01": true,  "V-A02": false, "V-A03": false, "V-A04": false, "V-A05": false, "V-A06": true,  "V-A07": false, "V-A08": false, "V-A09": false, "V-A10": false, "V-A11": false, "V-A12": false } },
  { req: "REQ-A02", label: "禁止表現の使用禁止",     rules: { "V-A01": false, "V-A02": true,  "V-A03": false, "V-A04": false, "V-A05": false, "V-A06": false, "V-A07": false, "V-A08": false, "V-A09": false, "V-A10": false, "V-A11": true,  "V-A12": false } },
  { req: "REQ-A03", label: "手数料表示義務",         rules: { "V-A01": false, "V-A02": false, "V-A03": true,  "V-A04": false, "V-A05": false, "V-A06": false, "V-A07": false, "V-A08": true,  "V-A09": false, "V-A10": false, "V-A11": false, "V-A12": false } },
  { req: "REQ-A04", label: "リスク表示義務",         rules: { "V-A01": false, "V-A02": false, "V-A03": false, "V-A04": true,  "V-A05": false, "V-A06": false, "V-A07": true,  "V-A08": false, "V-A09": false, "V-A10": false, "V-A11": false, "V-A12": false } },
  { req: "REQ-A05", label: "過去実績免責文言",       rules: { "V-A01": false, "V-A02": false, "V-A03": false, "V-A04": false, "V-A05": true,  "V-A06": false, "V-A07": false, "V-A08": false, "V-A09": false, "V-A10": false, "V-A11": false, "V-A12": true  } },
  { req: "REQ-A06", label: "SNS審査証跡保存",       rules: { "V-A01": false, "V-A02": false, "V-A03": false, "V-A04": false, "V-A05": false, "V-A06": true,  "V-A07": false, "V-A08": false, "V-A09": false, "V-A10": false, "V-A11": false, "V-A12": false } },
  { req: "REQ-A07", label: "電子広告表示形式",       rules: { "V-A01": false, "V-A02": false, "V-A03": false, "V-A04": false, "V-A05": false, "V-A06": false, "V-A07": false, "V-A08": false, "V-A09": false, "V-A10": true,  "V-A11": false, "V-A12": false } },
];

const RULE_IDS = ["V-A01","V-A02","V-A03","V-A04","V-A05","V-A06","V-A07","V-A08","V-A09","V-A10","V-A11","V-A12"];

export default function M3Matrix() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LayoutGrid className="w-6 h-6 text-indigo-500" />
          要件×ルール マトリクス（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          法令要件（REQ-A）× SWRLルール（V-A01〜V-A12）対応マトリクス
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

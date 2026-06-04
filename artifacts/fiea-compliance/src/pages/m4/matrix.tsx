import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { m4SwrlRules } from "@/data/m4-swrl-rules";

const M4_REQUIREMENTS = [
  { id: "Req-M4-01", title: "利益相反識別・管理", ruleIds: ["I-M4-01", "V-M4-01", "V-M4-07"] },
  { id: "Req-M4-02", title: "情報遮断義務",       ruleIds: ["I-M4-02", "V-M4-02", "V-M4-06", "V-M4-09"] },
  { id: "Req-M4-03", title: "顧客開示義務",       ruleIds: ["I-M4-03", "V-M4-03", "V-M4-08", "V-M4-11"] },
  { id: "Req-M4-04", title: "同意取得義務",       ruleIds: ["I-M4-04", "V-M4-04"] },
  { id: "Req-M4-05", title: "誠実義務",           ruleIds: ["I-M4-05", "V-M4-05", "V-M4-08", "V-M4-12"] },
  { id: "Req-M4-06", title: "記録保存義務",       ruleIds: ["V-M4-10"] },
];

export default function M4Matrix() {
  const allRuleIds = m4SwrlRules.map((r) => r.ruleId);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Layers className="w-6 h-6 text-violet-500" />
          要件 × ルール マトリクス（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M4法令要件（縦）× SWRLルール（横）の網羅性確認マトリクス
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm overflow-auto">
        <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
          <CardTitle className="text-sm font-semibold">マトリクス（● = 紐づきあり）</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="text-[9px] border-collapse w-full">
              <thead>
                <tr>
                  <th className="bg-slate-50 border border-slate-200 px-3 py-2 text-left font-semibold text-slate-500 w-36">要件</th>
                  {allRuleIds.map((rid) => {
                    const r = m4SwrlRules.find((x) => x.ruleId === rid);
                    return (
                      <th key={rid} className={cn(
                        "border border-slate-200 px-1 py-2 font-mono font-bold text-center w-12",
                        r?.ruleType === "I-Rule" ? "bg-teal-50 text-teal-700" : "bg-red-50 text-red-700",
                      )}>
                        <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", height: 64 }}>
                          {rid}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {M4_REQUIREMENTS.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50">
                    <td className="border border-slate-200 px-3 py-2 font-semibold text-slate-700">
                      <div className="font-mono text-[9px] text-violet-600">{req.id}</div>
                      <div className="text-[9px] text-slate-600">{req.title}</div>
                    </td>
                    {allRuleIds.map((rid) => {
                      const linked = req.ruleIds.includes(rid);
                      const r = m4SwrlRules.find((x) => x.ruleId === rid);
                      return (
                        <td key={rid} className={cn(
                          "border border-slate-200 text-center py-2",
                          linked
                            ? r?.ruleType === "I-Rule" ? "bg-teal-100" : "bg-red-100"
                            : "",
                        )}>
                          {linked && (
                            <span className={r?.ruleType === "I-Rule" ? "text-teal-600" : "text-red-600"}>●</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 flex gap-4 text-[9px] text-slate-500 border-t border-slate-100">
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-teal-100 border border-teal-200 inline-block" />I-Rule（推論）</div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-100 border border-red-200 inline-block" />V-Rule（違反検知）</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

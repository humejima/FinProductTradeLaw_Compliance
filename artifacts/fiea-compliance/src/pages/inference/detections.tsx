import { useState, useMemo } from "react";
import { useListViolations, useListSwrlRules } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Radar, Search, AlertTriangle, ShieldAlert, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const SEV_STYLE: Record<string, string> = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High:     "bg-orange-50 text-orange-700 border-orange-200",
  Medium:   "bg-amber-50 text-amber-700 border-amber-200",
  Low:      "bg-slate-50 text-slate-600 border-slate-200",
};

export default function InferenceDetections() {
  const { data: violations, isLoading } = useListViolations();
  const { data: swrlRules } = useListSwrlRules();
  const [search, setSearch] = useState("");
  const [filterSev, setFilterSev] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return (violations ?? []).filter(v => {
      const matchQ = !q || v.violationId?.toLowerCase().includes(q) || v.ruleId?.toLowerCase().includes(q) || v.customerId?.toLowerCase().includes(q);
      const matchS = !filterSev || v.severity === filterSev;
      return matchQ && matchS;
    });
  }, [violations, search, filterSev]);

  const sevCounts = useMemo(() => ({
    Critical: (violations ?? []).filter(v => v.severity === "Critical").length,
    High:     (violations ?? []).filter(v => v.severity === "High").length,
    Medium:   (violations ?? []).filter(v => v.severity === "Medium").length,
  }), [violations]);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Radar className="w-7 h-7 text-primary" />検知一覧
          </h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P32</Badge>
        </div>
        <p className="text-muted-foreground text-sm">推論エンジン（V-Rule）が検知した適合性問題の一覧・分析</p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総検知数",   value: violations?.length ?? 0, icon: Radar,      color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "Critical",  value: sevCounts.Critical,       icon: ShieldAlert, color: "text-red-600",   bg: "bg-red-50" },
          { label: "High",      value: sevCounts.High,           icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50" },
          { label: "Medium",    value: sevCounts.Medium,         icon: Info,        color: "text-amber-600", bg: "bg-amber-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
              <div><p className="text-2xl font-bold">{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="違反ID・ルール・顧客IDで検索..." className="pl-8 h-8 text-xs" />
          </div>
          <div className="flex gap-1">
            {[null, "Critical", "High", "Medium"].map((s) => (
              <button key={s ?? "all"} onClick={() => setFilterSev(s)}
                className={cn("px-2.5 py-1 rounded text-[11px] font-medium border transition-colors",
                  filterSev === s ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
                {s ?? "全件"}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} / {violations?.length ?? 0} 件</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3">違反ID</th><th className="px-5 py-3">発火ルール</th>
                <th className="px-5 py-3">顧客ID</th><th className="px-5 py-3">金融商品</th>
                <th className="px-5 py-3">深刻度</th><th className="px-5 py-3">検知日時</th><th className="px-5 py-3">状態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-muted-foreground">読込中...</td></tr>
              ) : filtered.map((v) => {
                const rule = swrlRules?.find(r => r.ruleId === v.ruleId);
                return (
                  <tr key={v.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs font-bold text-primary">{v.violationId}</td>
                    <td className="px-5 py-3">
                      <div className="font-mono text-xs font-semibold">{v.ruleId}</div>
                      {rule && <div className="text-[10px] text-slate-400">{rule.ruleName}</div>}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs">{v.customerId}</td>
                    <td className="px-5 py-3 text-xs text-slate-600">{v.instrumentId}</td>
                    <td className="px-5 py-3">
                      <Badge variant="outline" className={cn("text-[10px]", SEV_STYLE[v.severity] ?? "")}>
                        {v.severity}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">{v.detectedAt ? new Date(v.detectedAt).toLocaleString("ja-JP") : "—"}</td>
                    <td className="px-5 py-3">
                      <Badge variant="outline" className={cn("text-[10px]",
                        v.status === "Open" ? "bg-red-50 text-red-600 border-red-200" :
                        v.status === "Resolved" ? "bg-green-50 text-green-700 border-green-200" :
                        "bg-slate-50 text-slate-600 border-slate-200")}>
                        {v.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

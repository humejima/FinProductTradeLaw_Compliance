import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipboardList, Zap, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const REQUIREMENTS = [
  { id: "REQ-A01", article: "第37条", title: "広告審査承認義務",       rules: ["V-A01"], fibo: "fsa:AdvertisementRecord",      priority: "必須", desc: "全広告は公開前に社内審査承認を受けなければならない。" },
  { id: "REQ-A02", article: "第38条", title: "禁止表現の使用禁止",     rules: ["V-A02", "V-A11"], fibo: "fsa:ProhibitedExpression", priority: "必須", desc: "断定的判断提供・誇大広告・虚偽表示を禁止する。" },
  { id: "REQ-A03", article: "内閣府令72条", title: "手数料表示義務",   rules: ["V-A03", "V-A08"], fibo: "fsa:FeeDisclosureRecord",  priority: "必須", desc: "取引に要する費用・手数料を完全表示しなければならない。" },
  { id: "REQ-A04", article: "内閣府令71条", title: "リスク表示義務",   rules: ["V-A04", "V-A07"], fibo: "fsa:RiskDisclosureStatement", priority: "必須", desc: "元本割れリスク等を商品リスク区分に応じて表示しなければならない。" },
  { id: "REQ-A05", article: "内閣府令73条", title: "過去実績免責文言", rules: ["V-A05", "V-A12"], fibo: "fsa:PerformanceMisrepresentation", priority: "必須", desc: "過去実績表示には将来の結果を示唆しない旨の免責文言が必要。" },
  { id: "REQ-A06", article: "内閣府令70条", title: "SNS審査証跡保存", rules: ["V-A06"],           fibo: "fsa:AdvertisementRecord", priority: "高",   desc: "SNS広告（一般投資家向け）は審査記録を保存しなければならない。" },
  { id: "REQ-A07", article: "内閣府令70条", title: "電子広告表示形式", rules: ["V-A10"],           fibo: "fsa:DigitalAdvertisement",priority: "高",   desc: "電子広告の文字サイズ・強調度は内閣府令の要件を満たさなければならない。" },
];

const PRI_CLS: Record<string, string> = {
  "必須": "bg-red-100 text-red-700 border-red-200",
  "高":   "bg-orange-100 text-orange-700 border-orange-200",
};

export default function M3Requirements() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-indigo-500" />
          法令要件とSWRLルールマッピング（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          金商法 第37条・第38条・内閣府令70〜73条 → 要件 → FIBOクラス → SWRLルール対応表
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="p-0">
          {REQUIREMENTS.map((r) => (
            <div key={r.id} className="px-5 py-4 border-b border-border/60 last:border-0">
              <div className="flex items-start gap-3">
                <div className="w-20 shrink-0">
                  <span className="font-mono text-xs font-bold text-indigo-700">{r.id}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded border font-semibold", PRI_CLS[r.priority] ?? "bg-slate-100 text-slate-600 border-slate-200")}>{r.priority}</span>
                    <span className="text-xs text-slate-500">{r.article}</span>
                    <p className="text-sm font-semibold text-foreground">{r.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{r.desc}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono bg-violet-50 text-violet-700 border border-violet-200 px-1.5 py-0.5 rounded">{r.fibo}</span>
                    <ArrowRight className="w-3 h-3 text-slate-300" />
                    {r.rules.map((rule) => (
                      <span key={rule} className="flex items-center gap-0.5 text-[10px] font-mono bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded">
                        <Zap className="w-2.5 h-2.5" />{rule}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <div className="flex gap-3 text-sm">
        <Link href="/m3/rules"><span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">SWRLルール詳細<ArrowRight className="w-3 h-3" /></span></Link>
      </div>
    </div>
  );
}

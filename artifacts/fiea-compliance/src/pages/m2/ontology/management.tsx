import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Search, Plus, Download, Upload, RefreshCcw, ExternalLink, CheckCircle2, AlertCircle, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

const CLASSES = [
  { id: "fc-m2-01", localName: "ExplanationRecord",           jp: "説明記録",           module: "FSA独自定義", usageType: "M2固有",   status: "active",  version: "1.2", refs: 2 },
  { id: "fc-m2-02", localName: "ExplanationDeficiency",       jp: "説明義務違反",        module: "FSA独自定義", usageType: "M2固有",   status: "active",  version: "1.2", refs: 3 },
  { id: "fc-m2-03", localName: "EnhancedExplanationRequired", jp: "拡充説明必要",        module: "FSA独自定義", usageType: "M2固有",   status: "active",  version: "1.1", refs: 2 },
  { id: "fc-03",    localName: "CustomerAccountHolder",        jp: "口座保有顧客",        module: "fibo-fbc-fct-fse", usageType: "M1/M2共有", status: "active", version: "—",  refs: 5 },
  { id: "fc-04",    localName: "SolicitationRecord",           jp: "勧誘記録",           module: "FSA独自定義", usageType: "M1/M2共有", status: "active",  version: "—",  refs: 4 },
  { id: "fc-05",    localName: "FinancialInstrument",          jp: "金融商品",           module: "fibo-fbc-fi-fi", usageType: "M1/M2共有", status: "active", version: "—",  refs: 3 },
  { id: "fc-m2-04", localName: "ComplexFinancialInstrument",   jp: "複雑性高金融商品",    module: "fibo-fbc-fi-fi", usageType: "M1/M2共有", status: "active", version: "—",  refs: 2 },
  { id: "fc-06",    localName: "SuitabilityViolation",         jp: "適合性違反（基底）",  module: "FSA独自定義", usageType: "M1/M2共有", status: "active",  version: "—",  refs: 3 },
  { id: "fc-m2-05", localName: "ExplanationMethod",            jp: "説明方法",           module: "FSA独自定義", usageType: "M2固有",   status: "draft",   version: "0.1", refs: 0 },
];

const MODULE_STYLE: Record<string, string> = {
  "FSA独自定義":      "bg-violet-50 text-violet-700 border-violet-200",
  "fibo-fbc-fi-fi":   "bg-blue-50 text-blue-700 border-blue-200",
  "fibo-fbc-fct-fse": "bg-blue-50 text-blue-700 border-blue-200",
};

const HISTORY = [
  { date: "2026-06-01", action: "追加", cls: "EnhancedExplanationRequired", user: "山田（法令管理部）" },
  { date: "2026-05-20", action: "更新", cls: "ExplanationRecord",           user: "田中（技術部）",   note: "v1.1→v1.2：hasExplanationLevel プロパティ追加" },
  { date: "2026-05-10", action: "追加", cls: "ExplanationDeficiency",       user: "山田（法令管理部）" },
  { date: "2026-04-15", action: "追加", cls: "ExplanationRecord",           user: "山田（法令管理部）",  note: "M2モジュール初期リリース" },
];

export default function M2OntologyManagement() {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "m2" | "shared">("all");

  const filtered = CLASSES.filter((c) => {
    const mQ = !search || c.localName.toLowerCase().includes(search.toLowerCase()) || c.jp.includes(search);
    const mF = filterType === "all"
      || (filterType === "m2"     && c.usageType === "M2固有")
      || (filterType === "shared" && c.usageType === "M1/M2共有");
    return mQ && mF;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
            <Database className="w-6 h-6 text-blue-600" /> M2 オント管理
          </h1>
          <p className="text-sm text-slate-500">M2説明義務モジュールのFIBOクラスカタログ・バージョン管理・インポート/エクスポート</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="text-xs h-8 gap-1">
            <Upload className="w-3.5 h-3.5" />OWLインポート
          </Button>
          <Button size="sm" variant="outline" className="text-xs h-8 gap-1">
            <Download className="w-3.5 h-3.5" />OWLエクスポート
          </Button>
          <Button size="sm" className="text-xs h-8 gap-1 bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="w-3.5 h-3.5" />クラス追加
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "M2固有クラス",    value: CLASSES.filter(c => c.usageType === "M2固有"   && c.status === "active").length, color: "text-violet-600", bg: "bg-violet-50" },
          { label: "M1/M2共有クラス", value: CLASSES.filter(c => c.usageType === "M1/M2共有" && c.status === "active").length, color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "ドラフト",         value: CLASSES.filter(c => c.status === "draft").length, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "総クラス数",       value: CLASSES.length,                                    color: "text-slate-700", bg: "bg-slate-100" },
        ].map((s) => (
          <Card key={s.label} className="bg-white shadow-sm border-border">
            <CardContent className="p-3 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}>
                <Database className={`w-4 h-4 ${s.color}`} />
              </div>
              <div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-[10px] text-slate-400">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Neo4j sync status */}
      <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 text-xs">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        <span className="text-emerald-700 font-medium">Neo4j 同期済み</span>
        <span className="text-emerald-600">最終同期: 2026-06-04 15:00:01</span>
        <Button size="sm" variant="outline" className="ml-auto h-6 text-[10px] gap-1 border-emerald-300 text-emerald-700 hover:bg-emerald-100">
          <RefreshCcw className="w-3 h-3" />再同期
        </Button>
      </div>

      {/* Class table */}
      <Card className="bg-white shadow-sm border-border">
        <CardHeader className="pb-3 border-b border-border/60">
          <div className="flex items-center gap-3 flex-wrap">
            <CardTitle className="text-sm font-semibold">クラスカタログ（M2モジュール）</CardTitle>
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="クラス名・日本語で検索..." className="pl-8 h-7 text-xs" />
            </div>
            <div className="flex gap-1">
              {([["all", "全て"], ["m2", "M2固有"], ["shared", "M1/M2共有"]] as const).map(([v, l]) => (
                <button key={v} onClick={() => setFilterType(v)}
                  className={cn("px-2.5 py-1 rounded text-[11px] font-medium border transition-colors",
                    filterType === v ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
                  {l}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-400 ml-auto">{filtered.length} / {CLASSES.length}</span>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-400 text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-4 py-2.5">クラス名</th>
                <th className="px-4 py-2.5">日本語</th>
                <th className="px-4 py-2.5">モジュール</th>
                <th className="px-4 py-2.5">種別</th>
                <th className="px-4 py-2.5">バージョン</th>
                <th className="px-4 py-2.5">参照数</th>
                <th className="px-4 py-2.5">状態</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((c) => (
                <tr key={c.id} className={cn("hover:bg-slate-50/50 transition-colors", c.status === "draft" && "opacity-70")}>
                  <td className="px-4 py-2.5 font-mono text-xs font-bold text-blue-700">{c.localName}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">{c.jp}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant="outline" className={cn("text-[9px]", MODULE_STYLE[c.module] ?? "bg-slate-50 text-slate-500 border-slate-200")}>
                      {c.module}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant="outline" className={cn("text-[9px]",
                      c.usageType === "M2固有" ? "bg-violet-50 text-violet-700 border-violet-200" : "bg-emerald-50 text-emerald-700 border-emerald-200")}>
                      {c.usageType}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{c.version}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{c.refs}</td>
                  <td className="px-4 py-2.5">
                    {c.status === "active"
                      ? <span className="flex items-center gap-1 text-[10px] text-emerald-600"><CheckCircle2 className="w-3 h-3" />有効</span>
                      : <span className="flex items-center gap-1 text-[10px] text-amber-600"><AlertCircle className="w-3 h-3" />ドラフト</span>}
                  </td>
                  <td className="px-4 py-2.5">
                    <button className="text-slate-400 hover:text-blue-500 transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Change history */}
      <Card className="bg-white shadow-sm border-border">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">変更履歴</CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-2">
          {HISTORY.map((h, i) => (
            <div key={i} className="flex items-start gap-3 text-xs py-1.5 border-b border-slate-100 last:border-0">
              <span className="text-slate-400 font-mono flex-shrink-0 w-24">{h.date}</span>
              <Badge variant="outline" className={cn("text-[9px] flex-shrink-0",
                h.action === "追加" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-blue-50 text-blue-700 border-blue-200")}>
                {h.action}
              </Badge>
              <span className="font-mono font-semibold text-blue-700 flex-shrink-0">{h.cls}</span>
              {h.note && <span className="text-slate-400 truncate">{h.note}</span>}
              <span className="text-slate-400 ml-auto flex-shrink-0">{h.user}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

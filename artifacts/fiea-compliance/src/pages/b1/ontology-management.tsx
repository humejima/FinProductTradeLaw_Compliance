import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Database, Plus, Search, Pencil, Trash2, ExternalLink,
  Download, Upload, RefreshCcw, Layers, X, GitBranch,
  CheckCircle2, AlertCircle, ChevronDown, ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";

type UsageType = "FIBO直接使用" | "FSA拡張" | "FSA独自定義";
type Status = "本番" | "ドラフト" | "非推奨";

interface OntClass {
  id: string;
  localName: string;
  jp: string;
  fiboUri: string;
  module: string;
  usageType: UsageType;
  status: Status;
  version: string;
  b1Rules: string[];
  propCount: number;
  def: string;
}

const USAGE_CLS: Record<UsageType, string> = {
  "FIBO直接使用": "bg-blue-100 text-blue-700 border-blue-200",
  "FSA拡張":      "bg-purple-100 text-purple-700 border-purple-200",
  "FSA独自定義":  "bg-amber-100 text-amber-700 border-amber-200",
};
const STATUS_CLS: Record<Status, string> = {
  "本番":   "bg-green-100 text-green-700 border-green-200",
  "ドラフト": "bg-amber-100 text-amber-700 border-amber-200",
  "非推奨": "bg-red-100 text-red-700 border-red-200",
};

const CLASSES: OntClass[] = [
  { id: "bc-01", localName: "CorporateCustomer",              jp: "法人顧客",           fiboUri: "fsa:CorporateCustomer",              module: "FSA拡張 / Party",             usageType: "FSA拡張",     status: "本番",   version: "v2.0", b1Rules: ["I-B1-08","I-B1-09","V-B1-16"], propCount: 5, def: "金商法上のOTCデリバ取引における法人顧客。CorporateAccountHolderを継承しデリバ固有属性を拡張。" },
  { id: "bc-02", localName: "CorporateDerivativeTransaction", jp: "法人デリバ取引",     fiboUri: "fsa:CorporateDerivativeTransaction", module: "FSA独自定義 / Derivatives",   usageType: "FSA独自定義", status: "本番",   version: "v2.0", b1Rules: ["I-B1-07","V-B1-11","V-B1-12","V-B1-13","V-B1-15"], propCount: 6, def: "B1モジュールで管理するOTC店頭デリバ取引レコード。適合性評価の評価単位。" },
  { id: "bc-03", localName: "OTCDerivativeProduct",           jp: "店頭デリバ商品",     fiboUri: "fsa:OTCDerivativeProduct",           module: "FSA拡張 / FI",                usageType: "FSA拡張",     status: "本番",   version: "v2.0", b1Rules: ["V-B1-16","V-B1-OPT-03"], propCount: 4, def: "第38条の2第2号が適用される店頭デリバティブ商品。リスクグレード1〜5を保有。" },
  { id: "bc-04", localName: "CurrencyOptionTransaction",      jp: "通貨オプション取引", fiboUri: "fsa:CurrencyOptionTransaction",      module: "FSA独自定義 / CurrencyDerivatives", usageType: "FSA独自定義", status: "本番", version: "v2.0", b1Rules: ["V-B1-14","V-B1-OPT-01","V-B1-OPT-02","V-B1-OPT-03"], propCount: 5, def: "通貨OPT固有のOTC取引。非線形損益・バリア・プレミアム説明義務の追加判定対象。" },
  { id: "bc-05", localName: "SolicitationConsentRecord",      jp: "勧誘受託意思確認書", fiboUri: "fsa:SolicitationConsentRecord",      module: "FSA独自定義 / Solicitation",  usageType: "FSA独自定義", status: "本番",   version: "v2.0", b1Rules: ["I-B1-07","V-B1-12"], propCount: 3, def: "第38条の2第2号に基づく勧誘受託意思確認書。OTCデリバ勧誘前に必須取得。" },
  { id: "bc-06", localName: "HedgePurposeRecord",             jp: "ヘッジ目的記録",     fiboUri: "fsa:HedgePurposeRecord",             module: "FSA独自定義 / Suitability",   usageType: "FSA独自定義", status: "本番",   version: "v2.0", b1Rules: ["I-B1-08"], propCount: 3, def: "法人顧客のヘッジ目的を証跡化するクラス。I-B1-08 CorporateHedgeExemptCandidateの推論根拠。" },
  { id: "bc-07", localName: "CorporateSuitabilityProfile",    jp: "法人適合性プロファイル", fiboUri: "fsa:CorporateSuitabilityProfile", module: "FSA独自定義 / Suitability",   usageType: "FSA独自定義", status: "本番",   version: "v2.0", b1Rules: ["V-B1-JUDGE-01","V-B1-JUDGE-02","V-B1-JUDGE-03"], propCount: 4, def: "B1における法人顧客の適合性評価プロファイル。最終判定（適合/条件付き/不適合）を保持。" },
  { id: "bc-08", localName: "LossCompensationAgreement",      jp: "損失補填合意",       fiboUri: "fsa:LossCompensationAgreement",      module: "FSA独自定義 / ProhibitedConduct", usageType: "FSA独自定義", status: "本番", version: "v2.0", b1Rules: ["V-B1-15"], propCount: 3, def: "第39条違反となる損失補填の約束・提供を記録するクラス。V-B1-15 Critical違反の即時トリガー根拠。" },
  { id: "bc-09", localName: "CurrencyOptionExplanationRecord", jp: "通貨OPT説明記録",  fiboUri: "fsa:CurrencyOptionExplanationRecord", module: "FSA独自定義 / Explanation",  usageType: "FSA独自定義", status: "ドラフト", version: "v2.1-draft", b1Rules: ["V-B1-14","V-B1-OPT-01","V-B1-OPT-02"], propCount: 4, def: "通貨オプション取引における説明実施記録。非線形損益・バリア・プレミアム各説明の完了フラグを管理。" },
  { id: "bc-10", localName: "ProfessionalInvestorStatus",     jp: "特定投資家資格",     fiboUri: "fsa:ProfessionalInvestorStatus",     module: "FSA拡張 / Investor",          usageType: "FSA拡張",     status: "本番",   version: "v2.0", b1Rules: ["I-B1-09"], propCount: 2, def: "第45条に基づく特定投資家の資格情報。I-B1-09 ProfessionalInvestorExemptの推論根拠。" },
];

export default function B1OntologyManagement() {
  const [search, setSearch] = useState("");
  const [filterUsage, setFilterUsage] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selected, setSelected] = useState<OntClass | null>(null);
  const [editMode, setEditMode] = useState(false);

  const filtered = CLASSES.filter((c) => {
    const q = search.toLowerCase();
    const match = !q || c.localName.toLowerCase().includes(q) || c.jp.includes(q);
    const usage = filterUsage === "all" || c.usageType === filterUsage;
    const status = filterStatus === "all" || c.status === filterStatus;
    return match && usage && status;
  });

  const statusCounts = {
    "本番": CLASSES.filter((c) => c.status === "本番").length,
    "ドラフト": CLASSES.filter((c) => c.status === "ドラフト").length,
    "非推奨": CLASSES.filter((c) => c.status === "非推奨").length,
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Database className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">オント管理（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — FIBOクラス・FSA拡張クラスのCRUD管理（{CLASSES.length}クラス）
        </p>
      </div>

      {/* KPI + ツールバー */}
      <div className="flex items-center gap-3">
        <div className="grid grid-cols-3 gap-2 flex-1">
          {(["本番", "ドラフト", "非推奨"] as Status[]).map((s) => (
            <div key={s} className={cn("border rounded-lg px-3 py-2.5 text-center shadow-sm", STATUS_CLS[s].replace("text-", "border-").replace(/bg-\S+/, "bg-white"))}>
              <div className={cn("text-xl font-bold", STATUS_CLS[s].split(" ").find((c) => c.startsWith("text-")) || "")}>{statusCounts[s]}</div>
              <div className="text-[10.5px] text-slate-500">{s}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs gap-1">
            <Upload className="w-3.5 h-3.5" /> インポート
          </Button>
          <Button variant="outline" size="sm" className="text-xs gap-1">
            <Download className="w-3.5 h-3.5" /> エクスポート
          </Button>
          <Button size="sm" className="text-xs gap-1 bg-violet-600 hover:bg-violet-700">
            <Plus className="w-3.5 h-3.5" /> 新規クラス
          </Button>
        </div>
      </div>

      {/* フィルター */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input className="pl-8 h-8 text-xs" placeholder="クラス名検索..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1">
          {["all", "FIBO直接使用", "FSA拡張", "FSA独自定義"].map((u) => (
            <button key={u} onClick={() => setFilterUsage(u)} className={cn(
              "text-[10px] font-semibold px-2 py-1 rounded border transition-colors",
              filterUsage === u ? "bg-violet-600 text-white border-violet-600" : "bg-white text-slate-500 border-slate-200 hover:border-violet-300"
            )}>{u === "all" ? "全て" : u}</button>
          ))}
        </div>
        <div className="flex gap-1">
          {["all", "本番", "ドラフト"].map((s) => (
            <button key={s} onClick={() => setFilterStatus(s)} className={cn(
              "text-[10px] font-semibold px-2 py-1 rounded border transition-colors",
              filterStatus === s ? "bg-slate-700 text-white border-slate-700" : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
            )}>{s === "all" ? "全ステータス" : s}</button>
          ))}
        </div>
      </div>

      {/* テーブル */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-[11.5px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-4 py-3 font-semibold text-slate-600 min-w-[200px]">クラス名</th>
                <th className="text-left px-3 py-3 font-semibold text-slate-600">日本語ラベル</th>
                <th className="text-left px-3 py-3 font-semibold text-slate-600">URI</th>
                <th className="text-left px-3 py-3 font-semibold text-slate-600">種別</th>
                <th className="text-left px-3 py-3 font-semibold text-slate-600">ステータス</th>
                <th className="text-left px-3 py-3 font-semibold text-slate-600">B1ルール</th>
                <th className="text-left px-3 py-3 font-semibold text-slate-600">Props</th>
                <th className="px-3 py-3 font-semibold text-slate-600">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.id} className={cn("border-b border-slate-50 hover:bg-violet-50/30 cursor-pointer transition-colors", i % 2 === 0 ? "bg-white" : "bg-slate-50/20")} onClick={() => setSelected(c)}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold text-slate-800">{c.localName}</div>
                    <div className="text-[9px] text-slate-400">{c.id} · v{c.version.replace("v","")}</div>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{c.jp}</td>
                  <td className="px-3 py-3 font-mono text-violet-600 text-[10.5px]">{c.fiboUri}</td>
                  <td className="px-3 py-3">
                    <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", USAGE_CLS[c.usageType])}>{c.usageType}</span>
                  </td>
                  <td className="px-3 py-3">
                    <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border flex items-center gap-1 w-fit",
                      STATUS_CLS[c.status]
                    )}>
                      {c.status === "本番" ? <CheckCircle2 className="w-2.5 h-2.5" /> : <AlertCircle className="w-2.5 h-2.5" />}
                      {c.status}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {c.b1Rules.slice(0, 2).map((r) => (
                        <span key={r} className={cn("text-[9px] font-mono font-bold px-1 py-0.5 rounded",
                          r.startsWith("I-") ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"
                        )}>{r}</span>
                      ))}
                      {c.b1Rules.length > 2 && <span className="text-[9px] text-slate-400">+{c.b1Rules.length - 2}</span>}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center text-slate-500">{c.propCount}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => { setSelected(c); setEditMode(true); }} className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-violet-600 transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm">クラスが見つかりません</div>
          )}
        </CardContent>
      </Card>

      {/* 詳細ダイアログ */}
      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) { setSelected(null); setEditMode(false); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-violet-500" />
              {selected?.localName}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-[12px]">
              <div className="flex gap-2 flex-wrap">
                <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", USAGE_CLS[selected.usageType])}>{selected.usageType}</span>
                <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", STATUS_CLS[selected.status])}>{selected.status}</span>
                <span className="text-[10px] text-slate-400 font-mono">{selected.version}</span>
              </div>
              <div>
                <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-1">FIBO URI</div>
                <code className="text-violet-700 font-mono">{selected.fiboUri}</code>
              </div>
              <div>
                <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-1">定義</div>
                <p className="text-slate-700 leading-relaxed">{selected.def}</p>
              </div>
              <div>
                <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-1">関連B1ルール</div>
                <div className="flex gap-1 flex-wrap">
                  {selected.b1Rules.map((r) => (
                    <span key={r} className={cn("font-mono font-bold px-2 py-0.5 rounded text-[10px]",
                      r.startsWith("I-") ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"
                    )}>{r}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setSelected(null); setEditMode(false); }}>閉じる</Button>
            <Button size="sm" className="bg-violet-600 hover:bg-violet-700 text-xs">編集</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

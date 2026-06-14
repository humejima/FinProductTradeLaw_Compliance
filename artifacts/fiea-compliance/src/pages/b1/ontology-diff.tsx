import { useState } from "react";
import { cn } from "@/lib/utils";
import { GitCompare, Plus, Minus, ArrowRight, RefreshCcw, Download, ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type DiffKind = "added" | "modified" | "deleted";

interface DiffEntry {
  kind: DiffKind;
  localName: string;
  jp: string;
  fiboModule: string;
  changes?: Array<{ field: string; before: string; after: string }>;
  note?: string;
  b1Rules?: string[];
}

const DIFF_DATA: DiffEntry[] = [
  {
    kind: "added",
    localName: "fsa:CorporateCustomer",
    jp: "法人顧客",
    fiboModule: "fsa",
    note: "B1モジュール: CorporateAccountHolderにデリバ経験・ヘッジ目的・特定投資家フラグを追加拡張",
    b1Rules: ["I-B1-08", "I-B1-09", "V-B1-16"],
  },
  {
    kind: "added",
    localName: "fsa:CorporateDerivativeTransaction",
    jp: "法人デリバ取引",
    fiboModule: "fsa",
    note: "B1モジュール: OTCデリバ適合性評価の評価単位クラス。断定的判断・損失補填・再勧誘各フラグを保有",
    b1Rules: ["I-B1-07", "V-B1-11", "V-B1-12", "V-B1-13", "V-B1-15"],
  },
  {
    kind: "added",
    localName: "fsa:OTCDerivativeProduct",
    jp: "店頭デリバ商品",
    fiboModule: "fsa",
    note: "第38条の2第2号適用対象の店頭デリバ商品。DerivativeInstrumentを継承しリスクグレード・通貨オプション区分を追加",
    b1Rules: ["V-B1-16", "V-B1-OPT-03"],
  },
  {
    kind: "added",
    localName: "fsa:CurrencyOptionTransaction",
    jp: "通貨オプション取引",
    fiboModule: "fsa",
    note: "通貨OPT固有の追加説明義務（第40条の2）対応クラス。バリア条件・プレミアム・非線形損益の各説明フラグを保有",
    b1Rules: ["V-B1-14", "V-B1-OPT-01", "V-B1-OPT-02", "V-B1-OPT-03"],
  },
  {
    kind: "added",
    localName: "fsa:SolicitationConsentRecord",
    jp: "勧誘受託意思確認書",
    fiboModule: "fsa",
    note: "第38条の2第2号に基づく勧誘受託意思確認書レコード。SolicitationRecordを継承しOTCデリバ固有の事前同意管理を追加",
    b1Rules: ["I-B1-07", "V-B1-12"],
  },
  {
    kind: "added",
    localName: "fsa:HedgePurposeRecord",
    jp: "ヘッジ目的記録",
    fiboModule: "fsa",
    note: "法人ヘッジ目的の証跡化クラス。I-B1-08 CorporateHedgeExemptCandidateの推論根拠。対象エクスポージャー・ヘッジ比率を管理",
    b1Rules: ["I-B1-08"],
  },
  {
    kind: "added",
    localName: "fsa:CorporateSuitabilityProfile",
    jp: "法人適合性プロファイル",
    fiboModule: "fsa",
    note: "B1モジュールにおける法人顧客の適合性評価プロファイル。V-B1-JUDGE-01/02/03の最終判定結果を格納",
    b1Rules: ["V-B1-JUDGE-01", "V-B1-JUDGE-02", "V-B1-JUDGE-03"],
  },
  {
    kind: "added",
    localName: "fsa:LossCompensationAgreement",
    jp: "損失補填合意",
    fiboModule: "fsa",
    note: "第39条違反行為（損失補填約束・提供）の記録クラス。V-B1-15（Critical）即時エスカレーションのトリガー根拠",
    b1Rules: ["V-B1-15"],
  },
  {
    kind: "modified",
    localName: "fsa:SuitabilityAssessment",
    jp: "適合性評価",
    fiboModule: "fsa",
    changes: [
      { field: "scope",    before: "個人顧客対象（M1モジュール）", after: "個人（M1）+ 法人OTCデリバ（B1）対象に拡張" },
      { field: "m1Usage",  before: "V-M1-01〜06の違反判定対象",   after: "B1では CorporateSuitabilityProfile に分離し法人評価プロセスを独立管理" },
    ],
    b1Rules: ["V-B1-JUDGE-01", "V-B1-JUDGE-02", "V-B1-JUDGE-03"],
  },
  {
    kind: "modified",
    localName: "fsa:SolicitationRecord",
    jp: "勧誘記録",
    fiboModule: "fsa",
    changes: [
      { field: "children",  before: "SolicitationRecord（単一）",         after: "SolicitationConsentRecord（B1追加）を子クラスに追加" },
      { field: "b1Ext",     before: "不招請勧誘フラグなし",               after: "hasUnsolicitedFlag, hasSolicitationAfterRefusalFlag を B1サブクラスで追加" },
    ],
    b1Rules: ["I-B1-07", "V-B1-11", "V-B1-12"],
  },
  {
    kind: "modified",
    localName: "fsa:DerivativeInstrument",
    jp: "デリバ商品",
    fiboModule: "fibo-fbc-fi-fi",
    changes: [
      { field: "children",    before: "DerivativeInstrument（M1基底）",    after: "OTCDerivativeProduct, CorporateDerivativeTransaction（B1追加）を子クラスに追加" },
      { field: "isCurrency",  before: "通貨区分なし",                       after: "isCurrencyOption フラグを OTCDerivativeProduct に追加" },
    ],
    b1Rules: ["V-B1-16", "V-B1-OPT-01", "V-B1-OPT-02", "V-B1-OPT-03"],
  },
  {
    kind: "added",
    localName: "fsa:ProfessionalInvestorStatus",
    jp: "特定投資家資格",
    fiboModule: "fsa",
    note: "第45条適用除外管理クラス。isProfessionalInvestor + カテゴリ情報（適格機関投資家/政令31号等）を保持。I-B1-09の推論根拠",
    b1Rules: ["I-B1-09"],
  },
];

const KIND_STYLE: Record<DiffKind, { badge: string; border: string; icon: React.ReactNode; label: string }> = {
  added:    { badge: "bg-green-100 text-green-700 border-green-200",  border: "border-l-green-500",  icon: <Plus className="w-3.5 h-3.5 text-green-600" />,  label: "追加" },
  modified: { badge: "bg-amber-100 text-amber-700 border-amber-200", border: "border-l-amber-500",  icon: <GitCompare className="w-3.5 h-3.5 text-amber-600" />, label: "変更" },
  deleted:  { badge: "bg-red-100 text-red-700 border-red-200",       border: "border-l-red-500",    icon: <Minus className="w-3.5 h-3.5 text-red-600" />,   label: "削除" },
};

const SNAP = [
  { label: "比較元",   value: "M1 v1.0（個人向け適合性原則）" },
  { label: "比較先",   value: "B1 v2.0（法人OTCデリバ適合性原則）" },
  { label: "差分生成", value: "2026-04-01" },
  { label: "比較エンジン", value: "OWL-API 5.x / RDF diff" },
];

export default function B1OntologyDiff() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<DiffKind | "all">("all");

  const added    = DIFF_DATA.filter((d) => d.kind === "added").length;
  const modified = DIFF_DATA.filter((d) => d.kind === "modified").length;
  const deleted  = DIFF_DATA.filter((d) => d.kind === "deleted").length;

  const filtered = filter === "all" ? DIFF_DATA : DIFF_DATA.filter((d) => d.kind === filter);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GitCompare className="w-5 h-5 text-amber-600" />
          <h1 className="text-lg font-bold text-slate-800">OWL差分（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — M1 v1.0 → B1 v2.0 オントロジー差分（{DIFF_DATA.length}件）
        </p>
      </div>

      {/* 比較スナップ */}
      <Card className="bg-slate-50 border-slate-200">
        <CardContent className="py-3">
          <div className="grid grid-cols-4 gap-3">
            {SNAP.map((s) => (
              <div key={s.label}>
                <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">{s.label}</div>
                <div className="text-[11.5px] font-medium text-slate-700 mt-0.5">{s.value}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "全差分",    value: DIFF_DATA.length, color: "text-slate-700",  bg: "bg-slate-50 border-slate-200" },
          { label: "追加",      value: added,             color: "text-green-700",  bg: "bg-green-50 border-green-100" },
          { label: "変更",      value: modified,          color: "text-amber-700",  bg: "bg-amber-50 border-amber-100" },
          { label: "削除",      value: deleted,           color: "text-red-700",    bg: "bg-red-50 border-red-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm text-center", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-600">{k.label}</div>
          </div>
        ))}
      </div>

      {/* フィルター & ツールバー */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1">
          {(["all", "added", "modified", "deleted"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={cn(
                "text-[10.5px] font-semibold px-3 py-1 rounded border transition-colors",
                filter === k
                  ? "bg-violet-600 text-white border-violet-600"
                  : "bg-white text-slate-500 border-slate-200 hover:border-violet-300"
              )}
            >
              {k === "all" ? "全て" : k === "added" ? `追加 (${added})` : k === "modified" ? `変更 (${modified})` : `削除 (${deleted})`}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs gap-1">
            <RefreshCcw className="w-3.5 h-3.5" /> 再生成
          </Button>
          <Button variant="outline" size="sm" className="text-xs gap-1">
            <Download className="w-3.5 h-3.5" /> OWL出力
          </Button>
        </div>
      </div>

      {/* 差分リスト */}
      <div className="space-y-2.5">
        {filtered.map((entry) => {
          const s = KIND_STYLE[entry.kind];
          const open = expanded === entry.localName;
          return (
            <div key={entry.localName} className={cn("bg-white border-l-4 border border-slate-200 rounded-lg shadow-sm overflow-hidden", s.border)}>
              <button
                className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors"
                onClick={() => setExpanded(open ? null : entry.localName)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <div className="flex items-center gap-1">
                        {s.icon}
                        <span className={cn("text-[9.5px] font-bold px-1.5 py-0.5 rounded border", s.badge)}>{s.label}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">#{entry.fiboModule}</span>
                      {entry.b1Rules && entry.b1Rules.map((r) => (
                        <span key={r} className={cn("text-[9px] font-mono font-bold px-1.5 py-0.5 rounded",
                          r.startsWith("I-") ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"
                        )}>{r}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold font-mono text-slate-800">{entry.localName}</span>
                      <span className="text-[11px] text-slate-500">{entry.jp}</span>
                    </div>
                  </div>
                  {open ? <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" /> : <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" />}
                </div>
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-3">
                  {entry.note && (
                    <p className="text-[12px] text-slate-700 leading-relaxed">{entry.note}</p>
                  )}
                  {entry.changes && (
                    <div>
                      <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-2">変更フィールド</div>
                      <div className="space-y-2">
                        {entry.changes.map((c, i) => (
                          <div key={i} className="grid grid-cols-[80px_1fr_20px_1fr] gap-2 items-start text-[11.5px]">
                            <span className="font-mono font-bold text-slate-500 text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">{c.field}</span>
                            <span className="bg-red-50 border border-red-100 rounded px-2 py-1 text-red-700 font-mono text-[10.5px] line-through">
                              {c.before}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-300 mt-1" />
                            <span className="bg-green-50 border border-green-100 rounded px-2 py-1 text-green-800 font-mono text-[10.5px]">
                              {c.after}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-8 text-slate-400 text-sm">差分データがありません</div>
        )}
      </div>
    </div>
  );
}

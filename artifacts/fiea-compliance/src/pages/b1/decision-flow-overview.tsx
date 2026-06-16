import { cn } from "@/lib/utils";
import { GitBranch } from "lucide-react";

const STEPS = [
  {
    num: "1", color: "bg-slate-700", title: "入力・フィルタ",
    desc: "法人顧客確認（法人番号・登記情報・反社チェック）＋OTCデリバ該当性確認。非法人・制裁対象等は即停止。",
  },
  {
    num: "2", color: "bg-teal-700", title: "Iルール：中間分類",
    desc: "ヘッジ目的・プロ投資家該当性・リスクグレード・取引商品経験の4要件を評価。全充足→次のVルールへ、未充足→原則不適格。",
  },
  {
    num: "3", color: "bg-orange-600", title: "Vルール：禁止行為判定",
    desc: "経験ミスマッチ・ハイリスク/ローセット・不招請勧誘・断定的判断提供・損失補填等の5類型。1つでも該当→Vルール不適合（原則不適格）。",
  },
  {
    num: "4", color: "bg-blue-600", title: "通貨OPルーティング",
    desc: "通貨オプション取引の場合は別紙A（通貨OP勧誘規制・説明義務・実需確認）の追加チェックを実施。それ以外は標準基準で判定。",
  },
  {
    num: "5", color: "bg-indigo-700", title: "最終判定レイヤー",
    desc: "「適合（取引可）」「条件付き適合（取引限度設定・モニタリング強化）」「不適合（取引不可・エスカレーション）」の3値で判定。5年以上記録・保存。",
  },
];

const IRULES = [
  { id: "I-B1-08", label: "ヘッジ目的確認",       color: "bg-teal-600" },
  { id: "I-B1-09", label: "プロ投資家該当性",      color: "bg-teal-600" },
  { id: "I-B1-10", label: "リスクグレード評価",    color: "bg-teal-600" },
  { id: "I-B1-11", label: "取引・商品経験評価",    color: "bg-teal-600" },
];

const VRULES = [
  { id: "V-B1-11", label: "再勧誘禁止違反",         color: "bg-red-600" },
  { id: "V-B1-12", label: "不招請勧誘の禁止",       color: "bg-red-600" },
  { id: "V-B1-13", label: "経験ミスマッチ",         color: "bg-orange-500" },
  { id: "V-B1-14", label: "ハイリスク/ローセット",  color: "bg-orange-500" },
  { id: "V-B1-15", label: "断定的判断提供禁止",     color: "bg-red-600" },
  { id: "V-B1-16", label: "損失補填等の禁止",       color: "bg-red-600" },
];

const JUDGMENTS = [
  { label: "適合（格）",     color: "bg-green-600",  desc: "取引可。記録保存・モニタリング継続。" },
  { label: "条件付き適合",   color: "bg-amber-500",  desc: "取引限度設定・モニタリング強化・再評価サイクル設定。" },
  { label: "不適合（不格）", color: "bg-red-600",    desc: "取引不可。顧客への説明・解決を検討しコンプラへエスカレーション。" },
];

export default function B1DecisionFlowOverview() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <GitBranch className="w-5 h-5 text-indigo-600" />
        <h1 className="text-xl font-bold tracking-tight">デシジョンフロー（B1: OTCデリバ適合性）</h1>
        <span className="text-xs font-bold border rounded px-2 py-0.5 bg-indigo-100 text-indigo-700 border-indigo-200">第40条/38条の2</span>
      </div>

      <div className="grid grid-cols-[1fr_320px] gap-5 items-start">

        {/* 左：フロー図 */}
        <div className="rounded-xl border border-slate-200 shadow-sm overflow-hidden bg-white">
          <img
            src="/flow-b1-deriv-suitability.jpg"
            alt="店頭デリバティブ取引に係る適合性評価システム アーキテクチャ（FIEA準拠）"
            className="block w-full"
          />
        </div>

        {/* 右：サマリーパネル */}
        <div className="space-y-3 min-w-0">

          {/* タイトルカード */}
          <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h2 className="text-base font-bold leading-snug">金商法「デリバ適合性」SWRLモデル</h2>
              <span className="shrink-0 text-[10px] font-bold border rounded px-2 py-0.5 bg-indigo-100 text-indigo-700 border-indigo-200">第40条/38条の2</span>
            </div>
            <div className="text-slate-400 text-xs">FIEA準拠｜5レイヤー評価｜Iルール＋Vルール＋通貨OPルーティング</div>
          </div>

          {/* フロー5ステップ */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-3">評価フロー（5レイヤー）</div>
            <div className="space-y-2">
              {STEPS.map((s) => (
                <div key={s.num} className="flex items-start gap-2.5">
                  <div className={cn("shrink-0 w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center mt-0.5", s.color)}>
                    {s.num}
                  </div>
                  <div>
                    <div className="text-[11.5px] font-bold text-slate-800">{s.title}</div>
                    <div className="text-[10px] text-slate-500 leading-snug mt-0.5">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Iルール */}
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-teal-700 uppercase tracking-wide mb-2">Iルール（中間分類）</div>
            <div className="space-y-1">
              {IRULES.map((r) => (
                <div key={r.id} className="flex items-center gap-2">
                  <span className={cn("shrink-0 text-white text-[9px] font-bold font-mono px-1.5 py-0.5 rounded", r.color)}>{r.id}</span>
                  <span className="text-xs text-slate-600">{r.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Vルール */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-2">Vルール（違反検出）（{VRULES.length}件）</div>
            <div className="space-y-1">
              {VRULES.map((v) => (
                <div key={v.id} className="flex items-center gap-2">
                  <span className={cn("shrink-0 text-white text-[9px] font-bold font-mono px-1.5 py-0.5 rounded", v.color)}>{v.id}</span>
                  <span className="text-xs text-slate-600">{v.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 最終判定 */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-2">凡例（最終判定結果）</div>
            <div className="space-y-1.5">
              {JUDGMENTS.map((j) => (
                <div key={j.label} className="flex items-start gap-2">
                  <div className={cn("shrink-0 text-white text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5 whitespace-nowrap", j.color)}>
                    {j.label}
                  </div>
                  <span className="text-[10px] text-slate-600 leading-snug">{j.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* エスカレーション */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-red-700 uppercase tracking-wide mb-2">エスカレーションフロー</div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-600 flex-wrap">
              {["担当部署", "コンプライアンス部門", "リスク管理委員会", "経営層への報告（必要時）"].map((step, i, arr) => (
                <span key={step} className="flex items-center gap-1.5">
                  <span className="bg-red-100 text-red-700 font-semibold px-1.5 py-0.5 rounded text-[9px]">{step}</span>
                  {i < arr.length - 1 && <span className="text-slate-300">→</span>}
                </span>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

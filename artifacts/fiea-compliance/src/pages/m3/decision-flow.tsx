import { cn } from "@/lib/utils";
import { GitBranch } from "lucide-react";

const VIOLATIONS = [
  { id: "V-A01",      label: "未承認公開",             color: "bg-red-600"    },
  { id: "V-A09",      label: "承認後改ざん",           color: "bg-red-500"    },
  { id: "V-A02/A11",  label: "禁止表現・保証表現",     color: "bg-red-600"    },
  { id: "V-A06",      label: "SNS無証跡",               color: "bg-red-500"    },
  { id: "V-A03/A08",  label: "手数料表示不備",         color: "bg-orange-500" },
  { id: "V-A04/A07",  label: "リスク表示不備",         color: "bg-orange-500" },
  { id: "V-A05",      label: "免責文言なし",           color: "bg-orange-500" },
  { id: "V-A12",      label: "実績の切り取り表示",     color: "bg-orange-500" },
  { id: "V-A10",      label: "表示サイズ・見やすさ不備", color: "bg-orange-400" },
];

const POINTS = [
  "広告は公開前に必ず審査する",
  "手数料・リスクは目立つように書く",
  "実績を載せるなら注意書きと公平性が必要",
];

export default function M3DecisionFlowPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <GitBranch className="w-5 h-5 text-violet-600" />
        <h1 className="text-xl font-bold tracking-tight">デシジョンフロー（M3）</h1>
        <span className="text-xs font-bold border rounded px-2 py-0.5 bg-violet-100 text-violet-700 border-violet-200">第37条</span>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-5 items-start">
        <div className="rounded-xl border border-slate-200 shadow-sm overflow-hidden bg-white">
          <img
            src="/flow-advertising.jpeg"
            alt="広告規制SWRLモデルフロー図"
            className="block"
            style={{ maxHeight: "780px", width: "auto" }}
          />
        </div>

        <div className="space-y-4 min-w-0">
          <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h2 className="text-base font-bold leading-snug">金商法「広告規制」SWRLモデル</h2>
              <span className="shrink-0 text-[10px] font-bold border rounded px-2 py-0.5 bg-violet-100 text-violet-700 border-violet-200">第37条</span>
            </div>
            <div className="text-slate-400 text-xs">広告を出す前に確認する　審査 → 表示 → 実績 → 判定フロー</div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wide mb-2">フロー概要</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              社内審査完了確認 → 無断修正チェック → 禁止表現確認 → 手数料表示 → リスク表示 → 過去実績の注意書き → チェリーピッキング → デジタル広告視認性の順に判定する。
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-3">
              検出する違反コード（{VIOLATIONS.length}件）
            </div>
            <div className="space-y-1.5">
              {VIOLATIONS.map((v) => (
                <div key={v.id} className="flex items-center gap-2">
                  <div className={cn("shrink-0 text-white text-[9px] font-bold font-mono px-1.5 py-0.5 rounded", v.color)}>
                    {v.id}
                  </div>
                  <span className="text-xs text-slate-600">{v.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wide mb-2">一般向けのポイント</div>
            <ul className="space-y-1.5">
              {POINTS.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                  <span className="shrink-0 w-4 h-4 rounded-full bg-amber-400 text-white text-[9px] font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-2">凡例（判定結果）</div>
            <div className="space-y-1.5">
              {[
                { color: "bg-red-600",    label: "赤", desc: "停止・重大（公開ブロック）" },
                { color: "bg-orange-500", label: "橙", desc: "修正・再審査" },
                { color: "bg-green-600",  label: "緑", desc: "掲載可" },
              ].map((l) => (
                <div key={l.label} className="flex items-center gap-2 text-xs text-slate-600">
                  <div className={cn("w-3 h-3 rounded shrink-0", l.color)} />
                  <span className="font-semibold">{l.label} =</span>
                  <span>{l.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

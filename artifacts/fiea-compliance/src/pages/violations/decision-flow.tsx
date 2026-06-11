import { cn } from "@/lib/utils";
import { GitBranch } from "lucide-react";

const VIOLATIONS = [
  { id: "V-08", label: "説明記録欠如",         color: "bg-red-600"    },
  { id: "V-01", label: "勧誘停止",             color: "bg-red-600"    },
  { id: "V-02", label: "上席承認",             color: "bg-orange-500" },
  { id: "V-03", label: "再確認",               color: "bg-orange-500" },
  { id: "V-04", label: "高齢者確認",           color: "bg-orange-500" },
  { id: "V-05", label: "即時エスカレーション", color: "bg-red-600"    },
  { id: "V-06", label: "不適合",               color: "bg-red-500"    },
  { id: "V-07", label: "再確認",               color: "bg-orange-500" },
  { id: "V-09", label: "要説明強化",           color: "bg-orange-400" },
  { id: "V-10", label: "勧誘停止",             color: "bg-red-600"    },
];

const POINTS = [
  "顧客に合わない高リスク商品は勧めない",
  "高齢者・低資産・未経験者は追加確認する",
  "説明記録と説明強化も適合性判断に含まれる",
];

export default function DecisionFlowPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <GitBranch className="w-5 h-5 text-blue-600" />
        <h1 className="text-xl font-bold tracking-tight">デシジョンフロー（M1）</h1>
        <span className="text-xs font-bold border rounded px-2 py-0.5 bg-blue-100 text-blue-700 border-blue-200">第40条</span>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-5 items-start">
        <div className="rounded-xl border border-slate-200 shadow-sm overflow-hidden bg-white">
          <img
            src="/flow-suitability.jpg"
            alt="適合性原則SWRLモデルフロー図"
            className="block"
            style={{ maxHeight: "780px", width: "auto" }}
          />
        </div>

        <div className="space-y-4 min-w-0">
          <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h2 className="text-base font-bold leading-snug">金商法「適合性原則」SWRLモデル</h2>
              <span className="shrink-0 text-[10px] font-bold border rounded px-2 py-0.5 bg-blue-100 text-blue-700 border-blue-200">第40条</span>
            </div>
            <div className="text-slate-400 text-xs">一般向けフロー</div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wide mb-2">フロー概要</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              顧客に合わない商品を勧めないための確認フロー。説明記録確認 → デリバティブ未経験 → 資産・リスク → 元本保全 → 高齢者 → リスク許容度 → 流動性 → 知識 → 暗号資産の順に評価する。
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
                { color: "bg-red-600",    label: "赤", desc: "停止・重大違反" },
                { color: "bg-orange-500", label: "橙", desc: "承認・強化・是正" },
                { color: "bg-green-600",  label: "緑", desc: "継続可・適合" },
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

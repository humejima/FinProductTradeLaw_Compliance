import { cn } from "@/lib/utils";
import { GitBranch } from "lucide-react";

const VIOLATIONS = [
  { id: "V-C01",        label: "未識別・未記録",         color: "bg-red-600"    },
  { id: "V-C02",        label: "情報遮断措置なし",       color: "bg-red-600"    },
  { id: "V-C06",        label: "情報遮断違反",           color: "bg-red-500"    },
  { id: "V-C09",        label: "部門分離なし",           color: "bg-red-500"    },
  { id: "V-C03",        label: "未開示",                 color: "bg-red-600"    },
  { id: "V-C04",        label: "同意未取得",             color: "bg-red-600"    },
  { id: "V-C05/C08/C12",label: "誠実義務違反・不当配分", color: "bg-red-600"    },
  { id: "V-C07/C10",    label: "方針・記録不備",         color: "bg-orange-500" },
];

const POINTS = [
  "まず利益相反の有無を見つける",
  "次に遮断・分離・開示で顧客を守る",
  "必要なら同意を取り、証跡を残す",
];

export default function M4DecisionFlowPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <GitBranch className="w-5 h-5 text-amber-600" />
        <h1 className="text-xl font-bold tracking-tight">デシジョンフロー（M4）</h1>
        <span className="text-xs font-bold border rounded px-2 py-0.5 bg-amber-100 text-amber-700 border-amber-200">第36条の2</span>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-5 items-start">
        <div className="rounded-xl border border-slate-200 shadow-sm overflow-hidden bg-white">
          <img
            src="/flow-conflict.jpeg"
            alt="利益相反管理SWRLモデルフロー図"
            className="block"
            style={{ maxHeight: "780px", width: "auto" }}
          />
        </div>

        <div className="space-y-4 min-w-0">
          <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h2 className="text-base font-bold leading-snug">金商法「利益相反管理」SWRLモデル</h2>
              <span className="shrink-0 text-[10px] font-bold border rounded px-2 py-0.5 bg-amber-100 text-amber-700 border-amber-200">第36条の2</span>
            </div>
            <div className="text-slate-400 text-xs">顧客利益を守るための　識別 → 防止・軽減 → 開示・同意フロー</div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wide mb-2">フロー概要</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              利益相反のおそれ確認 → 識別・記録 → 社内重要情報へのアクセス確認 → 情報遮断措置 → 部門分離 → 顧客への開示 → 顧客同意取得 → 誠実義務・管理方針確認の順に評価する。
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
                { color: "bg-red-600",    label: "赤", desc: "重大・停止検討" },
                { color: "bg-orange-500", label: "橙", desc: "要是正" },
                { color: "bg-green-600",  label: "緑", desc: "継続可" },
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

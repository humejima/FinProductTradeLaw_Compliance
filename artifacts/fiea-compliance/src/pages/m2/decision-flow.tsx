import { cn } from "@/lib/utils";
import { GitBranch } from "lucide-react";

const VIOLATIONS = [
  { id: "V-D01〜03", label: "未交付・記載不足",   color: "bg-red-600"    },
  { id: "V-D04",     label: "電子交付不備",         color: "bg-orange-500" },
  { id: "V-D12",     label: "電子交付不備（詳細）", color: "bg-orange-500" },
  { id: "V-D11",     label: "例外不可",             color: "bg-red-600"    },
  { id: "V-D05",     label: "説明不足・理解確認不足", color: "bg-red-600"  },
  { id: "V-D08",     label: "理解確認不足",         color: "bg-orange-500" },
  { id: "V-D10",     label: "契約後書面の遅延",     color: "bg-orange-500" },
];

const POINTS = [
  "まず必要な書面を渡す",
  "次に相手に合わせて説明する",
  "複雑な商品は理解確認まで行う",
];

export default function M2DecisionFlowPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <GitBranch className="w-5 h-5 text-sky-600" />
        <h1 className="text-xl font-bold tracking-tight">デシジョンフロー（M2）</h1>
        <span className="text-xs font-bold border rounded px-2 py-0.5 bg-sky-100 text-sky-700 border-sky-200">第37条の3</span>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-5 items-start">
        <div className="rounded-xl border border-slate-200 shadow-sm overflow-hidden bg-white">
          <img
            src="/flow-explanation-m2.png"
            alt="説明義務SWRLモデルフロー図"
            className="block"
            style={{ maxHeight: "780px", width: "auto" }}
          />
        </div>

        <div className="space-y-4 min-w-0">
          <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h2 className="text-base font-bold leading-snug">金商法「説明義務」SWRLモデル</h2>
              <span className="shrink-0 text-[10px] font-bold border rounded px-2 py-0.5 bg-sky-100 text-sky-700 border-sky-200">第37条の3</span>
            </div>
            <div className="text-slate-400 text-xs">DOCX準拠｜書面交付義務（形式）＋実質的説明義務（質）</div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wide mb-2">フロー概要</div>
            <p className="text-xs text-slate-700 leading-relaxed">
              第1層：書面交付義務（形式）→ 第2層：実質的説明義務（質）の2段階で評価。
              プロ投資家確認 → 必要書面確認 → 電子交付確認 → 年齢・知識・商品複雑性に応じた説明確認 → 契約後書面の期限確認の順に判定する。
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
                { color: "bg-orange-500", label: "橙", desc: "要対応（是正必要）" },
                { color: "bg-green-600",  label: "緑", desc: "完了・適合" },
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

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Shield, ZoomIn, ZoomOut } from "lucide-react";

export default function B1DecisionFlow() {
  const [zoom, setZoom] = useState(false);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* ヘッダー */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">適合性評価システム アーキテクチャ（B1）</h1>
          <span className="text-[10px] bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full border border-violet-200">FIEA準拠</span>
        </div>
        <p className="text-xs text-slate-500">
          店頭デリバティブ取引に係る法人向け適合性評価プロセス全体像 — M1と独立したB1専用オペレーション
        </p>
      </div>

      {/* アーキテクチャ図（画像） */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 bg-slate-50">
          <span className="text-[11px] font-semibold text-slate-600">フローチャート全体図（FIEA準拠）</span>
          <button
            onClick={() => setZoom(!zoom)}
            className="flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-slate-700 border border-slate-200 px-2.5 py-1 rounded bg-white hover:bg-slate-50 transition-colors"
          >
            {zoom ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            {zoom ? "縮小" : "拡大"}
          </button>
        </div>
        <div className={cn("overflow-auto transition-all", zoom ? "max-h-none" : "max-h-[820px]")}>
          <img
            src="/b1-decision-flow.jpg"
            alt="店頭デリバティブ取引に係る適合性評価システム アーキテクチャ（FIEA準拠）"
            className="w-full object-contain"
          />
        </div>
      </div>

      {/* 記録・保存・モニタリング */}
      <div className="bg-slate-800 text-white rounded-lg px-5 py-4 shadow-sm">
        <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2">記録・保存・モニタリング（FIEA対応）</div>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { label: "評価プロセスの記録保存", detail: "5年間以上", icon: "📋" },
            { label: "取引状況のモニタリング", detail: "取引後継続実施", icon: "📊" },
            { label: "定期的な適合性の再評価", detail: "法令・規制・社内ルールの改定反映", icon: "🔄" },
          ].map((m, i) => (
            <div key={i} className="bg-white/10 rounded-lg px-3 py-2.5">
              <div className="text-lg mb-1">{m.icon}</div>
              <div className="text-[12px] font-semibold text-white">{m.label}</div>
              <div className="text-[10.5px] text-slate-300">{m.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { Link } from "wouter";
import { ChevronLeft, Download, BookOpen, Zap } from "lucide-react";
import M2PathVisFlow from "./path-vis-flow";

export default function M2PathVisPage() {
  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/m2/inference">
          <span className="hover:text-blue-600 cursor-pointer flex items-center gap-1">
            <ChevronLeft className="w-3 h-3" />M2 推論実行
          </span>
        </Link>
        <span>›</span>
        <Link href="/m2/inference/xai">
          <span className="hover:text-blue-600 cursor-pointer">M2 XAI 推論パス</span>
        </Link>
        <span>›</span>
        <span className="text-slate-700 font-medium">M2-VIO-0031</span>
      </div>

      {/* Page title */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" />
          M2 推論パス可視化
          <span className="text-sm font-normal text-slate-400 ml-1">なぜこの説明義務違反が検出されたのか？</span>
        </h1>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />JSON-LD
          </button>
          <button className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" />PDF出力
          </button>
          <button className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700">
            監査ログへ保存 ↗
          </button>
        </div>
      </div>

      <M2PathVisFlow />
    </div>
  );
}

import { Link } from "wouter";
import { ChevronLeft, Download, BookOpen, Zap } from "lucide-react";
import PathVisFlow from "./path-vis-flow";

export default function PathVisPage() {
  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/inference">
          <span className="hover:text-blue-600 cursor-pointer flex items-center gap-1">
            <ChevronLeft className="w-3 h-3" />推論実行
          </span>
        </Link>
        <span>›</span>
        <Link href="/inference/xai">
          <span className="hover:text-blue-600 cursor-pointer">XAI 推論パス</span>
        </Link>
        <span>›</span>
        <span className="text-slate-700 font-medium">ALERT-26K7A</span>
      </div>

      {/* Page title */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" />
          推論パス可視化
          <span className="text-sm font-normal text-slate-400 ml-1">なぜこの違反が検出されたのか？</span>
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

      <PathVisFlow />
    </div>
  );
}

import { useState } from "react";
import { cn } from "@/lib/utils";
import { ShieldCheck, Clock, User, FileText, Cpu, GitBranch, ChevronDown, ChevronRight } from "lucide-react";

const TRAIL = [
  { id: "TR-B1-001", action: "SWRL推論エンジン実行",       actor: "システム（自動）",  target: "全法人顧客 127件",                   ts: "2026-06-14 09:00:00", cat: "推論",   result: "完了",  detail: "B1全SWRLルール（V-B1-11〜V-B1-16 + V-B1-OPT + I-B1-07〜09）を評価。違反14件を新規検知。" },
  { id: "TR-B1-002", action: "違反アラート生成",            actor: "システム（自動）",  target: "A-B1-001（V-B1-13）",               ts: "2026-06-14 09:00:05", cat: "アラート", result: "完了", detail: "株式会社東洋貿易 × USD/JPY通貨オプション。断定的判断の提供を検知。Critical → 即時エスカレーション対象。" },
  { id: "TR-B1-003", action: "例外承認 申請",              actor: "山田 担当",        target: "VIO-B1-003（V-B1-16）",              ts: "2026-06-13 16:55:10", cat: "例外",   result: "審査中", detail: "関西精機株式会社。デリバ経験「中（4〜9件）」と記録されているが商品グレードが4。上位承認申請中。" },
  { id: "TR-B1-004", action: "是正措置 完了登録",           actor: "鈴木 担当",        target: "VIO-B1-005（V-B1-08B）",             ts: "2026-06-13 14:30:22", cat: "是正",   result: "完了",  detail: "中央貿易株式会社。書面有効期限切れ → 最新版書面を再交付・顧客署名取得。是正完了日: 2026-06-13。" },
  { id: "TR-B1-005", action: "法人顧客プロファイル更新",    actor: "佐藤 担当",        target: "CC-B1-003（関西精機株式会社）",        ts: "2026-06-13 11:20:44", cat: "顧客",   result: "完了",  detail: "デリバ経験区分を「低（1〜3件）」→「中（4〜9件）」に更新。与信枠承認済みに変更。" },
  { id: "TR-B1-006", action: "案件 クローズ",              actor: "田中 課長",        target: "CASE-B1-002（東海物産）",             ts: "2026-06-12 17:00:00", cat: "案件",   result: "完了",  detail: "再勧誘禁止違反（V-B1-11）・不招請勧誘（V-B1-12）・経験不足（V-B1-16）の3件。取引不可判定で案件クローズ。" },
  { id: "TR-B1-007", action: "SWRL推論エンジン実行",       actor: "システム（自動）",  target: "全法人顧客 124件",                   ts: "2026-06-13 09:00:00", cat: "推論",   result: "完了",  detail: "B1全SWRLルール評価。新規違反検知 11件。" },
  { id: "TR-B1-008", action: "デシジョンフロー承認",        actor: "コンプライアンス部", target: "SOL-B1-0097（山田機工）",             ts: "2026-06-12 15:45:00", cat: "承認",   result: "完了",  detail: "円金利スワップ5年（固定受取）。条件付き適合（V-B1-JUDGE-02）。取引上限設定・四半期モニタリング条件で承認。" },
];

const CAT_CLS: Record<string, string> = {
  推論:   "bg-violet-50 text-violet-700 border-violet-200",
  アラート:"bg-red-50 text-red-700 border-red-200",
  例外:   "bg-amber-50 text-amber-700 border-amber-200",
  是正:   "bg-green-50 text-green-700 border-green-200",
  顧客:   "bg-blue-50 text-blue-700 border-blue-200",
  案件:   "bg-slate-100 text-slate-700 border-slate-200",
  承認:   "bg-emerald-50 text-emerald-700 border-emerald-200",
};
const CAT_ICON: Record<string, typeof ShieldCheck> = {
  推論: Cpu, アラート: ShieldCheck, 例外: Clock, 是正: FileText,
  顧客: User, 案件: GitBranch, 承認: ShieldCheck,
};
const RES_CLS: Record<string, string> = {
  完了:   "text-green-600",
  審査中: "text-amber-600",
  エラー: "text-red-600",
};

export default function B1AuditTrail() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h1 className="text-lg font-bold text-slate-800">証跡管理（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 全操作・推論・是正・承認の監査ログ（FIEA 5年間保存対応）
        </p>
      </div>

      {/* KPIバー */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総ログ件数", value: TRAIL.length, sub: "直近7日間", color: "text-slate-700", bg: "bg-slate-50 border-slate-200" },
          { label: "システム自動", value: TRAIL.filter((t) => t.actor.includes("システム")).length, sub: "SWRL推論・アラート", color: "text-violet-700", bg: "bg-violet-50 border-violet-200" },
          { label: "人手操作", value: TRAIL.filter((t) => !t.actor.includes("システム")).length, sub: "担当者・管理職", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
          { label: "審査中", value: TRAIL.filter((t) => t.result === "審査中").length, sub: "要対応", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
            <div className="text-[10px] text-slate-500">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* タイムライン */}
      <div className="space-y-2">
        {TRAIL.map((t) => {
          const Icon = CAT_ICON[t.cat] ?? FileText;
          const open = expanded === t.id;
          return (
            <div key={t.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <button
                className="w-full text-left flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors"
                onClick={() => setExpanded(open ? null : t.id)}
              >
                <span className={cn("w-7 h-7 rounded-full flex items-center justify-center border flex-shrink-0", CAT_CLS[t.cat])}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[12.5px] font-semibold text-slate-800">{t.action}</span>
                    <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", CAT_CLS[t.cat])}>{t.cat}</span>
                    <span className={cn("text-[10px] font-semibold", RES_CLS[t.result] ?? "text-slate-500")}>{t.result}</span>
                  </div>
                  <div className="text-[10.5px] text-slate-400 mt-0.5 flex items-center gap-2">
                    <span>{t.ts}</span>
                    <span>|</span>
                    <span>{t.actor}</span>
                    <span>→</span>
                    <span className="font-mono">{t.target}</span>
                  </div>
                </div>
                <span className="text-[9px] font-mono text-slate-300 flex-shrink-0">{t.id}</span>
                {open ? <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />}
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
                  <p className="text-[12px] text-slate-700 leading-relaxed">{t.detail}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-400 text-right">
        FIEA準拠 — 証跡は5年間保存義務。このビューは直近7日分を表示。
      </p>
    </div>
  );
}

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Wrench, CheckCircle2, Clock, AlertTriangle, ChevronDown, ChevronRight, ListChecks } from "lucide-react";

const MEASURES = [
  {
    id: "MSR-B1-001",
    title: "断定的判断提供（V-B1-13）再発防止措置",
    trigger: "VIO-B1-001 / A-B1-001",
    type: "再発防止",
    priority: "Critical",
    status: "対応中",
    dueDate: "2026-06-20",
    owner: "田中 コンプライアンス部長",
    steps: [
      { label: "担当者への即時注意処分と指導記録", done: true },
      { label: "全担当者向け勧誘禁止行為オンライン研修の実施", done: false },
      { label: "顧客への訂正説明・謝罪文送付・受領確認", done: false },
      { label: "コンプライアンス部への事案報告書提出", done: false },
      { label: "勧誘ガイドライン（断定的判断禁止条項）の改訂・周知", done: false },
    ],
  },
  {
    id: "MSR-B1-002",
    title: "書面有効期限管理プロセス整備（V-B1-08B）",
    trigger: "VIO-B1-005 / COR-B1-001",
    type: "プロセス改善",
    priority: "High",
    status: "完了",
    dueDate: "2026-06-14",
    owner: "佐藤 システム管理者",
    steps: [
      { label: "書面有効期限の自動アラートシステム設定（期限30日前）", done: true },
      { label: "期限切れ書面の自動フラグ機能をSWRLエンジンに追加", done: true },
      { label: "全法人顧客の書面有効期限一斉確認", done: true },
      { label: "期限切れ・期限間近顧客への書面再交付対応", done: true },
      { label: "更新プロセスのマニュアル整備", done: true },
    ],
  },
  {
    id: "MSR-B1-003",
    title: "通貨オプション説明記録プロセス標準化（V-B1-OPT）",
    trigger: "VIO-B1-006 / VIO-B1-007",
    type: "プロセス改善",
    priority: "High",
    status: "対応中",
    dueDate: "2026-06-25",
    owner: "山田 業務部長",
    steps: [
      { label: "CurrencyOptionExplanationRecord必須項目の確認チェックリスト作成", done: true },
      { label: "通貨オプション専用説明資料テンプレートの整備", done: true },
      { label: "バリア付きオプション向け追加説明フォームの作成", done: false },
      { label: "担当者向け通貨オプション説明義務研修の実施", done: false },
      { label: "説明記録の入力チェック機能をシステムに実装", done: false },
    ],
  },
  {
    id: "MSR-B1-004",
    title: "勧誘受託意思確認プロセス強化（I-B1-07 / V-B1-12）",
    trigger: "VIO-B1-002 / VIO-B1-003",
    type: "プロセス改善",
    priority: "High",
    status: "完了",
    dueDate: "2026-06-13",
    owner: "鈴木 担当",
    steps: [
      { label: "勧誘受託意思確認書フォームの標準化", done: true },
      { label: "顧客接触前の確認書署名取得を必須フローに組み込む", done: true },
      { label: "確認書未取得での勧誘開始をシステムでブロックする設定", done: true },
      { label: "全担当者への周知・徹底", done: true },
    ],
  },
];

const PRIORITY_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const STA_CLS: Record<string, string> = {
  完了:   "bg-green-50 text-green-700 border-green-200",
  対応中: "bg-amber-50 text-amber-700 border-amber-200",
  未着手: "bg-red-50 text-red-700 border-red-200",
};
const STA_ICON: Record<string, React.ReactNode> = {
  完了:   <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />,
  対応中: <Clock className="w-3.5 h-3.5 text-amber-500" />,
  未着手: <AlertTriangle className="w-3.5 h-3.5 text-red-500" />,
};
const TYPE_CLS: Record<string, string> = {
  再発防止:   "bg-red-50 text-red-700 border-red-200",
  プロセス改善: "bg-blue-50 text-blue-700 border-blue-200",
  教育研修:   "bg-violet-50 text-violet-700 border-violet-200",
};

export default function B1Measures() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Wrench className="w-5 h-5 text-blue-600" />
          <h1 className="text-lg font-bold text-slate-800">是正措置（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 違反・是正対応に基づく再発防止・プロセス改善措置の管理
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "対応中", value: MEASURES.filter((m) => m.status === "対応中").length, color: "text-amber-600", bg: "bg-amber-50 border-amber-100" },
          { label: "完了",   value: MEASURES.filter((m) => m.status === "完了").length,   color: "text-green-600", bg: "bg-green-50 border-green-100" },
          { label: "完了率", value: `${Math.round(MEASURES.filter((m) => m.status === "完了").length / MEASURES.length * 100)}%`, color: "text-blue-600", bg: "bg-blue-50 border-blue-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* 措置カード */}
      <div className="space-y-3">
        {MEASURES.map((m) => {
          const open = expanded === m.id;
          const done = m.steps.filter((s) => s.done).length;
          const total = m.steps.length;
          const pct = Math.round((done / total) * 100);
          return (
            <div key={m.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <button className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors" onClick={() => setExpanded(open ? null : m.id)}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="text-[10px] font-mono text-slate-400">{m.id}</span>
                      <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", PRIORITY_CLS[m.priority])}>{m.priority}</span>
                      <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", TYPE_CLS[m.type])}>{m.type}</span>
                    </div>
                    <div className="text-[13px] font-bold text-slate-800 mb-1">{m.title}</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden max-w-[200px]">
                        <div className="h-full bg-violet-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-500">{done}/{total}ステップ完了</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] text-slate-400">期限: {m.dueDate}</span>
                    <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border", STA_CLS[m.status])}>
                      {STA_ICON[m.status]}{m.status}
                    </span>
                    {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-3">
                  <div className="flex items-center gap-4 text-[11px] text-slate-500">
                    <span>起因: <strong className="text-slate-700 font-mono">{m.trigger}</strong></span>
                    <span>担当: <strong className="text-slate-700">{m.owner}</strong></span>
                  </div>
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-2">実施ステップ</div>
                    <div className="space-y-1.5">
                      {m.steps.map((s, i) => (
                        <div key={i} className="flex items-start gap-2.5">
                          {s.done
                            ? <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                            : <div className="w-4 h-4 rounded-full border-2 border-slate-300 flex-shrink-0 mt-0.5" />}
                          <span className={cn("text-[12px]", s.done ? "text-slate-500 line-through" : "text-slate-700")}>{s.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

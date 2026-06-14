import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Filter, Scale, Shield, DollarSign, CheckCircle2,
  XCircle, AlertTriangle, ChevronRight, ZoomIn, ZoomOut,
} from "lucide-react";

const STAGES = [
  {
    num: "1",
    icon: Filter,
    color: "bg-sky-600",
    border: "border-sky-500",
    light: "bg-sky-50 border-sky-200",
    text: "text-sky-700",
    label: "入力・フィルタ",
    sub: "取引対象の確認",
    items: [
      { title: "法人顧客の確認", detail: "法人番号・登記情報 / 実質的支配者確認 / 反社チェック・与信確認" },
      { title: "OTCデリバティブ取引の確認", detail: "店頭デリバティブ当性確認（金商法第２条第２０項）/ 取引の種類・構造の確認" },
      {
        title: "除外・停止条件（該当で即停止）", detail: "法人顧客でない場合 / 店頭デリバに該当しない場合 / 必要情報の未取得・虚偽申告がある場合 / 制裁対象・反社に該当する場合",
        isStop: true,
      },
    ],
  },
  {
    num: "2",
    icon: Scale,
    color: "bg-emerald-600",
    border: "border-emerald-500",
    light: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
    label: "Iルール：中間分類",
    sub: "適合性評価の前提区分を決定",
    items: [
      { title: "ヘッジ目的の有無", detail: "事業上のリスクを回避する目的があるか / 具体的・合理的なヘッジ計画か（I-B1-08 → 不招請除外）" },
      { title: "プロ投資家該当性", detail: "特定投資家に該当（第45条・政令31号等）（I-B1-09 → 主要V-Rule除外）" },
      { title: "リスクグレード", detail: "自社財務状況・資本力 / 取引リスク・理解水準 / 内部管理体制の有無（Grade4/5 判別）" },
      { title: "取引・商品経験", detail: "同種商品の取引経験 / 取引知識・理解水準 / 内部管理体制の有無（I-B1-07 → 勧誘受託意思）" },
    ],
    result: "4要件すべてを満たす → Iルール適格（次のVルール判定へ）| いずれかを満たさない → Iルール不適格（原則不適格）",
  },
  {
    num: "3",
    icon: Shield,
    color: "bg-violet-600",
    border: "border-violet-500",
    light: "bg-violet-50 border-violet-200",
    text: "text-violet-700",
    label: "Vルール：共通適合性・禁止行為判定",
    sub: "金商法第38条・第39条・第40条・第40条の2",
    items: [
      { title: "経験のミスマッチ（V-B1-16）",    detail: "取引の複雑性・リスクに比べ、経験・知識が不十分ではないか" },
      { title: "ハイリスク・ローアセット（V-M1-02）", detail: "リスク量に比して資産規模・財務基盤が不十分ではないか" },
      { title: "不招請勧誘の禁止（V-B1-12）",   detail: "顧客の求めに応じない勧誘（不招請勧誘）に該当するか" },
      { title: "断定的判断の提供禁止（V-B1-13）", detail: "将来の価格・収益等に関する断定的判断の提供をしていないか", isCritical: true },
      { title: "損失補填等の禁止（V-B1-15）",   detail: "損失補填・利益保証等の約束を行っていないか", isCritical: true },
    ],
    result: "すべて「該当しない」→ Vルール適格 | いずれかが「該当する」→ Vルール不適合（原則不適格）",
  },
  {
    num: "4",
    icon: DollarSign,
    color: "bg-amber-600",
    border: "border-amber-500",
    light: "bg-amber-50 border-amber-200",
    text: "text-amber-700",
    label: "通貨オプション・ルーティング",
    sub: "商品種別による追加判定",
    items: [
      {
        title: "通貨オプション取引の場合",
        detail: "追加の適合性基準で判定（為替リスク・オプション特有リスク等を確認）\nV-B1-14: 非線形損益説明 / V-B1-OPT-01: バリア条件説明 / V-B1-OPT-02: プレミアム説明 / V-B1-OPT-03: 実需確認",
      },
      {
        title: "通貨オプション以外の場合",
        detail: "標準の適合性基準で判定（上記IルールとVルールの結果を適用）",
      },
    ],
  },
  {
    num: "5",
    icon: CheckCircle2,
    color: "bg-rose-700",
    border: "border-rose-600",
    light: "bg-rose-50 border-rose-200",
    text: "text-rose-700",
    label: "最終判定レイヤー",
    sub: "適合性評価結果（V-B1-JUDGE-01/02）",
    items: [
      {
        title: "✅ 適合（適格）",
        detail: "顧客意思・目的・経験が取引の内容・リスクに照らして適合。→ 取引可 / 記録保存・モニタリング継続",
        badge: "bg-green-100 text-green-700 border-green-300",
      },
      {
        title: "⚠ 条件付き適合（要注意）",
        detail: "一定の懸念はあるが、追加規制・制約・モニタリング強化を条件に取引可。→ 条件付きで取引可 / 取引上限の設定 / 定期的な見直し / 再評価サイクルの設定",
        badge: "bg-amber-100 text-amber-700 border-amber-300",
      },
      {
        title: "❌ 不適合（不適格）",
        detail: "取引内容・リスクに照らして適合しないと判断。→ 取引不可 / 取引を行わない / 既存取引の縮小・解消を検討 / 必要に応じ本部・コンプラへエスカレーション",
        badge: "bg-red-100 text-red-700 border-red-300",
      },
    ],
    escalation: [
      "担当部署",
      "コンプライアンス部門",
      "リスク管理委員会",
      "経営層への報告（必要時）",
    ],
  },
];

export default function B1DecisionFlow() {
  const [zoom, setZoom] = useState(false);
  const [activeStage, setActiveStage] = useState<string | null>(null);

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
        <div className={cn("overflow-auto transition-all", zoom ? "max-h-none" : "max-h-[420px]")}>
          <img
            src="/b1-decision-flow.jpg"
            alt="店頭デリバティブ取引に係る適合性評価システム アーキテクチャ（FIEA準拠）"
            className="w-full object-contain"
          />
        </div>
      </div>

      {/* インタラクティブ 5ステップ */}
      <div>
        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3">
          ▶ ステップ別詳細（クリックで展開）
        </div>
        <div className="space-y-2.5">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            const open = activeStage === stage.num;
            return (
              <div key={stage.num} className={cn("border rounded-lg overflow-hidden shadow-sm", stage.border)}>
                <button
                  className={cn("w-full text-left flex items-center gap-3 px-4 py-3 hover:opacity-90 transition-opacity", stage.color)}
                  onClick={() => setActiveStage(open ? null : stage.num)}
                >
                  <span className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {stage.num}
                  </span>
                  <Icon className="w-4 h-4 text-white flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-white font-bold text-[13px]">{stage.label}</div>
                    <div className="text-white/80 text-[10.5px]">{stage.sub}</div>
                  </div>
                  <ChevronRight className={cn("w-4 h-4 text-white/70 transition-transform", open && "rotate-90")} />
                </button>

                {open && (
                  <div className={cn("px-4 py-4 space-y-3 border-t", stage.light, stage.border)}>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {stage.items.map((item, i) => (
                        <div
                          key={i}
                          className={cn(
                            "bg-white border rounded-lg px-3 py-2.5 shadow-sm",
                            (item as any).isStop ? "border-red-300 bg-red-50" : "border-slate-200",
                            (item as any).isCritical ? "border-red-200 bg-red-50" : "",
                            (item as any).badge ? `border ${(item as any).badge}` : ""
                          )}
                        >
                          <div className={cn(
                            "text-[12px] font-bold mb-1",
                            (item as any).isStop || (item as any).isCritical ? "text-red-700" : stage.text
                          )}>
                            {item.title}
                            {(item as any).isStop && <span className="ml-1 text-[9px] bg-red-600 text-white px-1.5 py-0.5 rounded font-semibold">即停止</span>}
                            {(item as any).isCritical && <span className="ml-1 text-[9px] bg-red-600 text-white px-1.5 py-0.5 rounded font-semibold">Critical</span>}
                          </div>
                          <div className="text-[11px] text-slate-600 whitespace-pre-line leading-relaxed">{item.detail}</div>
                        </div>
                      ))}
                    </div>

                    {/* 判定サマリー */}
                    {(stage as any).result && (
                      <div className="bg-white border border-slate-200 rounded px-3 py-2">
                        <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">判定ロジック</div>
                        {(stage as any).result.split(" | ").map((r: string, i: number) => (
                          <div key={i} className={cn("text-[11.5px] font-medium flex items-start gap-1.5 mt-1", i === 0 ? "text-emerald-700" : "text-red-700")}>
                            <span>{i === 0 ? "✅" : "❌"}</span>
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* エスカレーションフロー（ステージ5のみ） */}
                    {(stage as any).escalation && (
                      <div className="bg-white border border-slate-200 rounded px-3 py-2.5">
                        <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-2">エスカレーションフロー</div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(stage as any).escalation.map((e: string, i: number) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <span className="text-[11px] bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-full font-medium">{e}</span>
                              {i < (stage as any).escalation.length - 1 && (
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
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

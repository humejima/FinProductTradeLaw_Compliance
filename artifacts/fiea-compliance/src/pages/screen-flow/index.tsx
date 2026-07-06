import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "sitemap",  label: "Ch.1 サイトマップ" },
  { id: "mapping",  label: "Ch.2 8領域マッピング" },
  { id: "pipeline", label: "Ch.3 SWRL自動生成" },
  { id: "detail",   label: "Ch.4 規制詳細 M1–M8" },
  { id: "mockup",   label: "Ch.5 UIモックアップ" },
  { id: "decision", label: "Ch.6 デシジョンフロー" },
] as const;
type TabId = (typeof TABS)[number]["id"];

// ── Chapter 1 ──────────────────────────────────────────────────────────────

const MODULE_SCREEN_GROUPS: Record<string, { group: string; color: string; new?: boolean; items: string[] }[]> = {
  M1: [
    { group: "取引処理ダッシュ",   color: "#10b981", items: ["KPI・モニター", "取引フロー監視"] },
    { group: "データ取込",          color: "#0ea5e9", items: ["取込一覧", "取込設定", "データ変換", "新規登録", "勧誘記録詳細"] },
    { group: "推論実行",            color: "#8b5cf6", items: ["推論コンソール", "推論管理", "検知一覧", "XAI推論パス", "パス可視化"] },
    { group: "対応・是正",          color: "#ef4444", items: ["是正一覧", "アラート管理", "証跡管理", "デシジョンフロー", "例外承認", "是正措置", "案件管理"] },
    { group: "法令→SWRL生成",      color: "#f59e0b", items: ["法令ダッシュ", "条文取込", "条文詳細", "要件マッピング", "要件詳細", "SWRLルール生成", "ルール一覧", "ルール詳細", "パイプライン", "マトリクス"] },
    { group: "オントロジー",        color: "#6366f1", items: ["FIBOビュー", "マップ一覧", "オント管理", "プロダクトリスク", "OWL差分", "バックアップ", "GraphDB"] },
    { group: "監査・影響",          color: "#14b8a6", items: ["監査ログ", "監査FIEA", "影響範囲分析"] },
    { group: "業務オペレーション",  color: "#64748b", items: ["顧客管理", "顧客登録", "顧客詳細", "事前審査", "業務オペ", "商品登録", "商品詳細"] },
  ],
  M2: [
    { group: "ダッシュ",            color: "#10b981", items: ["M2 KPI・モニター"] },
    { group: "説明記録",            color: "#0ea5e9", items: ["説明記録一覧"] },
    { group: "推論実行",            color: "#8b5cf6", items: ["推論コンソール", "推論管理", "検知一覧", "XAI推論パス", "パス可視化"] },
    { group: "対応・是正",          color: "#ef4444", items: ["是正一覧", "アラート", "証跡管理", "デシジョンフロー", "例外承認", "是正措置", "案件管理"] },
    { group: "法令→SWRL生成",      color: "#f59e0b", items: ["法令ダッシュ", "条文取込", "要件マッピング", "ルール", "パイプライン", "マトリクス"] },
    { group: "オントロジー",        color: "#6366f1", items: ["FIBOビュー", "マップ", "オント管理", "GraphDB"] },
  ],
  M3: [
    { group: "ダッシュ",            color: "#10b981", items: ["M3 KPI・モニター"] },
    { group: "広告管理",            color: "#0ea5e9", items: ["広告一覧"] },
    { group: "推論実行",            color: "#8b5cf6", items: ["推論コンソール", "推論管理", "検知一覧", "XAI推論パス", "パス可視化"] },
    { group: "対応・是正",          color: "#ef4444", items: ["是正一覧", "アラート", "証跡管理", "デシジョンフロー", "例外承認", "是正措置", "案件管理"] },
    { group: "法令→SWRL生成",      color: "#f59e0b", items: ["法令ダッシュ", "条文取込", "要件マッピング", "ルール", "パイプライン", "マトリクス"] },
    { group: "オントロジー",        color: "#6366f1", items: ["FIBOビュー", "マップ", "オント管理", "GraphDB"] },
  ],
  M4: [
    { group: "ダッシュ",            color: "#10b981", items: ["M4 KPI・モニター"] },
    { group: "取引管理",            color: "#0ea5e9", items: ["取引一覧"] },
    { group: "推論実行",            color: "#8b5cf6", items: ["推論コンソール", "推論管理", "検知一覧", "XAI推論パス", "パス可視化"] },
    { group: "対応・是正",          color: "#ef4444", items: ["是正一覧", "アラート", "証跡管理", "デシジョンフロー", "例外承認", "是正措置", "案件管理"] },
    { group: "法令→SWRL生成",      color: "#f59e0b", items: ["法令ダッシュ", "条文取込", "要件マッピング", "ルール", "パイプライン", "マトリクス"] },
    { group: "オントロジー",        color: "#6366f1", items: ["FIBOビュー", "マップ", "オント管理", "GraphDB"] },
  ],
  B1: [
    { group: "デリバ適合性ダッシュ", color: "#10b981", items: ["KPI・モニター"] },
    { group: "データ取込（B1）",    color: "#0ea5e9", new: true, items: ["OTCデリバ取引一覧", "取込設定", "データ変換"] },
    { group: "対応・是正（B1）",    color: "#ef4444", items: ["是正一覧", "アラート", "証跡管理", "デシジョンフロー概要", "適合性チェック", "通貨OP適合性", "例外承認", "是正措置", "案件管理"] },
    { group: "業務オペ（B1）",      color: "#64748b", items: ["法人顧客一覧", "法人顧客登録", "法人顧客詳細"] },
    { group: "法令→SWRL生成（B1）", color: "#f59e0b", items: ["法令ダッシュ", "条文取込", "要件マッピング", "SWRLルール生成★", "ルール一覧", "パイプライン", "マトリクス"] },
    { group: "オントロジー（B1）",  color: "#6366f1", items: ["FIBOビュー", "マップ", "オント管理", "GraphDB", "OWL差分"] },
  ],
};

const IMPL_MODULES = [
  { id: "M1", label: "適合性原則",      color: "#3b82f6", screens: 39 },
  { id: "M2", label: "説明義務",        color: "#8b5cf6", screens: 25 },
  { id: "M3", label: "広告規制",        color: "#0891b2", screens: 25 },
  { id: "M4", label: "利益相反管理",    color: "#16a34a", screens: 25 },
  { id: "B1", label: "OTCデリバ適合性", color: "#9333ea", screens: 27 },
];

const PLAN_MODULES = [
  { id: "M5", label: "インサイダー取引" },
  { id: "M6", label: "相場操縦規制" },
  { id: "M7", label: "開示規制" },
  { id: "M8", label: "OTCデリバ報告" },
  { id: "B2", label: "先物デリバ特則" },
  { id: "B3", label: "有価証券オプ特則" },
  { id: "B4", label: "外国為替デリバ" },
];

const FLOW_GROUPS = [
  { label: "ダッシュ",    color: "#10b981" },
  { label: "データ取込",  color: "#0ea5e9" },
  { label: "推論実行",    color: "#8b5cf6" },
  { label: "対応・是正",  color: "#ef4444" },
  { label: "法令→SWRL",  color: "#f59e0b" },
  { label: "オントロジー",color: "#6366f1" },
];

function SitemapTab() {
  const [activeModule, setActiveModule] = useState<string>("M1");
  const totalScreens = IMPL_MODULES.reduce((s, m) => s + m.screens, 0) + 3;

  return (
    <div className="space-y-5">
      {/* KPI */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "実装済画面数", value: String(totalScreens), sub: "M1/M2/M3/M4/B1 + 共通3画面" },
          { label: "実装済モジュール", value: String(IMPL_MODULES.length), sub: "M1〜M4 / B1" },
          { label: "計画中モジュール", value: String(PLAN_MODULES.length), sub: "M5〜M8 / B2〜B4" },
        ].map(m => (
          <div key={m.label} className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <div className="text-2xl font-bold text-blue-700">{m.value}</div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">{m.label}</div>
            <div className="text-[10px] text-slate-400">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Common flow pattern */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="text-xs font-bold text-slate-700 mb-3">各モジュール共通画面パターン</div>
        <div className="flex flex-wrap items-center gap-2">
          {FLOW_GROUPS.map((g, i) => (
            <div key={g.label} className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-full text-[11px] font-bold text-white" style={{ backgroundColor: g.color }}>
                {g.label}
              </span>
              {i < FLOW_GROUPS.length - 1 && <span className="text-slate-300 font-bold">→</span>}
            </div>
          ))}
        </div>
        <p className="text-[10px] text-slate-400 mt-2">
          ※ B1は「データ取込」「法令→SWRL」に B1固有画面を追加（OTCデリバ取引・SWRLワークベンチ・法人顧客・適合性チェックシート）
        </p>
      </div>

      {/* Module selector */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="text-xs font-bold text-slate-700">実装済モジュール — 画面グループ詳細</div>
        <div className="flex flex-wrap gap-2">
          {IMPL_MODULES.map(m => (
            <button
              key={m.id}
              onClick={() => setActiveModule(m.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 text-[11px] font-bold transition-all",
                activeModule === m.id ? "text-white" : "bg-white"
              )}
              style={{
                backgroundColor: activeModule === m.id ? m.color : undefined,
                color: activeModule === m.id ? "white" : m.color,
                borderColor: m.color + (activeModule === m.id ? "ff" : "50"),
              }}
            >
              {m.id}
              <span className={cn("text-[9px]", activeModule === m.id ? "opacity-80" : "opacity-60")}>
                {m.screens}画面
              </span>
            </button>
          ))}
        </div>

        {/* Screen groups for selected module */}
        {MODULE_SCREEN_GROUPS[activeModule] && (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {MODULE_SCREEN_GROUPS[activeModule].map(g => (
              <div key={g.group} className="rounded-lg border p-2.5"
                style={{ borderColor: g.color + "30", backgroundColor: g.color + "07" }}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span className="text-[10px] font-bold" style={{ color: g.color }}>{g.group}</span>
                  {g.new && (
                    <span className="text-[8px] font-bold px-1 py-0.5 rounded" style={{ backgroundColor: g.color + "20", color: g.color }}>NEW</span>
                  )}
                  <span className="text-[9px] font-bold text-slate-500 ml-auto">{g.items.length}画面</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {g.items.map(item => (
                    <span key={item} className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: g.color + "15", color: g.color }}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Planned modules */}
        <div className="pt-2 border-t border-slate-100">
          <div className="text-[10px] font-bold text-slate-400 mb-1.5">計画中</div>
          <div className="flex flex-wrap gap-1.5">
            {PLAN_MODULES.map(m => (
              <span key={m.id} className="px-2 py-1 rounded border border-slate-200 text-[10px] font-bold text-slate-500 bg-slate-50">
                {m.id} {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Chapter 2 ──────────────────────────────────────────────────────────────
const MODULES = [
  { id: "M1", name: "適合性原則", vars: 9, iRules: 6, vRules: 10 },
  { id: "M2", name: "説明義務", vars: 9, iRules: 6, vRules: 10 },
  { id: "M3", name: "広告規制", vars: 10, iRules: 5, vRules: 12 },
  { id: "M4", name: "利益相反管理", vars: 10, iRules: 5, vRules: 12 },
  { id: "M5", name: "インサイダー取引", vars: 13, iRules: 5, vRules: 13 },
  { id: "M6", name: "相場操縦規制", vars: 14, iRules: 5, vRules: 13 },
  { id: "M7", name: "開示規制", vars: 13, iRules: 5, vRules: 12 },
  { id: "M8", name: "OTCデリバティブ", vars: 15, iRules: 5, vRules: 13 },
];

const SCREEN_COLS = [
  { s: "S02", label: "ダッシュ" },
  { s: "S03", label: "ランチャー" },
  { s: "S11", label: "顧客KYC" },
  { s: "S12", label: "取引/勧誘" },
  { s: "S13", label: "広告/開示" },
  { s: "S08", label: "判定実行" },
  { s: "S09", label: "アラート" },
  { s: "S10", label: "推論パス" },
  { s: "S04", label: "SWRLルール" },
  { s: "S05", label: "FIBOビューア" },
  { s: "S07", label: "GraphDB" },
  { s: "S14", label: "レポート" },
  { s: "S15", label: "監査ログ" },
  { s: "S17", label: "承認" },
  { s: "S18", label: "開示送信" },
  { s: "S20", label: "ヘルプ条文" },
];

// Matrix: each module row → primary(●) and optional(○) screens
const MATRIX: Record<string, Record<string, "●" | "○" | "">> = {
  M1: { S02: "●", S03: "●", S11: "●", S12: "●", S08: "●", S09: "○", S10: "●", S04: "○", S05: "○", S07: "○", S15: "●", S17: "○", S20: "○" },
  M2: { S02: "●", S03: "●", S11: "●", S12: "●", S08: "●", S09: "●", S10: "●", S04: "○", S05: "○", S14: "●", S15: "●", S17: "○", S20: "○" },
  M3: { S02: "●", S03: "●", S13: "●", S08: "●", S09: "●", S10: "○", S04: "○", S14: "○", S15: "●", S17: "●", S18: "○", S20: "○" },
  M4: { S02: "●", S03: "●", S12: "●", S07: "●", S08: "●", S09: "●", S10: "○", S15: "●", S17: "●", S18: "●", S20: "○" },
  M5: { S02: "●", S03: "●", S04: "●", S12: "●", S08: "●", S09: "○", S10: "●", S07: "○", S14: "●", S15: "●", S20: "○" },
  M6: { S02: "●", S03: "●", S12: "●", S08: "●", S09: "●", S10: "○", S07: "●", S14: "●", S15: "●", S17: "○", S20: "○" },
  M7: { S02: "●", S03: "●", S13: "●", S08: "●", S09: "○", S10: "●", S15: "●", S17: "●", S18: "●", S20: "●" },
  M8: { S02: "●", S03: "●", S12: "●", S08: "●", S09: "●", S10: "●", S14: "●", S15: "●", S17: "○", S18: "●", S20: "○" },
};

const M_FLOWS: Record<string, { step: string; screen: string; desc: string }[]> = {
  M1: [
    { step: "STEP 1", screen: "S11 顧客KYC", desc: "9バンド変数を確認 ageBand / financialAssetBand / riskTolerance / knowledgeLevel ..." },
    { step: "STEP 2", screen: "S12 勧誘記録", desc: "商品ID/リスクグレードとマッチング。顧客リスク許容度と照合" },
    { step: "STEP 3", screen: "S08 判定実行", desc: "SWRL推論 V-01〜V-10。I-Rulesで「高齢口座」「初心者投資家」を確定" },
    { step: "STEP 4", screen: "S10 推論パス", desc: "「不適合」根拠を可視化。バンド変数→I-Rule→V-Rule→第40条マッピング表示" },
    { step: "STEP 5", screen: "S15 監査ログ", desc: "推論経路を永続保存。5年保存・再現可能性確保・当局照会への即応" },
  ],
  M2: [
    { step: "STEP 1", screen: "S11 顧客KYC参照", desc: "knowledgeLevel確認。投資知識レベル（初級/中級/上級）をバンド判定" },
    { step: "STEP 2", screen: "S12 説明記録登録", desc: "契約前書面交付の記録。説明日時・内容・録音/録画リンク登録" },
    { step: "STEP 3", screen: "S08 判定実行", desc: "説明充足性を推論。商品複雑度×顧客知識レベルで説明深度を要求" },
    { step: "STEP 4", screen: "S09 アラート", desc: "不十分な説明を検知。V-09: 低知識×複雑商品 → 追加説明を担当へ通知" },
    { step: "STEP 5", screen: "S14 レポート", desc: "説明実績の月次集計。担当者別・商品別の説明充足率レポート" },
  ],
  M3: [
    { step: "STEP 1", screen: "S13 入稿登録", desc: "広告物・SNS素材を登録。advertisementType / publicationDate を入力" },
    { step: "STEP 2", screen: "S08 判定実行", desc: "5項目を自動チェック。手数料／リスク／実績／禁止表現／免責文言" },
    { step: "STEP 3", screen: "S09 違反一覧", desc: "表示不備を可視化。V-A03/04 表示欠如、V-A02 禁止表現を警告" },
    { step: "STEP 4", screen: "S17 承認フロー", desc: "審査承認フロー。reviewApprovalStatus を Approved に更新" },
    { step: "STEP 5", screen: "S15 監査ログ", desc: "審査証跡を全保存。SNS広告の改ざん検知（V-A06/V-A09対応）" },
  ],
  M4: [
    { step: "STEP 1", screen: "S12 取引登録", desc: "取引種別と当事者登録。transactionType / groupTransactionBenefit" },
    { step: "STEP 2", screen: "S07 関係グラフ", desc: "関連当事者を可視化。グループ会社・デスク並びをグラフで検出" },
    { step: "STEP 3", screen: "S08 判定実行", desc: "相反状況を自動識別。I-M4-01: 自己取引/グループ取引/情報優位を判定" },
    { step: "STEP 4", screen: "S17 承認", desc: "緩和措置を承認。情報遮断/顧客開示/同意取得を実施記録" },
    { step: "STEP 5", screen: "S15 監査ログ", desc: "5年保存・改ざん防止。V-M4-10 記録保存不備 ／ V-M4-12 IPO配分監査" },
  ],
  M5: [
    { step: "STEP 1", screen: "S04 制限銘柄リスト", desc: "関係者リスト・銘柄登録。会社関係者／重要事実／ブラックアウト期間設定" },
    { step: "STEP 2", screen: "S12 注文登録", desc: "関係者取引を記録。社内リスクエンジンの pre-trade チェック連携" },
    { step: "STEP 3", screen: "S08 判定実行", desc: "13 V-Rules を一括推論。公表前／ブラックアウト／親族名義／Tipping検知" },
    { step: "STEP 4", screen: "S10 推論パス", desc: "人物・情報・取引をグラフで関連可視化。情報伝達経路を辿る" },
    { step: "STEP 5", screen: "S14 SAR報告", desc: "SESC向け疑義取引報告。推論経路を添付、社内取引フラグ・検証画面" },
  ],
  M6: [
    { step: "STEP 1", screen: "S12 約定DB取込", desc: "post-trade バッチ。自社約定DB・リスクエンジン・取引所通知" },
    { step: "STEP 2", screen: "S08 バッチ推論", desc: "SWRL×ML でパターン検出。スプーフ／見せ玉／レイヤリング／引値操作" },
    { step: "STEP 3", screen: "S09 EOBレポート", desc: "翼朝疑義取引レビュー。重大度スコア、コンプラ担当が調査" },
    { step: "STEP 4", screen: "S07 GraphDB", desc: "取引履歴ネット。同一顧客・関連口座・クロス取引を可視化" },
    { step: "STEP 5", screen: "S14 内部エスカレ", desc: "部長承認後 → SESC。取引審査請求・推論経路を添付" },
  ],
  M7: [
    { step: "STEP 1", screen: "S13 期限管理", desc: "提出期限カレンダー。documentType / filing Deadline を自動算出" },
    { step: "STEP 2", screen: "S17 承認フロー", desc: "CEO/CFO 承認チェック。approvalStatus 必須・承認欠缺ならブロック" },
    { step: "STEP 3", screen: "S08 判定実行", desc: "12 V-Rules 検証。提出遅延／虚偽記載／大量保有報告5%閾値" },
    { step: "STEP 4", screen: "S13 修正・提出", desc: "NG なら戻り・OK なら EDINET。不備項目を赤ハイライト、API 連携で受付番号取得" },
    { step: "STEP 5", screen: "S10→S15", desc: "推論パス・5年縦覧。第25条対応・訂正報告書履歴・未記載検出根拠" },
  ],
  M8: [
    { step: "STEP 1", screen: "S12 約定登録", desc: "OTC 取引データ取込。derivativeType / LEI" },
    { step: "STEP 2", screen: "S08 適格判定", desc: "清算集中要否を推論。I-O01: CCP 清算義務" },
    { step: "STEP 3", screen: "S09 SLAアラート", desc: "T+1 期限違反を検知。変動証拠金決済・TR 報告" },
    { step: "STEP 4", screen: "S18 TR送信", desc: "OK: TR へ T+1 自動送信。第156条の64対応" },
    { step: "STEP 5", screen: "S10→S14", desc: "推論パス・月次集計。ヘッジ会計（企業会計基準）" },
  ],
};

const MODULE_COLORS = [
  "#3b82f6", "#8b5cf6", "#0891b2", "#16a34a",
  "#f59e0b", "#ef4444", "#6366f1", "#14b8a6",
];

function MappingTab() {
  const [activeModule, setActiveModule] = useState("M1");

  return (
    <div className="space-y-6">
      {/* 2-1: Matrix */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
          <div className="font-bold text-sm text-slate-800">2-1 ／ 8領域 × 対応画面 マトリクス</div>
          <div className="text-xs text-slate-500 mt-0.5">● 主導線（必須）　○ 関連（任意呼び出し）</div>
        </div>
        <div className="overflow-x-auto">
          <table className="text-[10px] min-w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="sticky left-0 bg-slate-50 px-3 py-2 text-left font-semibold text-slate-600 min-w-[130px] border-r border-slate-200">
                  モジュール
                </th>
                {SCREEN_COLS.map((col) => (
                  <th key={col.s} className="px-1.5 py-2 text-center font-semibold text-slate-600 min-w-[52px]">
                    <div className="text-[9px] font-mono text-blue-600">{col.s}</div>
                    <div className="text-[8px] text-slate-500 leading-tight">{col.label}</div>
                  </th>
                ))}
                <th className="px-2 py-2 text-center font-semibold text-slate-600 min-w-[40px]">画面数</th>
              </tr>
            </thead>
            <tbody>
              {MODULES.map((m, mi) => {
                const row = MATRIX[m.id] ?? {};
                const count = Object.values(row).filter((v) => v !== "").length;
                return (
                  <tr key={m.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="sticky left-0 bg-white hover:bg-slate-50 px-3 py-2 border-r border-slate-200">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center text-white font-bold text-[9px] flex-shrink-0"
                          style={{ backgroundColor: MODULE_COLORS[mi] }}
                        >
                          {m.id.replace("M", "")}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-700">{m.id}</div>
                          <div className="text-slate-500">{m.name}</div>
                        </div>
                      </div>
                    </td>
                    {SCREEN_COLS.map((col) => {
                      const v = row[col.s] ?? "";
                      return (
                        <td key={col.s} className="text-center py-2">
                          {v === "●" ? (
                            <span className="text-blue-600 font-bold text-sm">●</span>
                          ) : v === "○" ? (
                            <span className="text-slate-400 text-sm">○</span>
                          ) : null}
                        </td>
                      );
                    })}
                    <td className="text-center py-2">
                      <span className="font-bold text-slate-700">{count}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 bg-blue-50 border-t border-blue-100 text-xs text-blue-700">
          💡 S02 統合ダッシュ・S03 ランチャー・S08 判定実行 はすべての領域で共通必須遷移
        </div>
      </div>

      {/* 2-2 / 2-3: Flow per module */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            <div className="font-bold text-sm text-slate-800">2-2 / 2-3 ／ 8領域別 画面動線（5ステップ）</div>
            <div className="text-xs text-slate-500 mt-0.5">モジュールを選択してフローを確認</div>
          </div>
          <div className="flex gap-1 flex-wrap justify-end max-w-[400px]">
            {MODULES.map((m, mi) => (
              <button
                key={m.id}
                onClick={() => setActiveModule(m.id)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all",
                  activeModule === m.id ? "text-white border-transparent" : "text-slate-500 border-slate-200 hover:border-slate-300"
                )}
                style={activeModule === m.id ? { backgroundColor: MODULE_COLORS[mi] } : {}}
              >
                {m.id}
              </button>
            ))}
          </div>
        </div>
        {MODULES.map((m, mi) => {
          if (m.id !== activeModule) return null;
          const flows = M_FLOWS[m.id] ?? [];
          return (
            <div key={m.id} className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: MODULE_COLORS[mi] }}
                >
                  {m.id.replace("M", "")}
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-800">
                    {m.id} {m.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {m.vars} vars / {m.iRules} I-Rules / {m.vRules} V-Rules = {m.iRules + m.vRules} ルール
                  </div>
                </div>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {flows.map((fl, fi) => (
                  <div key={fi} className="flex items-center gap-2 flex-shrink-0">
                    <div
                      className="rounded-lg border-2 p-3 min-w-[150px] max-w-[170px]"
                      style={{ borderColor: MODULE_COLORS[mi] + "40", backgroundColor: MODULE_COLORS[mi] + "0a" }}
                    >
                      <div className="text-[9px] font-bold uppercase tracking-wide mb-0.5" style={{ color: MODULE_COLORS[mi] }}>
                        {fl.step}
                      </div>
                      <div className="text-[11px] font-bold text-slate-800 mb-1 leading-tight">{fl.screen}</div>
                      <div className="text-[10px] text-slate-600 leading-relaxed">{fl.desc}</div>
                    </div>
                    {fi < flows.length - 1 && (
                      <div className="text-slate-300 text-lg flex-shrink-0">→</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2-4: Persona scenarios */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
          <div className="font-bold text-sm text-slate-800">2-4 ／ 業務シナリオ動線 — 5ペルソナ</div>
        </div>
        <div className="p-4 grid grid-cols-1 gap-3">
          {[
            {
              persona: "田中さん（75歳・年金生活者）",
              role: "高齢顧客",
              module: "M1",
              color: "#3b82f6",
              flow: "S11 KYC取得 → ageBand:Elderly確定 → S12 HighRisk商品提案 → S08 V-05発火 → S09 アラート → 勧誘ブロック",
            },
            {
              persona: "山田CF部長",
              role: "コンプライアンス責任者",
              module: "M3/M7",
              color: "#0891b2",
              flow: "S13 広告原稿入稿 → S08 V-M3-01審査未承認警告 → S17 承認フロー → 4-eyes承認 → S15 証跡保存",
            },
            {
              persona: "鈴木トレーダー（内部関係者）",
              role: "取引担当",
              module: "M5",
              color: "#f59e0b",
              flow: "S04 ブラックアウト設定 → S12 注文発注 → S08 V-I01公表前取引検知 → 即時停止 → S14 SAR自動起票",
            },
            {
              persona: "Smith社（外資系顧客）",
              role: "OTC取引先",
              module: "M8",
              color: "#14b8a6",
              flow: "S12 OTC約定登録 → S08 CCP清算要否判定 → S09 T+1アラート → S18 TR自動送信 → S14 月次レポート",
            },
            {
              persona: "伊藤IR部長",
              role: "開示担当",
              module: "M7",
              color: "#6366f1",
              flow: "S13 有報期限管理 → S17 CEO/CFO承認 → S08 V-D01提出遅延チェック → EDINET API提出 → S10 推論パス保存",
            },
          ].map((sc, i) => (
            <div key={i} className="flex gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50">
              <div className="flex-shrink-0">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: sc.color }}
                >
                  P{i + 1}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-slate-800">{sc.persona}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold text-white" style={{ backgroundColor: sc.color }}>
                    {sc.module}
                  </span>
                  <span className="text-[9px] text-slate-400">{sc.role}</span>
                </div>
                <div className="text-[11px] text-slate-600 leading-relaxed font-mono bg-white rounded border border-slate-100 px-2 py-1">
                  {sc.flow}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Chapter 3 ──────────────────────────────────────────────────────────────
const STAGES = [
  {
    id: "S1",
    name: "INGEST",
    label: "条文インジェスト",
    color: "#3b82f6",
    desc: "e-Gov 法令API から金商法本文＋政令府令の XML を取得。日次クロール＋ハッシュ差分で改正条文のみ次段に流す。",
    detail: [
      "一次ソース: e-Gov 法令API（公式機械可読XML）",
      "改正検知: 日次クロール + ハッシュ差分",
      "副ソース: 金融庁RSS（パブコメ・監督指針改正）/ JPX自主規制",
      "格納: LegalArticleインスタンスとして GraphDB に保存",
      "永続URI: fsa-law:fiea-art40-v20240601",
    ],
  },
  {
    id: "S2",
    name: "LEGAL-NLP",
    label: "NLP / LLM 意味抽出",
    color: "#8b5cf6",
    desc: "純LLM単独は信頼性不足 → 3層ハイブリッドで精度・再現性・監査性を担保。",
    detail: [
      "a. ルールベース前処理（Regex）: 条・項・号への分割、規範表現の先行検出",
      "b. LLM構造抽出（GPT-4 / Claude）: Few-shot prompting で IR JSON 生成",
      "c. Symbolic Validator: IR JSON スキーマ検証 / needs_review フラグ付与",
      "精度: Stage 2 構造抽出 60〜90%（既往研究） — 必ず Stage 4 人手レビュー",
    ],
  },
  {
    id: "S3",
    name: "FIBO + SWRL",
    label: "FIBOマッピング & SWRL生成",
    color: "#0891b2",
    desc: "IR述語 → 既存FIBOクラスに自動照合。3段階のフォールバック戦略。",
    detail: [
      "① 完全一致: Customer → fbc-pas-caa:CustomerAccountHolder",
      "② 意味類似: Embedding cosine (SolicitationAct → 0.87)",
      "③ 未マッチ: fsa: 新規 + 人手承認",
      "スループット: 条文1条 3〜5秒、1日改正分（〜20条）2分以内",
    ],
  },
  {
    id: "S4",
    name: "GOVERNANCE",
    label: "人手レビュー & 統合管理",
    color: "#16a34a",
    desc: "自動生成 ≠ 自動承認 ― Git-like ルールガバナンス + 三者承認ワークフローで安全担保。",
    detail: [
      "① Rule Sandbox: 過去24ヶ月 dry-run（誤検知率 2.1% / 見逃し率 0.3%）",
      "② Diff View: 既存V-01との SWRL 差分",
      "③ Approval Queue: 三者承認（コンプラ責任者 + 顧問弁護士 + データサイエンス）",
      "④ Rule Registry: Git管理、semver v1.2.3、YAML フロントマター",
    ],
  },
  {
    id: "S5",
    name: "EXECUTION",
    label: "実行エンジン配信",
    color: "#f59e0b",
    desc: "Pellet（設計時DL検証）× Drools（本番数千万件/日）の役割分担。",
    detail: [
      "Pellet: OWL DL 推論、設計時 DL 整合検証、少量データ精密判定",
      "Drools: 高速プロダクション、数千万件/日スループット、SWRL→DRL 自動変換",
      "PMML/ML統合: AIスコア+ルール ハイブリッド判定",
      "★ swrlapi-drools-engine: Stanford Protégé公式・Maven Central・BSD 2-clause",
    ],
  },
];

function PipelineTab() {
  const [activeStage, setActiveStage] = useState("S1");

  return (
    <div className="space-y-6">
      {/* Pipeline overview */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="text-sm font-bold text-slate-800 mb-4">3-1 ／ 5ステージ・パイプライン全体像</div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {STAGES.map((st, i) => (
            <div key={st.id} className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setActiveStage(st.id)}
                className={cn(
                  "rounded-xl border-2 p-3 min-w-[130px] text-left transition-all",
                  activeStage === st.id ? "shadow-md" : "opacity-70 hover:opacity-90"
                )}
                style={{
                  borderColor: st.color,
                  backgroundColor: activeStage === st.id ? st.color + "15" : "white",
                }}
              >
                <div className="text-[9px] font-bold uppercase tracking-wide mb-1" style={{ color: st.color }}>
                  {st.id} · {st.name}
                </div>
                <div className="text-[11px] font-bold text-slate-800 leading-tight mb-1.5">{st.label}</div>
                <div className="text-[10px] text-slate-500 leading-relaxed">{st.desc.slice(0, 60)}...</div>
              </button>
              {i < STAGES.length - 1 && <div className="text-slate-300 text-xl flex-shrink-0">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Active stage detail */}
      {STAGES.map((st) => {
        if (st.id !== activeStage) return null;
        return (
          <div key={st.id} className="bg-white rounded-xl border-2 overflow-hidden" style={{ borderColor: st.color + "40" }}>
            <div className="px-4 py-3 flex items-center gap-3" style={{ backgroundColor: st.color + "12" }}>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                style={{ backgroundColor: st.color }}
              >
                {st.id}
              </div>
              <div>
                <div className="font-bold text-slate-800">{st.name} — {st.label}</div>
                <div className="text-xs text-slate-600">{st.desc}</div>
              </div>
            </div>
            <div className="p-4">
              <ul className="space-y-2">
                {st.detail.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold mt-0.5"
                      style={{ backgroundColor: st.color }}>
                      {i + 1}
                    </span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}

      {/* Feedback loop */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="text-sm font-bold text-slate-800 mb-3">フィードバックループ ／ 横断機能</div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { num: "①", title: "法令版数トレース", desc: "違反→条文URI→改正履歴を1クリック遡及" },
            { num: "②", title: "Sandbox dry-run", desc: "過去24ヶ月で誤検知率・見逃し率を自動算出" },
            { num: "③", title: "三者承認ワークフロー", desc: "コンプラ責任者 + 顧問弁護士 + データサイエンス" },
            { num: "④", title: "Pellet × Drools 二刀流", desc: "設計時DL検証 / 本番数千万件/日スループット" },
          ].map((fb) => (
            <div key={fb.num} className="flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                {fb.num}
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">{fb.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">{fb.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Phase 5 roadmap */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="text-sm font-bold text-slate-800 mb-1">3-4 ／ Phase 5 実装ロードマップ ／ 10ヶ月</div>
        <div className="text-xs text-slate-500 mb-4">最終ゴール: 改正 → 48時間以内にレビュー待ちキューへ</div>
        <div className="space-y-2">
          {[
            { phase: "5a (2M)", title: "基盤接続", desc: "Stage 1 + Stage 5 (Drools). e-Gov API接続、既存SWRLをDroolsでも実行可能に", months: 2, offset: 0 },
            { phase: "5b (3M)", title: "NLP PoC", desc: "Stage 2+3: LLMパイプライン PoC。適合性原則 1領域で条文→SWRL生成→人手レビュー", months: 3, offset: 2 },
            { phase: "5c (2M)", title: "ガバナンス", desc: "Stage 4: Gitバックエンド、承認ワークフロー、SWRL Diffビューア、Sandbox dry-run", months: 2, offset: 5 },
            { phase: "5d (3M)", title: "全展開", desc: "8領域全展開 + 本番運用。全領域でルール自動生成、改正→48h以内にレビュー待ちキュー投入", months: 3, offset: 7 },
          ].map((ph, i) => {
            const phColors = ["#3b82f6", "#8b5cf6", "#16a34a", "#f59e0b"];
            return (
              <div key={i} className="flex gap-3 items-start p-3 rounded-lg border border-slate-100 bg-slate-50">
                <div
                  className="flex-shrink-0 px-2 py-1 rounded text-white text-[10px] font-bold"
                  style={{ backgroundColor: phColors[i] }}
                >
                  Phase {ph.phase}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-semibold text-slate-800">{ph.title}</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">{ph.desc}</div>
                </div>
                <div className="flex gap-0.5 flex-shrink-0 mt-1">
                  {Array.from({ length: 10 }).map((_, mi) => (
                    <div
                      key={mi}
                      className="w-3.5 h-3.5 rounded-sm"
                      style={{
                        backgroundColor:
                          mi >= ph.offset && mi < ph.offset + ph.months
                            ? phColors[i]
                            : "#e2e8f0",
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className="font-mono">M{i + 1}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Chapter 4 ──────────────────────────────────────────────────────────────
const MODULE_DETAILS = [
  {
    id: "M1",
    name: "適合性原則",
    article: "第40条／40条の2／37条の3／府令117条",
    vars: "9 vars / 6 I-Rules / 10 V-Rules = 16 ルール",
    inputDesc: "顧客マスタ（生年月日・年収・職業）+ 商品マスタ（格付・複雑性・流動性）+ 勧誘記録",
    bandVars: "ageBand, financialAssetBand, knowledgeLevel, experienceBand, experienceCategory, riskToleranceBand, investmentObjective, liquidityNeed, investmentHorizon",
    iRules: [
      { id: "I-M1-01", desc: "高齢口座保有者: ageBand≥75 → :Elderly" },
      { id: "I-M1-02", desc: "低資産口座保有者: assetBand=Low → :LowAsset" },
      { id: "I-M1-03", desc: "未経験口座保有者: expCategory=None → :Novice" },
      { id: "I-M1-04", desc: "元本保全重視: objective=Preserve → :Conservative" },
      { id: "I-M1-05", desc: "高リスク商品: riskGrade≥4 → :HighRisk" },
      { id: "I-M1-06", desc: "複雑性高商品: complexity=High → :Complex" },
    ],
    topVRule: "V-05 高齢×低資産×最高リスク（最重大）",
    flow: "S11 KYC → S12 勧誘記録 → S08 判定実行 → S10 推論パス → S15 監査ログ",
    autoAction: "ActionBlockSolicitation（勧誘ブロック）/ ActionRequireManagerApproval（上長承認）/ ComplianceAlert",
  },
  {
    id: "M2",
    name: "説明義務",
    article: "第37条の3／40条の2／府令117条",
    vars: "9 vars / 6 I-Rules / 10 V-Rules = 16 ルール",
    inputDesc: "契約前書面ログ（交付日時・受領印）+ 説明録音/録画 + 知識テスト結果",
    bandVars: "knowledgeLevel, productComplexity, explanationDelivered, explanationDepth, documentReceived, recordingExists, comprehensionScore, elderlyAdditionalCheck, cooldownObserved",
    iRules: [
      { id: "I-E01", desc: "説明要求レベル算出: complexity × knowledge → 1〜5" },
      { id: "I-E02", desc: "説明記録の完全性: 録音 + 書面 + 受領印" },
      { id: "I-E03", desc: "高齢顧客追加義務: 府令117 → +熟慮期間" },
      { id: "I-E04", desc: "理解度確認: comprehensionScore≥70%" },
      { id: "I-E05", desc: "熟慮期間チェック: 説明日 + N日 ≤ 約定日" },
      { id: "I-E06", desc: "複雑商品判定: 構造化/デリバ → :Complex" },
    ],
    topVRule: "V-08 説明記録なし勧誘 / V-09 低知識×複雑商品",
    flow: "S11 KYC参照 → S12 説明記録登録 → S08 充足性判定 → S09 追加説明要求 → S14 月次レポート",
    autoAction: "ActionBlockOrder（約定ブロック）/ ActionRequireResexplain（再説明要求）/ CoolingPeriodExtend",
  },
  {
    id: "M3",
    name: "広告規制",
    article: "第37条／38条／府令70〜73条",
    vars: "10 vars / 5 I-Rules / 12 V-Rules = 17 ルール",
    inputDesc: "広告原稿（PDF/HTML/動画/SNS）+ SNS投稿 + 審査履歴",
    bandVars: "advertisementType, feeDisplayCompleteness, riskDisplayCompleteness, prohibitedExprFlag, reviewApprovalStatus, performanceClaim, pastPerfDisclaimer, targetAudienceFlag, publicationDate, reviewDate",
    iRules: [
      { id: "I-M3-01", desc: "表示完全性判定: 手数料/リスク/実績の充足度" },
      { id: "I-M3-02", desc: "禁止表現の検出: 断定/誤解/将来予測の保証" },
      { id: "I-M3-03", desc: "審査ステータス: 未承認/承認/差戻し" },
      { id: "I-M3-04", desc: "チェリーピッキング: 過去実績の選択的開示" },
      { id: "I-M3-05", desc: "電子広告視認性: フォントサイズ・表示時間" },
    ],
    topVRule: "V-M3-01 審査未承認での公開 / V-M3-12 チェリーピッキング検知",
    flow: "S13 入稿登録 → S08 自動抽出+判定 → S09 表示不備表示 → S17 承認フロー → S15 審査証跡保存",
    autoAction: "ActionBlockPublication（公開ブロック）/ ActionTakedownNotice（削除依頼）/ ActionRequireReReview",
  },
  {
    id: "M4",
    name: "利益相反管理",
    article: "第36条の2／40条／金融機関向GL",
    vars: "10 vars / 5 I-Rules / 12 V-Rules = 17 ルール",
    inputDesc: "取引データ（当事者・種別・規模）+ 組織・グループ図 + 情報アクセスログ",
    bandVars: "transactionType, infoBarrierInPlace, conflictDisclosed, customerConsent, mitigationMeasure, dealingDeskSeparation, insideInfoAccess, groupTxBenefit, conflictIdentDate, disclosureDate",
    iRules: [
      { id: "I-M4-01", desc: "相反状況の識別: 自己取引/グループ/情報優位" },
      { id: "I-M4-02", desc: "情報遮断要否: 部門間アクセス権分離" },
      { id: "I-M4-03", desc: "開示義務発生: 顧客への開示要否判定" },
      { id: "I-M4-04", desc: "同意要否判定: 重大相反 → 事前同意要" },
      { id: "I-M4-05", desc: "グループ取引優遇: 関連会社への配分偏重" },
    ],
    topVRule: "V-M4-06 チャイニーズウォール違反（最重大）",
    flow: "S12 取引登録 → S07 関係性グラフ → S08 相反判定 → S17 ウォール設定 → S09 同意・開示 → S15 5年保存",
    autoAction: "ActionEstablishWall（情報遮断）/ ActionRequireConsent（顧客同意）/ ActionDisclosureSend（開示書面）",
  },
  {
    id: "M5",
    name: "インサイダー取引",
    article: "第166条／167条／167条の2",
    vars: "13 vars / 5 I-Rules / 13 V-Rules = 18 ルール",
    inputDesc: "人事・関係者DB（役職・在籍・親族）+ 発注ストリーム + 重要事実カレンダー",
    bandVars: "insiderStatus, mnpiAccessDate, publicDisclosureDate, tradeDate, restrictedListStatus, preApprovalObtained, scheduledTradingPlan, informationSourcePath, counterpartyRelation, tradingPurpose, orderTiming, volumeAbnormalityFlag, tradingPermission",
    iRules: [
      { id: "I-I01", desc: "インサイダー該当判定: 役職・在籍・親族関係から" },
      { id: "I-I02", desc: "重要事実の保有: MNPI < trade < public" },
      { id: "I-I03", desc: "ブラックアウト期間: 事前承認なしの自社株" },
      { id: "I-I04", desc: "取引計画の適格: 10b5-1相当の安全圏" },
      { id: "I-I05", desc: "Tipping発生判定: 情報伝達経路の検出" },
    ],
    topVRule: "V-I01 公表前取引（最重大）/ V-I05 Tipping違反",
    flow: "S04 制限銘柄設定 → S12 注文監視 → S08 3軸照合（人×情報×取引）→ 即時ブロック → S10 推論パス → S14 SAR報告",
    autoAction: "ActionBlockOrder（注文物理停止）/ ActionFreezeAccount（口座一時凍結）/ ActionFileSAR（SAR自動起票）",
  },
  {
    id: "M6",
    name: "相場操縦規制",
    article: "第159条／160条／161条の2",
    vars: "14 vars / 5 I-Rules / 13 V-Rules = 18 ルール",
    inputDesc: "自社約定DB（バッチ EOD）+ リスクエンジン（Fidessa/Murex pre-trade）+ 取引所注意喚起通知",
    bandVars: "orderType, cancelRatio, orderBookDepth, volumeToMarketRatio, priceMoveBeforeTrade, orderPatternAnomaly, shortSaleNakedFlag, crossingTradeFlag, rumorSourceFlag, counterpartyRelation, tradingFrequency, shortPositionFlag, bidAskSpreadImpact, priceAtClose",
    iRules: [
      { id: "I-M01", desc: "スプーフィング検知: 高取消率 ∧ 実取引なし" },
      { id: "I-M02", desc: "見せ玉判定: ウォッシュセール" },
      { id: "I-M03", desc: "レイヤリング判定: 複数層の板操作" },
      { id: "I-M04", desc: "引値操作疑義: 終値前の大量注文" },
      { id: "I-M05", desc: "風説の流布主体: SNS+取引の組み合わせ" },
    ],
    topVRule: "V-M01 スプーフィング（最重大）/ V-M03 レイヤリング",
    flow: "S12 約定DB取込 → S08 SWRL+MLバッチ → S09 EOBレポートレビュー → S07 取引履歴リプレイ → S14 内部エスカレ",
    autoAction: "ActionFlagAccount（口座フラグ）/ ActionTradeHistorySnapshot（約定スナップ）/ ActionEscalateInternal（コンプラ部長へ）",
  },
  {
    id: "M7",
    name: "開示規制",
    article: "第24条／24条の4の7／27条の3〜",
    vars: "13 vars / 5 I-Rules / 12 V-Rules = 17 ルール",
    inputDesc: "提出書類（有価証券報告書等）+ 承認フロー記録 + EDINET提出履歴",
    bandVars: "documentType, filingDeadline, approvalStatus, ceoSignature, cfoSignature, disclosureScope, materialityFlag, amendmentRequired, largeShareholdingThreshold, reportingDelay, misstatementFlag, electronicFilingStatus, documentVersion",
    iRules: [
      { id: "I-D01", desc: "提出期限算出: documentType → deadline 自動計算" },
      { id: "I-D02", desc: "承認完全性: CEO/CFO 両署名確認" },
      { id: "I-D03", desc: "重要性判定: materialityFlag 評価" },
      { id: "I-D04", desc: "訂正要否: 重大な誤記・漏れ検出" },
      { id: "I-D05", desc: "大量保有報告: 5%閾値判定" },
    ],
    topVRule: "V-D01 提出遅延（最重大）/ V-D05 CEO/CFO承認欠缺",
    flow: "S13 期限管理 → S17 CEO/CFO承認 → S08 V-Rules検証 → S13 EDINET提出 → S10 推論パス → S15 5年縦覧",
    autoAction: "ActionBlockFiling（提出ブロック）/ ActionRequireAmendment（訂正要求）/ ActionFlagLargeShareholder（大量保有通知）",
  },
  {
    id: "M8",
    name: "OTCデリバティブ規制",
    article: "第156条の24／62／64 ／ISDA対応",
    vars: "15 vars / 5 I-Rules / 13 V-Rules = 18 ルール",
    inputDesc: "OTC約定データ（derivativeType・LEI）+ 証拠金管理情報 + TR報告履歴",
    bandVars: "derivativeType, counterpartyLEI, centralClearingEligible, notionalAmount, collateralPosted, variationMarginPaid, tradeRepositoryStatus, reportingDeadline, hedgeAccountingFlag, masterAgreementType, closeOutNettingStatus, initialMarginFlag, valuationMethod, tradeConfirmationDate, reportingJurisdiction",
    iRules: [
      { id: "I-O01", desc: "CCP清算義務判定: derivativeType × counterparty" },
      { id: "I-O02", desc: "証拠金要件: IM/VM 計算・収受確認" },
      { id: "I-O03", desc: "TR報告期限: T+1 タイムスタンプ検証" },
      { id: "I-O04", desc: "ヘッジ会計適格: IAS39/IFRS9 基準照合" },
      { id: "I-O05", desc: "ネッティング効果: ISDA MA × 法域要件" },
    ],
    topVRule: "V-O01 TR報告遅延（最重大）/ V-O05 清算集中義務違反",
    flow: "S12 OTC約定登録 → S08 CCP清算要否判定 → S09 T+1 SLAアラート → S18 TR自動送信 → S10 推論パス → S14 月次集計",
    autoAction: "ActionBlockTrade（取引ブロック）/ ActionTriggerCCP（CCP清算指示）/ ActionFileTR（TR自動送信）",
  },
];

function DetailTab() {
  const [activeM, setActiveM] = useState("M1");

  return (
    <div className="space-y-4">
      {/* Module selector */}
      <div className="grid grid-cols-4 gap-2">
        {MODULES.map((m, i) => (
          <button
            key={m.id}
            onClick={() => setActiveM(m.id)}
            className={cn(
              "rounded-lg p-3 text-left border-2 transition-all",
              activeM === m.id ? "text-white" : "bg-white border-slate-100 hover:border-slate-200"
            )}
            style={activeM === m.id ? { backgroundColor: MODULE_COLORS[i], borderColor: MODULE_COLORS[i] } : {}}
          >
            <div className="font-bold text-sm">{m.id}</div>
            <div className={cn("text-[11px] leading-tight mt-0.5", activeM === m.id ? "text-white/80" : "text-slate-500")}>
              {m.name}
            </div>
          </button>
        ))}
      </div>

      {/* Module detail */}
      {MODULE_DETAILS.map((md, mi) => {
        if (md.id !== activeM) return null;
        return (
          <div key={md.id} className="space-y-4">
            {/* Header */}
            <div
              className="rounded-xl p-4 text-white"
              style={{ background: `linear-gradient(135deg, ${MODULE_COLORS[mi]}, ${MODULE_COLORS[mi]}cc)` }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold text-lg">
                  {md.id.replace("M", "")}
                </div>
                <div>
                  <div className="font-bold text-lg">{md.id} {md.name}</div>
                  <div className="text-white/80 text-xs">{md.article}</div>
                </div>
                <div className="ml-auto text-right">
                  <div className="text-white/70 text-xs">{md.vars}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Input layer */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs font-bold text-slate-700 mb-2">INPUT LAYER ／ 入力層</div>
                <div className="text-xs text-slate-600 mb-3">{md.inputDesc}</div>
                <div className="text-[10px] font-semibold text-slate-500 mb-1.5">バンド変数</div>
                <div className="flex flex-wrap gap-1">
                  {md.bandVars.split(", ").map((v) => (
                    <span
                      key={v}
                      className="px-1.5 py-0.5 rounded text-[9px] font-mono border"
                      style={{ borderColor: MODULE_COLORS[mi] + "40", backgroundColor: MODULE_COLORS[mi] + "0a", color: MODULE_COLORS[mi] }}
                    >
                      {v.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* I-Rules */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="text-xs font-bold text-slate-700 mb-2">I-RULES ／ 中間推論</div>
                <div className="space-y-1.5">
                  {md.iRules.map((r) => (
                    <div key={r.id} className="flex gap-2 items-start">
                      <span
                        className="flex-shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold text-white"
                        style={{ backgroundColor: MODULE_COLORS[mi] }}
                      >
                        {r.id}
                      </span>
                      <span className="text-[11px] text-slate-600">{r.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top V-Rule */}
            <div
              className="rounded-xl border-2 p-3 flex items-center gap-3"
              style={{ borderColor: MODULE_COLORS[mi] + "60", backgroundColor: MODULE_COLORS[mi] + "08" }}
            >
              <div
                className="flex-shrink-0 px-2 py-1 rounded text-white text-[10px] font-bold"
                style={{ backgroundColor: MODULE_COLORS[mi] }}
              >
                ★ 最重大 V-Rule
              </div>
              <div className="text-sm font-semibold text-slate-800">{md.topVRule}</div>
            </div>

            {/* Screen flow */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-bold text-slate-700 mb-3">SCREEN FLOW ／ 業務画面遷移</div>
              <div className="font-mono text-xs text-slate-700 bg-slate-50 rounded-lg px-4 py-2.5 border border-slate-100 leading-relaxed">
                {md.flow}
              </div>
              <div className="mt-3">
                <div className="text-[10px] font-semibold text-slate-500 mb-1.5">AUTO ACTION ／ 自動アクション</div>
                <div className="flex flex-wrap gap-1.5">
                  {md.autoAction.split("/ ").map((ac) => (
                    <span
                      key={ac}
                      className="px-2 py-0.5 rounded-full text-[10px] font-medium border"
                      style={{ borderColor: MODULE_COLORS[mi] + "50", backgroundColor: MODULE_COLORS[mi] + "0d", color: MODULE_COLORS[mi] }}
                    >
                      {ac.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Chapter 5 ──────────────────────────────────────────────────────────────
const UI_MOCKUPS = [
  {
    id: "5-1",
    screen: "S02",
    title: "統合ダッシュボード",
    desc: "8パイプライン監視ハブ。M1〜M8の稼働状況・最新違反・KPIサマリを1画面で俯瞰。",
    layout: [
      { zone: "ヘッダー", content: "稼働M数 (8/8) / 本日違反件数 / SLAアラート件数 / 直近改正日" },
      { zone: "左パネル", content: "M1〜M8 パイプライン状態カード（緑/黄/赤）" },
      { zone: "中央", content: "違反件数時系列チャート（30日）+ 領域別ヒートマップ" },
      { zone: "右パネル", content: "重大違反トップ5リスト / 推論パスへのリンク" },
      { zone: "フッター", content: "直近推論時刻 / Neo4j接続状態 / SWRL版数" },
    ],
  },
  {
    id: "5-2",
    screen: "S02-D",
    title: "8規制パイプライン詳細",
    desc: "S02 から各パイプラインへのドリルダウン。M1〜M8 別の推論実行ログと誤検知率・見逃し率。",
    layout: [
      { zone: "上段", content: "モジュール選択タブ M1〜M8 + 集計期間セレクタ" },
      { zone: "中段左", content: "I-Rules / V-Rules 発火回数棒グラフ" },
      { zone: "中段右", content: "精度指標: 誤検知率・見逃し率・推論時間" },
      { zone: "下段", content: "推論ログテーブル（顧客ID / V-Rule / severity / 日時）" },
    ],
  },
  {
    id: "5-3",
    screen: "S08",
    title: "判定実行コンソール",
    desc: "単発・一括でSWRL推論を起動。0.3秒以内に結果返却。I-Rules→V-Rules の発火順を表示。",
    layout: [
      { zone: "上部", content: "モード選択: 単発 / 一括バッチ / M番号フィルタ" },
      { zone: "入力フォーム", content: "顧客ID・商品ID・勧誘媒体・担当者ID（自動補完）" },
      { zone: "結果エリア", content: "OK/NG 判定バッジ + 発火したI-Rule/V-Rule リスト + severity" },
      { zone: "右サイドバー", content: "推論パスプレビュー → S10 リンク / 条文URI表示" },
    ],
  },
  {
    id: "5-4",
    screen: "S09",
    title: "アラート一覧",
    desc: "V-Rule別の違反一覧。severity(Critical/High/Medium)・モジュール・日時でソート・フィルタ。",
    layout: [
      { zone: "フィルタバー", content: "モジュール / severity / 期間 / 担当者 / 対応状況" },
      { zone: "テーブル", content: "案件ID / 顧客名 / V-Rule / severity / 発生日時 / 状態" },
      { zone: "行クリック", content: "スライドアウトで推論パス・自動アクション・承認フロー" },
      { zone: "一括操作", content: "選択行の承認依頼 / エクスポート（CSV/JSON-LD）" },
    ],
  },
  {
    id: "5-5",
    screen: "S10",
    title: "推論パス可視化（XAI）",
    desc: "バンド変数→I-Rule→V-Rule→条文URI の経路をグラフで可視化。監査人・当局照会への即応。",
    layout: [
      { zone: "ヘッダー", content: "顧客ID・案件ID・違反種別・severityバッジ" },
      { zone: "中央グラフ", content: "GraphDB上の推論ノード: バンド変数→I-Rule→V-Rule→条文" },
      { zone: "右パネル", content: "FIBO URI表示 (fibo-fbc-fct-fse:Account 等)" },
      { zone: "フッター", content: "エクスポート（PDF/JSON-LD）/ 条文原文ポップアップ" },
    ],
  },
  {
    id: "5-6",
    screen: "S04",
    title: "SWRLルール詳細",
    desc: "I-Rules / V-Rules の内容表示。構文ハイライト・FIBO URI リンク・バージョン履歴。",
    layout: [
      { zone: "左リスト", content: "I-Rules / V-Rules ツリー（モジュール別グルーピング）" },
      { zone: "中央エディタ", content: "SWRL構文ハイライト表示（読み取り専用）/ 差分表示" },
      { zone: "右パネル", content: "根拠条文URI / 承認者 / 施行日 / 廃止予定日（YAML フロントマター）" },
      { zone: "下部", content: "過去バージョン履歴タイムライン / Sandbox dry-run ボタン" },
    ],
  },
  {
    id: "5-7",
    screen: "S05",
    title: "FIBOビューア",
    desc: "FIBO オントロジークラスの URI/クラス図表示。fsa: 拡張クラスとの関係を可視化。",
    layout: [
      { zone: "検索バー", content: "クラス名/URI 検索（オートコンプリート）" },
      { zone: "左ツリー", content: "FIBO クラス階層ナビ（fbc/fnd/sec 等）" },
      { zone: "中央キャンバス", content: "クラス図: 継承・プロパティ・制約を可視化" },
      { zone: "右パネル", content: "選択クラスの詳細: URI / プロパティ / 使用中V-Ruleリスト" },
    ],
  },
  {
    id: "5-8",
    screen: "S07",
    title: "GraphDB可視化",
    desc: "Neo4j グラフの直接可視化。顧客・取引・ルール・条文の関係網をインタラクティブに探索。",
    layout: [
      { zone: "上部", content: "Cypher クエリ入力バー / プリセットクエリドロップダウン" },
      { zone: "中央グラフ", content: "force-directed グラフ（ノードタイプ別色分け）" },
      { zone: "ノードクリック", content: "プロパティ一覧スライドアウト / 関連ノードへのリンク" },
      { zone: "下部", content: "クエリ実行時間 / ノード数・エッジ数 / エクスポート（JSON-LD / Cypher）" },
    ],
  },
  {
    id: "5-9",
    screen: "S15",
    title: "監査ログ",
    desc: "推論経路の永続ログ。5年保存・改ざん防止WORM。当局照会・SESC提出に最適化。",
    layout: [
      { zone: "フィルタ", content: "期間 / モジュール / ユーザー / V-Rule / severity" },
      { zone: "テーブル", content: "タイムスタンプ / ユーザー / アクション / 対象ID / ハッシュ" },
      { zone: "詳細", content: "推論入力パラメータ全項目 / 発火ルール / 自動アクション記録" },
      { zone: "エクスポート", content: "SESC提出用PDFレポート / JSON-LD / ハッシュ証明書" },
    ],
  },
  {
    id: "5-10",
    screen: "S03",
    title: "規制処理ランチャー",
    desc: "M1〜M8 の推論エンジンを起動するハブ。モジュール選択 → バッチ/リアルタイム設定 → 実行。",
    layout: [
      { zone: "モジュールグリッド", content: "M1〜M8 カード（稼働状態・最終実行日・ルール数）" },
      { zone: "実行設定", content: "実行モード: リアルタイム / バッチスケジュール / テスト" },
      { zone: "データソース", content: "顧客DB / 取引DB / 約定DB の選択チェックボックス" },
      { zone: "実行履歴", content: "直近10件の実行ログ（件数・時間・違反検出数）" },
    ],
  },
];

function MockupTab() {
  const [active, setActive] = useState("5-1");

  return (
    <div className="space-y-4">
      {/* Screen selector */}
      <div className="grid grid-cols-5 gap-1.5">
        {UI_MOCKUPS.map((m) => (
          <button
            key={m.id}
            onClick={() => setActive(m.id)}
            className={cn(
              "rounded-lg border-2 p-2 text-left transition-all",
              active === m.id ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-slate-100 hover:border-blue-200"
            )}
          >
            <div className={cn("text-[9px] font-mono font-bold", active === m.id ? "text-blue-100" : "text-blue-600")}>
              {m.id} · {m.screen}
            </div>
            <div className={cn("text-[10px] font-semibold mt-0.5 leading-tight", active === m.id ? "text-white" : "text-slate-700")}>
              {m.title}
            </div>
          </button>
        ))}
      </div>

      {/* Detail */}
      {UI_MOCKUPS.map((m) => {
        if (m.id !== active) return null;
        return (
          <div key={m.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-slate-50">
              <div className="flex items-center gap-3">
                <div className="px-2.5 py-1 bg-blue-600 text-white rounded-lg text-xs font-mono font-bold">
                  {m.screen}
                </div>
                <div>
                  <div className="font-bold text-slate-800">{m.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{m.desc}</div>
                </div>
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs font-bold text-slate-600 mb-3 uppercase tracking-wide">UI ゾーン構成</div>
              <div className="space-y-2">
                {m.layout.map((z, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="flex-shrink-0 w-24 px-2 py-1 rounded bg-slate-100 text-[10px] font-semibold text-slate-600 text-center">
                      {z.zone}
                    </div>
                    <div className="flex-1 text-sm text-slate-700 pt-0.5">{z.content}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Chapter 6: Decision Flow ────────────────────────────────────────────────
const DECISION_FLOWS = [
  {
    id: "suitability",
    title: '金商法「適合性原則」SWRLモデル',
    subtitle: "一般向けフロー",
    tag: "第40条",
    tagColor: "bg-blue-100 text-blue-700 border-blue-200",
    summary: "顧客に合わない商品を勧めないための確認フロー。説明記録確認 → デリバティブ未経験 → 資産・リスク → 元本保全 → 高齢者 → リスク許容度 → 流動性 → 知識 → 暗号資産の順に評価する。",
    points: ["顧客に合わない高リスク商品は勧めない", "高齢者・低資産・未経験者は追加確認する", "説明記録と説明強化も適合性判断に含まれる"],
    violations: [
      { id: "V-08", label: "説明記録欠如",       color: "bg-red-600"    },
      { id: "V-01", label: "勧誘停止",           color: "bg-red-600"    },
      { id: "V-02", label: "上席承認",           color: "bg-orange-500" },
      { id: "V-03", label: "再確認",             color: "bg-orange-500" },
      { id: "V-04", label: "高齢者確認",         color: "bg-orange-500" },
      { id: "V-05", label: "即時エスカレーション", color: "bg-red-600"   },
      { id: "V-06", label: "不適合",             color: "bg-red-500"    },
      { id: "V-07", label: "再確認",             color: "bg-orange-500" },
      { id: "V-09", label: "要説明強化",         color: "bg-orange-400" },
      { id: "V-10", label: "勧誘停止",           color: "bg-red-600"    },
    ],
    imgSrc: "/flow-suitability.jpg",
    imgAlt: "適合性原則SWRLモデルフロー図",
  },
  {
    id: "explanation",
    title: '金商法「説明義務」SWRLモデル',
    subtitle: "一般向けフロー",
    tag: "第37条の3",
    tagColor: "bg-sky-100 text-sky-700 border-sky-200",
    summary: "説明義務を中心に、適合性チェックを前段に統合。勧誘可否 → 契約前説明・書面交付 → 説明記録確認 → 顧客別十分性 → 適合判定の順に評価する。",
    points: ["事前に必要情報を出す", "説明した証跡を残す", "相手に合わせて説明を深くする"],
    violations: [
      { id: "V-01", label: "勧誘停止",     color: "bg-red-600" },
      { id: "V-02", label: "上席承認",     color: "bg-red-500" },
      { id: "V-03", label: "再確認",       color: "bg-red-400" },
      { id: "V-04", label: "高齢者確認",   color: "bg-red-400" },
      { id: "V-05", label: "即時エスカレーション", color: "bg-red-600" },
      { id: "V-06", label: "不適合",       color: "bg-red-500" },
      { id: "V-07", label: "再確認",       color: "bg-red-400" },
      { id: "V-08", label: "説明記録欠如", color: "bg-red-600" },
      { id: "V-09", label: "要説明強化",   color: "bg-orange-500" },
    ],
    imgSrc: "/flow-explanation-m2.png",
    imgAlt: "説明義務SWRLモデルフロー図",
  },
  {
    id: "advertising",
    title: '金商法「広告規制」SWRLモデル',
    subtitle: "一般向けフロー",
    tag: "第37条",
    tagColor: "bg-violet-100 text-violet-700 border-violet-200",
    summary: "広告かどうか → 審査 → 表示内容 → 実績表示 → 判定。社内審査・禁止表現・手数料/リスク表示・過去実績・電子広告の見やすさを段階的にチェックする。",
    points: ["広告・広告類似行為は「多数の者に対して同様の内容を行う情報の提供」を指す", "手数料・元本損失・リスク原因と理由・顧客の不利益となる重要事項の表示が必要", "違反（赤）は掲載停止・差戻しの対象。記録保存し説明可能性を確保する"],
    violations: [
      { id: "V-A01", label: "未承認公開・掲載停止", color: "bg-red-600" },
      { id: "V-A02/A11", label: "誤認・保証的表現違反", color: "bg-red-600" },
      { id: "V-A03/A08", label: "手数料表示不足・不一致", color: "bg-red-500" },
      { id: "V-A04/A07", label: "リスク表示不足",   color: "bg-red-500" },
      { id: "V-A05", label: "免責文言を追記",       color: "bg-orange-400" },
      { id: "V-A09", label: "再審査（軽微修正）",   color: "bg-orange-500" },
      { id: "V-A10", label: "表示形式を修正",       color: "bg-orange-400" },
      { id: "V-A12", label: "選択的表示を修正",     color: "bg-orange-400" },
    ],
    imgSrc: "/flow-advertising.jpeg",
    imgAlt: "広告規制SWRLモデルフロー図",
  },
  {
    id: "conflict",
    title: '金商法「利益相反管理」SWRLモデル',
    subtitle: "一般向けフロー",
    tag: "第36条の2",
    tagColor: "bg-amber-100 text-amber-700 border-amber-200",
    summary: "識別 → 防止・軽減 → 開示・同意 → 判定。利益相反の可能性確認から始まり、情報遮断・ディーリングデスク分離・顧客開示・同意取得・誠実義務遵守を段階的に評価する。",
    points: ["利益相反なしと判断できれば通常管理で継続可", "インサイダー情報アクセスがある場合は情報遮断措置が必要", "体制不備（V-C07管理規程・V-C10記録保存）は別途対応"],
    violations: [
      { id: "V-C01", label: "未識別",           color: "bg-red-600" },
      { id: "V-C02", label: "情報遮断措置なし", color: "bg-red-600" },
      { id: "V-C03", label: "未開示",           color: "bg-red-600" },
      { id: "V-C04", label: "同意未取得",       color: "bg-red-600" },
      { id: "V-C05/C08/C12", label: "誠実義務違反・不当配分", color: "bg-red-600" },
      { id: "V-C06", label: "チャイニーズウォール違反", color: "bg-red-500" },
      { id: "V-C09", label: "部門分離未実施",   color: "bg-red-500" },
      { id: "V-C11", label: "形式的開示のみ",   color: "bg-orange-500" },
    ],
    imgSrc: "/flow-conflict.jpeg",
    imgAlt: "利益相反管理SWRLモデルフロー図",
  },
  {
    id: "b1-derivative",
    title: "B1「デリバ適合性原則」SWRLモデル",
    subtitle: "B1専用フロー（M1と独立）",
    tag: "第40条/38条の2/39条",
    tagColor: "bg-violet-100 text-violet-700 border-violet-200",
    summary: "店頭デリバティブ取引に係る法人向け適合性評価プロセス全体像。入力・フィルタ（法人確認・OTCデリバ確認）→ Iルール中間分類（ヘッジ目的・プロ投資家・リスクグレード・取引経験）→ Vルール共通適合性・禁止行為判定 → 通貨オプション追加ルーティング → 最終判定（適合／条件付き適合／不適合）の5ステージで評価する。",
    points: [
      "法人顧客・OTCデリバに該当しない場合は即停止（評価を行わない）",
      "Iルール4要件（ヘッジ目的・プロ投資家・リスクグレード・取引経験）をすべて満たすことが適格の前提",
      "断定的判断（V-B1-13）・損失補填約束（V-B1-15）はCritical違反で即時エスカレーション対象",
      "通貨オプション取引は追加のバリア条件・プレミアム・実需確認（V-B1-OPT）が必要",
      "評価プロセスの記録を5年間保存し、定期的な再評価サイクルを実施する",
    ],
    violations: [
      { id: "V-B1-11",    label: "再勧誘禁止違反",           color: "bg-orange-500" },
      { id: "V-B1-12",    label: "不招請勧誘",               color: "bg-orange-500" },
      { id: "V-B1-13",    label: "断定的判断提供（即エスカレ）", color: "bg-red-700" },
      { id: "V-B1-14",    label: "通貨OPT非線形損益未説明",  color: "bg-orange-500" },
      { id: "V-B1-15",    label: "損失補填約束（即エスカレ）", color: "bg-red-700" },
      { id: "V-B1-16",    label: "デリバ無経験×高リスクOTC", color: "bg-orange-500" },
      { id: "V-B1-OPT-01", label: "バリア条件説明不足",      color: "bg-orange-400" },
      { id: "V-B1-OPT-02", label: "プレミアム説明不足",      color: "bg-orange-400" },
      { id: "V-B1-OPT-03", label: "実需なし通貨オプション",  color: "bg-red-500" },
      { id: "V-B1-JUDGE-01", label: "適合",                  color: "bg-green-600" },
      { id: "V-B1-JUDGE-02", label: "条件付き適合",          color: "bg-amber-500" },
      { id: "V-B1-JUDGE-03", label: "不適合（取引不可）",    color: "bg-red-600" },
    ],
    imgSrc: "/b1-decision-flow.jpg",
    imgAlt: "B1デリバ適合性原則SWRLモデルフロー図",
  },
];

function DecisionFlowTab() {
  const [selected, setSelected] = useState<string>("explanation");
  const flow = DECISION_FLOWS.find((f) => f.id === selected)!;

  return (
    <div className="space-y-4">
      {/* タブ選択 */}
      <div className="flex gap-2 flex-wrap">
        {DECISION_FLOWS.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelected(f.id)}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-semibold border transition-all",
              selected === f.id
                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600"
            )}
          >
            {f.title.replace(/^金商法/, "").replace(/SWRLモデル$/, "").trim()}
          </button>
        ))}
      </div>

      {/* メインコンテンツ：画像 + サマリー */}
      <div className="grid grid-cols-[auto_1fr] gap-5 items-start">

        {/* フロー図画像 */}
        <div className="rounded-xl border border-slate-200 shadow-sm overflow-hidden bg-white">
          <img
            src={flow.imgSrc}
            alt={flow.imgAlt}
            className="block"
            style={{ maxHeight: "780px", width: "auto" }}
          />
        </div>

        {/* 右パネル：タイトル・サマリー・違反コード一覧 */}
        <div className="space-y-4 min-w-0">
          {/* タイトル */}
          <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h2 className="text-base font-bold leading-snug">{flow.title}</h2>
              <span className={cn("shrink-0 text-[10px] font-bold border rounded px-2 py-0.5", flow.tagColor)}>
                {flow.tag}
              </span>
            </div>
            <div className="text-slate-400 text-xs">{flow.subtitle}</div>
          </div>

          {/* フロー概要 */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wide mb-2">フロー概要</div>
            <p className="text-xs text-slate-700 leading-relaxed">{flow.summary}</p>
          </div>

          {/* 検出する違反コード */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-3">
              検出する違反コード（{flow.violations.length}件）
            </div>
            <div className="space-y-1.5">
              {flow.violations.map((v) => (
                <div key={v.id} className="flex items-center gap-2">
                  <div className={cn("shrink-0 text-white text-[9px] font-bold font-mono px-1.5 py-0.5 rounded", v.color)}>
                    {v.id}
                  </div>
                  <span className="text-xs text-slate-600">{v.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ポイント */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wide mb-2">一般向けのポイント</div>
            <ul className="space-y-1.5">
              {flow.points.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                  <span className="shrink-0 w-4 h-4 rounded-full bg-amber-400 text-white text-[9px] font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          {/* 凡例 */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-2">凡例（判定結果）</div>
            <div className="space-y-1.5">
              {[
                { color: "bg-red-600",    label: "赤", desc: "停止・重大違反／掲載停止" },
                { color: "bg-orange-500", label: "橙", desc: "承認・強化・是正・追記" },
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

// ── Root ───────────────────────────────────────────────────────────────────
export default function ScreenFlowPage() {
  const search = useSearch();
  const initialTab = (new URLSearchParams(search).get("tab") as TabId | null) ?? "sitemap";
  const [activeTab, setActiveTab] = useState<TabId>(
    TABS.some((t) => t.id === initialTab) ? initialTab : "sitemap"
  );

  useEffect(() => {
    const tab = new URLSearchParams(search).get("tab") as TabId | null;
    if (tab && TABS.some((t) => t.id === tab)) setActiveTab(tab);
  }, [search]);

  return (
    <div className="space-y-5">
      {/* Title */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">画面遷移図</h1>
          <p className="text-sm text-slate-500 mt-1">
            金融商品取引法 FIEA-Compliance Suite v1.0 ／ 全5章 27ページ ― サイトマップ・8領域マッピング・SWRL自動生成・規制詳細・UIモックアップ
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <span className="text-[10px] px-2 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded font-mono">
            144 screens
          </span>
          <span className="text-[10px] px-2 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded font-mono">
            5 実装／7 計画
          </span>
          <span className="text-[10px] px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-mono">
            141 ルール
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "flex-1 py-2 rounded-md text-xs font-semibold transition-all",
              activeTab === t.id
                ? "bg-white text-blue-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === "sitemap"  && <SitemapTab />}
      {activeTab === "mapping"  && <MappingTab />}
      {activeTab === "pipeline" && <PipelineTab />}
      {activeTab === "detail"   && <DetailTab />}
      {activeTab === "mockup"   && <MockupTab />}
      {activeTab === "decision" && <DecisionFlowTab />}
    </div>
  );
}

import { useState } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  BookOpen, TrendingUp, Database, BrainCircuit, ClipboardList,
  FileText, Layers, ScanSearch, Briefcase, ChevronRight, Shield,
  Network, GitBranch, AlertTriangle, CheckCircle2, Info,
  Star, Terminal, ArrowRight, ChevronDown, ExternalLink, RefreshCw,
} from "lucide-react";

// ── BR 要件スライド ────────────────────────────────────────────────────────

const BR_REQS = [
  { id:"BR-01", name:"要件分解・構造化",  detail:"金商法要件の分解と構造化",           funcs:"条文分解 / RDF化 / 構造化",           flows:["法令改正対応","新商品審査","新規顧客審査"], data:"条文、業務要件、証跡データ",           output:"構造化RDFモデル / コンプライアンス判定基準" },
  { id:"BR-02", name:"FIBOマッピング",     detail:"FIBOのJP-FIEA概念マッピング",        funcs:"概念マッピング / 語彙統合",            flows:["新商品審査","新規顧客審査"],           data:"FIBO概念、JP-FIEA概念",               output:"統合概念 / 推論可能グラフ" },
  { id:"BR-03", name:"RDF化・格納",        detail:"データソースのRDF化とNeo4j格納",      funcs:"RDF化 / Neo4j格納 / データ統合",      flows:["新商品審査","新規顧客審査"],           data:"商品、顧客、取引システム",             output:"統合RDFグラフ / SPARQL" },
  { id:"BR-03B",name:"SWRL変換",           detail:"金商法からルールを抽出しSWRLに変換", funcs:"ルール抽出 / SWRL変換 / ルール検証",  flows:["法令改正対応","新商品審査"],           data:"金商法条文、SWRLルール",               output:"SWRLルールセット / 検証結果" },
  { id:"BR-04", name:"自動推論",           detail:"金商法義務・要レビュー候補の自動推論", funcs:"SWRL推論 / 適合性評価 / 自動検知",    flows:["法令改正対応","新商品審査","新規顧客審査"], data:"SWRLルール、推論エンジン",          output:"適合性評価 / 要レビュー候補" },
  { id:"BR-05", name:"トレーサビリティ",   detail:"推論根拠のトレーサビリティ確保",      funcs:"トレーサビリティ / 追跡管理",         flows:["法令改正対応","新商品審査"],           data:"条文ID、ルールID、証跡URI",           output:"推論経路 / 証跡リンク" },
  { id:"BR-06", name:"レビュー保存",       detail:"人間レビューの結果を保存",            funcs:"レビュー保存 / 永続化",               flows:["新商品審査","新規顧客審査"],           data:"レビューコメント、判断理由",           output:"監査証跡 / レビュー履歴" },
  { id:"BR-07", name:"影響分析",           detail:"法令改正時の影響分析と回帰テスト",    funcs:"影響分析 / 回帰テスト",               flows:["法令改正対応"],                        data:"法令改正内容、影響範囲",              output:"影響範囲レポート / テスト結果" },
  { id:"BR-08", name:"監査再現",           detail:"監査向けに過去のrun IDで推論を再現", funcs:"推論再現 / 監査対応",                 flows:["新規顧客審査"],                        data:"run ID、スナップショット",             output:"監査レポート / 整合性確認" },
];

function BRTableSlide() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
        <span className="w-5 h-5 rounded bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
        業務要件全体サマリー（BR-01〜BR-09）— 7列構成の詳細テーブル
        <span className="ml-1 font-normal text-slate-400 text-[10px]">9要件 / 3フロー</span>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200 shadow-sm">
        <table className="w-full text-[11px] border-collapse">
          <thead>
            <tr className="bg-slate-800 text-white">
              {["BR-ID","①要件名称","②要件詳細説明","③主要機能","④対象業務フロー","⑤関連システム・データ","⑥主要アウトプット"].map(h => (
                <th key={h} className="px-2.5 py-2 text-left font-semibold whitespace-nowrap border-r border-slate-600 last:border-0">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BR_REQS.map((r, i) => (
              <tr key={r.id} className={cn("hover:bg-blue-50/40 transition-colors", i % 2 === 0 ? "bg-white" : "bg-slate-50/70")}>
                <td className="px-2.5 py-2 border-r border-b border-slate-100 font-mono font-bold text-blue-700 whitespace-nowrap">{r.id}</td>
                <td className="px-2.5 py-2 border-r border-b border-slate-100 font-semibold text-slate-800 whitespace-nowrap">{r.name}</td>
                <td className="px-2.5 py-2 border-r border-b border-slate-100 text-slate-600 min-w-[140px]">{r.detail}</td>
                <td className="px-2.5 py-2 border-r border-b border-slate-100 text-slate-600 min-w-[130px]">{r.funcs}</td>
                <td className="px-2.5 py-2 border-r border-b border-slate-100">
                  <div className="flex flex-col gap-0.5">
                    {r.flows.map(f => (
                      <span key={f} className={cn("text-[9px] px-1.5 py-0.5 rounded-full font-semibold whitespace-nowrap w-fit",
                        f === "法令改正対応" ? "bg-amber-100 text-amber-700" :
                        f === "新商品審査"   ? "bg-blue-100 text-blue-700" :
                                              "bg-emerald-100 text-emerald-700"
                      )}>{f}</span>
                    ))}
                  </div>
                </td>
                <td className="px-2.5 py-2 border-r border-b border-slate-100 text-slate-500 min-w-[130px]">{r.data}</td>
                <td className="px-2.5 py-2 border-b border-slate-100 text-slate-700 font-medium min-w-[150px]">{r.output}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BRFlowSlide() {
  const BRS   = ["BR-01","BR-02","BR-03","BR-03B","BR-04","BR-05","BR-06","BR-07","BR-08"];
  const LBLS  = ["要件分解\n構造化","FIBO\nマッピング","RDF化\n格納","SWRL\n変換","自動\n推論","トレーサ\nビリティ","レビュー\n保存","影響\n分析","監査\n再現"];
  const FLOWS = ["法令改正対応","新商品審査","新規顧客審査"];
  const FC    = ["#f59e0b","#3b82f6","#10b981"];
  const APPLIES = [
    [1,0,0,1,1,1,0,1,0],
    [1,1,1,1,1,1,1,0,0],
    [1,1,1,0,1,0,1,0,1],
  ];
  const PHASES = [
    { label:"構造化フェーズ", col:0, span:2, fill:"#dbeafe" },
    { label:"統合フェーズ",   col:2, span:2, fill:"#e0f2fe" },
    { label:"推論フェーズ",   col:4, span:2, fill:"#ede9fe" },
    { label:"管理フェーズ",   col:6, span:3, fill:"#dcfce7" },
  ];
  const BOX_COLORS = ["#2563eb","#2563eb","#0ea5e9","#0ea5e9","#7c3aed","#7c3aed","#059669","#059669","#059669"];
  const W = 880, LBL = 88, COL = (W - LBL) / BRS.length;
  const HDR = 54, ROW = 54, SVG_H = HDR + FLOWS.length * ROW + 12;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
        <span className="w-5 h-5 rounded bg-violet-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
        業務要件処理プロセス全体図（BR-01〜BR-09）— 業務フロー別スイムレーン
      </div>
      <svg viewBox={`0 0 ${W} ${SVG_H}`} width="100%" style={{ display:"block" }}>
        <rect width={W} height={SVG_H} fill="#f8fafc" rx={10} />
        <rect width={W} height={SVG_H} fill="none" stroke="#e2e8f0" strokeWidth={1} rx={10} />
        {PHASES.map(p => (
          <g key={p.label}>
            <rect x={LBL + p.col * COL} y={0} width={p.span * COL} height={SVG_H} fill={p.fill} opacity={0.45} />
            <text x={LBL + p.col * COL + p.span * COL / 2} y={12} textAnchor="middle" fontSize={8.5} fill="#64748b" fontWeight="700">{p.label}</text>
          </g>
        ))}
        {BRS.map((br, i) => {
          const cx = LBL + i * COL + COL / 2;
          const lines = LBLS[i].split("\n");
          return (
            <g key={br}>
              <rect x={LBL + i * COL + 3} y={16} width={COL - 6} height={HDR - 20} rx={5} fill={BOX_COLORS[i]} />
              <text x={cx} y={28} textAnchor="middle" fontSize={7.5} fill="white" fontWeight="800">{br}</text>
              <text x={cx} y={38} textAnchor="middle" fontSize={7} fill="white" opacity={0.88}>{lines[0]}</text>
              <text x={cx} y={47} textAnchor="middle" fontSize={7} fill="white" opacity={0.88}>{lines[1]}</text>
            </g>
          );
        })}
        {FLOWS.map((flow, fi) => {
          const ry = HDR + fi * ROW;
          const c = FC[fi];
          return (
            <g key={flow}>
              <line x1={0} y1={ry} x2={W} y2={ry} stroke="#e2e8f0" strokeWidth={1} />
              <rect x={4} y={ry + 6} width={LBL - 10} height={ROW - 12} rx={6} fill={c} opacity={0.12} />
              <rect x={4} y={ry + 6} width={LBL - 10} height={ROW - 12} rx={6} fill="none" stroke={c} strokeWidth={1.2} />
              <text x={LBL / 2 - 3} y={ry + ROW / 2 + 3} textAnchor="middle" fontSize={8.5} fontWeight="800" fill={c}>{flow}</text>
              {BRS.map((_, bi) => {
                const on = APPLIES[fi][bi] === 1;
                const cx2 = LBL + bi * COL + COL / 2;
                const cy2 = ry + ROW / 2;
                if (!on) return <circle key={bi} cx={cx2} cy={cy2} r={3} fill="#e2e8f0" />;
                return (
                  <g key={bi}>
                    <rect x={LBL + bi * COL + 5} y={ry + 8} width={COL - 10} height={ROW - 16} rx={6} fill={c} opacity={0.15} />
                    <circle cx={cx2} cy={cy2} r={9} fill={c} opacity={0.88} />
                    <text x={cx2} y={cy2 + 3.5} textAnchor="middle" fontSize={10} fill="white" fontWeight="700">✓</text>
                  </g>
                );
              })}
              {BRS.map((_, bi) => {
                if (!APPLIES[fi][bi]) return null;
                let ni = -1;
                for (let k = bi + 1; k < BRS.length; k++) { if (APPLIES[fi][k]) { ni = k; break; } }
                if (ni < 0) return null;
                const y0 = HDR + fi * ROW + ROW / 2;
                return <line key={`l${bi}`} x1={LBL + bi * COL + COL / 2 + 10} y1={y0} x2={LBL + ni * COL + COL / 2 - 10} y2={y0} stroke={c} strokeWidth={1.2} strokeDasharray="4,3" opacity={0.45} />;
              })}
            </g>
          );
        })}
        <line x1={0} y1={HDR + FLOWS.length * ROW} x2={W} y2={HDR + FLOWS.length * ROW} stroke="#e2e8f0" strokeWidth={1} />
      </svg>
    </div>
  );
}

// ── ドキュメントデータ（画面ごと） ─────────────────────────────────────────

interface DocPage {
  id: string;
  title: string;
  page?: string;
  star?: boolean;
  summary: string;
  steps: { label: string; desc: string }[];
  tips?: string[];
  href: string;
  accentColor: string;
}

const DOC_PAGES: Record<string, DocPage> = {
  "/": {
    id: "/",
    title: "KPI・モニター",
    page: "P1",
    summary: "適合率・未解決違反数・顧客数・アラート数をリアルタイムに把握するメインダッシュボードです。",
    steps: [
      { label: "KPIカード確認", desc: "画面上部の4枚のカード（適合率 / 未解決違反 / 顧客数 / 未確認アラート）で現在の状態を把握します。" },
      { label: "違反トレンドグラフ", desc: "重要度別（重大 / 高 / 中）の棒グラフで過去30日の違反傾向を確認します。" },
      { label: "発火SWRLルール一覧", desc: "直近で発火した上位ルール（V-01〜V-10）を発火回数とともに確認します。" },
      { label: "アラートフィード", desc: "最新のコンプライアンスアラートが右パネルに時系列で表示されます。" },
    ],
    tips: ["KPI適合率が95%未満の場合は原因調査が必要です。", "「0件の重大違反」が緑表示なら正常状態です。"],
    href: "/",
    accentColor: "emerald",
  },
  "/flow-monitor": {
    id: "/flow-monitor",
    title: "取引フロー監視",
    page: "P6",
    summary: "リアルタイムの勧誘取引フローをステップ別（受付→審査→推論→是正）に監視します。",
    steps: [
      { label: "フロー図確認", desc: "取引がどのステップにあるかをリアルタイムで視覚的に把握します。" },
      { label: "ステップ別件数", desc: "各フェーズ（受付中 / 推論中 / 是正待ち / 完了）の件数と処理時間を確認します。" },
      { label: "ボトルネック検出", desc: "特定ステップで件数が滞留している場合は赤色でハイライト表示されます。" },
    ],
    tips: ["推論実行中件数が急増した場合は推論コンソールでジョブ状況を確認してください。"],
    href: "/flow-monitor",
    accentColor: "emerald",
  },
  "/solicitations": {
    id: "/solicitations",
    title: "取込一覧",
    page: "P28",
    summary: "取り込み済みの勧誘記録の一覧表示・検索・新規登録を行う画面です。",
    steps: [
      { label: "一覧確認", desc: "顧客名・商品・リスクグレード・勧誘日時・適合性ステータスを一覧で確認します。" },
      { label: "フィルタ・検索", desc: "顧客ID・商品ID・日付範囲・ステータスで絞り込めます。" },
      { label: "新規登録", desc: "「新規登録」ボタンから勧誘記録を手動入力します（顧客ID・商品ID・説明実施フラグ等）。" },
      { label: "詳細確認", desc: "行をクリックすると勧誘記録の詳細と推論結果を確認できます。" },
    ],
    tips: ["勧誘記録を登録すると、自動的にSWRL推論が走り違反が検知されます。"],
    href: "/solicitations",
    accentColor: "sky",
  },
  "/solicitations/settings": {
    id: "/solicitations/settings",
    title: "取込設定",
    page: "P28",
    summary: "CSVインポートの区切り文字・エンコーディング・列マッピングを設定します。",
    steps: [
      { label: "ファイル形式選択", desc: "CSV / JSON / API連携のいずれかを選択します。" },
      { label: "列マッピング設定", desc: "ソースの列名とシステムフィールドの対応関係を設定します。" },
      { label: "エンコーディング", desc: "文字コード（UTF-8 / Shift-JIS）と区切り文字を指定します。" },
      { label: "テスト実行", desc: "「テスト取込」ボタンでサンプルデータを使って設定を検証します。" },
    ],
    href: "/solicitations/settings",
    accentColor: "sky",
  },
  "/solicitations/transform": {
    id: "/solicitations/transform",
    title: "データ変換",
    page: "P29",
    summary: "取込データをFIBOオントロジー形式（RDF/OWL）に変換するルールを設定します。",
    steps: [
      { label: "変換ルール一覧", desc: "既存の変換ルール（フィールド→FIBOクラス対応）を確認・編集します。" },
      { label: "新規ルール追加", desc: "元フィールドと変換先FIBOクラス・プロパティを指定して変換ルールを追加します。" },
      { label: "プレビュー", desc: "変換後のRDFデータをプレビューして正確性を確認します。" },
      { label: "保存・適用", desc: "変換ルールを保存し、以降の取込に自動適用します。" },
    ],
    href: "/solicitations/transform",
    accentColor: "sky",
  },
  "/inference": {
    id: "/inference",
    title: "推論コンソール",
    page: "P31",
    star: true,
    summary: "SWRLルール（V-01〜V-10）に基づいて勧誘記録の適合性を手動・自動推論する主要画面です。",
    steps: [
      { label: "対象データ選択", desc: "推論対象を「全件」「未実行のみ」「日付範囲指定」から選択します。" },
      { label: "実行モード選択", desc: "「フル推論（I+V）」「差分のみ」「テストモード（実データ未更新）」から選択します。" },
      { label: "推論実行", desc: "「推論実行」ボタンを押すとジョブが開始されます。進捗バーでリアルタイム確認できます。" },
      { label: "結果確認", desc: "完了後は「検知一覧」ボタンで違反件数・種別の内訳を確認します。" },
    ],
    tips: [
      "V-04（75歳以上高齢顧客）、V-05（重大違反）、V-10（暗号資産）は優先確認を推奨します。",
      "テストモードで事前検証してから本番推論を実行してください。",
    ],
    href: "/inference",
    accentColor: "violet",
  },
  "/inference/management": {
    id: "/inference/management",
    title: "推論実行管理",
    page: "P30",
    summary: "過去の推論ジョブの実行履歴・実行時間・検知件数・ステータスを一覧管理します。",
    steps: [
      { label: "ジョブ一覧確認", desc: "実行日時・対象件数・実行時間・検知件数・ステータスを確認します。" },
      { label: "ジョブ詳細", desc: "ジョブIDをクリックすると発火したルール・エラーログを詳細確認できます。" },
      { label: "再実行", desc: "失敗したジョブを選択して「再実行」ボタンから再処理できます。" },
    ],
    tips: ["定期実行スケジュール（夜間バッチ等）のジョブ状況もここで確認します。"],
    href: "/inference/management",
    accentColor: "violet",
  },
  "/inference/detections": {
    id: "/inference/detections",
    title: "検知一覧",
    page: "P32",
    summary: "推論で検知された違反の詳細（ルールID・違反種別・重要度・顧客・商品）を一覧表示します。",
    steps: [
      { label: "フィルタ", desc: "重要度（Critical/High/Medium）・ルールID・日付範囲でフィルタリングします。" },
      { label: "詳細確認", desc: "行クリックで違反の詳細（発火条件・関連顧客・商品情報）を確認します。" },
      { label: "是正処理へ", desc: "「是正処理」ボタンで是正一覧に引き継ぎ、対応フローを開始します。" },
    ],
    href: "/inference/detections",
    accentColor: "violet",
  },
  "/inference/xai": {
    id: "/inference/xai",
    title: "XAI推論パス",
    page: "P34",
    star: true,
    summary: "なぜ違反と判定されたかをSWRL条件のTRUE/FALSE/SKIPで可視化する説明可能AI（XAI）画面です。",
    steps: [
      { label: "違反選択", desc: "ドロップダウンから説明を確認したい違反を選択します。" },
      { label: "発火チェーンタブ", desc: "I-RuleとV-Ruleの発火順序・各条件の充足状況をステップ表示で確認します。" },
      { label: "フロー図タブ", desc: "バンド変数→I-Rule→V-Rule→条文・FIBO URIの4層グラフで視覚的に確認します。" },
      { label: "証跡出力", desc: "「監査ログへ保存」で説明根拠を証跡として記録します。" },
    ],
    tips: ["担当者への違反説明・顧客対応に活用してください。"],
    href: "/inference/xai",
    accentColor: "violet",
  },
  "/inference/path-vis": {
    id: "/inference/path-vis",
    title: "推論パス可視化",
    page: "P34B",
    summary: "特定の違反インスタンスについて、バンド変数から規制条文まで4層の推論グラフを詳細可視化します。",
    steps: [
      { label: "違反バナー確認", desc: "最上部のバナーで違反ID・重要度・顧客・発火時刻・確信度を確認します。" },
      { label: "4層グラフ参照", desc: "Layer1（バンド変数）→Layer2（I-Rules）→Layer3（V-Rule）→Layer4（条文・FIBO）の流れを追います。" },
      { label: "NL説明パネル", desc: "右パネルの「概要」タブで日本語の違反成立理由を確認します。" },
      { label: "SWRL/JSON-LD", desc: "「SWRLルール」「JSON-LD」タブで機械可読な根拠データを確認・コピーできます。" },
    ],
    href: "/inference/path-vis",
    accentColor: "violet",
  },
  "/violations": {
    id: "/violations",
    title: "是正一覧",
    page: "P35",
    summary: "検知された違反に対して対応状況を管理する一覧画面です。ステータス追跡・担当者割当を行います。",
    steps: [
      { label: "一覧確認", desc: "ステータス（未対応/対応中/完了）・重要度・担当者・違反種別で絞り込んで確認します。" },
      { label: "担当者割当", desc: "「担当者」列を編集して対応者を指定します。" },
      { label: "ステータス更新", desc: "「対応開始」「完了」ボタンでワークフローを進めます。" },
      { label: "詳細確認", desc: "行クリックで発火したSWRL条件の詳細・是正措置の記録を確認します。" },
    ],
    tips: ["Critical違反は24時間以内の初動対応が推奨されます。"],
    href: "/violations",
    accentColor: "rose",
  },
  "/alerts": {
    id: "/alerts",
    title: "アラート管理",
    page: "P35",
    star: true,
    summary: "コンプライアンスアラートの受信・確認・エスカレーション・ステータス管理を行う画面です。",
    steps: [
      { label: "アラート一覧", desc: "未確認・確認済み・エスカレーション済みのアラートを重要度別に確認します。" },
      { label: "確認済みマーク", desc: "「確認」ボタンでアラートを既読にし、確認者・確認日時を記録します。" },
      { label: "エスカレーション", desc: "「上長へエスカレーション」ボタンで上位担当者に引き継ぎます。" },
      { label: "通知設定", desc: "「設定」タブでメール・Slack通知のルールを設定します。" },
    ],
    href: "/alerts",
    accentColor: "rose",
  },
  "/violations/audit-trail": {
    id: "/violations/audit-trail",
    title: "証跡管理",
    page: "P36",
    summary: "違反対応の証跡を記録・管理します。監査対応に必要な根拠ドキュメントを保持します。",
    steps: [
      { label: "証跡一覧", desc: "違反ID別に証跡（コメント・添付ファイル・SWRL詳細ログ）を確認します。" },
      { label: "詳細ログ", desc: "「詳細」ボタンで発火したSWRL条件（TRUE/FALSE/SKIP）の詳細ログを確認します。" },
      { label: "証跡追加", desc: "「追加」ボタンでコメント・対応記録・添付ファイルを追加します。" },
      { label: "PDF出力", desc: "「PDF出力」で監査提出用の証跡レポートを生成します。" },
    ],
    tips: ["証跡は5年間の保存義務があります（FIEA Art.40）。"],
    href: "/violations/audit-trail",
    accentColor: "rose",
  },
  "/violations/exceptions": {
    id: "/violations/exceptions",
    title: "例外承認",
    page: "P37",
    summary: "正当な理由により違反扱いを除外する場合の承認フローを管理します。",
    steps: [
      { label: "例外申請確認", desc: "申請中の例外一覧を確認します。申請理由・対象違反・申請者が表示されます。" },
      { label: "承認・却下", desc: "「承認」または「却下」ボタンで処理します。コメント必須です。" },
      { label: "証跡記録", desc: "承認/却下の記録は自動的に証跡管理に紐付けられます。" },
    ],
    tips: ["例外承認は部門長以上の権限が必要です。"],
    href: "/violations/exceptions",
    accentColor: "rose",
  },
  "/violations/corrections": {
    id: "/violations/corrections",
    title: "是正措置",
    page: "P38",
    summary: "具体的な是正アクション（再説明・商品変更・契約解除等）を記録・追跡します。",
    steps: [
      { label: "是正措置登録", desc: "違反に対して取る措置の種別（再説明 / 商品変更 / 契約解除等）を選択・記録します。" },
      { label: "実施日設定", desc: "是正措置の実施予定日と実施完了日を設定します。" },
      { label: "完了報告", desc: "「完了」ボタンで措置完了を記録し、証跡に連携されます。" },
    ],
    href: "/violations/corrections",
    accentColor: "rose",
  },
  "/violations/cases": {
    id: "/violations/cases",
    title: "案件管理",
    page: "P39",
    summary: "複数の違反をまとめた案件単位での管理・進捗追跡・報告書生成を行います。",
    steps: [
      { label: "案件一覧", desc: "案件名・対象期間・関連違反数・進捗状況を確認します。" },
      { label: "違反紐付け", desc: "関連する違反を1つの案件にまとめて管理します。" },
      { label: "進捗追跡", desc: "案件ごとに未対応/対応中/完了の割合を確認します。" },
      { label: "報告書出力", desc: "「報告書生成」で案件サマリーレポートをPDF出力します。" },
    ],
    href: "/violations/cases",
    accentColor: "rose",
  },
  "/law": {
    id: "/law",
    title: "法令ダッシュ",
    page: "P8",
    star: true,
    summary: "金商法条文・法令要件・SWRLルールの統計サマリーとカバレッジを一望するダッシュボードです。",
    steps: [
      { label: "カバレッジ確認", desc: "条文数・要件数・SWRLルール数・カバレッジ率（%）を上部KPIカードで確認します。" },
      { label: "条文別カバレッジ", desc: "各条文に対してSWRLルールがどれだけカバーされているか棒グラフで確認します。" },
      { label: "最近の変更", desc: "最近追加・更新された要件とルールのフィードを確認します。" },
    ],
    tips: ["カバレッジ100%未満の条文は未実装要件があります。優先度をつけて対応してください。"],
    href: "/law",
    accentColor: "amber",
  },
  "/articles": {
    id: "/articles",
    title: "条文取込",
    page: "P9",
    summary: "金商法の条文テキストを取り込み、要件ごとに分割・タグ付けして管理します。",
    steps: [
      { label: "条文テキスト入力", desc: "条文のテキストをペーストまたはファイルから取り込みます。" },
      { label: "要件分割", desc: "AIアシストまたは手動で条文を個別要件に分割します。" },
      { label: "タグ付け", desc: "義務主体・対象商品・違反種別などのタグを設定します。" },
      { label: "承認・保存", desc: "「承認」ボタンで要件を確定し、マッピング画面に反映します。" },
    ],
    href: "/articles",
    accentColor: "amber",
  },
  "/requirements": {
    id: "/requirements",
    title: "法令要件とSWRLマッピング",
    page: "P11",
    star: true,
    summary: "法令要件（REQ-01〜）とSWRLルール（I-xx/V-xx）の対応関係を可視化・管理します。",
    steps: [
      { label: "マッピング一覧", desc: "要件IDと紐づくSWRLルールIDの対応表を確認します。" },
      { label: "マッピング追加", desc: "要件を選択して対応SWRLルールを追加割当します。" },
      { label: "未マッピング確認", desc: "「未マッピング要件」タブでSWRLルール未紐付けの要件を確認・対応します。" },
    ],
    tips: ["要件とルールを必ず対応付けることで規制当局への説明責任を果たせます。"],
    href: "/requirements",
    accentColor: "amber",
  },
  "/swrl-rules": {
    id: "/swrl-rules",
    title: "SWRLルール（I/V）一覧",
    page: "P14",
    star: true,
    summary: "I-ルール（推論生成）とV-ルール（違反検知）の一覧・詳細確認・PDF出力ができる管理画面です。",
    steps: [
      { label: "I-ルール一覧", desc: "I-01〜I-07の推論生成ルールを確認します。各ルールの条件（Antecedent）と結論（Consequent）を詳細表示できます。" },
      { label: "V-ルール一覧", desc: "V-01〜V-10の違反検知ルールを重要度別に確認します。" },
      { label: "ルール詳細", desc: "行クリックでSWRL完全構文・関連要件ID・semver・承認者を確認します。" },
      { label: "PDF出力", desc: "全ルールのPDFレポートを生成できます。法令対応レビュー資料として利用できます。" },
    ],
    tips: ["I-ルールはOWL/RDFへのトリプル生成、V-ルールは違反インスタンス生成です。"],
    href: "/swrl-rules",
    accentColor: "amber",
  },
  "/swrl-rules/workbench": {
    id: "/swrl-rules/workbench",
    title: "SWRLルール生成",
    page: "BR-03B",
    star: true,
    summary: "金商法条文を選択し、I-Rule（推論規則）とV-Rule（違反検知規則）のSWRLをインタラクティブに生成・確認・登録できるワークベンチです。",
    steps: [
      { label: "条文選択", desc: "第40条第1号・第40条第2号・第37条の3・内閣府令117条から変換対象条文を選択します。" },
      { label: "ルール候補確認", desc: "中央パネルでこの条文から生成されるI-Rule（推論規則）とV-Rule（違反検知規則）の候補一覧を確認します。" },
      { label: "SWRLルール確認", desc: "候補をクリックすると右パネルに I-xx / V-xx のIDを持つSWRL構文が表示されます。" },
      { label: "検証・登録", desc: "「Pelletドライラン」で構文・OWL DL整合性を検証し、「Rule Registryへ登録」でルールセットに追加します。" },
    ],
    href: "/swrl-rules/workbench",
    accentColor: "amber",
  },
  "/swrl-rules/pipeline": {
    id: "/swrl-rules/pipeline",
    title: "パイプライン構造図",
    page: "P15",
    summary: "条文→要件→I/V-Rules→SWRLの変換パイプライン全体を図示します。全条文PDF出力も可能です。",
    steps: [
      { label: "パイプライン図確認", desc: "4ステップ（条文取込→要件分解→SWRL変換→推論実行）のフロー図を確認します。" },
      { label: "ステップ詳細", desc: "各ステップをクリックして担当モジュール・入出力データを確認します。" },
      { label: "全条文PDF出力", desc: "「PDF出力」ボタンで全条文・全ルールのマスターPDFを生成します。" },
    ],
    href: "/swrl-rules/pipeline",
    accentColor: "amber",
  },
  "/swrl-rules/matrix": {
    id: "/swrl-rules/matrix",
    title: "要件×ルール マトリクス",
    page: "P15B",
    summary: "要件とルールの網羅状況をマトリクス形式で確認します。未カバー要件の発見に役立ちます。",
    steps: [
      { label: "マトリクス確認", desc: "行=要件（REQ-xx）、列=SWRLルール（I-xx/V-xx）の対応マトリクスを確認します。" },
      { label: "未カバー検索", desc: "「未カバーのみ表示」でSWRL未対応の要件を絞り込みます。" },
      { label: "カバレッジ率", desc: "右上に全体カバレッジ率が表示されます。100%を目指します。" },
    ],
    href: "/swrl-rules/matrix",
    accentColor: "amber",
  },
  "/fibo/map": {
    id: "/fibo/map",
    title: "マップ一覧",
    page: "P21",
    summary: "FIBOクラスとM1要件のマッピング一覧を管理します。クラスが要件のどこに使われているかを追跡します。",
    steps: [
      { label: "マッピング一覧", desc: "FIBOクラスと紐づく要件・ルールの対応表を確認します。" },
      { label: "マッピング追加", desc: "FIBOクラスを選択して対応要件を追加紐付けします。" },
    ],
    href: "/fibo/map",
    accentColor: "indigo",
  },
  "/fibo/management": {
    id: "/fibo/management",
    title: "オント管理",
    page: "P23",
    summary: "FIBOオントロジークラスの追加・編集・削除・Neo4j同期を管理します。",
    steps: [
      { label: "クラス一覧", desc: "14件のFIBOクラスを種別（FIBO直接/FSA拡張/FSA独自）別に一覧確認します。" },
      { label: "クラス編集", desc: "クラス名・URI・説明・プロパティを編集します。" },
      { label: "Neo4j同期", desc: "「Neo4j同期」ボタンで変更をグラフDBに反映します。" },
      { label: "グラフ図", desc: "「グラフ図」タブでsubClassOf継承グラフを確認します。" },
    ],
    tips: ["クラス変更は既存の推論に影響します。変更前に影響範囲分析を実行してください。"],
    href: "/fibo/management",
    accentColor: "indigo",
  },
  "/fibo": {
    id: "/fibo",
    title: "FIBOビュー",
    page: "P25",
    star: true,
    summary: "14件のFIBOクラスを一覧・詳細表示します。M1適合性での使用コンテキストも確認できます。",
    steps: [
      { label: "クラス一覧", desc: "FIBO直接使用（青）/ FSA拡張（紫）/ FSA独自定義（橙）の14クラスを確認します。" },
      { label: "クラス詳細", desc: "クリックでクラスの定義・URI・使用例・SWRL使用箇所を詳細確認します。" },
      { label: "コンテキスト確認", desc: "M1適合性原則でどのように使われているかのコンテキスト説明を確認します。" },
    ],
    href: "/fibo",
    accentColor: "indigo",
  },
  "/graph": {
    id: "/graph",
    title: "GraphDB",
    page: "P26",
    star: true,
    summary: "Neo4jに格納された全ノード・関係をforce-directedグラフで可視化します。フィルタ・検索・詳細パネル付き。",
    steps: [
      { label: "グラフ表示", desc: "Neo4j接続時に全103ノード・リレーションがforce-directedグラフで表示されます。" },
      { label: "フィルタ", desc: "ノードタイプ・ラベルでフィルタリングして表示対象を絞り込みます。" },
      { label: "ノード詳細", desc: "ノードをクリックすると右パネルにプロパティ・関連ノード・SWRL使用箇所が表示されます。" },
      { label: "Cypher検索", desc: "「Cypherクエリ」入力欄に直接クエリを入力してカスタム検索ができます。" },
    ],
    tips: ["Neo4j未接続時はin-memoryデータで103ノードが表示されます。"],
    href: "/graph",
    accentColor: "indigo",
  },
  "/fibo/diff": {
    id: "/fibo/diff",
    title: "OWL差分",
    page: "P27",
    summary: "オントロジーのバージョン間差分を確認します。変更管理・レビューに使用します。",
    steps: [
      { label: "バージョン選択", desc: "比較するバージョン（from / to）を選択します。" },
      { label: "差分確認", desc: "追加・変更・削除されたクラス・プロパティを色分け表示で確認します。" },
      { label: "影響確認", desc: "「推論への影響」タブで差分が既存のSWRLルールに与える影響を確認します。" },
    ],
    href: "/fibo/diff",
    accentColor: "indigo",
  },
  "/fibo/backup": {
    id: "/fibo/backup",
    title: "バックアップ",
    page: "P28b",
    summary: "オントロジーのスナップショット管理・エクスポート・リストアを行います。",
    steps: [
      { label: "バックアップ一覧", desc: "取得済みスナップショット（日時・バージョン・サイズ）を確認します。" },
      { label: "バックアップ取得", desc: "「今すぐバックアップ」ボタンでスナップショットを取得します。" },
      { label: "リストア", desc: "スナップショットを選択して「リストア」でオントロジーを過去状態に戻します。" },
    ],
    href: "/fibo/backup",
    accentColor: "indigo",
  },
  "/audit": {
    id: "/audit",
    title: "監査ログ",
    page: "P40",
    summary: "ユーザー操作・システムイベントの全ログを時系列で確認できる監査画面です。",
    steps: [
      { label: "ログ一覧", desc: "操作日時・ユーザー・操作種別・対象データを一覧で確認します。" },
      { label: "フィルタ", desc: "日付範囲・ユーザー・操作種別でフィルタリングします。" },
      { label: "エクスポート", desc: "「CSV出力」でログをダウンロードして外部での分析に使用します。" },
    ],
    tips: ["監査ログは5年間保持されます（FIEA規定）。"],
    href: "/audit",
    accentColor: "teal",
  },
  "/audit/fiea": {
    id: "/audit/fiea",
    title: "監査FIEA",
    page: "P41",
    summary: "FIEA各条文への対応状況・証跡をレポート形式で確認します。規制当局への提出資料として使用します。",
    steps: [
      { label: "条文別対応状況", desc: "FIEA各条文（第40条、第40条の2等）への対応状況を「対応済み/対応中/未対応」で確認します。" },
      { label: "証跡リンク", desc: "各条文の根拠証跡（違反記録・是正記録・承認記録）へのリンクを確認します。" },
      { label: "レポート出力", desc: "「当局提出用PDF」で規制当局提出用のコンプライアンスレポートを生成します。" },
    ],
    href: "/audit/fiea",
    accentColor: "teal",
  },
  "/audit/impact": {
    id: "/audit/impact",
    title: "影響範囲分析",
    page: "P42",
    summary: "オントロジーやルール変更時の影響ノード・影響推論数をシミュレーションします。",
    steps: [
      { label: "変更対象選択", desc: "影響を確認したいクラス・ルール・要件を選択します。" },
      { label: "影響シミュレーション", desc: "「分析実行」で変更が及ぼす影響ノード数・推論変化数を算出します。" },
      { label: "影響レポート", desc: "影響を受けるルール・顧客・違反のリストを確認します。" },
    ],
    tips: ["オントロジー変更前に必ず影響範囲分析を実行してください。"],
    href: "/audit/impact",
    accentColor: "teal",
  },
  "/instruments": {
    id: "/instruments",
    title: "商品登録",
    page: "P43",
    summary: "金融商品（株式・債券・投信・デリバティブ等）を登録し、リスクグレードを設定します。",
    steps: [
      { label: "商品一覧", desc: "登録済み商品を商品種別・リスクグレード・複雑性でフィルタして確認します。" },
      { label: "新規登録", desc: "商品名・種別・リスクグレード（1〜5）・複雑性・説明を入力して登録します。" },
      { label: "FIBO紐付け", desc: "商品をFIBOオントロジークラスに紐付けます（例: StructuredProduct）。" },
    ],
    tips: ["リスクグレード5は最高リスクです。V-05ルールの対象になります。"],
    href: "/instruments",
    accentColor: "slate",
  },
  "/customers/pre-screening": {
    id: "/customers/pre-screening",
    title: "事前審査",
    page: "P44",
    summary: "新規顧客への商品提案前に適合性を事前チェックする画面です。",
    steps: [
      { label: "顧客選択", desc: "審査対象の顧客を選択します。" },
      { label: "商品選択", desc: "提案予定の商品を選択します。" },
      { label: "適合性チェック", desc: "「審査実行」でSWRL推論を走らせ、適合性判定結果（適合/要注意/不適合）を確認します。" },
      { label: "結果保存", desc: "審査結果をレポートとして保存し、提案可否の根拠として記録します。" },
    ],
    href: "/customers/pre-screening",
    accentColor: "slate",
  },
  "/customers": {
    id: "/customers",
    title: "顧客管理",
    page: "P45",
    summary: "顧客プロフィール（年齢・投資経験・リスク許容度・資産状況）を管理します。",
    steps: [
      { label: "顧客一覧", desc: "顧客ID・氏名・年齢・投資経験・適合性ステータスを一覧で確認します。" },
      { label: "プロフィール編集", desc: "年齢・金融資産額・投資経験・投資目的・リスク許容度を更新します。" },
      { label: "推論履歴", desc: "顧客に関わる過去の推論実行履歴と違反検知記録を確認します。" },
    ],
    tips: [
      "顧客の投資経験・年齢・資産状況はSWRL推論の核心データです。正確な入力が重要です。",
      "75歳以上の顧客にはV-04ルールが自動適用されます（内閣府令117条）。",
    ],
    href: "/customers",
    accentColor: "slate",
  },
  "/customers/ops": {
    id: "/customers/ops",
    title: "業務オペ",
    page: "P46",
    summary: "日常業務ワークフロー（承認・レビュー・タスク管理）を管理します。",
    steps: [
      { label: "タスク一覧", desc: "自分に割り当てられた承認・レビュー・対応タスクを確認します。" },
      { label: "承認フロー", desc: "承認が必要な案件（例外申請・是正措置等）を承認/却下します。" },
      { label: "完了タスク", desc: "「完了」タブで処理済みタスクの履歴を確認します。" },
    ],
    href: "/customers/ops",
    accentColor: "slate",
  },
};

// ── サイドバーデータ（システムのMENU構造をそのまま反映） ──────────────────

interface ManualGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  items: { name: string; href: string; page?: string; star?: boolean }[];
}

const MAIN_GROUPS: ManualGroup[] = [
  {
    id: "dashboard",
    label: "取引処理ダッシュ",
    icon: TrendingUp,
    iconColor: "text-emerald-600",
    items: [
      { name: "KPI・モニター",   href: "/",             page: "P1"  },
      { name: "取引フロー監視", href: "/flow-monitor",  page: "P6"  },
    ],
  },
  {
    id: "ingest",
    label: "データ取込",
    icon: Database,
    iconColor: "text-sky-600",
    items: [
      { name: "取込一覧",   href: "/solicitations",           page: "P28" },
      { name: "取込設定",   href: "/solicitations/settings",  page: "P28" },
      { name: "データ変換", href: "/solicitations/transform",  page: "P29" },
    ],
  },
  {
    id: "inference",
    label: "推論実行",
    icon: BrainCircuit,
    iconColor: "text-violet-600",
    items: [
      { name: "推論コンソール",   href: "/inference",             page: "P31",  star: true },
      { name: "推論実行管理",     href: "/inference/management",  page: "P30"  },
      { name: "検知一覧",         href: "/inference/detections",  page: "P32"  },
      { name: "XAI推論パス",      href: "/inference/xai",         page: "P34",  star: true },
      { name: "推論パス可視化",   href: "/inference/path-vis",    page: "P34B" },
    ],
  },
  {
    id: "response",
    label: "対応・是正",
    icon: ClipboardList,
    iconColor: "text-rose-600",
    items: [
      { name: "是正一覧",   href: "/violations",              },
      { name: "アラート管理", href: "/alerts",                 page: "P35", star: true },
      { name: "証跡管理",   href: "/violations/audit-trail",  page: "P36" },
      { name: "例外承認",   href: "/violations/exceptions",   page: "P37" },
      { name: "是正措置",   href: "/violations/corrections",  page: "P38" },
      { name: "案件管理",   href: "/violations/cases",        page: "P39" },
    ],
  },
];

const ADMIN_GROUPS: ManualGroup[] = [
  {
    id: "law",
    label: "法令要件→SWRL生成",
    icon: FileText,
    iconColor: "text-amber-600",
    items: [
      { name: "法令ダッシュ",               href: "/law",                  page: "P8",    star: true },
      { name: "条文取込",                   href: "/articles",             page: "P9"    },
      { name: "法令要件とSWRLマッピング",   href: "/requirements",         page: "P11",   star: true },
      { name: "SWRLルール生成",             href: "/swrl-rules/workbench", page: "BR-03B", star: true },
      { name: "SWRLルール（I/V）一覧",     href: "/swrl-rules",           page: "P14",   star: true },
      { name: "パイプライン構造図",         href: "/swrl-rules/pipeline",  page: "P15"   },
      { name: "要件×ルール マトリクス",     href: "/swrl-rules/matrix",    page: "P15B"  },
    ],
  },
  {
    id: "ontology",
    label: "オントロジー",
    icon: Layers,
    iconColor: "text-indigo-600",
    items: [
      { name: "マップ一覧",  href: "/fibo/map",        page: "P21" },
      { name: "オント管理",  href: "/fibo/management", page: "P23" },
      { name: "FIBOビュー",  href: "/fibo",            page: "P25", star: true },
      { name: "GraphDB",     href: "/graph",           page: "P26", star: true },
      { name: "OWL差分",     href: "/fibo/diff",       page: "P27" },
      { name: "バックアップ", href: "/fibo/backup",     page: "P28b" },
    ],
  },
  {
    id: "audit",
    label: "監査・影響",
    icon: ScanSearch,
    iconColor: "text-teal-600",
    items: [
      { name: "監査ログ",     href: "/audit",         page: "P40" },
      { name: "監査FIEA",    href: "/audit/fiea",    page: "P41" },
      { name: "影響範囲分析", href: "/audit/impact",  page: "P42" },
    ],
  },
  {
    id: "bizops",
    label: "業務オペレーション",
    icon: Briefcase,
    iconColor: "text-slate-600",
    items: [
      { name: "商品登録", href: "/instruments",              page: "P43" },
      { name: "事前審査", href: "/customers/pre-screening",  page: "P44" },
      { name: "顧客管理", href: "/customers",                page: "P45" },
      { name: "業務オペ", href: "/customers/ops",           page: "P46" },
    ],
  },
];

const ACCENT_CLASSES: Record<string, { bg: string; text: string; badge: string; border: string; step: string }> = {
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700", badge: "bg-emerald-100 text-emerald-700", border: "border-emerald-200", step: "bg-emerald-500" },
  sky:     { bg: "bg-sky-50",     text: "text-sky-700",     badge: "bg-sky-100 text-sky-700",         border: "border-sky-200",     step: "bg-sky-500"     },
  violet:  { bg: "bg-violet-50",  text: "text-violet-700",  badge: "bg-violet-100 text-violet-700",   border: "border-violet-200",  step: "bg-violet-500"  },
  rose:    { bg: "bg-rose-50",    text: "text-rose-700",    badge: "bg-rose-100 text-rose-700",       border: "border-rose-200",    step: "bg-rose-500"    },
  amber:   { bg: "bg-amber-50",   text: "text-amber-700",   badge: "bg-amber-100 text-amber-700",     border: "border-amber-200",   step: "bg-amber-500"   },
  indigo:  { bg: "bg-indigo-50",  text: "text-indigo-700",  badge: "bg-indigo-100 text-indigo-700",   border: "border-indigo-200",  step: "bg-indigo-500"  },
  teal:    { bg: "bg-teal-50",    text: "text-teal-700",    badge: "bg-teal-100 text-teal-700",       border: "border-teal-200",    step: "bg-teal-500"    },
  slate:   { bg: "bg-slate-100",  text: "text-slate-700",   badge: "bg-slate-200 text-slate-600",     border: "border-slate-200",   step: "bg-slate-500"   },
};

// ── 内部サイドバーコンポーネント ──────────────────────────────────────────

function InternalSidebarGroup({
  group,
  activeHref,
  openId,
  onToggle,
  onSelect,
}: {
  group: ManualGroup;
  activeHref: string;
  openId: string | null;
  onToggle: (id: string) => void;
  onSelect: (href: string) => void;
}) {
  const isOpen = openId === group.id;
  const Icon = group.icon;
  const hasActive = group.items.some(i => i.href === activeHref);

  return (
    <div>
      <button
        onClick={() => onToggle(group.id)}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors text-xs font-semibold",
          hasActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
        )}
      >
        <Icon className={cn("w-3.5 h-3.5 flex-shrink-0", hasActive ? "text-blue-600" : group.iconColor)} />
        <span className="flex-1 truncate">{group.label}</span>
        <ChevronDown className={cn("w-3 h-3 text-slate-400 transition-transform flex-shrink-0", isOpen && "rotate-180")} />
      </button>
      {isOpen && (
        <div className="ml-5 mt-0.5 space-y-0.5 border-l border-slate-200 pl-2">
          {group.items.map((item) => {
            const active = item.href === activeHref;
            return (
              <button
                key={item.href}
                onClick={() => onSelect(item.href)}
                className={cn(
                  "w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left text-[11px] transition-colors",
                  active
                    ? "bg-blue-600 text-white font-semibold"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {item.star && (
                  <Star className={cn("w-2.5 h-2.5 flex-shrink-0", active ? "text-yellow-300" : "text-amber-400")} />
                )}
                <span className="flex-1 truncate">{item.name}</span>
                {item.page && (
                  <span className={cn(
                    "text-[9px] font-mono px-1 rounded flex-shrink-0",
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-400"
                  )}>
                    {item.page}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── ドキュメントコンテンツパネル ──────────────────────────────────────────

function DocContent({ href }: { href: string }) {
  const [showPreview, setShowPreview] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);

  const doc = DOC_PAGES[href];
  if (!doc) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400 text-sm gap-2">
        <BookOpen className="w-8 h-8 opacity-30" />
        <span>画面マニュアルが準備中です</span>
      </div>
    );
  }
  const accent = ACCENT_CLASSES[doc.accentColor] ?? ACCENT_CLASSES.slate;
  return (
    <div className="space-y-5">
      {/* Title bar */}
      <div className={cn("rounded-xl border px-5 py-4", accent.bg, accent.border)}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className={cn("text-xl font-bold", accent.text)}>{doc.title}</h2>
              {doc.star && <Star className="w-4 h-4 text-amber-400" />}
              {doc.page && (
                <span className={cn("text-[10px] font-mono font-bold px-2 py-0.5 rounded-full", accent.badge)}>
                  {doc.page}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{doc.summary}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPreview(v => !v)}
              className={cn(
                "flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all",
                showPreview
                  ? "bg-white/70 " + accent.text + " " + accent.border
                  : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
              )}
            >
              <Terminal className="w-3 h-3" />
              {showPreview ? "プレビュー非表示" : "画面プレビュー表示"}
            </button>
            <Link href={doc.href}>
              <div className={cn(
                "flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer transition-all hover:opacity-80 whitespace-nowrap",
                accent.text, accent.border, "bg-white/70"
              )}>
                <ExternalLink className="w-3 h-3" />
                画面を開く
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Inline screen preview */}
      {showPreview && (
        <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-3 py-2 bg-slate-800 text-slate-300">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="text-[11px] font-mono text-slate-400">{doc.href}</span>
            </div>
            <button
              onClick={() => setIframeKey(k => k + 1)}
              className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors"
              title="リロード"
            >
              <RefreshCw className="w-3 h-3" /> リロード
            </button>
          </div>
          <div className="relative bg-white" style={{ height: "520px" }}>
            <iframe
              key={`${href}-${iframeKey}`}
              src={doc.href}
              className="w-full h-full border-0"
              title={doc.title}
              style={{ transform: "scale(0.82)", transformOrigin: "top left", width: "122%", height: "122%" }}
            />
          </div>
        </div>
      )}

      {/* Steps */}
      {doc.steps.length > 0 && (
        <div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">操作手順</div>
          <ol className="space-y-2.5">
            {doc.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className={cn(
                  "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white mt-0.5",
                  accent.step
                )}>
                  {i + 1}
                </span>
                <div className="flex-1 text-sm">
                  <span className="font-semibold text-slate-800">{step.label}</span>
                  <span className="text-slate-500 ml-1">— {step.desc}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Tips */}
      {doc.tips && doc.tips.length > 0 && (
        <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">ポイント</div>
          {doc.tips.map((tip, i) => (
            <div key={i} className="flex gap-2 text-xs text-slate-600">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span className="leading-relaxed">{tip}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── メインページ ──────────────────────────────────────────────────────────

export default function ManualPage() {
  const [activeHref, setActiveHref] = useState<string>("/");
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(["dashboard", "ingest", "inference", "response", "law", "ontology", "audit", "bizops"]));

  function toggleGroup(id: string) {
    setOpenGroups(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      {/* ── ページヘッダー ─────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">操作マニュアル</h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">v1.0</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            金商法ナレッジDB — 金融商品取引法 M1適合性原則コンプライアンスシステム 操作ガイド
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-400 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          <Info className="w-3.5 h-3.5" />
          <span>最終更新: 2026年6月</span>
        </div>
      </div>

      {/* ── システム概要（常時表示） ────────────────────────────────── */}
      <Card className="bg-white border-border shadow-sm">
        <div
          className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-slate-50/60 transition-colors"
          onClick={() => {
            const el = document.getElementById("section-overview");
            el?.classList.toggle("hidden");
          }}
        >
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
            <Shield className="w-4 h-4 text-blue-700" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-slate-800">システム概要</span>
              <Badge variant="outline" className="text-[9px] font-mono text-slate-400">v1.0</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              金商法ナレッジDB の概念・SWRL推論フロー・業務要件定義
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>
        <div id="section-overview" className="hidden border-t border-slate-100 px-5 py-4 space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            金商法ナレッジDB は、金融商品取引法（FIEA）に基づく適合性原則コンプライアンスを FIBO オントロジーと SWRL 推論エンジンで自動化するシステムです。勧誘記録を取り込み、ルール違反を自動検知・是正管理します。
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
            {[
              { label: "I-ルール（推論生成）", color: "bg-blue-50 border-blue-200 text-blue-700", desc: "勧誘記録から新しいトリプルを生成する推論ルール。I-01〜I-07。" },
              { label: "V-ルール（違反検知）", color: "bg-rose-50 border-rose-200 text-rose-700", desc: "生成されたトリプルを元に金商法違反インスタンスを生成するルール。V-01〜V-10。" },
              { label: "FIBOオントロジー",     color: "bg-amber-50 border-amber-200 text-amber-700", desc: "金融業界標準オントロジー（FIBO）にFSA拡張クラスを追加した14クラス構成。" },
            ].map(item => (
              <div key={item.label} className={cn("rounded-lg border p-3", item.color)}>
                <div className="font-bold mb-1">{item.label}</div>
                <div className="leading-relaxed opacity-90">{item.desc}</div>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
              <GitBranch className="w-3.5 h-3.5" />操作の基本フロー
            </div>
            {[
              { label: "M規制カテゴリ選択", desc: "サイドメニュー上部の M1〜M8 ボタンで対象規制を切り替えます。M1=適合性原則。" },
              { label: "メインメニュー操作", desc: "取引処理→データ取込→推論実行→対応是正の業務フロー順に操作します。" },
              { label: "管理者メニュー操作", desc: "法令要件・オントロジー・監査・業務オペレーション。コンプライアンス担当者が使用します。" },
            ].map((s, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-bold text-white mt-0.5">{i + 1}</span>
                <div>
                  <span className="font-semibold text-slate-700">{s.label}</span>
                  <span className="text-slate-500"> — {s.desc}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">要件定義スライド</div>
            <BRTableSlide />
            <BRFlowSlide />
          </div>
        </div>
      </Card>

      {/* ── 画面別マニュアル（サイドバー + コンテンツ） ──────────── */}
      <div>
        <div className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-600" />
          画面別操作マニュアル
        </div>
        <div className="flex gap-0 rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm">

          {/* 内部サイドバー */}
          <div className="w-56 flex-shrink-0 border-r border-slate-200 bg-slate-50 overflow-y-auto" style={{ maxHeight: "680px" }}>
            <div className="p-2 space-y-0.5">
              {/* メインメニュー */}
              <div className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                メインメニュー
              </div>
              {MAIN_GROUPS.map(group => (
                <InternalSidebarGroup
                  key={group.id}
                  group={group}
                  activeHref={activeHref}
                  openId={openGroups.has(group.id) ? group.id : null}
                  onToggle={toggleGroup}
                  onSelect={setActiveHref}
                />
              ))}

              {/* 管理者メニュー */}
              <div className="px-3 py-1.5 mt-2 text-[9px] font-bold uppercase tracking-widest text-slate-400 border-t border-slate-200 pt-3">
                管理者メニュー
              </div>
              {ADMIN_GROUPS.map(group => (
                <InternalSidebarGroup
                  key={group.id}
                  group={group}
                  activeHref={activeHref}
                  openId={openGroups.has(group.id) ? group.id : null}
                  onToggle={toggleGroup}
                  onSelect={setActiveHref}
                />
              ))}
            </div>
          </div>

          {/* ドキュメントコンテンツ */}
          <div className="flex-1 overflow-y-auto p-6" style={{ maxHeight: "680px" }}>
            <DocContent href={activeHref} />
          </div>
        </div>
      </div>

      {/* ── 注意事項 ──────────────────────────────────────────────── */}
      <Card className="bg-amber-50 border-amber-200 shadow-sm">
        <CardContent className="p-4 flex gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-800 space-y-1">
            <div className="font-bold">本番環境の注意事項</div>
            <ul className="space-y-0.5 list-disc list-inside opacity-90">
              <li>推論実行は本番データに直接影響します。テスト環境で事前確認してください。</li>
              <li>オントロジー変更・削除は既存推論ルールに影響する場合があります。影響範囲分析を先に実行してください。</li>
              <li>顧客データの取込・変更は金商法上の記録保持義務があります。証跡を必ず確認してください。</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <div className="text-center py-4 text-[11px] text-slate-400 space-y-1">
        <div className="flex items-center justify-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>金商法ナレッジDB 操作マニュアル v1.0 — FIBO × SWRL Console</span>
        </div>
        <div>金融商品取引法第40条（適合性原則）対応システム | FSA準拠</div>
      </div>
    </div>
  );
}

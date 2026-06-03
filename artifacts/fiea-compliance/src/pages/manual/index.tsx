import { useState } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  BookOpen, TrendingUp, Database, BrainCircuit, ClipboardList,
  FileText, Layers, ScanSearch, Briefcase, ChevronRight, Shield,
  Network, GitBranch, AlertTriangle, CheckCircle2, Info,
  Star, Terminal, Search, ArrowRight,
} from "lucide-react";

interface Section {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  badge?: string;
  color: string;
  bg: string;
  summary: string;
  steps: { label: string; desc: string }[];
  tips?: string[];
  links?: { label: string; href: string }[];
}

const SECTIONS: Section[] = [
  {
    id: "overview",
    icon: Shield,
    title: "システム概要",
    color: "text-blue-700",
    bg: "bg-blue-50",
    summary:
      "金商法ナレッジDB は、金融商品取引法（FIEA）に基づく適合性原則コンプライアンスを FIBO オントロジーと SWRL 推論エンジンで自動化するシステムです。勧誘記録を取り込み、ルール違反を自動検知・是正管理します。",
    steps: [
      { label: "M規制カテゴリ", desc: "サイドメニュー上部の M1〜M8 ボタンで対象規制を切り替えます。M1=適合性原則、M2=説明義務（準備中）。" },
      { label: "メインメニュー", desc: "取引処理・データ取込・推論実行・対応是正の業務フロー順に並んでいます。" },
      { label: "管理者メニュー", desc: "法令要件・オントロジー・監査・業務オペレーション。コンプライアンス担当者が使用します。" },
    ],
    tips: [
      "★マークのメニュー項目は主要機能です。まずここから操作してください。",
      "ヘッダー右上の条文バッジ（例：金商法 第40条）はアクティブな規制を示します。",
    ],
  },
  {
    id: "dashboard",
    icon: TrendingUp,
    title: "取引処理ダッシュボード",
    badge: "P1",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    summary: "KPI・モニター画面で適合率・未解決違反・顧客数・アラート数をリアルタイムに把握します。",
    steps: [
      { label: "KPI確認", desc: "適合率（%）・未解決違反件数・顧客/商品数・未確認アラート数を上部カードで確認します。" },
      { label: "違反件数チャート", desc: "重要度別（重大/高/中）の棒グラフで違反傾向を把握します。" },
      { label: "発火SWRLルール", desc: "直近で発火した上位ルール（V-01〜V-10）の一覧を確認します。" },
      { label: "取引フロー監視", desc: "サブメニュー「取引フロー監視」でリアルタイムの取引フローを監視できます。" },
    ],
    tips: ["「0件の重大違反」が緑表示なら正常状態です。赤表示の場合は即時対応が必要です。"],
    links: [{ label: "ダッシュボードへ", href: "/" }],
  },
  {
    id: "ingest",
    icon: Database,
    title: "データ取込",
    badge: "P28-29",
    color: "text-sky-700",
    bg: "bg-sky-50",
    summary: "顧客の勧誘記録を CSV・API 経由でシステムに取り込みます。",
    steps: [
      { label: "取込一覧確認", desc: "メニュー「取込一覧」で既存の勧誘記録を確認します。顧客名・商品・リスクグレード・日時が表示されます。" },
      { label: "新規登録", desc: "「新規登録」ボタンから勧誘記録を手動入力します。顧客ID・商品ID・説明実施フラグ等を記入します。" },
      { label: "取込設定", desc: "CSV インポートの区切り文字・エンコーディング・マッピング列を設定します。" },
      { label: "データ変換", desc: "取込データを FIBO オントロジー形式に変換するルールを設定します。" },
    ],
    tips: ["勧誘記録の取込後、自動的に SWRL 推論が走り違反が検知されます。"],
    links: [{ label: "取込一覧へ", href: "/solicitations" }],
  },
  {
    id: "inference",
    icon: BrainCircuit,
    title: "推論実行",
    badge: "P30-34",
    color: "text-violet-700",
    bg: "bg-violet-50",
    summary: "SWRL ルール（V-01〜V-10）に基づいて勧誘記録の適合性を自動推論します。",
    steps: [
      { label: "推論コンソール ★", desc: "「推論コンソール」で SWRL 推論を手動実行します。対象データと実行モードを選択して「推論実行」ボタンを押します。" },
      { label: "推論実行管理", desc: "過去の推論ジョブ一覧・実行時間・検知件数を確認します。" },
      { label: "検知一覧", desc: "推論で検知された違反の詳細（ルールID・違反種別・重要度）を確認します。" },
      { label: "XAI推論パス ★", desc: "なぜ違反と判定されたかを SWRL 条件の TRUE/FALSE/SKIP で可視化します。根拠説明（XAI）機能です。" },
    ],
    tips: [
      "V-04（75歳以上高齢顧客）、V-05（重大違反）、V-10（暗号資産）は優先確認を推奨します。",
      "XAI推論パスで各条件の充足状況を確認することで、担当者への説明が容易になります。",
    ],
    links: [{ label: "推論コンソールへ", href: "/inference" }],
  },
  {
    id: "violations",
    icon: ClipboardList,
    title: "対応・是正",
    badge: "P35-39",
    color: "text-rose-700",
    bg: "bg-rose-50",
    summary: "検知された違反に対して、アラート管理・証跡記録・是正措置・案件管理を行います。",
    steps: [
      { label: "是正一覧", desc: "検知された違反の一覧です。ステータス（未対応/対応中/完了）・重要度・担当者でフィルタできます。" },
      { label: "アラート管理 ★", desc: "コンプライアンスアラートの受信・確認・エスカレーション管理を行います。" },
      { label: "証跡管理", desc: "違反対応の証跡を記録します。詳細ボタンで発火した SWRL 条件（TRUE/FALSE/SKIP）の詳細ログを確認できます。" },
      { label: "例外承認", desc: "正当な理由により違反扱いを除外する場合の承認フローです。" },
      { label: "是正措置", desc: "具体的な是正アクション（再説明・商品変更・契約解除等）を記録します。" },
      { label: "案件管理", desc: "複数違反をまとめた案件単位での管理・進捗追跡ができます。" },
    ],
    tips: [
      "証跡管理の「詳細」ボタンから SWRL 条件の詳細を確認することで、監査対応が容易になります。",
      "重大（Critical）違反は 24 時間以内の初動対応が推奨されます。",
    ],
    links: [
      { label: "是正一覧へ", href: "/violations" },
      { label: "証跡管理へ", href: "/violations/audit-trail" },
    ],
  },
  {
    id: "law",
    icon: FileText,
    title: "法令要件 → SWRL 生成",
    badge: "P8-15",
    color: "text-amber-700",
    bg: "bg-amber-50",
    summary: "金商法条文から法令要件を抽出し、SWRL 推論ルールへ変換するパイプラインを管理します。",
    steps: [
      { label: "法令ダッシュ ★", desc: "条文・要件・SWRLルールの統計サマリーとカバレッジを確認します。" },
      { label: "条文取込", desc: "金商法の条文テキストを取り込み、要件ごとに分割・タグ付けします。" },
      { label: "法令要件とSWRLマッピング ★", desc: "要件（REQ-01〜）と SWRL ルール（I-xx/V-xx）の対応関係を管理します。" },
      { label: "SWRLルール（I/V）★", desc: "I-ルール（推論生成）と V-ルール（違反検知）の一覧・詳細確認。PDF出力も可能です。" },
      { label: "変換ワークベンチ ★", desc: "条文テキストから SWRL ルールへの変換をインタラクティブに試作できます。" },
      { label: "パイプライン構造図", desc: "条文→要件→I/V-Rules→SWRL の変換パイプライン全体を図示します。全条文PDF出力も可能です。" },
      { label: "要件×ルールマトリクス", desc: "要件とルールの網羅状況をマトリクス形式で確認します。未カバー要件の発見に役立ちます。" },
    ],
    tips: [
      "I-ルール（推論）は OWL/RDF グラフへの新しいトリプル生成、V-ルール（違反）は違反インスタンス生成です。",
    ],
    links: [
      { label: "法令ダッシュへ", href: "/law" },
      { label: "SWRLルールへ", href: "/swrl-rules" },
    ],
  },
  {
    id: "ontology",
    icon: Layers,
    title: "オントロジー",
    badge: "P21-28",
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    summary: "FIBO オントロジークラス（14件）の管理と Neo4j グラフ DB の可視化・差分管理を行います。",
    steps: [
      { label: "FIBOビュー ★", desc: "14 件の FIBOクラスを一覧・詳細表示します。M1適合性での使用コンテキストも確認できます。" },
      { label: "オント管理", desc: "クラスの追加・編集・削除・Neo4j同期を行います。グラフ図タブで subClassOf 継承グラフを確認できます。" },
      { label: "GraphDB ★", desc: "Neo4j に格納された全ノード・関係を force-directed グラフで可視化します。フィルタ・検索・詳細パネル付き。" },
      { label: "マップ一覧", desc: "FIBO クラスと M1 要件のマッピング一覧です。" },
      { label: "OWL差分", desc: "オントロジーのバージョン間差分を確認します。変更管理・レビューに使用します。" },
    ],
    tips: [
      "FIBOクラスの種別：FIBO直接使用（青）/ FSA拡張（紫）/ FSA独自定義（橙）。",
      "GraphDB は Neo4j 接続時に全 103 ノード・リレーションを表示します。",
    ],
    links: [
      { label: "GraphDBへ", href: "/graph" },
      { label: "FIBOビューへ", href: "/fibo" },
    ],
  },
  {
    id: "audit",
    icon: ScanSearch,
    title: "監査・影響",
    badge: "P40-42",
    color: "text-teal-700",
    bg: "bg-teal-50",
    summary: "操作ログ・FIEA 規制対応状況・システム変更による影響範囲を管理します。",
    steps: [
      { label: "監査ログ", desc: "ユーザー操作・システムイベントの全ログを時系列で確認します。" },
      { label: "監査FIEA", desc: "FIEA 各条文への対応状況・証跡をレポート形式で確認します。規制当局への提出資料として使用します。" },
      { label: "影響範囲分析", desc: "オントロジーやルール変更時の影響ノード・影響推論数をシミュレーションします。" },
    ],
    links: [{ label: "監査ログへ", href: "/audit" }],
  },
  {
    id: "bizops",
    icon: Briefcase,
    title: "業務オペレーション",
    badge: "P43-46",
    color: "text-slate-700",
    bg: "bg-slate-100",
    summary: "商品登録・顧客管理・事前審査など、日常の業務オペレーションを管理します。",
    steps: [
      { label: "商品登録", desc: "金融商品（株式・債券・投信・デリバティブ等）を登録します。リスクグレード（1〜5）の設定が重要です。" },
      { label: "事前審査", desc: "新規顧客への商品提案前に適合性を事前チェックします。" },
      { label: "顧客管理", desc: "顧客プロフィール（年齢・投資経験・リスク許容度・資産状況）を管理します。" },
      { label: "業務オペ", desc: "日常業務ワークフロー（承認・レビュー・タスク管理）を管理します。" },
    ],
    tips: [
      "顧客の投資経験・年齢・資産状況は SWRL 推論の核心データです。正確な入力が重要です。",
      "75歳以上の顧客には V-04 ルールが自動適用されます（内閣府令117条）。",
    ],
    links: [{ label: "顧客管理へ", href: "/customers" }],
  },
];

/* ── Slide 1: BR 要件サマリーテーブル ── */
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

/* ── Slide 2: BR プロセスフロー全体図（スイムレーン） ── */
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

  const W = 880, LBL = 88, COL = (W - LBL) / BRS.length; // ≈ 88
  const HDR = 54, ROW = 54, SVG_H = HDR + FLOWS.length * ROW + 12;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
        <span className="w-5 h-5 rounded bg-violet-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
        業務要件処理プロセス全体図（BR-01〜BR-09）— 業務フロー別スイムレーン
      </div>
      <svg viewBox={`0 0 ${W} ${SVG_H}`} width="100%" style={{ display:"block" }}>
        {/* bg */}
        <rect width={W} height={SVG_H} fill="#f8fafc" rx={10} />
        <rect width={W} height={SVG_H} fill="none" stroke="#e2e8f0" strokeWidth={1} rx={10} />

        {/* phase bands */}
        {PHASES.map(p => (
          <g key={p.label}>
            <rect x={LBL + p.col * COL} y={0} width={p.span * COL} height={SVG_H} fill={p.fill} opacity={0.45} />
            <text x={LBL + p.col * COL + p.span * COL / 2} y={12} textAnchor="middle" fontSize={8.5} fill="#64748b" fontWeight="700">{p.label}</text>
          </g>
        ))}

        {/* BR header boxes */}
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

        {/* swimlane rows */}
        {FLOWS.map((flow, fi) => {
          const ry = HDR + fi * ROW;
          const c = FC[fi];
          return (
            <g key={flow}>
              <line x1={0} y1={ry} x2={W} y2={ry} stroke="#e2e8f0" strokeWidth={1} />
              {/* label */}
              <rect x={4} y={ry + 6} width={LBL - 10} height={ROW - 12} rx={6} fill={c} opacity={0.12} />
              <rect x={4} y={ry + 6} width={LBL - 10} height={ROW - 12} rx={6} fill="none" stroke={c} strokeWidth={1.2} />
              <text x={LBL / 2 - 3} y={ry + ROW / 2 + 3} textAnchor="middle" fontSize={8.5} fontWeight="800" fill={c}>{flow}</text>
              {/* cells */}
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
              {/* dashed connector between consecutive ✓ */}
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

        {/* bottom row line */}
        <line x1={0} y1={HDR + FLOWS.length * ROW} x2={W} y2={HDR + FLOWS.length * ROW} stroke="#e2e8f0" strokeWidth={1} />
      </svg>
    </div>
  );
}

const QUICK_LINKS = [
  { label: "ダッシュボード", href: "/", icon: TrendingUp, desc: "KPI確認" },
  { label: "推論コンソール", href: "/inference", icon: BrainCircuit, desc: "SWRL推論実行" },
  { label: "SWRLルール", href: "/swrl-rules", icon: Terminal, desc: "I/Vルール一覧" },
  { label: "GraphDB", href: "/graph", icon: Network, desc: "Neo4jグラフ表示" },
  { label: "証跡管理", href: "/violations/audit-trail", icon: ClipboardList, desc: "監査証跡" },
  { label: "FIBOビュー", href: "/fibo", icon: Layers, desc: "オントロジー確認" },
];

export default function ManualPage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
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

      {/* Quick links */}
      <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0 shadow-lg text-white">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-4 h-4 text-yellow-300" />
            <span className="font-semibold text-sm">クイックアクセス — よく使う画面</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {QUICK_LINKS.map((ql) => (
              <Link key={ql.href} href={ql.href}>
                <div className="flex items-center gap-2.5 bg-white/15 hover:bg-white/25 rounded-lg px-3 py-2.5 cursor-pointer transition-colors">
                  <ql.icon className="w-4 h-4 text-blue-100 flex-shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-white">{ql.label}</div>
                    <div className="text-[10px] text-blue-200">{ql.desc}</div>
                  </div>
                  <ArrowRight className="w-3 h-3 text-blue-300 ml-auto flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* SWRL overview card */}
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <GitBranch className="w-4 h-4 text-violet-600" />
            <span className="font-semibold text-sm">SWRL 推論の基本概念</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-[11px]">
            {[
              { label: "I-ルール（推論生成）", color: "bg-blue-50 border-blue-200 text-blue-700", desc: "勧誘記録から新しいトリプル（例: 高齢フラグ、デリバティブ未経験フラグ）を生成する推論ルール。I-01〜I-07。" },
              { label: "V-ルール（違反検知）", color: "bg-rose-50 border-rose-200 text-rose-700", desc: "生成されたトリプルを元に金商法違反インスタンスを生成するルール。V-01〜V-10。重要度：Critical/High/Medium。" },
              { label: "FIBO オントロジー", color: "bg-amber-50 border-amber-200 text-amber-700", desc: "金融業界標準オントロジー（FIBO）に FSA 拡張クラスを追加した14クラス構成。Neo4j に格納。" },
            ].map((item) => (
              <div key={item.label} className={cn("rounded-lg border p-3", item.color)}>
                <div className="font-bold mb-1">{item.label}</div>
                <div className="leading-relaxed opacity-90">{item.desc}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main sections */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider px-1">
          機能別ガイド
        </h2>
        {SECTIONS.map((sec) => {
          const open = activeSection === sec.id;
          return (
            <Card
              key={sec.id}
              className={cn("bg-white border-border shadow-sm overflow-hidden transition-all", open && "ring-1 ring-blue-200")}
            >
              {/* Section header */}
              <button
                className="w-full text-left"
                onClick={() => setActiveSection(open ? null : sec.id)}
              >
                <div className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50/60 transition-colors">
                  <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", sec.bg)}>
                    <sec.icon className={cn("w-4 h-4", sec.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-800">{sec.title}</span>
                      {sec.badge && (
                        <Badge variant="outline" className="text-[9px] font-mono text-slate-400">{sec.badge}</Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{sec.summary}</p>
                  </div>
                  <ChevronRight className={cn("w-4 h-4 text-slate-400 flex-shrink-0 transition-transform", open && "rotate-90")} />
                </div>
              </button>

              {/* Section content */}
              {open && (
                <div className="border-t border-slate-100 px-5 py-4 space-y-4">
                  {/* Summary */}
                  <p className="text-sm text-slate-600 leading-relaxed">{sec.summary}</p>

                  {/* Steps */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">操作手順</div>
                    <ol className="space-y-2">
                      {sec.steps.map((step, i) => (
                        <li key={i} className="flex gap-3 text-sm">
                          <span className={cn("flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white mt-0.5", sec.bg.replace("bg-", "bg-").replace("-50", "-500") )}>
                            {i + 1}
                          </span>
                          <div className="flex-1">
                            <span className="font-semibold text-slate-700">{step.label}</span>
                            <span className="text-slate-500"> — {step.desc}</span>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Tips */}
                  {sec.tips && sec.tips.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">ポイント</div>
                      {sec.tips.map((tip, i) => (
                        <div key={i} className="flex gap-2 text-xs text-slate-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ── 要件定義スライド（システム概要のみ） ── */}
                  {sec.id === "overview" && (
                    <div className="space-y-5 pt-2">
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide border-t border-slate-100 pt-3">
                        要件定義スライド
                      </div>
                      <BRTableSlide />
                      <BRFlowSlide />
                    </div>
                  )}

                  {/* Links */}
                  {sec.links && sec.links.length > 0 && (
                    <div className="flex gap-2 flex-wrap pt-1">
                      {sec.links.map((lnk) => (
                        <Link key={lnk.href} href={lnk.href}>
                          <div className={cn("flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer transition-colors", sec.bg, sec.color, "border-current/20 hover:opacity-80")}>
                            <ArrowRight className="w-3 h-3" />
                            {lnk.label}
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Warning box */}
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

      {/* Contact */}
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

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Scale, BookOpen, ShieldAlert, Zap, CheckCircle2, AlertTriangle,
  ChevronDown, ChevronRight, ExternalLink, FileText, ArrowRight,
} from "lucide-react";

// ── 法令条文データ（PDFに基づく） ──────────────────────────────────────────

const ARTICLES = [
  {
    id: "art-40",
    code: "第40条",
    subCode: "",
    title: "不適当勧誘の禁止（適合性原則）",
    chapter: "金融商品取引法 第3章第1節",
    category: "core",
    categoryLabel: "適合性原則",
    status: "適用中",
    desc: "金融商品取引業者等は、業務の運営の状況が公益に反し、又は投資者の保護に支障を生じさせるおそれがある行為として内閣府令に定めるものをしてはならない。（知識・経験・財産・目的に照らして不適当な勧誘の禁止）",
    derivNote: "OTCデリバティブ取引における法人顧客の経験・知識・財務状況に照らした適合性判定の主根拠。",
    borderColor: "border-l-blue-600",
    requirements: 7,
    rules: ["V-M1-01", "V-M1-02", "V-M1-03", "V-M1-05", "V-M1-06", "V-B1-16", "V-B1-OPT-03"],
    v2Rules: ["V-B1-16", "V-B1-OPT-03"],
  },
  {
    id: "art-40-2",
    code: "第40条の2",
    subCode: "",
    title: "説明義務（重要事項の説明）",
    chapter: "金融商品取引法 第3章第1節",
    category: "core",
    categoryLabel: "適合性原則",
    status: "適用中",
    desc: "金融商品取引業者等は、金融商品取引契約を締結しようとするときは、顧客の知識・経験・財産の状況・目的に照らして当該顧客に理解されるために必要な方法及び程度による説明をすることなく、当該金融商品取引契約を締結してはならない。",
    derivNote: "通貨オプション（非線形損益・バリア条件・プレミアム）の追加説明義務。V-B1-14・V-B1-OPT-01/02のSWRLルール根拠。",
    borderColor: "border-l-violet-600",
    requirements: 5,
    rules: ["V-M1-08", "V-M1-09", "V-B1-14", "V-B1-OPT-01", "V-B1-OPT-02"],
    v2Rules: ["V-B1-14", "V-B1-OPT-01", "V-B1-OPT-02"],
  },
  {
    id: "art-37-3",
    code: "第37条の3",
    subCode: "",
    title: "契約締結前書面の交付義務",
    chapter: "金融商品取引法 第3章第1節",
    category: "disclosure",
    categoryLabel: "書面交付",
    status: "適用中（修正）",
    desc: "金融商品取引業者等は、金融商品取引契約を締結しようとするときは、あらかじめ、顧客に対し、商品概要・リスク・手数料・元本割れの可能性等を記載した書面を交付しなければならない。",
    derivNote: "v2.0でV-M1-08を「契約締結前交付書面未交付」中心に修正。有効期限管理を追加したV-B1-08B（書面期限切れ）を新設。",
    borderColor: "border-l-amber-600",
    requirements: 4,
    rules: ["V-M1-08", "V-B1-08B"],
    v2Rules: ["V-B1-08B"],
  },
  {
    id: "art-38",
    code: "第38条",
    subCode: "第2号",
    title: "禁止行為 — 断定的判断の提供禁止",
    chapter: "金融商品取引法 第3章第1節",
    category: "prohibition",
    categoryLabel: "禁止行為",
    status: "適用中",
    desc: "金融商品取引業者等の禁止行為：不確実な事項について断定的判断を提供し、又は確実であると誤認させるおそれのあることを告げて金融商品取引契約の締結の勧誘をする行為。",
    derivNote: "デリバ勧誘で「必ず円高になる」等の断定的判断を提供した場合に Critical 違反（V-B1-13）が即時トリガーされる。",
    borderColor: "border-l-red-600",
    requirements: 2,
    rules: ["V-B1-13"],
    v2Rules: ["V-B1-13"],
  },
  {
    id: "art-38-2",
    code: "第38条の2",
    subCode: "第1・2号",
    title: "勧誘規制 — 不招請勧誘禁止・再勧誘禁止",
    chapter: "金融商品取引法 第3章第1節",
    category: "prohibition",
    categoryLabel: "禁止行為",
    status: "適用中",
    desc: "（第1号）顧客が契約締結の勧誘を受けることを希望しない旨を表示した場合の再勧誘の禁止。（第2号）店頭デリバティブ取引に関する不招請勧誘の禁止（顧客の事前意思確認なしの勧誘）。",
    derivNote: "OTCデリバ特有の規制。不招請勧誘（V-B1-12）・再勧誘禁止（V-B1-11）。法人ヘッジ目的（I-B1-08）・特定投資家（I-B1-09）は除外対象。",
    borderColor: "border-l-red-500",
    requirements: 3,
    rules: ["V-B1-11", "V-B1-12", "I-B1-07"],
    v2Rules: ["V-B1-11", "V-B1-12", "I-B1-07"],
  },
  {
    id: "art-39",
    code: "第39条",
    subCode: "",
    title: "損失補填等の禁止",
    chapter: "金融商品取引法 第3章第1節",
    category: "prohibition",
    categoryLabel: "禁止行為",
    status: "適用中",
    desc: "金融商品取引業者等及びその役職員は、有価証券の売買その他の取引（デリバ取引含む）につき、顧客に対して損失の全部又は一部を補填し、又は利益を追加するため、財産上の利益を提供することを約束・提供してはならない。",
    derivNote: "デリバ取引における損失補填・特別利益の約束がV-B1-15 Critical違反を即時トリガー。",
    borderColor: "border-l-red-700",
    requirements: 2,
    rules: ["V-B1-15"],
    v2Rules: ["V-B1-15"],
  },
  {
    id: "art-45",
    code: "第45条",
    subCode: "",
    title: "特定投資家への適用除外",
    chapter: "金融商品取引法 第3章第1節",
    category: "exemption",
    categoryLabel: "適用除外",
    status: "適用中",
    desc: "適格機関投資家その他政令で定める投資家（特定投資家）を相手方として業務を行う場合、適合性原則（第40条）・説明義務（第40条の2）・不招請勧誘禁止（第38条の2第1号）等の規定は適用されない。",
    derivNote: "I-B1-09 ProfessionalInvestorExempt が推論されると、V-B1-12（不招請勧誘）・V-B1-16（経験不整合）等のV-Rulesがスキップされる。",
    borderColor: "border-l-emerald-600",
    requirements: 2,
    rules: ["I-B1-09"],
    v2Rules: ["I-B1-09"],
  },
  {
    id: "art-ord-117",
    code: "内閣府令117条",
    subCode: "",
    title: "高齢顧客への追加説明・確認義務",
    chapter: "金融商品取引業等に関する内閣府令",
    category: "cabinet",
    categoryLabel: "府令",
    status: "適用中（継承）",
    desc: "金融商品取引業者等は、70歳以上の高齢顧客に複雑な金融商品を勧誘する際、顧客の理解度確認・家族等への同席推奨・複数回の説明等の追加措置を講じなければならない。",
    derivNote: "v1.0から継承。法人顧客では担当者が高齢者の場合に適用。V-M1-04・V-M1-05で引き続き参照。",
    borderColor: "border-l-amber-400",
    requirements: 3,
    rules: ["V-M1-04", "V-M1-05"],
    v2Rules: [],
  },
  {
    id: "art-ord-164",
    code: "施行令16条の4",
    subCode: "",
    title: "不招請勧誘禁止の適用除外 — 法人ヘッジ目的",
    chapter: "金融商品取引法施行令",
    category: "exemption",
    categoryLabel: "適用除外",
    status: "適用中",
    desc: "外貨建て債務等の実需を有する法人顧客が、当該実需に対するリスクヘッジを目的として店頭デリバティブ取引の勧誘を受ける場合、不招請勧誘禁止（第38条の2第1号）の規定は適用されない。",
    derivNote: "I-B1-08 CorporateHedgeExemptCandidate が推論されると、V-B1-12（不招請勧誘）がスキップされる。法人顧客登録時のisHedgePurpose=trueが根拠。",
    borderColor: "border-l-teal-600",
    requirements: 2,
    rules: ["I-B1-08"],
    v2Rules: ["I-B1-08"],
  },
];

// ── 要件マッピング（条文→SWRLルール） ────────────────────────────────────────

const REQUIREMENTS: {
  id: string; articleId: string; code: string; title: string;
  fiboClass: string; ruleId: string; isNew: boolean;
}[] = [
  { id: "r-01", articleId: "art-40",   code: "REQ-B1-01", title: "デリバ経験帯と商品リスクグレードの照合",                  fiboClass: "fsa:LowDerivativeExperienceAccountHolder", ruleId: "V-B1-16",     isNew: true  },
  { id: "r-02", articleId: "art-40",   code: "REQ-B1-02", title: "資産帯と高リスクOTC商品の照合",                          fiboClass: "fsa:CorporateAccountHolder",               ruleId: "V-M1-02",     isNew: false },
  { id: "r-03", articleId: "art-40",   code: "REQ-B1-03", title: "通貨オプション × 実需確認（投機目的チェック）",            fiboClass: "fsa:CorporateHedgerAccountHolder",         ruleId: "V-B1-OPT-03", isNew: true  },
  { id: "r-04", articleId: "art-40-2", code: "REQ-B1-04", title: "通貨オプション非線形損益の説明確認",                      fiboClass: "fsa:CurrencyOptionExplanationRecord",      ruleId: "V-B1-14",     isNew: true  },
  { id: "r-05", articleId: "art-40-2", code: "REQ-B1-05", title: "バリア付き通貨オプションのバリア条件説明確認",             fiboClass: "fsa:BarrierOptionInstrument",              ruleId: "V-B1-OPT-01", isNew: true  },
  { id: "r-06", articleId: "art-40-2", code: "REQ-B1-06", title: "通貨オプションのプレミアム説明確認",                      fiboClass: "fsa:CurrencyOptionSolicitationRecord",    ruleId: "V-B1-OPT-02", isNew: true  },
  { id: "r-07", articleId: "art-37-3", code: "REQ-B1-07", title: "契約締結前交付書面の交付確認",                           fiboClass: "fsa:SolicitationRecord",                  ruleId: "V-M1-08",     isNew: false },
  { id: "r-08", articleId: "art-37-3", code: "REQ-B1-08", title: "書面有効期限の管理（期限切れ検出）",                      fiboClass: "fsa:SolicitationRecord",                  ruleId: "V-B1-08B",    isNew: true  },
  { id: "r-09", articleId: "art-38",   code: "REQ-B1-09", title: "断定的判断提供の検出（第38条第2号）",                     fiboClass: "fsa:SolicitationRecord",                  ruleId: "V-B1-13",     isNew: true  },
  { id: "r-10", articleId: "art-38-2", code: "REQ-B1-10", title: "勧誘受託意思の事前確認",                                 fiboClass: "fsa:SolicitationRecord",                  ruleId: "I-B1-07",     isNew: true  },
  { id: "r-11", articleId: "art-38-2", code: "REQ-B1-11", title: "不招請勧誘への該当チェック（OTC × 意思未確認）",           fiboClass: "fsa:CorporateAccountHolder",               ruleId: "V-B1-12",     isNew: true  },
  { id: "r-12", articleId: "art-38-2", code: "REQ-B1-12", title: "拒否後の再勧誘禁止チェック",                             fiboClass: "fsa:SolicitationRecord",                  ruleId: "V-B1-11",     isNew: true  },
  { id: "r-13", articleId: "art-39",   code: "REQ-B1-13", title: "損失補填・特別利益の約束の検出",                          fiboClass: "fsa:SolicitationRecord",                  ruleId: "V-B1-15",     isNew: true  },
  { id: "r-14", articleId: "art-45",   code: "REQ-B1-14", title: "特定投資家該当性の推論と適用除外マーキング",               fiboClass: "fsa:ProfessionalInvestorAccountHolder",    ruleId: "I-B1-09",     isNew: true  },
  { id: "r-15", articleId: "art-ord-164", code: "REQ-B1-15", title: "法人ヘッジ目的による不招請勧誘除外の推論",              fiboClass: "fsa:CorporateHedgerAccountHolder",         ruleId: "I-B1-08",     isNew: true  },
];

// ── パイプラインステップ ──────────────────────────────────────────────────────

const PIPELINE = [
  { label: "条文取込",     icon: BookOpen,     color: "bg-blue-50 border-blue-200 text-blue-700",       done: true },
  { label: "FIBO分類",    icon: Scale,        color: "bg-violet-50 border-violet-200 text-violet-700",  done: true },
  { label: "要件抽出",    icon: FileText,     color: "bg-amber-50 border-amber-200 text-amber-700",     done: true },
  { label: "SWRL生成",    icon: Zap,          color: "bg-rose-50 border-rose-200 text-rose-700",        done: true },
  { label: "違反検知",    icon: AlertTriangle, color: "bg-red-50 border-red-200 text-red-700",          done: true },
  { label: "判定出力",    icon: CheckCircle2, color: "bg-green-50 border-green-200 text-green-700",     done: false },
];

const CAT_COLORS: Record<string, string> = {
  core:       "bg-blue-100 text-blue-700 border-blue-200",
  disclosure: "bg-amber-100 text-amber-700 border-amber-200",
  prohibition:"bg-red-100 text-red-700 border-red-200",
  exemption:  "bg-emerald-100 text-emerald-700 border-emerald-200",
  cabinet:    "bg-orange-100 text-orange-700 border-orange-200",
};

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function B1Law() {
  const [activeTab, setActiveTab] = useState<"articles" | "requirements" | "pipeline">("articles");
  const [expanded, setExpanded] = useState<string | null>(null);

  const totalArticles = ARTICLES.length;
  const totalReqs     = REQUIREMENTS.length;
  const newRules      = ARTICLES.flatMap((a) => a.v2Rules).filter((v, i, arr) => arr.indexOf(v) === i);
  const totalNew      = newRules.length;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* ヘッダー */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Scale className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">法令要件ダッシュボード（B1）</h1>
          <span className="text-[10px] bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full border border-violet-200">v2.0</span>
        </div>
        <p className="text-xs text-slate-500">
          デリバティブ取引対応版 — 対象条文：第38条・第38条の2・第39条・第40条・第40条の2・第37条の3・第45条・施行令16条の4
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "対象条文",     value: totalArticles, sub: "v1.0継承 + B1追加",  color: "text-blue-600",    bg: "bg-blue-50 border-blue-100"   },
          { label: "法令要件",     value: totalReqs,     sub: "FIBO分類済み",       color: "text-violet-600",  bg: "bg-violet-50 border-violet-100"},
          { label: "B1新規ルール", value: totalNew,      sub: "v2.0 NEW追加",       color: "text-red-500",     bg: "bg-red-50 border-red-100"     },
          { label: "SWRLカバレッジ", value: "100%",      sub: "全条文→ルール変換済", color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-100"},
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
            <div className="text-[10px] text-slate-500">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* タブ */}
      <div className="flex gap-1 border-b border-slate-200">
        {([
          { id: "articles",     label: "条文一覧" },
          { id: "requirements", label: "法令要件マッピング" },
          { id: "pipeline",     label: "法令→SWRL パイプライン" },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
              activeTab === t.id
                ? "border-violet-600 text-violet-700"
                : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 条文一覧 */}
      {activeTab === "articles" && (
        <div className="space-y-3">
          {ARTICLES.map((art) => (
            <div
              key={art.id}
              className={cn(
                "bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden border-l-4",
                art.borderColor
              )}
            >
              <button
                className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors"
                onClick={() => setExpanded(expanded === art.id ? null : art.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="text-[11px] font-bold text-slate-500 font-mono tracking-wide">{art.code}{art.subCode}</span>
                      <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", CAT_COLORS[art.category])}>
                        {art.categoryLabel}
                      </span>
                      <span className={cn(
                        "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                        art.v2Rules.length > 0
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-slate-50 text-slate-500 border-slate-200"
                      )}>
                        {art.v2Rules.length > 0 ? `v2.0追加 ${art.v2Rules.length}ルール` : "v1.0継承"}
                      </span>
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200">
                        {art.status}
                      </span>
                    </div>
                    <div className="text-[13.5px] font-bold text-slate-800">{art.title}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{art.chapter}</div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-center">
                      <div className="text-base font-bold text-slate-700">{art.requirements}</div>
                      <div className="text-[9px] text-slate-400">要件数</div>
                    </div>
                    <div className="text-center">
                      <div className="text-base font-bold text-slate-700">{art.rules.length}</div>
                      <div className="text-[9px] text-slate-400">ルール数</div>
                    </div>
                    {expanded === art.id
                      ? <ChevronDown className="w-4 h-4 text-slate-400" />
                      : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>
              </button>

              {expanded === art.id && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-3">
                  {/* 条文本文 */}
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">条文概要</div>
                    <p className="text-[12.5px] text-slate-700 leading-relaxed">{art.desc}</p>
                  </div>
                  {/* デリバ特記 */}
                  <div className="bg-violet-50 border border-violet-200 rounded px-3 py-2">
                    <div className="text-[10px] font-semibold text-violet-600 mb-1">▶ B1デリバ適合性原則での意義</div>
                    <p className="text-[12px] text-violet-800">{art.derivNote}</p>
                  </div>
                  {/* 関連SWRLルール */}
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">関連SWRLルール</div>
                    <div className="flex flex-wrap gap-1.5">
                      {art.rules.map((r) => (
                        <span
                          key={r}
                          className={cn(
                            "text-[10px] font-bold px-2.5 py-1 rounded-full border font-mono",
                            art.v2Rules.includes(r)
                              ? "bg-rose-100 text-rose-700 border-rose-300"
                              : "bg-blue-100 text-blue-700 border-blue-200"
                          )}
                        >
                          {r}
                          {art.v2Rules.includes(r) && <span className="ml-1 text-[8px]">NEW</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 法令要件マッピング */}
      {activeTab === "requirements" && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="grid grid-cols-[90px_120px_1fr_180px_110px_70px] bg-slate-100 border-b border-slate-200 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
            <div className="px-3 py-2.5 border-r border-slate-200">要件ID</div>
            <div className="px-3 py-2.5 border-r border-slate-200">根拠条文</div>
            <div className="px-3 py-2.5 border-r border-slate-200">要件名</div>
            <div className="px-3 py-2.5 border-r border-slate-200">FIBOクラス</div>
            <div className="px-3 py-2.5 border-r border-slate-200 text-center">SWRLルール</div>
            <div className="px-3 py-2.5 text-center">区分</div>
          </div>
          {REQUIREMENTS.map((r) => {
            const art = ARTICLES.find((a) => a.id === r.articleId);
            return (
              <div
                key={r.id}
                className="grid grid-cols-[90px_120px_1fr_180px_110px_70px] border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors min-h-[44px] items-center"
              >
                <div className="px-3 py-2.5 border-r border-slate-100">
                  <span className="text-[10px] font-mono text-slate-500">{r.code}</span>
                </div>
                <div className="px-3 py-2.5 border-r border-slate-100">
                  <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded border", art ? CAT_COLORS[art.category] : "")}>
                    {art?.code}
                  </span>
                </div>
                <div className="px-3 py-2.5 border-r border-slate-100">
                  <span className="text-[12px] text-slate-700">{r.title}</span>
                </div>
                <div className="px-3 py-2.5 border-r border-slate-100">
                  <span className="text-[9.5px] font-mono text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">{r.fiboClass}</span>
                </div>
                <div className="px-3 py-2.5 border-r border-slate-100 text-center">
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded-full font-mono",
                    r.isNew ? "bg-rose-100 text-rose-700" : "bg-blue-100 text-blue-700"
                  )}>
                    {r.ruleId}
                  </span>
                </div>
                <div className="px-3 py-2.5 text-center">
                  <span className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                    r.isNew
                      ? "bg-rose-50 text-rose-600 border-rose-200"
                      : "bg-slate-50 text-slate-500 border-slate-200"
                  )}>
                    {r.isNew ? "NEW" : "継承"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* パイプライン */}
      {activeTab === "pipeline" && (
        <div className="space-y-4">
          {/* ステップ可視化 */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-5">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-4">
              B1 法令→SWRL生成パイプライン
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {PIPELINE.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={cn("flex flex-col items-center gap-1 px-4 py-3 rounded-lg border-2 min-w-[80px]", step.color)}>
                    <step.icon className="w-5 h-5" />
                    <span className="text-[11px] font-semibold text-center leading-tight">{step.label}</span>
                    <span className="text-[9px]">{step.done ? "✓ 完了" : "○ 予定"}</span>
                  </div>
                  {i < PIPELINE.length - 1 && <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0" />}
                </div>
              ))}
            </div>
          </div>

          {/* v1.0→v2.0変更点サマリー */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-violet-700 text-white px-4 py-2.5 text-[12.5px] font-semibold">
              v1.0 → v2.0 主な変更点（B1デリバ対応）
            </div>
            <div className="divide-y divide-slate-100">
              {[
                { no: "①", title: "商品クラス拡張",      desc: "OTCデリバ4類型（金利スワップ/通貨スワップ/通貨オプション/バリア付き）を個別クラスとして追加定義", date: "2026-06-13" },
                { no: "②", title: "顧客属性拡張",        desc: "法人格・権限確認・機関意思決定・特定投資家該当性をCorporateAccountHolderクラスに追加", date: "2026-06-13" },
                { no: "③", title: "勧誘規制ルール追加",  desc: "I-B1-07（勧誘受託意思）/ V-B1-11（再勧誘禁止）/ V-B1-12（不招請勧誘）/ V-B1-13（断定的判断）を新規追加", date: "2026-06-13" },
                { no: "④", title: "書面交付ルール修正",  desc: "V-M1-08を「契約締結前交付書面」中心に修正。V-B1-08B（有効期限切れ）を新設", date: "2026-06-13" },
                { no: "⑤", title: "通貨オプション専用ルール", desc: "V-B1-14（非線形損益）/ V-B1-OPT-01（バリア未説明）/ V-B1-OPT-02（プレミアム未説明）/ V-B1-OPT-03（実需確認）を追加", date: "2026-06-13" },
                { no: "⑥", title: "適合性判定出力拡張",  desc: "fsa:SuitabilityDecisionクラスに総合判定・例外承認・承認者記録を追加。V-B1-JUDGE-01/02で判定ロジックを形式化", date: "2026-06-13" },
              ].map((item) => (
                <div key={item.no} className="px-5 py-3 flex items-start gap-3 hover:bg-slate-50">
                  <span className="w-6 h-6 bg-violet-100 text-violet-700 rounded-full text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {item.no}
                  </span>
                  <div className="flex-1">
                    <div className="text-[12.5px] font-semibold text-slate-800 mb-0.5">{item.title}</div>
                    <div className="text-[11.5px] text-slate-600">{item.desc}</div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{item.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="text-[10px] text-slate-400 text-right">
        根拠: 金商法 適合性原則 SWRL知識モデル デリバティブ取引対応版 v2.0 | 2026-06-13
      </p>
    </div>
  );
}

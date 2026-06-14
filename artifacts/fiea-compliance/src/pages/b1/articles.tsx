import { useState } from "react";
import { cn } from "@/lib/utils";
import { BookOpen, CheckCircle2, ChevronDown, ChevronRight, FileText, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const ARTICLES = [
  {
    code: "第40条",
    law: "金融商品取引法",
    chapter: "第3章第1節",
    title: "不適当勧誘の禁止（適合性原則）",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-blue-600",
    badgeColor: "bg-blue-100 text-blue-700 border-blue-200",
    fullText: `金融商品取引業者等は、業務の運営の状況が公益に反し、又は投資者の保護に支障を生じさせるおそれがある行為として内閣府令で定めるものをしてはならない。

（内閣府令による禁止行為：知識・経験・財産・目的に照らして不適当な勧誘）
一　金融商品取引業者等が、顧客の知識、経験、財産の状況及び当該金融商品取引契約を締結する目的に照らして不適当と認められる勧誘を行って投資者の保護に欠けることとなるおそれがある行為`,
    requirements: [
      "法人顧客のリスク許容度と取引対象商品の整合性確認",
      "OTCデリバ取引における法人顧客の経験・知識の確認",
      "財務状況（資本力・与信枠等）の確認",
      "内部管理体制の有無確認",
      "リスクグレード（Grade1〜5）の判定",
      "ヘッジ目的（I-B1-08）・特定投資家（I-B1-09）の除外判定",
      "デリバ経験なし×高リスク商品の勧誘停止（V-B1-16）",
    ],
    relatedRules: ["I-B1-08", "I-B1-09", "V-B1-16", "V-B1-OPT-03", "V-B1-JUDGE-01", "V-B1-JUDGE-02", "V-B1-JUDGE-03"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
  {
    code: "第40条の2",
    law: "金融商品取引法",
    chapter: "第3章第1節",
    title: "説明義務（重要事項の説明）",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-violet-600",
    badgeColor: "bg-violet-100 text-violet-700 border-violet-200",
    fullText: `金融商品取引業者等は、金融商品取引契約を締結しようとするときは、顧客の知識、経験、財産の状況及び当該金融商品取引契約を締結する目的に照らして、当該顧客に理解されるために必要な方法及び程度による説明をしなければならない。

２　前項の規定による説明は、説明書面の交付その他の内閣府令で定める方法により行わなければならない。

（OTCデリバ特有追加事項）
通貨オプション取引については、非線形損益構造・バリア条件・プレミアム等の追加説明が必要。`,
    requirements: [
      "商品リスク特性の説明（非線形損益・バリア条件・プレミアム等）",
      "通貨オプション非線形損益構造の説明（V-B1-14）",
      "バリア付き通貨オプションのノックイン/ノックアウト条件説明（V-B1-OPT-01）",
      "通貨オプションプレミアムの説明（V-B1-OPT-02）",
      "説明記録の作成・保存（CurrencyOptionExplanationRecord）",
    ],
    relatedRules: ["V-B1-14", "V-B1-OPT-01", "V-B1-OPT-02"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
  {
    code: "第37条の3",
    law: "金融商品取引法",
    chapter: "第3章第1節",
    title: "契約締結前書面の交付義務",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-amber-600",
    badgeColor: "bg-amber-100 text-amber-700 border-amber-200",
    fullText: `金融商品取引業者等は、金融商品取引契約を締結しようとするときは、あらかじめ、顧客に対し、内閣府令で定めるところにより、次に掲げる事項を記載した書面を交付しなければならない。
一　当該金融商品取引業者等の商号、名称又は氏名及び住所
二　当該金融商品取引業者等が行う金融商品取引業の内容に関する事項
三　当該金融商品取引契約の概要
四　手数料、報酬その他の対価に関する事項
五　損失が生ずるおそれがある場合にはその旨及び損失の額
六　その他内閣府令で定める事項`,
    requirements: [
      "書面交付（電子交付可）の事前実施",
      "重要事項（リスク・手数料・元本割れ等）の記載",
      "書面有効期限の管理（v2.0追加：V-B1-08B）",
      "電子交付の場合の適式な手続き遵守",
    ],
    relatedRules: ["V-M1-08", "V-B1-08B"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
  {
    code: "第38条第2号",
    law: "金融商品取引法",
    chapter: "第3章第1節",
    title: "禁止行為 — 断定的判断の提供禁止",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-red-600",
    badgeColor: "bg-red-100 text-red-700 border-red-200",
    fullText: `金融商品取引業者等は、次に掲げる行為をしてはならない。
二　不確実な事項について断定的判断を提供し、又は確実であると誤認させるおそれのあることを告げて金融商品取引契約の締結の勧誘をする行為

（例）「必ず円高になります」「絶対に損はしません」等の発言はすべて本条に該当。`,
    requirements: [
      "勧誘時の断定的判断の提供禁止（口頭・書面・電子媒体）",
      "「必ず」「絶対に」「確実に」等の確定表現の使用禁止",
    ],
    relatedRules: ["V-B1-13"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
  {
    code: "第38条の2",
    law: "金融商品取引法",
    chapter: "第3章第1節",
    title: "勧誘規制 — 不招請勧誘禁止・再勧誘禁止",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-red-500",
    badgeColor: "bg-orange-100 text-orange-700 border-orange-200",
    fullText: `金融商品取引業者等は、次に掲げる行為をしてはならない。
一　顧客が契約締結の勧誘を受けることを希望しない旨を表示した後も勧誘する行為（再勧誘の禁止）
二　店頭デリバティブ取引に関し、顧客の勧誘受託意思を確認することなく行う勧誘（不招請勧誘の禁止）

（適用除外）法人が事業上のヘッジを目的とする場合（I-B1-08）、特定投資家の場合（I-B1-09）は適用外。`,
    requirements: [
      "勧誘受託意思確認書の事前取得（I-B1-07）",
      "不招請勧誘の禁止（勧誘意思確認なしの勧誘開始禁止）（V-B1-12）",
      "再勧誘禁止（顧客が拒否した後の勧誘再開禁止）（V-B1-11）",
    ],
    relatedRules: ["I-B1-07", "V-B1-11", "V-B1-12"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
  {
    code: "第39条",
    law: "金融商品取引法",
    chapter: "第3章第1節",
    title: "損失補填等の禁止",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-red-700",
    badgeColor: "bg-red-100 text-red-700 border-red-200",
    fullText: `金融商品取引業者等及びその役職員は、有価証券の売買その他の取引（デリバ取引含む）につき、顧客に対して損失の全部又は一部を補填し、又は利益を追加するため、財産上の利益を提供することを約束・提供してはならない。

（禁止行為）
一　損失補填の事前約束
二　損失補填の事後提供
三　特別の利益の提供約束・提供`,
    requirements: [
      "損失補填の約束の禁止（口頭含む）（V-B1-15）",
      "特別利益提供の禁止（V-B1-15）",
    ],
    relatedRules: ["V-B1-15"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
  {
    code: "第45条",
    law: "金融商品取引法",
    chapter: "第3章第1節",
    title: "特定投資家への適用除外",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-emerald-600",
    badgeColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    fullText: `第37条の4・第37条の6・第40条・第40条の2・第38条の2第1号の規定は、特定投資家（適格機関投資家その他政令で定める者）を相手方として行う場合には、適用しない。

（特定投資家の例）
・適格機関投資家（銀行・証券会社・保険会社等）
・政令第31号で定める者（上場会社・資本金5億円以上等）`,
    requirements: [
      "特定投資家該当性の確認（I-B1-09 ProfessionalInvestorExempt）",
      "適用除外の場合のV-Rule群スキップ処理",
    ],
    relatedRules: ["I-B1-09"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
];

export default function B1Articles() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-5 h-5 text-blue-600" />
          <h1 className="text-lg font-bold text-slate-800">条文取込（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 対象条文の取込・管理（金商法第37条〜第45条）
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "取込済条文数", value: ARTICLES.length,                                  sub: "全条文",    color: "text-blue-700",   bg: "bg-blue-50 border-blue-100" },
          { label: "法令要件数合計", value: ARTICLES.reduce((s, a) => s + a.requirements.length, 0), sub: "Req-B1-01〜", color: "text-violet-700", bg: "bg-violet-50 border-violet-100" },
          { label: "関連SWRLルール", value: [...new Set(ARTICLES.flatMap((a) => a.relatedRules))].length, sub: "I/V-Rules", color: "text-amber-700",  bg: "bg-amber-50 border-amber-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
            <div className="text-[10px] text-slate-400">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* 条文一覧 */}
      <div className="space-y-2.5">
        {ARTICLES.map((a) => {
          const open = expanded === a.code;
          return (
            <div key={a.code} className={cn("bg-white border-l-4 border border-slate-200 rounded-lg shadow-sm overflow-hidden", a.borderColor)}>
              <button
                className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors"
                onClick={() => setExpanded(open ? null : a.code)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className={cn("text-[10px] font-bold font-mono px-2 py-0.5 rounded border", a.badgeColor)}>{a.code}</span>
                      <span className="text-[10px] text-slate-400">{a.law} {a.chapter}</span>
                      <span className="text-[10px] font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />{a.importStatus} {a.importDate}
                      </span>
                    </div>
                    <div className="text-[13.5px] font-bold text-slate-800">{a.title}</div>
                    <div className="flex gap-1 mt-1.5 flex-wrap">
                      {a.relatedRules.map((r) => (
                        <span key={r} className="text-[9.5px] font-mono font-bold bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded">{r}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10.5px] text-slate-500">{a.requirements.length} 要件</span>
                    {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-4">
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-2">条文テキスト（要旨）</div>
                    <pre className="text-[11.5px] text-slate-700 whitespace-pre-wrap leading-relaxed font-sans bg-white border border-slate-200 rounded p-3">{a.fullText}</pre>
                  </div>
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-2">法令要件（{a.requirements.length}件）</div>
                    <div className="space-y-1">
                      {a.requirements.map((r, i) => (
                        <div key={i} className="flex items-start gap-2 text-[12px] text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
                          {r}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>施行日: {a.enactment} / 最終改正: {a.lastAmended}</span>
                    <Link href="/b1/requirements">
                      <span className="text-violet-600 hover:underline cursor-pointer flex items-center gap-1">
                        要件マッピングを確認 <ArrowRight className="w-3 h-3" />
                      </span>
                    </Link>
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

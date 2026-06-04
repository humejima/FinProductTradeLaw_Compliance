import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scale, ArrowRight, CheckCircle2, AlertTriangle, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

// ── M3 法令要件 静的データ ─────────────────────────────────────────────────────

const M3_REQUIREMENTS = [
  {
    id: "req-m3-01", requirementId: "Req-M3-01",
    articleNumber: "第37条 / 内閣府令70条",
    articleId: "ART-37",
    title: "広告審査承認義務",
    description: "金融商品取引業者等が行う全ての広告・勧誘資料は、公開前に社内審査を受け承認を得なければならない。審査記録（fsa:AdvertisementRecord）を保存する義務を含む。",
    ruleIds: ["I-M3-01", "V-M3-01"],
    fibo: "fsa:Advertisement / fsa:AdvertisementRecord / fsa:reviewApprovalStatus",
    condition: "fsa:Advertisement(?a) ∧ fibo-fbc-fi-fi:FinancialInstrument(?p) ∧ fsa:advertises(?a, ?p) → fsa:reviewApprovalStatus ≠ :Approved",
  },
  {
    id: "req-m3-02", requirementId: "Req-M3-02",
    articleNumber: "第37条の2 / 第38条",
    articleId: "ART-37-2",
    title: "禁止表現の使用禁止",
    description: "将来の収益・損失に関し不確実なものを断定的に判断して提供すること、著しく事実に相違する表示、著しく誤解を生じさせる表示を禁止する。",
    ruleIds: ["V-M3-02", "V-M3-11"],
    fibo: "fsa:Advertisement / fsa:ProhibitedExpression / fsa:prohibitedExpressionDetected",
    condition: "fsa:Advertisement(?a) ∧ fsa:prohibitedExpressionDetected(?a, true) → fsa:AdvertisingViolation",
  },
  {
    id: "req-m3-03", requirementId: "Req-M3-03",
    articleNumber: "内閣府令72条",
    articleId: "CAB-72",
    title: "費用・手数料の表示義務",
    description: "取引に要する費用（手数料・信託報酬・解約時費用等）の表示は完全でなければならない。広告に記載した費用が実際の費用と一致することも求められる。",
    ruleIds: ["I-M3-01", "V-M3-03", "V-M3-08"],
    fibo: "fsa:Advertisement / fsa:FeeDisclosureRecord / fsa:feeDisplayCompleteness",
    condition: "fsa:Advertisement(?a) ∧ fsa:feeDisplayCompleteness(?a, :Missing) → fsa:FeeOmission（重大） / fsa:feeDisplayCompleteness(?a, :Partial) → fsa:FeeOmission（高）",
  },
  {
    id: "req-m3-04", requirementId: "Req-M3-04",
    articleNumber: "内閣府令71条",
    articleId: "CAB-71",
    title: "リスク表示義務",
    description: "元本割れ等のリスクを表示しなければならない。高リスク商品（G4以上）は強化リスク表示が必要。一般投資家向けの高リスク商品広告でリスク表示が欠如している場合は重大違反。",
    ruleIds: ["I-M3-04", "V-M3-04", "V-M3-07"],
    fibo: "fsa:Advertisement / fsa:RiskDisclosureStatement / fsa:riskDisplayCompleteness / fsa:EnhancedRiskDisclosureRequired",
    condition: "fsa:Advertisement(?a) ∧ fsa:EnhancedRiskDisclosureRequired(?a) ∧ fsa:riskDisplayCompleteness(?a, :Missing) ∧ fsa:targetAudienceFlag(?a, :General) → SeverityCritical",
  },
  {
    id: "req-m3-05", requirementId: "Req-M3-05",
    articleNumber: "内閣府令73条",
    articleId: "CAB-73",
    title: "過去実績表示の基準",
    description: "過去の運用実績を広告に表示する場合、将来の結果を示唆しない旨の免責文言を付記しなければならない。好成績期間のみを選択的に表示する（チェリーピッキング）ことも禁止。",
    ruleIds: ["I-M3-02", "V-M3-05", "V-M3-12"],
    fibo: "fsa:Advertisement / fsa:PerformanceMisrepresentation / fsa:performanceClaimPresent / fsa:pastPerformanceDisclaimer",
    condition: "fsa:performanceClaimPresent(?a, true) ∧ fsa:pastPerformanceDisclaimer(?a, false) → PerformanceMisrepresentation（高）",
  },
  {
    id: "req-m3-06", requirementId: "Req-M3-06",
    articleNumber: "内閣府令70条",
    articleId: "CAB-70",
    title: "SNS広告の審査証跡保存義務",
    description: "SNS広告（一般投資家向け）は、投稿ごとに審査証跡（fsa:AdvertisementRecord）を保存・管理しなければならない。審査記録が存在しないSNS広告は違反（高）として検出する。",
    ruleIds: ["I-M3-03", "V-M3-06"],
    fibo: "fsa:Advertisement / fsa:DigitalAdvertisement / fsa:AdvertisementRecord / fsa:SNSEnhancedRegulationTarget",
    condition: "fsa:SNSEnhancedRegulationTarget(?a) ∧ ¬hasAdvertisementRecord(?a, ?r) → VA06-SNS-NO-AUDIT-TRAIL（高）",
  },
  {
    id: "req-m3-07", requirementId: "Req-M3-07",
    articleNumber: "内閣府令70条",
    articleId: "CAB-70",
    title: "電子広告の表示形式要件",
    description: "電子広告の文字サイズ・強調度・表示形式は内閣府令の要件を満たさなければならない。リスク表示等の文字は本文フォントの2/3以上のサイズが必要。",
    ruleIds: ["V-M3-10"],
    fibo: "fsa:DigitalAdvertisement / fsa:displayFormatCompliant",
    condition: "fsa:DigitalAdvertisement(?a) ∧ fsa:displayFormatCompliant(?a, false) → VA10-DIGITAL-DISPLAY-FORMAT-VIOLATION（中）",
  },
];

// ── 条文バッジのカラー ─────────────────────────────────────────────────────────

function articleColor(num: string): string {
  if (num.includes("37条の2") || num.includes("38条")) return "bg-red-100 text-red-700 border-red-200";
  if (num.includes("37条"))      return "bg-orange-100 text-orange-700 border-orange-200";
  if (num.includes("70条"))      return "bg-indigo-100 text-indigo-700 border-indigo-200";
  if (num.includes("71条"))      return "bg-blue-100 text-blue-700 border-blue-200";
  if (num.includes("72条"))      return "bg-teal-100 text-teal-700 border-teal-200";
  if (num.includes("73条"))      return "bg-violet-100 text-violet-700 border-violet-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

function ruleStyle(ruleId: string): string {
  if (ruleId.startsWith("V-")) return "bg-red-50 text-red-700 border-red-200";
  if (ruleId.startsWith("I-")) return "bg-teal-50 text-teal-700 border-teal-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
}

export default function M3Requirements() {
  const mapped   = M3_REQUIREMENTS.filter((r) => r.ruleIds.length > 0);
  const unmapped = M3_REQUIREMENTS.filter((r) => r.ruleIds.length === 0);

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Scale className="w-6 h-6 text-primary" /> 法令要件とSWRLルールマッピング（M3）
        </h1>
        <p className="text-sm text-muted-foreground">
          第37条・第37条の2・第38条・内閣府令70〜73条 の法令要件 → I-Rules / V-Rules SWRLルール対応表
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "マッピング済",  count: mapped.length,   cls: "bg-green-50 border-green-200 text-green-700" },
          { label: "一部マッピング", count: 0,               cls: "bg-amber-50 border-amber-200 text-amber-700" },
          { label: "未マッピング",   count: unmapped.length, cls: "bg-slate-50 border-slate-200 text-slate-600" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-xl border p-4 flex items-center gap-3", s.cls)}>
            <div className="text-3xl font-bold tabular-nums">{s.count}</div>
            <div className="text-[12px] font-semibold">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Requirement cards */}
      <div className="space-y-4">
        {M3_REQUIREMENTS.map((req) => {
          const isMapped = req.ruleIds.length > 0;
          return (
            <Card key={req.id} className="border-border shadow-sm bg-white">
              <CardHeader className="pb-3 border-b border-slate-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[11px] font-bold text-slate-500">
                      {req.requirementId}
                    </span>
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                      articleColor(req.articleNumber),
                    )}>
                      {req.articleNumber}
                    </span>
                    <CardTitle className="text-sm font-semibold text-slate-800">{req.title}</CardTitle>
                  </div>
                  {isMapped ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0 bg-green-100 text-green-700 border-green-200">
                      <CheckCircle2 className="w-3 h-3" /> マッピング済
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0 bg-slate-100 text-slate-500 border-slate-200">
                      <AlertTriangle className="w-3 h-3" /> 未マッピング
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-3">
                <p className="text-[12px] text-slate-600 leading-relaxed">{req.description}</p>

                {/* Trigger → Rule mapping */}
                <div className="flex items-start gap-4">
                  <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                      法令要件トリガー条件
                    </div>
                    <div className="font-mono text-[11px] text-slate-700 leading-relaxed">
                      {req.condition}
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0 mt-4" />

                  {isMapped ? (
                    <div className="flex-1 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="text-[10px] font-semibold text-blue-400 uppercase tracking-wide mb-1.5">
                        対応SWRLルール
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {req.ruleIds.map((ruleId) => (
                          <Link key={ruleId} href="/m3/rules">
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-bold border cursor-pointer hover:opacity-80 transition-opacity",
                              ruleStyle(ruleId),
                            )}>
                              <Code2 className="w-3 h-3" />
                              {ruleId}
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-2 flex justify-end">
                        <Link href="/m3/rules">
                          <span className="text-[10px] text-blue-500 hover:underline cursor-pointer flex items-center gap-0.5">
                            ルール詳細 <ArrowRight className="w-2.5 h-2.5" />
                          </span>
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                        SWRLルール
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[11px] text-slate-400">未割当</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* FIBO class reference */}
                <div className="text-[10px] text-slate-400">
                  <span className="font-semibold">FIBOクラス参照：</span>
                  <span className="font-mono text-blue-600 ml-1">{req.fibo}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Action link */}
      <div className="flex justify-end">
        <Link href="/m3/rules">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-[12px] font-semibold hover:bg-blue-700 transition-colors cursor-pointer">
            SWRLルール詳細へ <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}

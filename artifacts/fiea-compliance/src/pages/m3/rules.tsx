import { useState } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Code, Shield, FileDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { m3SwrlRules, type M3SwrlRule } from "@/data/m3-swrl-rules";

// ── M3 対訳テーブル ───────────────────────────────────────────────────────────

const VALUE_JP: Record<string, string> = {
  "true":               "真（あり）",
  "false":              "偽（なし）",
  ":Missing":           "欠如",
  ":Partial":           "部分的",
  ":Complete":          "完全",
  ":General":           "一般投資家",
  ":Qualified":         "適格投資家",
  ":Professional":      "プロ投資家",
  ":Web":               "Web広告",
  ":SNS":               "SNS広告",
  ":Print":             "印刷物",
  ":DM":                "ダイレクトメール",
  ":TV":                "テレビCM",
  ":Approved":          "承認済",
  ":Pending":           "審査中",
  ":Rejected":          "不承認",
  ":NotSubmitted":      "未提出",
  ":ReviewStandard":    "標準審査",
  ":ReviewEnhanced":    "強化審査",
  ":RiskHigh":          "高リスク（G4以上）",
  ":SeverityCritical":  "Critical（最重大）",
  ":SeverityHigh":      "High（高）",
  ":SeverityMedium":    "Medium（中）",
  "ActionWithdrawAdvertisement":   "広告掲載停止",
  "ActionWithdrawAndCorrect":      "掲載停止・修正",
  "ActionAddFeeDisclosure":        "手数料表示追加",
  "ActionAddRiskDisclosure":       "リスク表示追加",
  "ActionAddDisclaimer":           "免責文言追加",
  "ActionPreserveAuditTrail":      "審査証跡保存",
  "ActionCorrectFeeDisplay":       "手数料表示修正",
  "ActionReReview":                "再審査実施",
  "ActionCorrectDisplayFormat":    "表示形式修正",
  "ActionProvideFullPerformanceData": "全期間データ提供",
};

type PFn = (args: string[]) => string;
const PRED_JP: Record<string, PFn> = {
  "Advertisement":                    ([v]) => `${v} が広告（fsa:Advertisement）`,
  "DigitalAdvertisement":             ([v]) => `${v} が電子広告（Web/SNS等）`,
  "FinancialInstrument":              ([v]) => `${v} が金融商品（FIBO）`,
  "AdvertisementReviewRequired":      ([v]) => `▶ ${v} に広告審査義務を付与`,
  "EnhancedReviewRequired":           ([v]) => `▶ ${v} に強化審査義務を付与`,
  "SNSEnhancedRegulationTarget":      ([v]) => `▶ ${v} がSNS強化規制対象に分類`,
  "EnhancedRiskDisclosureRequired":   ([v]) => `▶ ${v} に強化リスク表示義務を付与`,
  "AdvertisementSimplificationEligible": ([v]) => `▶ ${v} が簡略化広告の適格対象`,
  "AdvertisingViolation":             ([v]) => `▶ 広告規制違反オブジェクト ${v} を生成`,
  "PerformanceMisrepresentation":     ([v]) => `▶ 実績誇大表示違反 ${v} を生成`,
  "FeeOmission":                      ([v]) => `▶ 手数料表示欠如違反 ${v} を生成`,
  "advertises":                       ([a, p]) => `広告 ${a} が金融商品 ${p} を宣伝`,
  "advertisementType":                ([a, v]) => `${a} の広告媒体 ＝「${VALUE_JP[v] ?? v}」`,
  "targetAudienceFlag":               ([a, v]) => `${a} の対象顧客区分 ＝「${VALUE_JP[v] ?? v}」`,
  "reviewApprovalStatus":             ([a, v]) => `${a} の審査承認状態 ＝「${VALUE_JP[v] ?? v}」`,
  "reviewRequiredLevel":              ([a, v]) => `${a} の審査要求レベル ＝「${VALUE_JP[v] ?? v}」`,
  "performanceClaimPresent":          ([a, v]) => `${a} の過去実績表示 ＝「${VALUE_JP[v] ?? v}」`,
  "pastPerformanceDisclaimer":        ([a, v]) => `${a} の免責文言 ＝「${VALUE_JP[v] ?? v}」`,
  "prohibitedExpressionDetected":     ([a, v]) => `${a} の禁止表現検出 ＝「${VALUE_JP[v] ?? v}」`,
  "feeDisplayCompleteness":           ([a, v]) => `${a} の手数料表示完全性 ＝「${VALUE_JP[v] ?? v}」`,
  "riskDisplayCompleteness":          ([a, v]) => `${a} のリスク表示完全性 ＝「${VALUE_JP[v] ?? v}」`,
  "displayFormatCompliant":           ([a, v]) => `${a} の表示形式適合 ＝「${VALUE_JP[v] ?? v}」`,
  "auditTrailRequired":               ([a, v]) => `${a} の審査証跡保存義務 ＝「${VALUE_JP[v] ?? v}」`,
  "hasRiskGrade":                     ([p, v]) => `${p} のリスクグレード ＝「${VALUE_JP[v] ?? v}」`,
  "isProfessionalInvestor":           ([c, v]) => `${c} がプロ投資家 ＝「${VALUE_JP[v] ?? v}」`,
  "hasAdvertisementRecord":           ([a, r]) => `広告 ${a} が審査記録 ${r} を保有`,
  "violationCode":                    ([v, c]) => `違反コード ＝ ${c}（${v} に設定）`,
  "violationSeverity":                ([v, s]) => `深刻度 ＝「${VALUE_JP[s] ?? s}」（${v} に設定）`,
  "reviewDate":                       ([r, d]) => `審査記録 ${r} の審査日 ＝ ${d}`,
  "lastModificationDate":             ([a, d]) => `広告 ${a} の最終修正日 ＝ ${d}`,
  "advertisedFeeAmount":              ([r, f]) => `審査記録 ${r} の広告手数料額 ＝ ${f}`,
  "actualFeeAmount":                  ([r, f]) => `審査記録 ${r} の実際手数料額 ＝ ${f}`,
  "performanceDataCoverageComplete":  ([a, v]) => `${a} の実績データ網羅性 ＝「${VALUE_JP[v] ?? v}」`,
  "guaranteedReturnExpression":       ([a, v]) => `${a} に収益保証表現 ＝「${VALUE_JP[v] ?? v}」`,
  "DiscretionaryInvestmentProduct":   ([p]) => `${p} が投資一任商品`,
  "greaterThan":                      ([a, b]) => `${a} ＞ ${b}（数値比較）`,
  "notEqual":                         ([a, b]) => `${a} ≠ ${b}（等値比較）`,
};

function translateLine(raw: string): string {
  const t = raw.trim().replace(/\s*\^\s*$/, "").replace(/^→\s*/, "").replace(/^->\s*/, "");
  if (!t || t.startsWith("#") || t.startsWith("//")) return "";

  // not(...) → NOT（内側を再帰翻訳）
  const notMatch = t.match(/^not\((.+)\)$/);
  if (notMatch) {
    const inner = translateLine(notMatch[1]);
    return `NOT（${inner || notMatch[1]}）`;
  }

  const m = t.match(/^(?:[a-zA-Z][a-zA-Z0-9\-]*:)?([A-Za-z]\w*)\(([^)]*)\)/);
  if (!m) return t;
  const [, pred, argsRaw] = m;
  const args = argsRaw.split(",").map((a) => a.trim());
  const fn = PRED_JP[pred];
  return fn ? fn(args) : `[${pred}](${args.join(", ")})`;
}

function parseCodeLines(body: string, head: string) {
  const bodyLines = (body ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const headLines = (head ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    body: bodyLines.map((raw) => ({ raw, jp: translateLine(raw) })),
    head: headLines.map((raw) => ({ raw, jp: translateLine(raw) })),
  };
}

// ── PDF出力用HTML ────────────────────────────────────────────────────────────

function buildPdfHtml(rules: M3SwrlRule[]): string {
  const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
  const iRules = rules.filter((r) => r.ruleType === "I-Rule");
  const vRules = rules.filter((r) => r.ruleType === "V-Rule");

  const SEV_COLOR: Record<string, string> = {
    Critical: "#dc2626", High: "#ea580c", Medium: "#ca8a04", None: "#64748b",
  };
  const SEV_JP: Record<string, string> = {
    Critical: "重大", High: "高", Medium: "中", None: "—",
  };

  const escHtml = (s: string) =>
    String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const renderRule = (rule: M3SwrlRule, idx: number) => `
    <div class="rule-card ${idx > 0 ? "page-break-avoid" : ""}">
      <div class="rule-header">
        <div class="rule-id-block">
          <span class="rule-id">${escHtml(rule.ruleId)}</span>
          ${rule.ruleType === "V-Rule"
            ? `<span class="badge-severity" style="background:${SEV_COLOR[rule.severity] ?? "#64748b"}22;color:${SEV_COLOR[rule.severity] ?? "#64748b"};border:1px solid ${SEV_COLOR[rule.severity] ?? "#64748b"}44">${SEV_JP[rule.severity] ?? rule.severity}</span>`
            : `<span class="badge-infer">推論</span>`}
          <span class="rule-type">${escHtml(rule.ruleType)}</span>
        </div>
      </div>
      <div class="rule-name">${escHtml(rule.ruleName)}</div>
      <div class="rule-desc">${escHtml(rule.description)}</div>
      ${rule.legalBasis ? `<div class="legal-basis">📋 ${escHtml(rule.legalBasis)}</div>` : ""}
      <div class="swrl-block">
        <div class="swrl-section">
          <div class="swrl-label"># Body (IF 条件)</div>
          <pre class="swrl-code body">${escHtml(rule.ruleBody)}</pre>
        </div>
        <div class="swrl-arrow">→</div>
        <div class="swrl-section">
          <div class="swrl-label"># Head (THEN 結論)</div>
          <pre class="swrl-code head">${escHtml(rule.ruleHead)}</pre>
        </div>
      </div>
      ${rule.triggerCondition ? `<div class="extra-row"><span class="extra-label">トリガー条件</span><span class="extra-val">${escHtml(rule.triggerCondition)}</span></div>` : ""}
      ${rule.inferenceResult ? `<div class="extra-row"><span class="extra-label">推論結果</span><span class="extra-val">${escHtml(rule.inferenceResult)}</span></div>` : ""}
    </div>`;

  const section = (title: string, color: string, list: M3SwrlRule[]) => `
    <div class="section-header" style="border-left:4px solid ${color}">
      <span class="section-title">${title}</span>
      <span class="section-count">${list.length} 件</span>
    </div>
    ${list.map((r, i) => renderRule(r, i)).join("")}`;

  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<title>SWRLルール一覧 — 金商法M3広告規制</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif; font-size: 10pt; color: #1e293b; background: #fff; }
  .cover { padding: 60px 50px 40px; border-bottom: 3px solid #ea580c; margin-bottom: 32px; }
  .cover-badge { display: inline-block; background: #ffedd5; color: #ea580c; font-size: 8pt; font-weight: 700; padding: 3px 10px; border-radius: 20px; letter-spacing: .05em; margin-bottom: 14px; }
  .cover-title { font-size: 22pt; font-weight: 900; color: #1e293b; line-height: 1.25; margin-bottom: 8px; }
  .cover-sub { font-size: 11pt; color: #475569; margin-bottom: 24px; }
  .cover-meta { font-size: 9pt; color: #64748b; display: flex; gap: 24px; flex-wrap: wrap; }
  .cover-meta span b { color: #334155; }
  .section-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: #f8fafc; margin: 28px 0 12px; page-break-after: avoid; }
  .section-title { font-size: 12pt; font-weight: 800; }
  .section-count { font-size: 9pt; color: #64748b; background: #e2e8f0; padding: 2px 8px; border-radius: 10px; }
  .rule-card { border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 14px; overflow: hidden; page-break-inside: avoid; }
  .rule-header { background: #f1f5f9; padding: 8px 14px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e2e8f0; }
  .rule-id-block { display: flex; align-items: center; gap: 8px; }
  .rule-id { font-family: monospace; font-size: 11pt; font-weight: 900; color: #ea580c; }
  .rule-type { font-size: 8pt; color: #64748b; background: #e2e8f0; padding: 2px 6px; border-radius: 4px; }
  .badge-severity { font-size: 8pt; font-weight: 700; padding: 2px 7px; border-radius: 4px; letter-spacing: .04em; }
  .badge-infer { font-size: 8pt; font-weight: 700; padding: 2px 7px; border-radius: 4px; background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; }
  .rule-name { padding: 8px 14px 2px; font-size: 10.5pt; font-weight: 700; color: #1e293b; }
  .rule-desc { padding: 3px 14px 8px; font-size: 9pt; color: #475569; line-height: 1.5; }
  .legal-basis { padding: 4px 14px 6px; font-size: 8.5pt; color: #334155; background: #f0fdf4; border-top: 1px solid #dcfce7; }
  .swrl-block { padding: 10px 14px; background: #f8fafc; border-top: 1px solid #e2e8f0; display: grid; grid-template-columns: 1fr auto 1fr; gap: 10px; align-items: start; }
  .swrl-label { font-size: 7.5pt; color: #94a3b8; margin-bottom: 4px; font-family: monospace; }
  .swrl-code { font-family: "Courier New","Consolas",monospace; font-size: 7.5pt; line-height: 1.6; white-space: pre-wrap; word-break: break-all; color: #334155; border-left: 2px solid #94a3b8; padding-left: 8px; }
  .swrl-code.body { border-color: #34d399; color: #064e3b; }
  .swrl-code.head { border-color: #60a5fa; color: #1e3a5f; }
  .swrl-arrow { font-size: 16pt; font-weight: 900; color: #94a3b8; padding-top: 18px; text-align: center; align-self: center; }
  .extra-row { padding: 4px 14px; font-size: 8.5pt; display: flex; gap: 10px; border-top: 1px solid #f1f5f9; }
  .extra-label { color: #94a3b8; font-weight: 600; min-width: 80px; }
  .extra-val { color: #334155; }
  @page { size: A4; margin: 15mm 12mm; }
  @media print { .rule-card { page-break-inside: avoid; } .section-header { page-break-after: avoid; } }
</style>
</head>
<body>
<div class="cover">
  <div class="cover-badge">金融商品取引法 M3 広告規制</div>
  <div class="cover-title">SWRLルール 全件一覧</div>
  <div class="cover-sub">SWRL (Semantic Web Rule Language) — 広告規制推論ルール定義書</div>
  <div class="cover-meta">
    <span><b>出力日時：</b>${escHtml(now)}</span>
    <span><b>総ルール数：</b>${rules.length} 件（I-Rules: ${iRules.length} / V-Rules: ${vRules.length}）</span>
    <span><b>対象条文：</b>金商法第37条・第38条・内閣府令70〜73条</span>
  </div>
</div>
${section("I-Rules — 中間推論ルール（広告審査義務・リスク分類等）", "#3b82f6", iRules)}
${section("V-Rules — 広告規制違反検出ルール（V-M3-01〜V-M3-12）", "#ea580c", vRules)}
</body>
</html>`;
}

function exportPdf(rules: M3SwrlRule[], setExporting: (v: boolean) => void) {
  setExporting(true);
  const html = buildPdfHtml(rules);
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) {
    alert("ポップアップがブロックされています。ブラウザのポップアップ許可を確認してください。");
    setExporting(false);
    return;
  }
  win.document.write(html);
  win.document.close();
  win.addEventListener("load", () => {
    setTimeout(() => { win.print(); setExporting(false); }, 400);
  });
  setTimeout(() => setExporting(false), 4000);
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function M3Rules() {
  const [exporting, setExporting] = useState(false);

  const iRules = m3SwrlRules.filter((r) => r.ruleType === "I-Rule");
  const vRules = m3SwrlRules.filter((r) => r.ruleType === "V-Rule");
  const allRules = [...iRules, ...vRules];

  const SEVERITY_JP: Record<string, string> = {
    Critical: "重大", High: "高", Medium: "中", None: "—",
  };

  const RuleCard = ({ rule }: { rule: M3SwrlRule }) => {
    const lines = parseCodeLines(rule.ruleBody, rule.ruleHead);
    return (
      <Card className="bg-card border-border shadow-sm mb-4 hover:border-primary/30 transition-colors">
        <CardContent className="p-0">
          <div className="flex flex-col lg:flex-row">
            {/* Left: metadata */}
            <div className="p-6 lg:w-1/3 border-b lg:border-b-0 lg:border-r border-border/50 bg-muted/10">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-lg font-bold text-primary">
                  {rule.ruleId}
                </span>
                {rule.ruleType === "V-Rule" ? (
                  <Badge className={cn(
                    "text-[10px] font-semibold uppercase tracking-wider border",
                    rule.severity === "Critical" ? "bg-destructive/20 text-destructive border-destructive/30" :
                    rule.severity === "High"     ? "bg-orange-100 text-orange-700 border-orange-300" :
                    rule.severity === "Medium"   ? "bg-amber-100 text-amber-700 border-amber-300" :
                                                   "bg-secondary text-secondary-foreground border-border",
                  )}>
                    {SEVERITY_JP[rule.severity] ?? rule.severity}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-[10px]">
                    推論
                  </Badge>
                )}
              </div>
              <h3 className="font-medium text-foreground mb-2">{rule.ruleName}</h3>
              <p className="text-sm text-muted-foreground mb-4">{rule.description}</p>

              <div className="flex items-center gap-4 text-xs text-muted-foreground mt-auto">
                <div className="flex items-center gap-1.5" title="トリガー条件">
                  <Activity className="w-4 h-4 text-primary" />
                  <span className="font-mono text-[10px] leading-tight">{rule.triggerCondition}</span>
                </div>
              </div>
              {rule.legalBasis && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Shield className="w-4 h-4" />
                  <span className="truncate">{rule.legalBasis}</span>
                </div>
              )}
              {rule.requiredAction && (
                <div className="mt-2 text-[10px] text-orange-700 font-semibold bg-orange-50 border border-orange-200 rounded px-2 py-1">
                  是正: {rule.requiredAction}
                </div>
              )}
            </div>

            {/* Right: SWRL code + 対訳 */}
            <div className="lg:w-2/3 bg-slate-50 relative rounded-b-lg lg:rounded-b-none lg:rounded-r-lg overflow-hidden">
              <div className="grid border-b border-slate-200 bg-slate-100" style={{ gridTemplateColumns: "2fr 3fr" }}>
                <div className="flex items-center gap-1.5 px-4 py-2 text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                  <Code className="w-3 h-3" /> SWRLコード
                </div>
                <div className="px-4 py-2 text-[9px] font-semibold text-slate-400 uppercase tracking-wider border-l border-slate-200">
                  日本語対訳
                </div>
              </div>

              {/* Body */}
              <div className="px-4 pt-2 pb-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                # Body — IF 条件
              </div>
              {lines.body.map((line, i) => (
                <div
                  key={i}
                  className={cn(
                    "grid border-b border-slate-100 last:border-0",
                    i % 2 === 0 ? "bg-slate-50" : "bg-white",
                  )}
                  style={{ gridTemplateColumns: "2fr 3fr" }}
                >
                  <div className="px-3 py-0.5 font-mono text-[10px] text-emerald-800 border-l-2 border-emerald-300 leading-tight break-all">
                    {line.raw}
                  </div>
                  <div className="px-3 py-0.5 text-[10px] text-slate-600 border-l border-slate-200 leading-tight">
                    {line.jp || <span className="text-slate-300 italic">—</span>}
                  </div>
                </div>
              ))}

              {/* Arrow */}
              <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 border-y border-blue-100">
                <span className="text-blue-600 font-bold text-xs font-mono">→</span>
                <span className="text-[9px] font-semibold text-blue-400 uppercase tracking-wider">Head — THEN 結論</span>
              </div>

              {/* Head */}
              {lines.head.map((line, i) => {
                const isViolationCode = line.raw.includes("violationCode");
                return (
                  <div
                    key={i}
                    className={cn(
                      "grid border-b border-slate-100 last:border-0",
                      isViolationCode ? "bg-red-50/40" : "bg-blue-50/40"
                    )}
                    style={{ gridTemplateColumns: "2fr 3fr" }}
                  >
                    <div className={cn(
                      "px-3 py-0.5 font-mono text-[10px] border-l-2 leading-tight break-all",
                      isViolationCode ? "text-red-600 border-red-400 font-semibold" : "text-blue-800 border-blue-400"
                    )}>
                      {line.raw}
                    </div>
                    <div className={cn(
                      "px-3 py-0.5 text-[10px] font-medium border-l border-slate-200 leading-tight",
                      isViolationCode ? "text-red-600" : "text-blue-700"
                    )}>
                      {line.jp || <span className="text-slate-300 italic">—</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ヘッダー */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">SWRLルール（M3 広告規制）</h1>
          <p className="text-muted-foreground text-sm">
            I-Rules × {iRules.length} ／ V-Rules × {vRules.length} ／ 金商法 第37条・第38条・内閣府令70〜73条
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 text-xs shrink-0 border-slate-300 hover:bg-slate-50"
          disabled={exporting}
          onClick={() => exportPdf(allRules, setExporting)}
        >
          {exporting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FileDown className="w-3.5 h-3.5" />
          )}
          PDF出力
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">全ルール（{allRules.length}）</TabsTrigger>
          <TabsTrigger value="irules">I-Rules — 中間推論（{iRules.length}）</TabsTrigger>
          <TabsTrigger value="vrules">V-Rules — 違反検出（{vRules.length}）</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4 space-y-0">
          <div className="mb-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-b pb-2">
            I-Rules — 中間推論ルール
          </div>
          {iRules.map((r) => <RuleCard key={r.ruleId} rule={r} />)}
          <div className="mb-3 mt-6 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-b pb-2">
            V-Rules — 違反検出ルール
          </div>
          {vRules.map((r) => <RuleCard key={r.ruleId} rule={r} />)}
        </TabsContent>

        <TabsContent value="irules" className="mt-4 space-y-0">
          {iRules.map((r) => <RuleCard key={r.ruleId} rule={r} />)}
        </TabsContent>

        <TabsContent value="vrules" className="mt-4 space-y-0">
          {vRules.map((r) => <RuleCard key={r.ruleId} rule={r} />)}
        </TabsContent>
      </Tabs>
    </div>
  );
}

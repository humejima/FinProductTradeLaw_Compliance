import { useState } from "react";
import { useListSwrlRules } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Code, Shield, FileDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// ── 対訳テーブル ──────────────────────────────────────────────────────────────

const VALUE_JP: Record<string, string> = {
  ":Age75Plus":       "75歳以上",
  ":AssetLt3M":       "300万円未満",
  ":Asset3to10M":     "300〜1,000万円",
  ":Asset10to30M":    "1,000〜3,000万円",
  ":AssetGe30M":      "3,000万円以上",
  ":ExpNone":         "経験なし",
  ":ExpLow":          "経験少",
  ":CatDerivative":   "デリバティブ系",
  ":CatStructured":   "仕組み商品系",
  ":CatCrypto":       "暗号資産系",
  ":RiskTolNone":     "リスク許容度ゼロ",
  ":RiskTolLow":      "リスク許容度低",
  ":RiskTolMedium":   "リスク許容度中",
  ":ObjPreserve":     "元本確保目的",
  ":ObjStable":       "安定運用目的",
  ":Grade1":          "G1（最低リスク）",
  ":Grade2":          "G2（低リスク）",
  ":Grade3":          "G3（中リスク）",
  ":Grade4":          "G4（高リスク）",
  ":Grade5":          "G5（最高リスク）",
  ":Complex":         "高複雑性",
  ":LiqNeedHigh":     "流動性ニーズ高",
  ":LiqNeedLow":      "流動性ニーズ低",
  ":LiqLow":          "流動性低",
  ":LiqHigh":         "流動性高",
  ":SeverityCritical":"Critical（最重大）",
  ":SeverityHigh":    "High（高）",
  ":SeverityMedium":  "Medium（中）",
  ":SeverityLow":     "Low（低）",
  ":ActionBlockSolicitation":          "勧誘即時中止",
  ":ActionRequireManagerApproval":     "管理職承認必須",
  ":ActionRequireReConfirmation":      "顧客再確認必須",
  ":ActionRequireElderlyProtocolCheck":"高齢顧客プロトコル確認",
  ":ActionImmediateEscalation":        "即時エスカレーション",
};

type PFn = (a: string[]) => string;
const PRED_JP: Record<string, PFn> = {
  CustomerAccountHolder:                  ([v]) => `${v} が顧客口座保有者（FIBO）`,
  FinancialInstrument:                    ([v]) => `${v} が金融商品（FIBO）`,
  SolicitationRecord:                     ([v]) => `${v} が勧誘記録インスタンス`,
  ageBand:                                ([c, v]) => `${c} の年齢帯 ＝「${VALUE_JP[v] ?? v}」`,
  financialAssetBand:                     ([c, v]) => `${c} の金融資産額帯 ＝「${VALUE_JP[v] ?? v}」`,
  experienceBand:                         ([c, v]) => `${c} の投資経験帯 ＝「${VALUE_JP[v] ?? v}」`,
  experienceCategory:                     ([c, v]) => `${c} の経験カテゴリ ＝「${VALUE_JP[v] ?? v}」`,
  riskToleranceBand:                      ([c, v]) => `${c} のリスク許容度 ＝「${VALUE_JP[v] ?? v}」`,
  investmentObjective:                    ([c, v]) => `${c} の投資目的 ＝「${VALUE_JP[v] ?? v}」`,
  hasRiskGrade:                           ([p, v]) => `${p} のリスクグレード ＝「${VALUE_JP[v] ?? v}」`,
  hasComplexityLevel:                     ([p, v]) => `${p} の複雑性水準 ＝「${VALUE_JP[v] ?? v}」`,
  hasLiquidityNeed:                       ([c, v]) => `${c} の流動性ニーズ ＝「${VALUE_JP[v] ?? v}」`,
  hasLiquidityLevel:                      ([p, v]) => `${p} の流動性水準 ＝「${VALUE_JP[v] ?? v}」`,
  hasSolicitationRecord:                  ([c, s]) => `${c} が勧誘記録 ${s} を保有`,
  solicitsInstrument:                     ([s, p]) => `勧誘記録 ${s} の対象商品 ＝ ${p}`,
  violationCode:                          ([v, c]) => `違反コード ＝ ${c}（${v} に設定）`,
  violationSeverity:                      ([v, s]) => `深刻度 ＝「${VALUE_JP[s] ?? s}」（${v} に設定）`,
  requiredAction:                         ([v, a]) => `対応アクション ＝「${VALUE_JP[a] ?? a}」（${v} に設定）`,
  ElderlyCustomerAccountHolder:           ([v]) => `${v} が高齢口座保有者（75歳以上・I-M1-01推論済）`,
  LowAssetAccountHolder:                  ([v]) => `${v} が低資産口座保有者（300万円未満・I-M1-02推論済）`,
  LowDerivativeExperienceAccountHolder:   ([v]) => `${v} がデリバティブ未経験者（I-M1-03推論済）`,
  LowStructuredExpAccountHolder:          ([v]) => `${v} が仕組商品未経験者（I-M1-03推論済）`,
  CapitalPreservationAccountHolder:       ([v]) => `${v} が元本保全重視者（I-M1-04推論済）`,
  HighRiskInstrument:                     ([v]) => `${v} が高リスク商品（G4以上・I-M1-05推論済）`,
  UltraHighRiskInstrument:                ([v]) => `${v} が最高リスク商品（G5・I-M1-05推論済）`,
  ComplexFinancialInstrument:             ([v]) => `${v} が高複雑性商品（I-M1-06推論済）`,
  SuitabilityViolation:                   ([v]) => `▶ 適合性違反オブジェクト ${v} を生成`,
  ComplianceAlert:                        ([v]) => `▶ コンプライアンスアラート ${v} を同時生成`,
  greaterThan:                            ([a, b]) => `${a} ＞ ${b}（数値比較）`,
  lessThan:                               ([a, b]) => `${a} ＜ ${b}（数値比較）`,
  equal:                                  ([a, b]) => `${a} ＝ ${b}（等値比較）`,
};

/** 1行のSWRL述語を日本語に変換する */
function translateLine(raw: string, isHead = false): string {
  const t = raw.trim().replace(/\s*\^\s*$/, "").replace(/^→\s*/, "").replace(/^->\s*/, "");
  if (!t || t.startsWith("#") || t.startsWith("//")) return "";
  const m = t.match(/^(?:[a-zA-Z][a-zA-Z0-9\-]*:)?([A-Za-z]\w*)\(([^)]*)\)/);
  if (!m) return t;
  const [, pred, argsRaw] = m;
  const args = argsRaw.split(",").map((a) => a.trim());
  const fn = PRED_JP[pred];
  return fn ? fn(args) : `[${pred}](${args.join(", ")})`;
}

/** ruleBody / ruleHead を行リストに変換 */
function parseCodeLines(body: string, head: string) {
  const bodyLines = (body ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const headLines = (head ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    body: bodyLines.map((raw) => ({ raw, jp: translateLine(raw, false) })),
    head: headLines.map((raw) => ({ raw, jp: translateLine(raw, true) })),
  };
}

// ── PDF出力用HTML生成 ────────────────────────────────────────────────────────
function buildPdfHtml(rules: any[]): string {
  const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
  const iRules = rules.filter((r) => r.ruleType === "I-Rule");
  const vRules = rules.filter((r) => r.ruleType === "V-Rule");

  const SEV_COLOR: Record<string, string> = {
    Critical: "#dc2626", High: "#ea580c", Medium: "#ca8a04", Low: "#16a34a",
  };
  const SEV_JP: Record<string, string> = {
    Critical: "重大", High: "高", Medium: "中", Low: "低",
  };

  const escHtml = (s: string) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const renderRule = (rule: any, idx: number) => `
    <div class="rule-card ${idx > 0 ? "page-break-avoid" : ""}">
      <div class="rule-header">
        <div class="rule-id-block">
          <span class="rule-id">${escHtml(rule.ruleId)}</span>
          ${rule.ruleType === "V-Rule"
            ? `<span class="badge-severity" style="background:${SEV_COLOR[rule.severity] ?? "#6b7280"}22;color:${SEV_COLOR[rule.severity] ?? "#6b7280"};border:1px solid ${SEV_COLOR[rule.severity] ?? "#6b7280"}44">${SEV_JP[rule.severity] ?? rule.severity}</span>`
            : `<span class="badge-infer">推論</span>`}
          <span class="rule-type">${escHtml(rule.ruleType)}</span>
        </div>
        <div class="fire-count">発火 ${rule.fireCount ?? 0} 回</div>
      </div>

      <div class="rule-name">${escHtml(rule.ruleName)}</div>
      <div class="rule-desc">${escHtml(rule.description)}</div>

      ${rule.legalBasis ? `<div class="legal-basis">📋 ${escHtml(rule.legalBasis)}</div>` : ""}

      <div class="swrl-block">
        <div class="swrl-section">
          <div class="swrl-label"># Body (IF 条件)</div>
          <pre class="swrl-code body">${escHtml(rule.ruleBody ?? "")}</pre>
        </div>
        <div class="swrl-arrow">→</div>
        <div class="swrl-section">
          <div class="swrl-label"># Head (THEN 結論)</div>
          <pre class="swrl-code head">${escHtml(rule.ruleHead ?? "")}</pre>
        </div>
      </div>

      ${rule.triggerCondition ? `
        <div class="extra-row">
          <span class="extra-label">トリガー条件</span>
          <span class="extra-val">${escHtml(rule.triggerCondition)}</span>
        </div>` : ""}
      ${rule.inferenceResult ? `
        <div class="extra-row">
          <span class="extra-label">推論結果</span>
          <span class="extra-val">${escHtml(rule.inferenceResult)}</span>
        </div>` : ""}
    </div>`;

  const section = (title: string, color: string, list: any[]) => `
    <div class="section-header" style="border-left:4px solid ${color}">
      <span class="section-title">${title}</span>
      <span class="section-count">${list.length} 件</span>
    </div>
    ${list.map((r, i) => renderRule(r, i)).join("")}`;

  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<title>SWRLルール一覧 — 金商法M1適合性原則</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", sans-serif;
    font-size: 10pt;
    color: #1e293b;
    background: #fff;
    padding: 0;
  }

  /* ── 表紙 ── */
  .cover {
    padding: 60px 50px 40px;
    border-bottom: 3px solid #1d4ed8;
    margin-bottom: 32px;
  }
  .cover-badge {
    display: inline-block;
    background: #dbeafe;
    color: #1d4ed8;
    font-size: 8pt;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 20px;
    letter-spacing: .05em;
    margin-bottom: 14px;
  }
  .cover-title {
    font-size: 22pt;
    font-weight: 900;
    color: #1e293b;
    line-height: 1.25;
    margin-bottom: 8px;
  }
  .cover-sub {
    font-size: 11pt;
    color: #475569;
    margin-bottom: 24px;
  }
  .cover-meta {
    font-size: 9pt;
    color: #64748b;
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
  }
  .cover-meta span b { color: #334155; }

  /* ── セクションヘッダー ── */
  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    background: #f8fafc;
    margin: 28px 0 12px;
    page-break-after: avoid;
  }
  .section-title { font-size: 12pt; font-weight: 800; }
  .section-count { font-size: 9pt; color: #64748b; background: #e2e8f0; padding: 2px 8px; border-radius: 10px; }

  /* ── ルールカード ── */
  .rule-card {
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    margin-bottom: 14px;
    overflow: hidden;
    page-break-inside: avoid;
  }
  .rule-header {
    background: #f1f5f9;
    padding: 8px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e2e8f0;
  }
  .rule-id-block { display: flex; align-items: center; gap: 8px; }
  .rule-id { font-family: monospace; font-size: 11pt; font-weight: 900; color: #1d4ed8; }
  .rule-type { font-size: 8pt; color: #64748b; background: #e2e8f0; padding: 2px 6px; border-radius: 4px; }
  .badge-severity {
    font-size: 8pt; font-weight: 700; padding: 2px 7px; border-radius: 4px; letter-spacing: .04em;
  }
  .badge-infer {
    font-size: 8pt; font-weight: 700; padding: 2px 7px; border-radius: 4px;
    background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe;
  }
  .fire-count { font-size: 8pt; color: #64748b; font-family: monospace; }

  .rule-name {
    padding: 8px 14px 2px;
    font-size: 10.5pt;
    font-weight: 700;
    color: #1e293b;
  }
  .rule-desc {
    padding: 3px 14px 8px;
    font-size: 9pt;
    color: #475569;
    line-height: 1.5;
  }
  .legal-basis {
    padding: 4px 14px 6px;
    font-size: 8.5pt;
    color: #334155;
    background: #f0fdf4;
    border-top: 1px solid #dcfce7;
  }

  /* ── SWRLコードブロック ── */
  .swrl-block {
    padding: 10px 14px;
    background: #f8fafc;
    border-top: 1px solid #e2e8f0;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 10px;
    align-items: start;
  }
  .swrl-label {
    font-size: 7.5pt;
    color: #94a3b8;
    margin-bottom: 4px;
    font-family: monospace;
  }
  .swrl-code {
    font-family: "Courier New", "Consolas", monospace;
    font-size: 7.5pt;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-all;
    color: #334155;
    border-left: 2px solid #94a3b8;
    padding-left: 8px;
  }
  .swrl-code.body { border-color: #34d399; color: #064e3b; }
  .swrl-code.head { border-color: #60a5fa; color: #1e3a5f; }
  .swrl-arrow {
    font-size: 16pt;
    font-weight: 900;
    color: #94a3b8;
    padding-top: 18px;
    text-align: center;
    align-self: center;
  }

  /* ── 追加フィールド ── */
  .extra-row {
    padding: 4px 14px;
    font-size: 8.5pt;
    display: flex;
    gap: 10px;
    border-top: 1px solid #f1f5f9;
  }
  .extra-label { color: #94a3b8; font-weight: 600; min-width: 80px; }
  .extra-val { color: #334155; }

  /* ── 印刷設定 ── */
  @page {
    size: A4;
    margin: 15mm 12mm;
  }
  @media print {
    .cover { padding: 30px 0 20px; }
    .rule-card { page-break-inside: avoid; }
    .section-header { page-break-after: avoid; }
  }
</style>
</head>
<body>

<div class="cover">
  <div class="cover-badge">金融商品取引法 M1 適合性原則</div>
  <div class="cover-title">SWRLルール 全件一覧</div>
  <div class="cover-sub">SWRL (Semantic Web Rule Language) — オントロジー推論ルール定義書</div>
  <div class="cover-meta">
    <span><b>出力日時：</b>${escHtml(now)}</span>
    <span><b>総ルール数：</b>${rules.length} 件（I-Rules: ${iRules.length} / V-Rules: ${vRules.length}）</span>
    <span><b>対象条文：</b>金商法第40条第1号（適合性の原則）</span>
  </div>
</div>

${section("I-Rules — 中間クラス推論ルール", "#3b82f6", iRules)}
${section("V-Rules — 適合性違反検出ルール", "#f59e0b", vRules)}

</body>
</html>`;
}

// ── PDF出力トリガー ────────────────────────────────────────────────────────────
function exportPdf(rules: any[], setExporting: (v: boolean) => void) {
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
  // フォント読み込み後に印刷ダイアログを開く
  win.addEventListener("load", () => {
    setTimeout(() => {
      win.print();
      setExporting(false);
    }, 400);
  });
  // loadイベントが発火しない場合のフォールバック
  setTimeout(() => setExporting(false), 4000);
}

// ── メインコンポーネント ───────────────────────────────────────────────────────
export default function SwrlRules() {
  const { data: rules, isLoading } = useListSwrlRules();
  const [exporting, setExporting] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const iRules = rules?.filter((r) => r.ruleType === "I-Rule") || [];
  const vRules = rules?.filter((r) => r.ruleType === "V-Rule") || [];
  const allRules = [...iRules, ...vRules];

  const SEVERITY_JP: Record<string, string> = {
    Critical: "重大", High: "高", Medium: "中", Low: "低",
  };

  const RuleCard = ({ rule }: { rule: any }) => (
    <Card className="bg-card border-border shadow-sm mb-4 hover:border-primary/30 transition-colors">
      <CardContent className="p-0">
        <div className="flex flex-col lg:flex-row">
          {/* Left: metadata */}
          <div className="p-6 lg:w-1/3 border-b lg:border-b-0 lg:border-r border-border/50 bg-muted/10">
            <div className="flex items-center justify-between mb-3">
              <Link href={`/swrl-rules/${rule.id}`}>
                <span className="font-mono text-lg font-bold text-primary hover:underline cursor-pointer">
                  {rule.ruleId}
                </span>
              </Link>
              {rule.ruleType === "V-Rule" ? (
                <Badge
                  className={`text-[10px] font-semibold uppercase tracking-wider border
                    ${rule.severity === "Critical"
                      ? "bg-destructive/20 text-destructive border-destructive/30"
                      : rule.severity === "High"
                      ? "bg-warning/20 text-warning border-warning/30"
                      : rule.severity === "Medium"
                      ? "bg-chart-5/20 text-chart-5 border-chart-5/30"
                      : "bg-secondary text-secondary-foreground border-border"
                    }`}
                >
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
              <div className="flex items-center gap-1.5" title="発火回数">
                <Activity className="w-4 h-4 text-primary" />
                <span className="font-mono">{rule.fireCount || 0} 発火</span>
              </div>
              {rule.legalBasis && (
                <div className="flex items-center gap-1.5 truncate" title="法的根拠">
                  <Shield className="w-4 h-4" />
                  <span className="truncate max-w-[120px]">{rule.legalBasis}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: SWRL code + 対訳 */}
          <div className="lg:w-2/3 bg-slate-50 relative rounded-b-lg lg:rounded-b-none lg:rounded-r-lg overflow-hidden">
            {/* column header */}
            <div className="grid border-b border-slate-200 bg-slate-100" style={{ gridTemplateColumns: "2fr 3fr" }}>
              <div className="flex items-center gap-1.5 px-4 py-2 text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                <Code className="w-3 h-3" /> SWRLコード
              </div>
              <div className="px-4 py-2 text-[9px] font-semibold text-slate-400 uppercase tracking-wider border-l border-slate-200">
                日本語対訳
              </div>
            </div>
            {/* section: Body */}
            <div className="px-4 pt-2 pb-0.5 text-[9px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
              # Body — IF 条件
            </div>
            {parseCodeLines(rule.ruleBody ?? "", rule.ruleHead ?? "").body.map((line, i) => {
              const isHead = line.raw.trimStart().startsWith("->");
              return (
                <div
                  key={i}
                  className={cn(
                    "grid border-b border-slate-100 last:border-0",
                    isHead ? "bg-red-50/40" : i % 2 === 0 ? "bg-slate-50" : "bg-white",
                  )}
                  style={{ gridTemplateColumns: "2fr 3fr" }}
                >
                  <div className={cn(
                    "px-3 py-0.5 font-mono text-[10px] border-l-2 leading-tight break-all",
                    isHead ? "text-red-600 border-red-400 font-semibold" : "text-emerald-800 border-emerald-300"
                  )}>
                    {line.raw}
                  </div>
                  <div className={cn(
                    "px-3 py-0.5 text-[10px] border-l border-slate-200 leading-tight",
                    isHead ? "text-red-600 font-medium" : "text-slate-600"
                  )}>
                    {line.jp || <span className="text-slate-300 italic">—</span>}
                  </div>
                </div>
              );
            })}
            {/* arrow separator */}
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 border-y border-blue-100">
              <span className="text-blue-600 font-bold text-xs font-mono">→</span>
              <span className="text-[9px] font-semibold text-blue-400 uppercase tracking-wider">Head — THEN 結論</span>
            </div>
            {/* section: Head */}
            {parseCodeLines(rule.ruleBody ?? "", rule.ruleHead ?? "").head.map((line, i) => {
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ヘッダー */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">SWRLルール</h1>
          <p className="text-muted-foreground text-sm">
            オントロジー推論のためのセマンティックWebルール言語定義
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 text-xs shrink-0 border-slate-300 hover:bg-slate-50"
          disabled={exporting || allRules.length === 0}
          onClick={() => exportPdf(allRules, setExporting)}
        >
          {exporting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FileDown className="w-3.5 h-3.5" />
          )}
          {exporting ? "準備中..." : `全件PDF出力（${allRules.length}件）`}
        </Button>
      </div>

      <Tabs defaultValue="v-rules" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="v-rules">
            V-Rules（違反ルール）
            <Badge variant="secondary" className="ml-2">{vRules.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="i-rules">
            I-Rules（推論ルール）
            <Badge variant="secondary" className="ml-2">{iRules.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="v-rules" className="focus-visible:outline-none">
          <div className="mb-4 text-sm text-muted-foreground border-l-2 border-warning pl-3 py-1">
            V-Rulesは事実データと中間推論から適合性違反を推論します。
          </div>
          <div className="space-y-4">
            {vRules.map((rule) => (
              <RuleCard key={rule.id} rule={rule} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="i-rules" className="focus-visible:outline-none">
          <div className="mb-4 text-sm text-muted-foreground border-l-2 border-blue-400 pl-3 py-1">
            I-Rulesは中間クラス（InexperiencedCustomer等）を推論します。
          </div>
          <div className="space-y-4">
            {iRules.map((rule) => (
              <RuleCard key={rule.id} rule={rule} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

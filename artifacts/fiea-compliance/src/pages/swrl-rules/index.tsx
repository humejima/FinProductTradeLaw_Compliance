import { useState } from "react";
import { useListSwrlRules } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Code, Shield, FileDown, Loader2 } from "lucide-react";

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

          {/* Right: SWRL code */}
          <div className="p-6 lg:w-2/3 bg-slate-50 relative rounded-b-lg lg:rounded-b-none lg:rounded-r-lg">
            <div className="absolute top-3 right-3 text-xs text-slate-400 flex items-center gap-1">
              <Code className="w-3 h-3" /> SWRL
            </div>
            <div className="font-mono text-xs space-y-3 overflow-x-auto text-slate-700">
              <div>
                <div className="text-slate-400 mb-1"># Body (IF)</div>
                <div className="pl-3 border-l-2 border-emerald-400 whitespace-pre-wrap text-slate-700">
                  {rule.ruleBody}
                </div>
              </div>
              <div className="text-blue-500 font-bold ml-1">{"->"}</div>
              <div>
                <div className="text-slate-400 mb-1"># Head (THEN)</div>
                <div className="pl-3 border-l-2 border-blue-400 whitespace-pre-wrap text-slate-700">
                  {rule.ruleHead}
                </div>
              </div>
            </div>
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

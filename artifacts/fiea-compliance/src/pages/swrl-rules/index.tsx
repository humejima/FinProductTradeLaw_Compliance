import { useState, useMemo } from "react";
import { useListSwrlRules } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search, Code, FileDown, Loader2, Activity, Shield,
  ChevronRight, X, SlidersHorizontal, Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── 定数 ──────────────────────────────────────────────────────────────────────

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-300",
  High:     "bg-orange-100 text-orange-700 border-orange-300",
  Medium:   "bg-amber-100 text-amber-700 border-amber-300",
  Low:      "bg-slate-100 text-slate-500 border-slate-300",
};
const SEV_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};

// ── PDF出力 ───────────────────────────────────────────────────────────────────

function buildPdfHtml(rules: any[]): string {
  const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
  const iRules = rules.filter((r) => r.ruleType === "I-Rule");
  const vRules = rules.filter((r) => r.ruleType === "V-Rule");
  const SEV_COLOR: Record<string, string> = {
    Critical: "#dc2626", High: "#ea580c", Medium: "#ca8a04", Low: "#16a34a",
  };
  const escHtml = (s: string) =>
    String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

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
    </div>`;

  const section = (title: string, color: string, list: any[]) => `
    <div class="section-header" style="border-left:4px solid ${color}">
      <span class="section-title">${title}</span>
      <span class="section-count">${list.length} 件</span>
    </div>
    ${list.map((r, i) => renderRule(r, i)).join("")}`;

  return `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"/>
<title>SWRLルール一覧</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;font-size:10pt;color:#1e293b;background:#fff;padding:0}
.cover{padding:60px 50px 40px;border-bottom:3px solid #1d4ed8;margin-bottom:32px}
.cover-title{font-size:22pt;font-weight:900;color:#1e293b;margin-bottom:8px}
.cover-meta{font-size:9pt;color:#64748b;display:flex;gap:24px;flex-wrap:wrap}
.section-header{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#f8fafc;margin:28px 0 12px;page-break-after:avoid}
.section-title{font-size:12pt;font-weight:800}
.section-count{font-size:9pt;color:#64748b;background:#e2e8f0;padding:2px 8px;border-radius:10px}
.rule-card{border:1px solid #e2e8f0;border-radius:6px;margin-bottom:14px;overflow:hidden;page-break-inside:avoid}
.rule-header{background:#f1f5f9;padding:8px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e2e8f0}
.rule-id-block{display:flex;align-items:center;gap:8px}
.rule-id{font-family:monospace;font-size:11pt;font-weight:900;color:#1d4ed8}
.rule-type{font-size:8pt;color:#64748b;background:#e2e8f0;padding:2px 6px;border-radius:4px}
.badge-severity{font-size:8pt;font-weight:700;padding:2px 7px;border-radius:4px}
.badge-infer{font-size:8pt;font-weight:700;padding:2px 7px;border-radius:4px;background:#dbeafe;color:#1d4ed8;border:1px solid #bfdbfe}
.fire-count{font-size:8pt;color:#64748b;font-family:monospace}
.rule-name{padding:8px 14px 2px;font-size:10.5pt;font-weight:700}
.rule-desc{padding:3px 14px 8px;font-size:9pt;color:#475569;line-height:1.5}
.legal-basis{padding:4px 14px 6px;font-size:8.5pt;color:#334155;background:#f0fdf4;border-top:1px solid #dcfce7}
.swrl-block{padding:10px 14px;background:#f8fafc;border-top:1px solid #e2e8f0;display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:start}
.swrl-label{font-size:7.5pt;color:#94a3b8;margin-bottom:4px;font-family:monospace}
.swrl-code{font-family:"Courier New",monospace;font-size:7.5pt;line-height:1.6;white-space:pre-wrap;word-break:break-all;border-left:2px solid #94a3b8;padding-left:8px}
.swrl-code.body{border-color:#34d399;color:#064e3b}
.swrl-code.head{border-color:#60a5fa;color:#1e3a5f}
.swrl-arrow{font-size:16pt;font-weight:900;color:#94a3b8;padding-top:18px;text-align:center;align-self:center}
@page{size:A4;margin:15mm 12mm}
@media print{.rule-card{page-break-inside:avoid}.section-header{page-break-after:avoid}}
</style></head><body>
<div class="cover">
  <div class="cover-title">SWRLルール 全件一覧</div>
  <div class="cover-meta">
    <span><b>出力日時：</b>${escHtml(now)}</span>
    <span><b>総ルール数：</b>${rules.length}件（I-Rules:${iRules.length} / V-Rules:${vRules.length}）</span>
    <span><b>対象条文：</b>金商法第40条第1号</span>
  </div>
</div>
${section("I-Rules — 中間クラス推論ルール", "#3b82f6", iRules)}
${section("V-Rules — 適合性違反検出ルール", "#f59e0b", vRules)}
</body></html>`;
}

function exportPdf(rules: any[], setExporting: (v: boolean) => void) {
  setExporting(true);
  const html = buildPdfHtml(rules);
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) {
    alert("ポップアップがブロックされています。");
    setExporting(false);
    return;
  }
  win.document.write(html);
  win.document.close();
  win.addEventListener("load", () => setTimeout(() => { win.print(); setExporting(false); }, 400));
  setTimeout(() => setExporting(false), 4000);
}

// ── ミニプレビュー（ホバー用） ────────────────────────────────────────────────

function RulePreview({ rule }: { rule: any }) {
  return (
    <div className="w-[480px] bg-white border border-slate-200 rounded-xl shadow-xl p-4 space-y-3">
      {/* header */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-mono text-sm font-bold text-blue-700">{rule.ruleId}</span>
        <Badge variant="outline" className={cn("text-[9px]", rule.ruleType === "V-Rule" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-blue-50 text-blue-700 border-blue-200")}>
          {rule.ruleType}
        </Badge>
        {rule.severity && (
          <Badge variant="outline" className={cn("text-[9px]", SEV_CLS[rule.severity])}>
            {SEV_JP[rule.severity]}
          </Badge>
        )}
      </div>
      <p className="text-xs text-slate-600 leading-relaxed">{rule.description}</p>

      {/* Body → Head */}
      <div className="rounded-lg overflow-hidden border border-slate-100 text-[10px] font-mono">
        <div className="bg-emerald-50 px-3 py-1 text-emerald-700 font-semibold tracking-wide text-[9px] border-b border-emerald-100">
          IF (Body)
        </div>
        <pre className="px-3 py-2 text-emerald-800 whitespace-pre-wrap break-all leading-snug bg-emerald-50/40 max-h-24 overflow-hidden">
          {rule.ruleBody}
        </pre>
        <div className="bg-blue-50 px-3 py-1 text-blue-700 font-semibold tracking-wide text-[9px] border-y border-blue-100">
          THEN (Head)
        </div>
        <pre className="px-3 py-2 text-blue-800 whitespace-pre-wrap break-all leading-snug bg-blue-50/40 max-h-16 overflow-hidden">
          {rule.ruleHead}
        </pre>
      </div>

      {rule.legalBasis && (
        <div className="flex items-start gap-1.5 text-[10px] text-slate-500 bg-slate-50 rounded px-2 py-1.5">
          <Shield className="w-3 h-3 mt-0.5 shrink-0 text-slate-400" />
          {rule.legalBasis}
        </div>
      )}
    </div>
  );
}

// ── 1行コンポーネント ─────────────────────────────────────────────────────────

function RuleRow({ rule, odd }: { rule: any; odd: boolean }) {
  const [showPreview, setShowPreview] = useState(false);
  const isV = rule.ruleType === "V-Rule";

  return (
    <tr
      className={cn(
        "group border-b border-border transition-colors hover:bg-primary/5",
        odd ? "bg-muted/20" : "bg-white",
      )}
    >
      {/* ID + type */}
      <td className="px-3 py-1.5 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[12px] font-bold text-blue-700">{rule.ruleId}</span>
          <Badge
            variant="outline"
            className={cn(
              "text-[8px] font-semibold px-1 py-0",
              isV ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-blue-50 text-blue-600 border-blue-200",
            )}
          >
            {isV ? "V" : "I"}
          </Badge>
        </div>
      </td>

      {/* ルール名 + description */}
      <td className="px-3 py-1.5 min-w-[200px]">
        <div className="font-medium text-[12px] text-foreground leading-tight">{rule.ruleName}</div>
        <div className="text-[10px] text-muted-foreground mt-0 line-clamp-1 max-w-[280px] leading-tight">
          {rule.description}
        </div>
      </td>

      {/* 重要度 */}
      <td className="px-3 py-1.5 whitespace-nowrap">
        {isV && rule.severity ? (
          <Badge variant="outline" className={cn("text-[9px] font-semibold px-1.5 py-0", SEV_CLS[rule.severity])}>
            {SEV_JP[rule.severity] ?? rule.severity}
          </Badge>
        ) : (
          <span className="text-[10px] text-muted-foreground/50">—</span>
        )}
      </td>

      {/* 法的根拠 */}
      <td className="px-3 py-1.5 max-w-[180px]">
        <span className="text-[10px] text-slate-500 line-clamp-1 leading-snug">
          {rule.legalBasis ?? "—"}
        </span>
      </td>

      {/* 発火数 */}
      <td className="px-3 py-1.5 whitespace-nowrap text-center">
        <div className="flex items-center justify-center gap-1">
          <Activity className="w-3 h-3 text-primary/60" />
          <span className="font-mono text-[12px] font-semibold text-foreground">{rule.fireCount ?? 0}</span>
        </div>
      </td>

      {/* アクション */}
      <td className="px-3 py-1.5 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          {/* プレビューボタン */}
          <div className="relative">
            <button
              onMouseEnter={() => setShowPreview(true)}
              onMouseLeave={() => setShowPreview(false)}
              className="p-1 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="プレビュー"
            >
              <Info className="w-3 h-3" />
            </button>
            {showPreview && (
              <div className="absolute right-0 top-7 z-50">
                <RulePreview rule={rule} />
              </div>
            )}
          </div>

          {/* 詳細リンク */}
          <Link href={`/swrl-rules/${rule.id}`}>
            <div className="flex items-center gap-0.5 px-2 py-1 rounded bg-primary text-primary-foreground text-[11px] font-medium hover:bg-primary/90 transition-colors cursor-pointer">
              詳細 <ChevronRight className="w-3 h-3" />
            </div>
          </Link>
        </div>
      </td>
    </tr>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

const SEVERITIES = ["Critical", "High", "Medium", "Low"] as const;

export default function SwrlRules() {
  const { data: rules, isLoading } = useListSwrlRules();
  const [exporting,  setExporting]  = useState(false);
  const [activeTab,  setActiveTab]  = useState<"all" | "V-Rule" | "I-Rule">("all");
  const [query,      setQuery]      = useState("");
  const [severities, setSeverities] = useState<Set<string>>(new Set());

  function toggleSev(s: string) {
    setSeverities((prev) => {
      const n = new Set(prev);
      n.has(s) ? n.delete(s) : n.add(s);
      return n;
    });
  }

  const filtered = useMemo(() => {
    if (!rules) return [];
    const q = query.trim().toLowerCase();
    return rules.filter((r) => {
      if (activeTab !== "all" && r.ruleType !== activeTab) return false;
      if (q && ![r.ruleId, r.ruleName, r.description, r.legalBasis].some((s) => s?.toLowerCase().includes(q))) return false;
      if (severities.size && !severities.has(r.severity)) return false;
      return true;
    });
  }, [rules, activeTab, query, severities]);

  const iCount = rules?.filter((r) => r.ruleType === "I-Rule").length ?? 0;
  const vCount = rules?.filter((r) => r.ruleType === "V-Rule").length ?? 0;
  const hasFilter = query || severities.size || activeTab !== "all";

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const allRules = rules ?? [];

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* ヘッダー */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 flex items-center gap-2">
            <Code className="w-7 h-7 text-blue-600" /> SWRLルール一覧
          </h1>
          <p className="text-muted-foreground text-sm">
            オントロジー推論のためのセマンティックWebルール定義 — I-Rules（推論）と V-Rules（違反検出）
          </p>
        </div>
        <button
          disabled={exporting || allRules.length === 0}
          onClick={() => exportPdf(allRules, setExporting)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
        >
          {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
          {exporting ? "準備中..." : `PDF出力（${allRules.length}件）`}
        </button>
      </div>

      {/* フィルターパネル */}
      <div className="border border-border rounded-xl bg-card shadow-sm">
        <div className="p-3 border-b border-border bg-muted/20 flex flex-wrap items-center gap-3">
          {/* タブ */}
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            {([
              { id: "all",    label: "全件",      count: allRules.length },
              { id: "V-Rule", label: "V-Rules（違反検出）", count: vCount },
              { id: "I-Rule", label: "I-Rules（中間推論）", count: iCount },
            ] as const).map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5",
                  activeTab === t.id ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
                <span className={cn(
                  "text-[10px] px-1.5 py-0.5 rounded-full font-mono",
                  activeTab === t.id ? "bg-primary/10 text-primary" : "bg-muted-foreground/20 text-muted-foreground",
                )}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {/* 検索 */}
          <div className="relative flex-1 min-w-[180px] max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ID・ルール名・条文で検索..."
              className="w-full bg-background border border-border rounded-md pl-8 pr-8 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-2.5 top-2">
                <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {/* 重要度フィルター（V-Ruleのみ有効） */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">重要度</span>
            <div className="flex gap-1">
              {SEVERITIES.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleSev(s)}
                  className={cn(
                    "px-2 py-1 rounded border text-[10px] font-semibold transition-all",
                    severities.has(s)
                      ? SEV_CLS[s] + " ring-1 ring-current"
                      : "bg-background border-border text-muted-foreground hover:bg-muted",
                  )}
                >
                  {SEV_JP[s]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 件数バー */}
        <div className="px-4 py-2 flex items-center gap-3 border-b border-border bg-muted/10 text-xs text-muted-foreground">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>
            <span className="font-semibold text-foreground">{filtered.length}</span> 件
            {hasFilter && allRules.length !== filtered.length && ` / 全${allRules.length}件`}
          </span>
          {hasFilter && (
            <button
              onClick={() => { setQuery(""); setSeverities(new Set()); setActiveTab("all"); }}
              className="ml-auto flex items-center gap-1 text-[11px] border border-border rounded px-2 py-0.5 bg-background hover:bg-muted transition-colors"
            >
              <X className="w-3 h-3" /> リセット
            </button>
          )}
        </div>

        {/* テーブル */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border text-[10px] uppercase tracking-wide">
              <tr>
                <th className="px-3 py-2 whitespace-nowrap">ルールID / 種別</th>
                <th className="px-3 py-2">ルール名 / 概要</th>
                <th className="px-3 py-2 whitespace-nowrap">重要度</th>
                <th className="px-3 py-2">法的根拠</th>
                <th className="px-3 py-2 text-center whitespace-nowrap">発火数</th>
                <th className="px-3 py-2 whitespace-nowrap">アクション</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rule, i) => (
                <RuleRow key={rule.id} rule={rule} odd={i % 2 === 1} />
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center text-muted-foreground">
                    <Code className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">{hasFilter ? "条件に一致するルールがありません。" : "ルールデータがありません。"}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* フッター凡例 */}
        <div className="px-4 py-3 border-t border-border bg-muted/5 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="text-[9px] bg-blue-50 text-blue-600 border-blue-200">I</Badge>
            <span>I-Rules：顧客/商品の中間クラスを推論するルール</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="text-[9px] bg-amber-50 text-amber-700 border-amber-200">V</Badge>
            <span>V-Rules：適合性違反（SuitabilityViolation）を検出するルール</span>
          </div>
          <div className="ml-auto flex items-center gap-1 text-[10px]">
            <Info className="w-3 h-3" /> 行末の <span className="font-semibold">ⓘ</span> でSWRLコードをプレビュー表示
          </div>
        </div>
      </div>
    </div>
  );
}

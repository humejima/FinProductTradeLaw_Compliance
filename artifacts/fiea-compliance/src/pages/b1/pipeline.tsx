import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BookOpen, Scale, Zap, Shield, AlertTriangle, CheckCircle2,
  ChevronRight, Brain, FileText, Code2, Layers, ArrowRight,
  ZoomIn, ZoomOut, RotateCcw, ExternalLink, FileDown, Loader2,
  Share2,
} from "lucide-react";

// ── データ定義 ────────────────────────────────────────────────────────────────

const ARTICLES = [
  { id: "art-40",   articleNumber: "第40条",       title: "適合性原則",             color: "#3b82f6" },
  { id: "art-40-2", articleNumber: "第40条の2",    title: "説明義務",               color: "#7c3aed" },
  { id: "art-37-3", articleNumber: "第37条の3",    title: "書面交付義務",           color: "#d97706" },
  { id: "art-38",   articleNumber: "第38条第2号",  title: "断定的判断禁止",         color: "#dc2626" },
  { id: "art-38-2", articleNumber: "第38条の2",    title: "不招請・再勧誘禁止",     color: "#ea580c" },
  { id: "art-39",   articleNumber: "第39条",       title: "損失補填禁止",           color: "#b91c1c" },
  { id: "art-45",   articleNumber: "第45条",       title: "特定投資家除外",         color: "#059669" },
];

type Req = {
  id: string; requirementId: string; title: string;
  articleId: string; ruleIds: string[]; m1?: boolean;
};
const REQS: Req[] = [
  { id: "req-m1-01", requirementId: "Req-M1-01", title: "基本的適合性確認（個人・法人共通）", articleId: "art-40",   ruleIds: ["I-M1-01","I-M1-02","I-M1-03","I-M1-05","I-M1-06","V-M1-01","V-M1-02","V-M1-05"], m1: true },
  { id: "req-m1-08", requirementId: "Req-M1-08", title: "書面交付義務（共通）",              articleId: "art-37-3", ruleIds: ["V-M1-08"], m1: true },
  { id: "req-m1-09", requirementId: "Req-M1-09", title: "説明義務（共通）",                  articleId: "art-40-2", ruleIds: ["V-M1-09"], m1: true },
  { id: "req-b1-01", requirementId: "Req-B1-01", title: "法人顧客適合性評価（Iルール分類）", articleId: "art-40",   ruleIds: ["I-B1-07","I-B1-08","I-B1-09","V-B1-16"] },
  { id: "req-b1-02", requirementId: "Req-B1-02", title: "デリバ経験×リスクグレード整合性",  articleId: "art-40",   ruleIds: ["I-B1-08","V-B1-16","V-B1-OPT-03"] },
  { id: "req-b1-03", requirementId: "Req-B1-03", title: "勧誘受託意思確認・不招請・再勧誘", articleId: "art-38-2", ruleIds: ["I-B1-07","V-B1-11","V-B1-12"] },
  { id: "req-b1-04", requirementId: "Req-B1-04", title: "断定的判断提供禁止（Critical）",   articleId: "art-38",   ruleIds: ["V-B1-13"] },
  { id: "req-b1-05", requirementId: "Req-B1-05", title: "損失補填禁止（Critical）",          articleId: "art-39",   ruleIds: ["V-B1-15"] },
  { id: "req-b1-06", requirementId: "Req-B1-06", title: "通貨OPT追加説明義務・書面管理",    articleId: "art-40-2", ruleIds: ["V-B1-14","V-B1-OPT-01","V-B1-OPT-02","V-B1-08B"] },
  { id: "req-b1-07", requirementId: "Req-B1-07", title: "特定投資家適用除外管理",           articleId: "art-45",   ruleIds: ["I-B1-09","V-B1-JUDGE-01"] },
];

type Rule = {
  id: string; ruleId: string; ruleName: string; ruleType: "I-Rule" | "V-Rule";
  severity?: string; ruleBody: string; ruleHead: string; m1?: boolean; tag: "NEW"|"MOD"|"INH";
};
const RULES: Rule[] = [
  { id: "I-M1-01", ruleId: "I-M1-01", ruleName: "ElderlyAccountHolder", ruleType: "I-Rule", tag: "INH", m1: true,
    ruleBody: "CustomerAccountHolder(?c) ∧ age(?c, ?a) ∧ swrlb:greaterThanOrEqual(?a, 75)",
    ruleHead: "ElderlyCustomerAccountHolderAH(?c)" },
  { id: "I-M1-02", ruleId: "I-M1-02", ruleName: "LowAssetAccountHolder", ruleType: "I-Rule", tag: "INH", m1: true,
    ruleBody: "CustomerAccountHolder(?c) ∧ financialAssetBand(?c, :AssetLt3M)",
    ruleHead: "LowAssetAccountHolderAH(?c)" },
  { id: "I-M1-03", ruleId: "I-M1-03", ruleName: "LowDerivativeExpAccountHolder", ruleType: "I-Rule", tag: "INH", m1: true,
    ruleBody: "CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧ investmentCategory(?c, :CatDerivative)",
    ruleHead: "LowDerivativeExpAccountHolderAH(?c)" },
  { id: "I-M1-05", ruleId: "I-M1-05", ruleName: "HighRiskInstrument", ruleType: "I-Rule", tag: "INH", m1: true,
    ruleBody: "FinancialInstrument(?p) ∧ productRiskGrade(?p, 4)",
    ruleHead: "HighRiskInstrument(?p)" },
  { id: "I-M1-06", ruleId: "I-M1-06", ruleName: "UltraHighRiskInstrument", ruleType: "I-Rule", tag: "INH", m1: true,
    ruleBody: "FinancialInstrument(?p) ∧ productRiskGrade(?p, 5)",
    ruleHead: "UltraHighRiskInstrument(?p)" },
  { id: "I-B1-07", ruleId: "I-B1-07", ruleName: "SolicitationConsentMissing", ruleType: "I-Rule", tag: "NEW",
    ruleBody: "SolicitationRecord(?s) ∧ not(hasSolicitationConsent(?s, true))",
    ruleHead: "SolicitationConsentMissingSR(?s)" },
  { id: "I-B1-08", ruleId: "I-B1-08", ruleName: "CorporateHedgeExemptCandidate", ruleType: "I-Rule", tag: "NEW",
    ruleBody: "CorporateAccountHolder(?c) ∧ isHedgePurpose(?c, true)",
    ruleHead: "CorporateHedgeExemptCandidateAH(?c)" },
  { id: "I-B1-09", ruleId: "I-B1-09", ruleName: "ProfessionalInvestorExempt", ruleType: "I-Rule", tag: "NEW",
    ruleBody: "CustomerAccountHolder(?c) ∧ isProfessionalInvestor(?c, true)",
    ruleHead: "ProfessionalInvestorExemptAH(?c)" },
  { id: "V-M1-01", ruleId: "V-M1-01", ruleName: "経験不整合", ruleType: "V-Rule", severity: "High", tag: "INH", m1: true,
    ruleBody: "CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧\nhasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧\nUltraHighRiskInstrument(?p)",
    ruleHead: `SuitabilityViolation(?s) ∧ violationCode(?s, "V01-EXPERIENCE-MISMATCH")` },
  { id: "V-M1-02", ruleId: "V-M1-02", ruleName: "高リスク×低資産", ruleType: "V-Rule", severity: "High", tag: "INH", m1: true,
    ruleBody: "LowAssetAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧\nsolicitsInstrument(?s, ?p) ∧ HighRiskInstrument(?p)",
    ruleHead: `SuitabilityViolation(?s) ∧ violationCode(?s, "V02-HIGHRISK-LOWASSET")` },
  { id: "V-M1-05", ruleId: "V-M1-05", ruleName: "複合最重大", ruleType: "V-Rule", severity: "Critical", tag: "INH", m1: true,
    ruleBody: "ElderlyCustomerAccountHolderAH(?c) ∧ LowAssetAccountHolderAH(?c) ∧\nhasSolicitationRecord(?c, ?s) ∧ UltraHighRiskInstrument(?p)",
    ruleHead: `SuitabilityViolation(?s) ∧ violationCode(?s, "V05-COMPOUND-CRITICAL")` },
  { id: "V-M1-08", ruleId: "V-M1-08", ruleName: "書面未交付", ruleType: "V-Rule", severity: "High", tag: "MOD", m1: true,
    ruleBody: "SolicitationRecord(?s) ∧ not(disclosureDocDelivered(?s, true))",
    ruleHead: `DisclosureObligation(?s) ∧ violationCode(?s, "V08-NO-PREDISCLOSURE-DOC")` },
  { id: "V-M1-09", ruleId: "V-M1-09", ruleName: "説明不足（低知識×複雑）", ruleType: "V-Rule", severity: "Medium", tag: "MOD", m1: true,
    ruleBody: "CustomerAccountHolder(?c) ∧ knowledgeLevel(?c, :KnowledgeLow) ∧\nComplexFinancialInstrument(?p) ∧ not(customerComprehensionConfirmed(?e, true))",
    ruleHead: `EnhancedExplanationRequired(?s) ∧ violationCode(?s, "V09-COMPREHENSION-UNCONFIRMED")` },
  { id: "V-B1-08B", ruleId: "V-B1-08B", ruleName: "書面有効期限切れ", ruleType: "V-Rule", severity: "High", tag: "NEW",
    ruleBody: "SolicitationRecord(?s) ∧ disclosureDocExpiry(?s, ?exp) ∧\nsolicitationDate(?s, ?sd) ∧ swrlb:greaterThan(?sd, ?exp)",
    ruleHead: `DisclosureObligation(?s) ∧ violationCode(?s, "V08B-DISCLOSURE-EXPIRED")` },
  { id: "V-B1-11", ruleId: "V-B1-11", ruleName: "再勧誘禁止違反", ruleType: "V-Rule", severity: "High", tag: "NEW",
    ruleBody: "CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s1) ∧\nsolicitationRejected(?s1, true) ∧ swrlb:greaterThan(?d2, ?d1)",
    ruleHead: `SuitabilityViolation(?s2) ∧ violationCode(?s2, "V11-RE-SOLICITATION")` },
  { id: "V-B1-12", ruleId: "V-B1-12", ruleName: "不招請勧誘", ruleType: "V-Rule", severity: "High", tag: "NEW",
    ruleBody: "CustomerAccountHolder(?c) ∧ OTCDerivativeInstrument(?p) ∧\nnot(hasSolicitationConsent(?s, true)) ∧ not(CorporateHedgeExemptCandidate(?c))",
    ruleHead: `SuitabilityViolation(?s) ∧ violationCode(?s, "V12-UNSOLICITED-OTC")` },
  { id: "V-B1-13", ruleId: "V-B1-13", ruleName: "断定的判断提供禁止違反", ruleType: "V-Rule", severity: "Critical", tag: "NEW",
    ruleBody: "SolicitationRecord(?s) ∧ hasAssertiveJudgment(?s, true)",
    ruleHead: `SuitabilityViolation(?s) ∧ violationCode(?s, "V13-ASSERTIVE-JUDGMENT") ∧ ComplianceAlert(?s)` },
  { id: "V-B1-14", ruleId: "V-B1-14", ruleName: "通貨OPT非線形損益未説明", ruleType: "V-Rule", severity: "High", tag: "NEW",
    ruleBody: "CurrencyOption(?p) ∧ hasExplanationRecord(?s, ?e) ∧ not(simulationProvided(?e, true))",
    ruleHead: `ExplanationDeficiency(?s) ∧ violationCode(?s, "V14-OPTION-NONLINEAR-UNEXPLAINED")` },
  { id: "V-B1-15", ruleId: "V-B1-15", ruleName: "損失補填禁止違反", ruleType: "V-Rule", severity: "Critical", tag: "NEW",
    ruleBody: "SolicitationRecord(?s) ∧ hasLossCompensationPromise(?s, true)",
    ruleHead: `SuitabilityViolation(?s) ∧ violationCode(?s, "V15-LOSS-COMPENSATION") ∧ ComplianceAlert(?s)` },
  { id: "V-B1-16", ruleId: "V-B1-16", ruleName: "デリバ無経験×高リスクOTC", ruleType: "V-Rule", severity: "High", tag: "NEW",
    ruleBody: "CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧\nOTCDerivativeInstrument(?p) ∧ hasRiskGrade(?p, ?g) ∧ swrlb:greaterThan(?g, 3)",
    ruleHead: `SuitabilityViolation(?s) ∧ violationCode(?s, "V16-DERIV-NO-EXPERIENCE")` },
  { id: "V-B1-OPT-01", ruleId: "V-B1-OPT-01", ruleName: "バリア条件未説明", ruleType: "V-Rule", severity: "High", tag: "NEW",
    ruleBody: "BarrierOptionInstrument(?p) ∧ not(barrierConditionExplained(?e, true))",
    ruleHead: `ExplanationDeficiency(?s) ∧ violationCode(?s, "VOPT01-BARRIER-UNEXPLAINED")` },
  { id: "V-B1-OPT-02", ruleId: "V-B1-OPT-02", ruleName: "プレミアム未説明", ruleType: "V-Rule", severity: "Medium", tag: "NEW",
    ruleBody: "CurrencyOptionSolicitationRecord(?s) ∧ not(premiumExplained(?e, true))",
    ruleHead: `ExplanationDeficiency(?s) ∧ violationCode(?s, "VOPT02-PREMIUM-UNEXPLAINED")` },
  { id: "V-B1-OPT-03", ruleId: "V-B1-OPT-03", ruleName: "実需なし通貨OPT", ruleType: "V-Rule", severity: "High", tag: "NEW",
    ruleBody: "CorporateAccountHolder(?c) ∧ CurrencyOption(?p) ∧\nnot(hasActualHedgeNeed(?c, true)) ∧ not(ProfessionalInvestorExempt(?c))",
    ruleHead: `SuitabilityViolation(?s) ∧ violationCode(?s, "VOPT03-NO-HEDGE-NEED")` },
  { id: "V-B1-JUDGE-01", ruleId: "V-B1-JUDGE-01", ruleName: "特定投資家適用除外判定", ruleType: "V-Rule", severity: "Low", tag: "NEW",
    ruleBody: "CorporateCustomer(?c) ∧ isProfessionalInvestor(?c, true) ∧ ProfessionalInvestorExemptAH(?c)",
    ruleHead: "SuitabilityExemption(?c) ∧ exemptionType(?c, :ProfessionalInvestorExempt)" },
];

// ── 6ステージフロー ────────────────────────────────────────────────────────────

const STAGES = [
  { id: "articles",     label: "① 条文取込",              icon: BookOpen,      color: "bg-blue-600",    href: "/b1/articles",       count: ARTICLES.length,    unit: "条文" },
  { id: "requirements", label: "② 法令要件抽出",          icon: Scale,         color: "bg-violet-600",  href: "/b1/requirements",   count: REQS.length,        unit: "要件" },
  { id: "irules",       label: "③ I-Rules生成",           icon: Brain,         color: "bg-indigo-600",  href: "/b1/rules",          count: RULES.filter((r) => r.ruleType === "I-Rule").length, unit: "I-Rule" },
  { id: "vrules",       label: "④ V-Rules生成",           icon: Zap,           color: "bg-amber-600",   href: "/b1/rules",          count: RULES.filter((r) => r.ruleType === "V-Rule").length, unit: "V-Rule" },
  { id: "detection",    label: "⑤ SWRL推論・違反検知",    icon: AlertTriangle, color: "bg-red-600",     href: "/b1/violations",     count: 14,                 unit: "件/月" },
  { id: "remediation",  label: "⑥ 是正・案件管理",        icon: CheckCircle2,  color: "bg-green-600",   href: "/b1/cases",          count: 3,                  unit: "対応中" },
];

// ── PDF出力 ────────────────────────────────────────────────────────────────────

function buildPdfHtml(articles: typeof ARTICLES, reqs: Req[], rules: Rule[]): string {
  const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
  const escHtml = (s: string) =>
    String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const SEV_COLOR: Record<string, string> = { Critical: "#dc2626", High: "#ea580c", Medium: "#ca8a04", Low: "#16a34a" };
  const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中", Low: "低" };

  const renderReqRow = (req: Req) => {
    const reqRules = rules.filter((r) => req.ruleIds.includes(r.ruleId));
    const iRs = reqRules.filter((r) => r.ruleType === "I-Rule");
    const vRs = reqRules.filter((r) => r.ruleType === "V-Rule");
    return `
      <tr class="req-row">
        <td class="cell-req">
          <div class="cell-id req-id">${escHtml(req.requirementId)}${req.m1 ? ' <span class="m1-badge">M1共通</span>' : ""}</div>
          <div class="cell-name">${escHtml(req.title)}</div>
        </td>
        <td class="cell-irule">
          ${iRs.length === 0 ? '<span class="empty">なし</span>' : iRs.map((r) => `
            <div class="rule-chip irule-chip">
              <div class="chip-id">${escHtml(r.ruleId)}</div>
              <div class="chip-name">${escHtml(r.ruleName)}</div>
            </div>`).join("")}
        </td>
        <td class="cell-vrule">
          ${vRs.length === 0 ? '<span class="empty">なし</span>' : vRs.map((r) => `
            <div class="rule-chip vrule-chip">
              <div class="chip-id">${escHtml(r.ruleId)}
                ${r.severity ? `<span class="sev-badge" style="color:${SEV_COLOR[r.severity] ?? "#6b7280"}">${SEV_JP[r.severity] ?? r.severity}</span>` : ""}
              </div>
              <div class="chip-name">${escHtml(r.ruleName)}</div>
            </div>`).join("")}
        </td>
        <td class="cell-swrl">
          ${reqRules.length === 0 ? '<span class="empty">なし</span>' : reqRules.map((r) => `
            <div class="swrl-block">
              <div class="swrl-id ${r.ruleType === "I-Rule" ? "irule-id" : "vrule-id"}">${escHtml(r.ruleId)}</div>
              <pre class="swrl-pre body-pre">${escHtml(r.ruleBody.slice(0, 220))}${r.ruleBody.length > 220 ? "…" : ""}</pre>
              <div class="swrl-arrow">→</div>
              <pre class="swrl-pre head-pre">${escHtml(r.ruleHead.slice(0, 180))}${r.ruleHead.length > 180 ? "…" : ""}</pre>
            </div>`).join("")}
        </td>
      </tr>`;
  };

  const renderArticle = (article: (typeof ARTICLES)[0]) => {
    const artReqs = reqs.filter((r) => r.articleId === article.id);
    const artRuleIds = new Set(artReqs.flatMap((r) => r.ruleIds));
    const artRules = rules.filter((r) => artRuleIds.has(r.ruleId));
    const iRs = artRules.filter((r) => r.ruleType === "I-Rule");
    const vRs = artRules.filter((r) => r.ruleType === "V-Rule");
    return `
      <div class="article-section">
        <div class="article-header">
          <span class="article-num">${escHtml(article.articleNumber)}</span>
          <span class="article-title">${escHtml(article.title)}</span>
          <div class="article-stats">
            <span>要件 ${artReqs.length}件</span>
            <span>I-Rules ${iRs.length}件</span>
            <span>V-Rules ${vRs.length}件</span>
            <span>SWRL ${artRules.length}件</span>
          </div>
        </div>
        ${artReqs.length === 0
          ? '<p class="no-data">この条文に紐づく法令要件はありません。</p>'
          : `<table class="pipeline-table">
              <thead>
                <tr>
                  <th class="th-req">法令要件</th>
                  <th class="th-irule">I-Rules（分類推論）</th>
                  <th class="th-vrule">V-Rules（違反検知）</th>
                  <th class="th-swrl">SWRLコード</th>
                </tr>
              </thead>
              <tbody>${artReqs.map(renderReqRow).join("")}</tbody>
            </table>`}
      </div>`;
  };

  return `<!DOCTYPE html>
<html lang="ja"><head><meta charset="UTF-8"/>
<title>パイプライン構造図 — B1デリバ適合性原則 v2.0</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;font-size:9pt;color:#1e293b;background:#fff}
.cover{padding:50px 40px 30px;border-bottom:3px solid #7c3aed;margin-bottom:24px}
.cover-badge{display:inline-block;background:#ede9fe;color:#7c3aed;font-size:7.5pt;font-weight:700;padding:2px 10px;border-radius:20px;letter-spacing:.05em;margin-bottom:12px}
.cover-title{font-size:20pt;font-weight:900;color:#1e293b;margin-bottom:6px}
.cover-sub{font-size:10pt;color:#475569;margin-bottom:20px}
.cover-meta{font-size:8pt;color:#64748b;display:flex;gap:20px;flex-wrap:wrap}
.cover-meta b{color:#334155}
.article-section{margin-bottom:32px;page-break-inside:avoid}
.article-header{background:linear-gradient(135deg,#ede9fe,#ddd6fe);border-left:5px solid #7c3aed;padding:10px 14px;margin-bottom:8px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.article-num{font-size:12pt;font-weight:900;color:#4c1d95}
.article-title{font-size:10pt;color:#5b21b6;font-weight:600;flex:1}
.article-stats{display:flex;gap:8px;flex-wrap:wrap}
.article-stats span{font-size:7.5pt;background:#f5f3ff;color:#5b21b6;padding:2px 7px;border-radius:10px;border:1px solid #ddd6fe}
.pipeline-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8pt}
.pipeline-table th{padding:6px 8px;font-size:7.5pt;font-weight:700;text-align:left;border-bottom:2px solid #e2e8f0}
.th-req{width:14%;background:#eff6ff;color:#1d4ed8}
.th-irule{width:18%;background:#f0fdf4;color:#0d9488}
.th-vrule{width:18%;background:#fff7f7;color:#dc2626}
.th-swrl{width:50%;background:#1e293b;color:#cbd5e1}
.pipeline-table td{padding:8px;vertical-align:top;border-bottom:1px solid #f1f5f9}
.cell-req{background:#eff6ff22}.cell-irule{background:#f0fdf422}.cell-vrule{background:#fff7f722}.cell-swrl{background:#0f172a08}
.cell-id{font-family:monospace;font-size:8pt;font-weight:800;margin-bottom:2px}
.req-id{color:#1d4ed8}.cell-name{font-size:7.5pt;color:#475569;line-height:1.4}
.m1-badge{font-size:6.5pt;background:#dbeafe;color:#1d4ed8;border:1px solid #bfdbfe;padding:1px 4px;border-radius:3px;margin-left:4px}
.rule-chip{border-radius:4px;padding:4px 6px;margin-bottom:4px;border:1px solid transparent}
.irule-chip{background:#f0fdf4;border-color:#bbf7d0}.vrule-chip{background:#fff1f2;border-color:#fecdd3}
.chip-id{font-family:monospace;font-size:7.5pt;font-weight:800;color:#1e293b}
.chip-name{font-size:7pt;color:#64748b;line-height:1.3;margin-top:1px}
.sev-badge{font-size:6.5pt;font-weight:700;margin-left:5px}
.swrl-block{border:1px solid #334155;border-radius:4px;padding:5px 6px;background:#0f172a;margin-bottom:5px}
.swrl-id{font-family:monospace;font-size:7.5pt;font-weight:800;margin-bottom:3px}
.irule-id{color:#5eead4}.vrule-id{color:#fca5a5}
.swrl-pre{font-family:"Courier New",monospace;font-size:6.5pt;color:#94a3b8;white-space:pre-wrap;word-break:break-all;line-height:1.5}
.body-pre{color:#6ee7b7;border-left:2px solid #34d399;padding-left:5px}
.head-pre{color:#93c5fd;border-left:2px solid #60a5fa;padding-left:5px}
.swrl-arrow{font-size:9pt;font-weight:900;color:#475569;margin:3px 0;text-align:center}
.empty{font-size:7pt;color:#94a3b8;font-style:italic}.no-data{font-size:8pt;color:#94a3b8;font-style:italic;padding:8px 0}
@page{size:A4 landscape;margin:10mm 8mm}
@media print{.article-section{page-break-inside:avoid}.article-header{page-break-after:avoid}}
</style></head><body>
<div class="cover">
  <div class="cover-badge">金融商品取引法 B1 OTCデリバ適合性原則 v2.0</div>
  <div class="cover-title">SWRL変換 パイプライン構造図</div>
  <div class="cover-sub">条文 → 法令要件 → I-Rules / V-Rules → SWRLコード 全件出力</div>
  <div class="cover-meta">
    <span><b>出力日時：</b>${escHtml(now)}</span>
    <span><b>条文数：</b>${articles.length} 件</span>
    <span><b>法令要件：</b>${reqs.length} 件</span>
    <span><b>SWRLルール：</b>${rules.length} 件（I-Rules: ${rules.filter((r) => r.ruleType === "I-Rule").length} / V-Rules: ${rules.filter((r) => r.ruleType === "V-Rule").length}）</span>
  </div>
</div>
${articles.map((a) => renderArticle(a)).join("")}
</body></html>`;
}

function exportPdf(setExporting: (v: boolean) => void) {
  setExporting(true);
  const html = buildPdfHtml(ARTICLES, REQS, RULES);
  const win = window.open("", "_blank", "width=1100,height=750");
  if (!win) { alert("ポップアップがブロックされています。"); setExporting(false); return; }
  win.document.write(html);
  win.document.close();
  win.addEventListener("load", () => setTimeout(() => { win.print(); setExporting(false); }, 400));
  setTimeout(() => setExporting(false), 5000);
}

// ── カラートークン ─────────────────────────────────────────────────────────────

const COL = {
  article: { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-800", badge: "bg-amber-100 text-amber-700 border-amber-300", dot: "#f59e0b" },
  req:     { bg: "bg-blue-50",  border: "border-blue-300",  text: "text-blue-800",  badge: "bg-blue-100 text-blue-700 border-blue-300",   dot: "#3b82f6" },
  irule:   { bg: "bg-teal-50",  border: "border-teal-300",  text: "text-teal-800",  badge: "bg-teal-100 text-teal-700 border-teal-200",   dot: "#14b8a6" },
  vrule:   { bg: "bg-red-50",   border: "border-red-300",   text: "text-red-800",   badge: "bg-red-100 text-red-700 border-red-200",      dot: "#ef4444" },
  swrl:    { bg: "bg-slate-900",border: "border-slate-700", text: "text-slate-200", badge: "bg-slate-700 text-slate-300 border-slate-600", dot: "#94a3b8" },
} as const;

// ── SVGコネクタ ───────────────────────────────────────────────────────────────

type ConnEdge = { fromId: string; toId: string; color: string };
type NodeRef  = { id: string; el: HTMLDivElement | null };

function useSvgLines(
  nodeRefsStore: React.MutableRefObject<NodeRef[]>,
  edges: ConnEdge[],
  containerRef: React.RefObject<HTMLDivElement | null>,
  zoom: number,
) {
  const [paths, setPaths] = useState<{ d: string; color: string; key: string }[]>([]);
  const edgesRef = useRef(edges);
  const zoomRef  = useRef(zoom);
  useEffect(() => { edgesRef.current = edges; }, [edges]);
  useEffect(() => { zoomRef.current  = zoom;  }, [zoom]);

  const recalc = useCallback(() => {
    if (!containerRef.current) return;
    const cRect = containerRef.current.getBoundingClientRect();
    const z = zoomRef.current;
    const newPaths: typeof paths = [];

    for (const edge of edgesRef.current) {
      const from = nodeRefsStore.current.find((n) => n.id === edge.fromId);
      const to   = nodeRefsStore.current.find((n) => n.id === edge.toId);
      if (!from?.el || !to?.el) continue;
      const fR = from.el.getBoundingClientRect();
      const tR = to.el.getBoundingClientRect();
      const x1 = (fR.right  - cRect.left) / z;
      const y1 = (fR.top    - cRect.top  + fR.height / 2) / z;
      const x2 = (tR.left   - cRect.left) / z;
      const y2 = (tR.top    - cRect.top  + tR.height / 2) / z;
      const cx1 = x1 + (x2 - x1) * 0.45;
      const cx2 = x2 - (x2 - x1) * 0.45;
      newPaths.push({ d: `M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2}`, color: edge.color, key: `${edge.fromId}-${edge.toId}` });
    }
    setPaths((prev) => {
      if (prev.length === newPaths.length && prev.every((p, i) => p.d === newPaths[i].d && p.key === newPaths[i].key)) return prev;
      return newPaths;
    });
  }, [nodeRefsStore, containerRef]);

  useEffect(() => {
    edgesRef.current = edges; zoomRef.current = zoom;
    const id = requestAnimationFrame(recalc);
    return () => cancelAnimationFrame(id);
  }, [edges, zoom, recalc]);

  useEffect(() => {
    const ro = new ResizeObserver(() => requestAnimationFrame(recalc));
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [recalc, containerRef]);

  return paths;
}

// ── NodeCard ──────────────────────────────────────────────────────────────────

interface NodeCardProps {
  id: string; colorKey: keyof typeof COL; title: string;
  sub?: string; badge?: string; code?: string; href?: string;
  onRef: (id: string, el: HTMLDivElement | null) => void;
}

function NodeCard({ id, colorKey, title, sub, badge, code, href, onRef }: NodeCardProps) {
  const c = COL[colorKey];
  return (
    <div
      ref={(el) => onRef(id, el)}
      className={cn("rounded-lg border p-2 shadow-sm transition-shadow hover:shadow-md w-full", c.bg, c.border)}
    >
      <div className="flex items-start justify-between gap-1 mb-0.5">
        <div className="font-mono font-bold text-[9px] text-slate-400 truncate">{id}</div>
        {badge && (
          <Badge variant="outline" className={cn("text-[8px] flex-shrink-0 px-1 py-0 leading-tight", c.badge)}>
            {badge}
          </Badge>
        )}
      </div>
      <p className={cn("text-[10px] font-semibold leading-tight mb-0.5", c.text)}>{title}</p>
      {sub && <p className="text-[8px] text-slate-400 truncate">{sub}</p>}
      {code && (
        <pre className="mt-1 text-[7.5px] font-mono text-slate-300 bg-slate-800 rounded p-1 leading-relaxed overflow-hidden line-clamp-3 whitespace-pre-wrap">
          {code}
        </pre>
      )}
      {href && (
        <Link href={href}>
          <div className="mt-1 flex items-center gap-0.5 text-[8px] text-blue-500 hover:text-blue-700 cursor-pointer">
            <ExternalLink className="w-2 h-2" /> 詳細
          </div>
        </Link>
      )}
    </div>
  );
}

// ── ColHeader ─────────────────────────────────────────────────────────────────

function ColHeader({ icon: Icon, label, count, color }: { icon: React.ElementType; label: string; count?: number; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 px-1">
      <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0", color)}>
        <Icon className="w-3.5 h-3.5 text-white" />
      </div>
      <div>
        <div className="text-xs font-bold text-slate-700">{label}</div>
        {count !== undefined && <div className="text-[9px] text-slate-400">{count}件</div>}
      </div>
    </div>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function B1Pipeline() {
  const [selectedArticleId, setSelectedArticleId] = useState<string>("all");
  const [zoom, setZoom]         = useState(1);
  const [exporting, setExporting] = useState(false);
  const [activeStage, setActiveStage] = useState<string | null>(null);

  const containerRef  = useRef<HTMLDivElement>(null);
  const nodeRefsStore = useRef<NodeRef[]>([]);

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    const ex = nodeRefsStore.current.find((n) => n.id === id);
    if (ex) ex.el = el; else nodeRefsStore.current.push({ id, el });
  }, []);

  const isAll          = selectedArticleId === "all";
  const filteredReqs   = isAll ? REQS : REQS.filter((r) => r.articleId === selectedArticleId);
  const reqRuleIds     = new Set(filteredReqs.flatMap((r) => r.ruleIds));
  const filteredRules  = RULES.filter((r) => reqRuleIds.has(r.ruleId));
  const iRules         = filteredRules.filter((r) => r.ruleType === "I-Rule");
  const vRules         = filteredRules.filter((r) => r.ruleType === "V-Rule");

  const edges = useMemo<ConnEdge[]>(() => {
    const list: ConnEdge[] = [];
    filteredReqs.forEach((req) => {
      const artId = isAll ? req.articleId : selectedArticleId;
      list.push({ fromId: artId, toId: req.id, color: COL.req.dot });
      req.ruleIds.forEach((ruleId) => {
        const rule = RULES.find((r) => r.ruleId === ruleId);
        if (!rule) return;
        const isI = rule.ruleType === "I-Rule";
        list.push({ fromId: req.id, toId: rule.id, color: isI ? COL.irule.dot : COL.vrule.dot });
        list.push({ fromId: rule.id, toId: `swrl-${rule.id}`, color: COL.swrl.dot });
      });
    });
    const seen = new Set<string>();
    return list.filter((e) => { const k = `${e.fromId}-${e.toId}`; if (seen.has(k)) return false; seen.add(k); return true; });
  }, [selectedArticleId, filteredReqs, isAll]);

  const paths = useSvgLines(nodeRefsStore, edges, containerRef, zoom);

  const zoomIn  = () => setZoom((z) => Math.min(z + 0.15, 1.6));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.15, 0.45));
  const reset   = () => setZoom(1);

  const COL_W = 220;
  const GAP   = 52;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* トップバー */}
      <div className="flex items-center justify-between gap-4 mb-4 flex-shrink-0 flex-wrap">
        <div>
          <h1 className="text-lg font-bold text-slate-800">
            SWRL変換 パイプライン — 条文 → ルール → SWRL（B1）
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            B1デリバ適合性原則 v2.0 — 条文取込から SWRL推論・違反検知・是正管理まで
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-border rounded-lg shadow-sm px-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={zoomOut}><ZoomOut className="w-3.5 h-3.5" /></Button>
            <span className="text-[11px] font-mono text-slate-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={zoomIn}><ZoomIn className="w-3.5 h-3.5" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={reset}><RotateCcw className="w-3.5 h-3.5" /></Button>
          </div>
          <Button
            variant="outline" size="sm"
            disabled={exporting}
            onClick={() => exportPdf(setExporting)}
            className="flex items-center gap-1.5 text-xs"
          >
            {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
            {exporting ? "生成中..." : "PDF出力"}
          </Button>
        </div>
      </div>

      {/* ① 6ステージフロー */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 mb-4 flex-shrink-0">
        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-3">B1 パイプラインステージ（クリックで遷移）</div>
        <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const active = activeStage === s.id;
            return (
              <div key={s.id} className="flex items-center gap-2 flex-shrink-0">
                <Link href={s.href}>
                  <button
                    onClick={() => setActiveStage(active ? null : s.id)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border-2 transition-all min-w-[100px] hover:shadow-md",
                      active ? `${s.color} border-transparent text-white` : "bg-white border-slate-200 hover:border-slate-300 text-slate-700",
                    )}
                  >
                    <Icon className={cn("w-5 h-5", active ? "text-white" : "text-slate-500")} />
                    <div className={cn("text-xl font-bold", active ? "text-white" : "text-slate-800")}>{s.count}</div>
                    <div className={cn("text-[9px] font-medium", active ? "text-white/80" : "text-slate-400")}>{s.unit}</div>
                    <div className={cn("text-[10px] font-semibold text-center leading-tight", active ? "text-white" : "text-slate-700")}>{s.label}</div>
                  </button>
                </Link>
                {i < STAGES.length - 1 && <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* ② 条文セレクタ */}
      <div className="flex items-center gap-2 mb-3 flex-shrink-0 flex-wrap">
        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">条文絞り込み：</span>
        <button
          onClick={() => setSelectedArticleId("all")}
          className={cn("text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-colors",
            selectedArticleId === "all" ? "bg-slate-700 text-white border-slate-700" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300")}
        >
          全条文
        </button>
        {ARTICLES.map((a) => (
          <button
            key={a.id}
            onClick={() => setSelectedArticleId(a.id)}
            className={cn("text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-colors",
              selectedArticleId === a.id ? "text-white border-transparent" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300")}
            style={selectedArticleId === a.id ? { backgroundColor: a.color, borderColor: a.color } : {}}
          >
            {a.articleNumber}
          </button>
        ))}
        <div className="ml-auto text-[10px] text-slate-400">
          表示中：要件 {filteredReqs.length}件 | I-Rules {iRules.length}件 | V-Rules {vRules.length}件
        </div>
      </div>

      {/* ③ SVGコネクタ付き4カラム可視化 */}
      <div className="flex-1 overflow-auto border border-slate-200 rounded-xl shadow-sm bg-slate-50 min-h-0">
        <div
          style={{ transform: `scale(${zoom})`, transformOrigin: "top left", minWidth: `${(COL_W + GAP) * 4 + COL_W}px` }}
          className="relative"
          ref={containerRef}
        >
          {/* SVGオーバーレイ */}
          <svg
            className="absolute inset-0 pointer-events-none"
            style={{ width: "100%", height: "100%", overflow: "visible" }}
          >
            <defs>
              <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="#cbd5e1" />
              </marker>
            </defs>
            {paths.map((p) => (
              <path key={p.key} d={p.d} stroke={p.color} strokeWidth="1.5" fill="none" strokeOpacity="0.55" markerEnd="url(#arrow)" />
            ))}
          </svg>

          {/* 4カラムグリッド */}
          <div className="grid p-4 gap-x-0" style={{ gridTemplateColumns: `${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px` }}>
            {/* ヘッダ行 */}
            <div><ColHeader icon={BookOpen} label="条文" count={isAll ? ARTICLES.length : 1} color="bg-amber-500" /></div>
            <div />
            <div><ColHeader icon={Scale}    label="法令要件" count={filteredReqs.length} color="bg-blue-600" /></div>
            <div />
            <div><ColHeader icon={Brain}    label="I-Rules（中間推論）" count={iRules.length} color="bg-teal-600" /></div>
            <div />
            <div><ColHeader icon={Zap}      label="V-Rules（違反検知）" count={vRules.length} color="bg-red-600" /></div>
            <div />
            <div><ColHeader icon={Code2}    label="SWRLコード" count={filteredRules.length} color="bg-slate-700" /></div>

            {/* データ行 */}
            <div className="space-y-2">
              {(isAll ? ARTICLES : ARTICLES.filter((a) => a.id === selectedArticleId)).map((a) => (
                <NodeCard
                  key={a.id} id={a.id} colorKey="article"
                  title={a.articleNumber} sub={a.title}
                  onRef={registerRef}
                />
              ))}
            </div>
            <div />
            <div className="space-y-2">
              {filteredReqs.map((r) => (
                <NodeCard
                  key={r.id} id={r.id} colorKey="req"
                  title={r.requirementId} sub={r.title}
                  badge={r.m1 ? "M1共通" : undefined}
                  href="/b1/requirements"
                  onRef={registerRef}
                />
              ))}
            </div>
            <div />
            <div className="space-y-2">
              {iRules.map((r) => (
                <NodeCard
                  key={r.id} id={r.id} colorKey="irule"
                  title={r.ruleId} sub={r.ruleName}
                  badge={r.m1 ? "M1" : "B1"}
                  href="/b1/rules"
                  onRef={registerRef}
                />
              ))}
            </div>
            <div />
            <div className="space-y-2">
              {vRules.map((r) => (
                <NodeCard
                  key={r.id} id={r.id} colorKey="vrule"
                  title={r.ruleId} sub={r.ruleName}
                  badge={r.severity}
                  href="/b1/rules"
                  onRef={registerRef}
                />
              ))}
            </div>
            <div />
            <div className="space-y-2">
              {filteredRules.map((r) => (
                <NodeCard
                  key={`swrl-${r.id}`} id={`swrl-${r.id}`} colorKey="swrl"
                  title={r.ruleId}
                  code={`${r.ruleBody.slice(0, 80)}…\n→ ${r.ruleHead.slice(0, 60)}…`}
                  onRef={registerRef}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* フッター */}
      <div className="mt-3 flex items-center gap-4 text-[10px] text-slate-400 flex-shrink-0 flex-wrap">
        {[
          { color: COL.article.dot, label: "条文" },
          { color: COL.req.dot,     label: "法令要件" },
          { color: COL.irule.dot,   label: "I-Rule（推論）" },
          { color: COL.vrule.dot,   label: "V-Rule（検知）" },
          { color: COL.swrl.dot,    label: "SWRLコード" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1">
            <div className="w-3 h-1.5 rounded-full" style={{ backgroundColor: l.color }} />
            {l.label}
          </div>
        ))}
        <div className="ml-auto flex items-center gap-1">
          <Share2 className="w-3 h-3 text-blue-400" />
          <span>M1バッジ付きはM1モジュールから継承された要件・ルール</span>
        </div>
      </div>
    </div>
  );
}

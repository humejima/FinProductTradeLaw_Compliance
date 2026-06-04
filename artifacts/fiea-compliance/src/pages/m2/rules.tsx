import { cn } from "@/lib/utils";
import { Code2, AlertTriangle, BookOpen, ChevronRight, Shield, BookMarked } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

// ── M2 Japanese translation maps ───────────────────────────────────────────────

const VALUE_JP: Record<string, string> = {
  ":Solicited":              "Solicited（勧誘済）",
  ":ExplanationStandard":    "ExplanationStandard（標準説明）",
  ":ExplanationEnhanced":    "ExplanationEnhanced（拡充説明）",
  ":KnowledgeLow":           "KnowledgeLow（知識レベル低）",
  ":KnowledgeMedium":        "KnowledgeMedium（知識レベル中）",
  ":KnowledgeHigh":          "KnowledgeHigh（知識レベル高）",
  ":High":                   "High（高）",
  ":Medium":                 "Medium（中）",
  ":Low":                    "Low（低）",
};

type PFn = (args: string[]) => string;

const PRED_JP: Record<string, PFn> = {
  // クラス（前件）
  SolicitationRecord:           ([v]) => `${v} が勧誘記録インスタンスである（M1/FIBO共有クラス）`,
  ExplanationRecord:            ([v]) => `${v} が説明実施記録インスタンスである（M2独自クラス）`,
  ComplexFinancialInstrument:   ([v]) => `${v} が複雑な金融商品クラスに属する（FIBO: fibo-fbc-fi-fi:ComplexFinancialInstrument）`,
  // プロパティ（前件）
  hasSolicitationStatus:        ([s, v]) => `勧誘記録 ${s} の勧誘ステータスが「${VALUE_JP[v] ?? v}」`,
  hasExplanationRecord:         ([s, e]) => `勧誘記録 ${s} に対応する説明記録 ${e} が存在する`,
  hasExplanationLevel:          ([e, v]) => `説明記録 ${e} の説明レベルが「${VALUE_JP[v] ?? v}」`,
  hasCustomer:                  ([s, c]) => `勧誘記録 ${s} の対象顧客が ${c}`,
  knowledgeLevel:               ([c, v]) => `顧客 ${c} の金融知識レベルが「${VALUE_JP[v] ?? v}」`,
  hasInstrument:                ([s, p]) => `勧誘記録 ${s} の対象金融商品が ${p}`,
  // クラス（後件）
  ExplanationDeficiency:        ([v]) => `【結論】説明義務違反オブジェクト ${v} を生成する（ExplanationDeficiency）`,
  EnhancedExplanationRequired:  ([v]) => `【結論】拡充説明必要オブジェクト ${v} を生成する（EnhancedExplanationRequired）`,
  // 後件プロパティ
  hasViolationSeverity:         ([v, s]) => `【結論】違反オブジェクト ${v} の深刻度を「${VALUE_JP[s] ?? s}」に設定`,
  isTriggeredBy:                ([v, s]) => `【結論】違反オブジェクト ${v} の発生元を勧誘記録 ${s} に紐付ける`,
};

// ── Annotated line types ────────────────────────────────────────────────────────

type LineKind = "comment" | "source" | "body" | "not-body" | "head" | "blank";

interface SLine {
  no: number;
  raw: string;
  jp: string;
  kind: LineKind;
}

const KIND_STYLE: Record<LineKind, { row: string; badge: string; label: string }> = {
  comment:  { row: "bg-slate-800 hover:bg-slate-750",      badge: "bg-slate-600 text-slate-200",    label: "コメント" },
  source:   { row: "bg-slate-800 hover:bg-slate-750",      badge: "bg-indigo-700 text-indigo-100",  label: "参照要件" },
  body:     { row: "bg-slate-900 hover:bg-slate-800",      badge: "bg-blue-800 text-blue-200",      label: "前提" },
  "not-body":{ row: "bg-red-950/70 hover:bg-red-950",      badge: "bg-red-700 text-red-100",        label: "否定前提" },
  head:     { row: "bg-emerald-950 hover:bg-emerald-900",  badge: "bg-emerald-600 text-emerald-100",label: "結論" },
  blank:    { row: "bg-slate-800",                          badge: "bg-slate-600 text-slate-400",    label: "区切り" },
};

function parsePred(raw: string): string {
  const t = raw.trim().replace(/^\s*[∧\-]\s*/, "").replace(/\s*\^\s*$/, "");
  // NOT prefix
  const notMatch = t.match(/^NOT\s+(.+)$/);
  if (notMatch) {
    const inner = parsePred(notMatch[1]);
    return `【否定】${inner}`;
  }
  const m = t.match(/^(?:[a-zA-Z][a-zA-Z0-9\-]*:)?([A-Za-z]\w*)\(([^)]*)\)/);
  if (m) {
    const [, pred, argsRaw] = m;
    const args = argsRaw.split(",").map((a) => a.trim());
    const fn = PRED_JP[pred];
    return fn ? fn(args) : `[${pred}](${args.join(", ")})`;
  }
  return t || raw;
}

function buildAnnotated(lines: string[], reqId: string, version: string): SLine[] {
  const result: SLine[] = [];
  let lineNo = 1;
  let inHead = false;

  // header comments
  result.push({ no: lineNo++, raw: `# ${reqId}`, jp: "コメント: ルール識別子", kind: "comment" });
  result.push({ no: lineNo++, raw: `# source: ${reqId}`, jp: `参照法令要件: ${reqId}  /  ${version}`, kind: "source" });

  for (const raw of lines) {
    const t = raw.trim();
    if (t === "") {
      result.push({ no: lineNo++, raw, jp: "（区切り）", kind: "blank" });
      inHead = false;
      continue;
    }
    if (t.startsWith("→") || t.startsWith("->")) {
      inHead = true;
      const content = t.replace(/^[→\-]>\s*/, "");
      result.push({ no: lineNo++, raw, jp: parsePred(content), kind: "head" });
      continue;
    }
    if (inHead) {
      result.push({ no: lineNo++, raw, jp: parsePred(t), kind: "head" });
      continue;
    }
    const isNot = t.replace(/^\s*∧\s*/, "").startsWith("NOT");
    result.push({ no: lineNo++, raw, jp: parsePred(t), kind: isNot ? "not-body" : "body" });
  }

  return result;
}

// ── Static rule data ──────────────────────────────────────────────────────────

const RULES = [
  {
    id: "V-08",
    version: "v1.2",
    title: "説明記録なし → ExplanationDeficiency（High）",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    article: "金商法第40条の2 / 第37条の3",
    description: "勧誘記録に対応する説明実施記録（fsa:ExplanationRecord）が存在しない場合、ExplanationDeficiency（High）を生成する。",
    fibo: "fsa:ExplanationRecord（M2独自） / fsa:ExplanationDeficiency（SuitabilityViolation サブクラス）",
    action: "ActionRequireExplanationRecord — 説明記録の即時作成・保存",
    color: "border-l-orange-500",
    headerBg: "bg-orange-50/60",
    reqId: "REQ-M2-001 + REQ-M2-002",
    swrlLines: [
      "SolicitationRecord(?sr)",
      "∧ hasSolicitationStatus(?sr, :Solicited)",
      "∧ NOT hasExplanationRecord(?sr, ?er)",
      "→ ExplanationDeficiency(?vio)",
      "∧ hasViolationSeverity(?vio, :High)",
      "∧ isTriggeredBy(?vio, ?sr)",
    ],
  },
  {
    id: "V-09",
    version: "v1.1",
    title: "低知識×複雑商品×標準説明 → EnhancedExplanationRequired（Medium）",
    severity: "Medium",
    severityCls: "bg-amber-100 text-amber-700 border-amber-200",
    article: "金商法第40条の2 / 内閣府令117条",
    description: "金融知識が低い顧客（KnowledgeLow）に複雑な金融商品（ComplexFinancialInstrument）を標準説明のみで勧誘した場合、EnhancedExplanationRequired（Medium）を生成する。",
    fibo: "fibo-fbc-fi-fi:ComplexFinancialInstrument（FIBO直接使用）/ fsa:ExplanationRecord（M2独自）",
    action: "ActionUpgradeExplanation — 拡充説明（ExplanationEnhanced）への格上げ",
    color: "border-l-amber-500",
    headerBg: "bg-amber-50/60",
    reqId: "REQ-M2-003 + REQ-M2-004",
    swrlLines: [
      "SolicitationRecord(?sr)",
      "∧ hasExplanationRecord(?sr, ?er)",
      "∧ ExplanationRecord(?er)",
      "∧ hasExplanationLevel(?er, :ExplanationStandard)",
      "∧ hasCustomer(?sr, ?c)",
      "∧ knowledgeLevel(?c, :KnowledgeLow)",
      "∧ hasInstrument(?sr, ?p)",
      "∧ ComplexFinancialInstrument(?p)",
      "→ EnhancedExplanationRequired(?vio)",
      "∧ hasViolationSeverity(?vio, :Medium)",
      "∧ isTriggeredBy(?vio, ?sr)",
    ],
  },
];

// ── Component ──────────────────────────────────────────────────────────────────

export default function M2Rules() {
  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page header */}
      <div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-2">
          <Link href="/m2/law"><span className="hover:text-blue-600 cursor-pointer">法令ダッシュ</span></Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/m2/swrl-workbench"><span className="hover:text-blue-600 cursor-pointer">SWRLルール生成</span></Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-slate-600 font-semibold">V-08 / V-09 詳細</span>
        </div>
        <h1 className="text-xl font-bold text-slate-800">SWRLルール詳細（V-08 / V-09）</h1>
        <p className="text-sm text-slate-500 mt-1">M2 説明義務モジュール SWRL知識モデル — 金商法「説明義務」SWRL知識モデルに基づく</p>
      </div>

      {/* FIBO共用説明 */}
      <div className="flex items-start gap-2 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-800">
        <ChevronRight className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
        <span>
          <strong>スキーマ共用方針：</strong>
          fibo-fbc-fi-fi:ComplexFinancialInstrument 等の FIBO クラスは M1 と共用。
          fsa:ExplanationRecord / fsa:ExplanationDeficiency / fsa:EnhancedExplanationRequired は M2 固有クラスとして FSA独自定義。
        </span>
      </div>

      {RULES.map((rule) => {
        const annotated = buildAnnotated(rule.swrlLines, rule.reqId, rule.version);
        return (
          <div key={rule.id} className={cn("rounded-xl border-l-4 border border-slate-200 shadow-sm overflow-hidden", rule.color)}>

            {/* ── Rule header ── */}
            <div className={cn("px-6 py-4 border-b border-slate-200/60 flex items-start justify-between gap-4 flex-wrap", rule.headerBg)}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <AlertTriangle className="w-5 h-5 text-slate-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Badge className="bg-blue-600 text-white font-mono text-sm px-3">{rule.id}</Badge>
                    <Badge variant="outline" className="text-[10px] font-mono bg-red-50 text-red-700 border-red-200">V-Rule</Badge>
                    <Badge variant="outline" className={cn("text-[10px]", rule.severityCls)}>{rule.severity}</Badge>
                    <Badge variant="outline" className="text-[9px] font-mono text-slate-400">{rule.version} 確定</Badge>
                  </div>
                  <div className="text-[13px] font-semibold text-slate-700">{rule.title}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{rule.description}</div>
                </div>
              </div>
              <Link href="/m2/violations">
                <button className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 border border-slate-200 bg-white rounded-lg px-3 py-1.5 shadow-sm hover:shadow transition-all">
                  <BookMarked className="w-3.5 h-3.5" /> 検知履歴を見る
                </button>
              </Link>
            </div>

            {/* ── Annotated SWRL code ── */}
            <Card className="rounded-none border-0 border-b border-slate-200 shadow-none">
              <CardHeader className="px-4 py-2.5 border-b border-border bg-slate-700 flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-3.5 h-3.5 text-slate-300" />
                  <span className="text-xs font-semibold text-slate-200">
                    {rule.id} — SWRLコード ＋ 行ごとの日本語対訳
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {(["body", "not-body", "head"] as LineKind[]).map((k) => (
                    <span key={k} className={cn("px-1.5 py-0.5 rounded text-[8px] font-semibold", KIND_STYLE[k].badge)}>
                      {KIND_STYLE[k].label}
                    </span>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {/* Column headers */}
                <div className="grid bg-slate-700 border-b border-slate-600" style={{ gridTemplateColumns: "2.5rem 1fr 1fr" }}>
                  <div className="px-2 py-1.5 text-[9px] text-slate-400 font-semibold text-center">#</div>
                  <div className="px-3 py-1.5 text-[9px] text-slate-300 font-semibold border-l border-slate-600">SWRLコード</div>
                  <div className="px-3 py-1.5 text-[9px] text-slate-300 font-semibold border-l border-slate-600">日本語説明</div>
                </div>
                {/* Annotated rows */}
                {annotated.map((sl) => {
                  const s = KIND_STYLE[sl.kind];
                  return (
                    <div
                      key={sl.no}
                      className={cn("grid border-b border-slate-800/60 last:border-0 transition-colors", s.row)}
                      style={{ gridTemplateColumns: "2.5rem 1fr 1fr" }}
                    >
                      {/* Line number */}
                      <div className="px-2 py-2.5 text-[9px] text-slate-500 font-mono text-right select-none border-r border-slate-700 flex items-start justify-end pt-3">
                        {sl.no}
                      </div>
                      {/* SWRL code */}
                      <div className="px-3 py-2.5 border-r border-slate-700 min-w-0">
                        <code className={cn(
                          "text-[10.5px] font-mono leading-5 whitespace-pre-wrap break-all",
                          sl.kind === "comment" || sl.kind === "source" ? "text-slate-400 italic" :
                          sl.kind === "head"     ? "text-emerald-300" :
                          sl.kind === "not-body" ? "text-red-300" :
                          sl.kind === "blank"    ? "text-slate-600" :
                          "text-slate-100"
                        )}>
                          {sl.raw || " "}
                        </code>
                      </div>
                      {/* Japanese translation */}
                      <div className="px-3 py-2.5 flex items-start gap-2 min-w-0">
                        <span className={cn("mt-0.5 flex-shrink-0 text-[8px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap", s.badge)}>
                          {s.label}
                        </span>
                        <span className={cn(
                          "text-[11px] leading-5",
                          sl.kind === "comment" || sl.kind === "source" ? "text-slate-400 italic" :
                          sl.kind === "head"     ? "text-emerald-200 font-medium" :
                          sl.kind === "not-body" ? "text-red-200 font-medium" :
                          sl.kind === "blank"    ? "text-slate-500 italic" :
                          "text-slate-200"
                        )}>
                          {sl.jp}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* ── Meta cards ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5">
              <Card className="bg-blue-50 border-blue-200 shadow-sm">
                <CardContent className="p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-blue-600 font-semibold uppercase tracking-wider">
                    <BookOpen className="w-3 h-3" /> 根拠条文
                  </div>
                  <p className="text-sm text-blue-900 font-mono">{rule.article}</p>
                </CardContent>
              </Card>
              <Card className="bg-red-50 border-red-200 shadow-sm">
                <CardContent className="p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-red-600 font-semibold uppercase tracking-wider">
                    <Shield className="w-3 h-3" /> 発動アクション
                  </div>
                  <p className="text-sm text-red-800 font-mono">{rule.action}</p>
                </CardContent>
              </Card>
              <Card className="bg-slate-50 border-slate-200 shadow-sm">
                <CardContent className="p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    <Code2 className="w-3 h-3" /> FIBOクラス参照
                  </div>
                  <p className="text-[11px] text-blue-700 font-mono leading-relaxed">{rule.fibo}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      })}
    </div>
  );
}

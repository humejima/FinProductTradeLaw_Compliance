import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { Zap, ChevronRight, Copy, CheckCircle2, ArrowRight, Code2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// ── データ ──────────────────────────────────────────────────────────────────

const GENERATED_RULES = [
  {
    id: "I-B1-07",
    title: "勧誘受託意思確認書未取得 → SolicitationConsentMissing（High）",
    article: "第38条の2第2号",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "I-Rule",
    typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasCustomer(?t, ?c) ^
NOT hasSolicitationConsentRecord(?t, ?r)
→
SolicitationConsentMissing(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-003（東海物産 × USD/JPY通貨スワップ）: 勧誘受託意思確認書なし → I-B1-07 検知 ✓",
  },
  {
    id: "I-B1-08",
    title: "法人ヘッジ目的 → CorporateHedgeExemptCandidate（除外候補）",
    article: "第38条の2第2号（ただし書）",
    severity: "Low",
    severityCls: "bg-slate-100 text-slate-600 border-slate-200",
    source: "Req-B1-01",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "I-Rule",
    typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    swrl: `CorporateCustomer(?c) ^
hasHedgePurposeRecord(?c, ?hr) ^
HedgePurposeRecord(?hr) ^
hedgePurposeVerified(?hr, true) ^
hasBusinessHedgeNeed(?c, true)
→
CorporateHedgeExemptCandidate(?c)`,
    testCase: "corp-B1-012（製造業 × 外貨建債務ヘッジ）: ヘッジ目的証跡あり → I-B1-08 検知 → 不招請勧誘除外 ✓",
  },
  {
    id: "I-B1-09",
    title: "特定投資家該当 → ProfessionalInvestorExempt（V-Rule除外）",
    article: "第45条",
    severity: "Low",
    severityCls: "bg-slate-100 text-slate-600 border-slate-200",
    source: "Req-B1-07",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "I-Rule",
    typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    swrl: `CorporateCustomer(?c) ^
isProfessionalInvestor(?c, true) ^
professionalInvestorCategory(?c, ?cat) ^
swrlb:memberOf(?cat, {:QIICategory, :PolicyClass31})
→
ProfessionalInvestorExempt(?c)`,
    testCase: "corp-B1-005（銀行）: isProfessionalInvestor=true → I-B1-09 検知 → V-B1-12・V-B1-16スキップ ✓",
  },
  {
    id: "V-B1-11",
    title: "再勧誘禁止違反 → SolicitationRefusalViolation（High）",
    article: "第38条の2第1号",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasCustomer(?t, ?c) ^
hasSolicitationRefusalRecord(?c, ?rr) ^
SolicitationRefusalRecord(?rr) ^
refusalRecorded(?rr, true) ^
solicitationAfterRefusal(?t, true)
→
SolicitationRefusalViolation(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-002（東海物産）: 拒否記録あり→再勧誘検知 → V-B1-11 検知 ✓",
  },
  {
    id: "V-B1-12",
    title: "不招請勧誘 → UnsolicitedSolicitationViolation（High）",
    article: "第38条の2第2号",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `SolicitationConsentMissing(?vio_i) ^
isTriggeredBy(?vio_i, ?t) ^
NOT CorporateHedgeExemptCandidate(?c) ^
hasCustomer(?t, ?c) ^
NOT ProfessionalInvestorExempt(?c)
→
UnsolicitedSolicitationViolation(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-003（東海物産）: I-B1-07検知×ヘッジ除外なし×プロ除外なし → V-B1-12 検知 ✓",
  },
  {
    id: "V-B1-13",
    title: "断定的判断提供 → DeterministicJudgmentViolation（Critical）",
    article: "第38条第2号",
    severity: "Critical",
    severityCls: "bg-red-100 text-red-700 border-red-200",
    source: "Req-B1-04",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasSolicitationRecord(?t, ?sr) ^
SolicitationRecord(?sr) ^
containsDeterministicJudgment(?sr, true)
→
DeterministicJudgmentViolation(?vio) ^
hasViolationSeverity(?vio, :Critical) ^
requiresImmediateEscalation(?vio, true) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-001（東洋貿易）: 「必ず円高」発言検知 → V-B1-13（Critical）即時エスカレ ✓",
  },
  {
    id: "V-B1-15",
    title: "損失補填約束 → LossCompensationViolation（Critical）",
    article: "第39条",
    severity: "Critical",
    severityCls: "bg-red-100 text-red-700 border-red-200",
    source: "Req-B1-05",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasLossCompensationPromise(?t, true)
→
LossCompensationViolation(?vio) ^
hasViolationSeverity(?vio, :Critical) ^
requiresImmediateEscalation(?vio, true) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-004（山田機工）: 損失補填約束検知 → V-B1-15（Critical）即時エスカレ ✓",
  },
  {
    id: "V-B1-16",
    title: "デリバ無経験×高リスクOTC → ExperienceMismatchViolation（High）",
    article: "第40条",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-02",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasCustomer(?t, ?c) ^
derivativeExperience(?c, :ExperienceNone) ^
hasInstrument(?t, ?p) ^
OTCDerivativeProduct(?p) ^
productRiskGrade(?p, ?g) ^
swrlb:greaterThan(?g, 3) ^
NOT ProfessionalInvestorExempt(?c)
→
ExperienceMismatchViolation(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-003（東海物産）: 経験なし×Grade4 → V-B1-16（High）✓",
  },
  {
    id: "V-B1-OPT-01",
    title: "バリア条件未説明 → BarrierConditionExplanationDeficiency（High）",
    article: "第40条の2",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-06",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CurrencyOptionTransaction(?t) ^
hasCurrencyOptionExplanationRecord(?t, ?er) ^
CurrencyOptionExplanationRecord(?er) ^
barrierConditionExplained(?er, false) ^
hasBarrierFeature(?t, true)
→
BarrierConditionExplanationDeficiency(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-006（中央貿易 × ノックイン通貨OPT）: バリア条件説明なし → V-B1-OPT-01（High）✓",
  },
];

// ── アノテーション ──────────────────────────────────────────────────────────

type LineKind = "comment" | "source" | "body" | "negation" | "head" | "blank";

interface SLine { no: number; raw: string; jp: string; kind: LineKind }

const VAL_JP: Record<string, string> = {
  ":High": "High（高）", ":Critical": "Critical（最重大）", ":Medium": "Medium（中）", ":Low": "Low（低）",
  ":ExperienceNone": "経験なし（ExperienceNone）",
  ":QIICategory": "適格機関投資家（QII）カテゴリ",
  ":PolicyClass31": "政令31条クラス（政令指定一般投資家）",
  "true": "真（設定済み）", "false": "偽（未設定）",
};

type PFn = (args: string[]) => string;
const PRED_JP: Record<string, PFn> = {
  // クラス判定（前提）
  CorporateDerivativeTransaction: ([v]) => `${v} が法人向け店頭デリバティブ取引インスタンスである`,
  CorporateCustomer:              ([v]) => `${v} が法人顧客インスタンスである`,
  CurrencyOptionTransaction:      ([v]) => `${v} が通貨オプション取引インスタンスである`,
  HedgePurposeRecord:             ([v]) => `${v} がヘッジ目的証跡記録インスタンスである`,
  SolicitationRefusalRecord:      ([v]) => `${v} が勧誘拒否記録インスタンスである`,
  SolicitationRecord:             ([v]) => `${v} が勧誘記録インスタンスである`,
  CurrencyOptionExplanationRecord:([v]) => `${v} が通貨オプション説明記録インスタンスである`,
  OTCDerivativeProduct:           ([v]) => `${v} が店頭デリバティブ商品（OTCDerivativeProduct）インスタンスである`,
  // 中間推論結果（I-Rule 参照）
  SolicitationConsentMissing:     ([v]) => `${v} が「勧誘受託意思確認未取得（I-B1-07）」中間状態インスタンスである`,
  CorporateHedgeExemptCandidate:  ([v]) => `${v} がヘッジ目的除外候補（I-B1-08）として分類済みである`,
  ProfessionalInvestorExempt:     ([v]) => `${v} が特定投資家 V-Rule 適用除外（I-B1-09）として分類済みである`,
  // プロパティ（前提）
  hasCustomer:                    ([t, c]) => `取引 ${t} の顧客が ${c} である`,
  hasHedgePurposeRecord:          ([c, hr]) => `顧客 ${c} にヘッジ目的証跡 ${hr} が紐付く`,
  hasBusinessHedgeNeed:           ([c, v]) => `顧客 ${c} に事業上のヘッジ必要性がある（${VAL_JP[v] ?? v}）`,
  hedgePurposeVerified:           ([hr, v]) => `${hr} のヘッジ目的が検証済みである（${VAL_JP[v] ?? v}）`,
  isProfessionalInvestor:         ([c, v]) => `顧客 ${c} が特定投資家か: ${v === "true" ? "はい（適用除外対象）" : "いいえ（除外不可）"}`,
  professionalInvestorCategory:   ([c, cat]) => `顧客 ${c} の特定投資家カテゴリが ${cat} である`,
  hasSolicitationRefusalRecord:   ([c, rr]) => `顧客 ${c} に勧誘拒否記録 ${rr} が存在する`,
  refusalRecorded:                ([rr, v]) => `拒否記録 ${rr} に拒否が記録されている（${VAL_JP[v] ?? v}）`,
  solicitationAfterRefusal:       ([t, v]) => `取引 ${t} が顧客拒否後の再勧誘に該当する（${VAL_JP[v] ?? v}）`,
  isTriggeredBy:                  ([vio, t]) => `違反 ${vio} のトリガーが取引 ${t} である`,
  hasSolicitationRecord:          ([t, sr]) => `取引 ${t} に勧誘記録 ${sr} が紐付く`,
  containsDeterministicJudgment:  ([sr, v]) => `勧誘記録 ${sr} に断定的判断の提供が含まれる（${VAL_JP[v] ?? v}）`,
  requiresImmediateEscalation:    ([vio, v]) => `違反 ${vio} について即時エスカレーションが必要（${VAL_JP[v] ?? v}）`,
  hasLossCompensationPromise:     ([t, v]) => `取引 ${t} に損失補填または特別利益提供の約束が含まれる（${VAL_JP[v] ?? v}）`,
  derivativeExperience:           ([c, v]) => `顧客 ${c} のデリバティブ取引経験が「${VAL_JP[v] ?? v}」である`,
  hasInstrument:                  ([t, p]) => `取引 ${t} の対象商品が ${p} である`,
  productRiskGrade:               ([p, g]) => `商品 ${p} のリスクグレードが ${g} である`,
  hasCurrencyOptionExplanationRecord: ([t, er]) => `取引 ${t} に通貨OP説明記録 ${er} が紐付く`,
  barrierConditionExplained:      ([er, v]) => `説明記録 ${er} においてバリア条件の説明が${v === "false" ? "未実施（false）" : "実施済（true）"}である`,
  hasBarrierFeature:              ([t, v]) => `取引 ${t} にバリア機能（ノックイン/ノックアウト）が${v === "true" ? "含まれる" : "含まれない"}`,
  hasViolationSeverity:           ([vio, v]) => `違反 ${vio} の深刻度を「${VAL_JP[v] ?? v}」に設定`,
  // 結論（head）クラス
  SolicitationConsentMissing_head:([v]) => `【結論】勧誘受託意思確認未取得 中間状態 ${v} を生成する`,
  CorporateHedgeExemptCandidate_head: ([v]) => `【結論】${v} を不招請勧誘適用除外候補（ヘッジ目的）として分類する`,
  ProfessionalInvestorExempt_head:([v]) => `【結論】${v} を特定投資家 V-Rule 適用除外として分類する`,
  SolicitationRefusalViolation:   ([v]) => `【結論】再勧誘禁止違反オブジェクト ${v} を生成する`,
  UnsolicitedSolicitationViolation:([v]) => `【結論】不招請勧誘違反オブジェクト ${v} を生成する`,
  DeterministicJudgmentViolation: ([v]) => `【結論】断定的判断提供禁止違反オブジェクト ${v} を生成する`,
  LossCompensationViolation:      ([v]) => `【結論】損失補填・特別利益提供違反オブジェクト ${v} を生成する`,
  ExperienceMismatchViolation:    ([v]) => `【結論】経験ミスマッチ違反オブジェクト ${v} を生成する`,
  BarrierConditionExplanationDeficiency: ([v]) => `【結論】バリア条件説明不足違反オブジェクト ${v} を生成する`,
  // Built-in
  greaterThan: ([a, b]) => `${a} ＞ ${b}（数値比較: Grade ${b} 超 = Grade ${Number(b) + 1} 以上）`,
  lessThan:    ([a, b]) => `${a} ＜ ${b}（数値比較 Built-in）`,
  memberOf:    ([v, list]) => `${v} が ${list} のいずれかに属する（memberOf Built-in）`,
};

// HEAD_CLASSES: クラス名だけで結論と判断できるもの
const HEAD_CLASSES = new Set([
  "SolicitationConsentMissing","CorporateHedgeExemptCandidate","ProfessionalInvestorExempt",
  "SolicitationRefusalViolation","UnsolicitedSolicitationViolation",
  "DeterministicJudgmentViolation","LossCompensationViolation",
  "ExperienceMismatchViolation","BarrierConditionExplanationDeficiency",
]);

function parseLine(raw: string, isHead: boolean): string {
  const t = raw.trim().replace(/\s*\^\s*$/, "");
  // NOT プレフィックス
  if (t.startsWith("NOT ")) {
    const inner = t.slice(4).trim();
    const base = parseLine(inner, false);
    return `【否定】${base} が存在しない（negation-as-failure）`;
  }
  const m = t.match(/^(?:[a-zA-Z][a-zA-Z0-9\-]*:)?([A-Za-z]\w*)\(([^)]*)\)/);
  if (m) {
    const [, pred, argsRaw] = m;
    const args = argsRaw.split(",").map((a) => a.trim());
    // headクラスは結論用キーで引く
    if (isHead && HEAD_CLASSES.has(pred)) {
      const fn = PRED_JP[pred];
      return fn ? fn(args) : `【結論】${pred}(${args.join(", ")}) を生成する`;
    }
    const fn = PRED_JP[pred];
    const body = fn ? fn(args) : `${pred}(${args.join(", ")})`;
    return isHead ? `【結論】${body}` : body;
  }
  // swrlb: Built-in (e.g. swrlb:greaterThan)
  const bi = t.match(/^swrlb:([A-Za-z]\w*)\(([^)]*)\)/);
  if (bi) {
    const [, pred, argsRaw] = bi;
    const args = argsRaw.split(",").map((a) => a.trim());
    const fn = PRED_JP[pred];
    return fn ? fn(args) : `swrlb:${pred}(${args.join(", ")})`;
  }
  return t || raw;
}

function buildAnnotated(swrl: string, ruleId: string, source: string): SLine[] {
  const lines: SLine[] = [];
  // コメント行を先頭に追加
  const header = [
    { raw: `# ${ruleId}`, jp: "コメント: ルール識別子・名称（機械可読 ID）", kind: "comment" as LineKind },
    { raw: `# source: ${source} / v1.0`, jp: `参照法令要件: ${source}`, kind: "source" as LineKind },
  ];
  header.forEach((h, i) => lines.push({ no: i + 1, ...h }));

  let inHead = false;
  swrl.split("\n").forEach((raw) => {
    const no = lines.length + 1;
    const t = raw.trim();

    if (t === "") {
      lines.push({ no, raw, jp: "（空行）", kind: "blank" });
      return;
    }
    if (t === "→") {
      inHead = true;
      lines.push({ no, raw, jp: "【区切り】以下が結論（THEN 部）", kind: "head" });
      return;
    }
    if (t.startsWith("→")) {
      inHead = true;
      const content = t.slice(1).trim().replace(/\s*\^\s*$/, "");
      lines.push({ no, raw, jp: parseLine(content, true), kind: "head" });
      return;
    }
    if (inHead) {
      const content = t.replace(/\s*\^\s*$/, "");
      lines.push({ no, raw, jp: parseLine(content, true), kind: "head" });
      return;
    }
    const content = t.replace(/\s*\^\s*$/, "");
    const isNeg = content.startsWith("NOT ");
    lines.push({ no, raw, jp: parseLine(content, false), kind: isNeg ? "negation" : "body" });
  });

  return lines;
}

const KIND_STYLE: Record<LineKind, { row: string; badge: string; label: string }> = {
  comment:  { row: "bg-slate-800 hover:bg-slate-750", badge: "bg-slate-600 text-slate-200",    label: "コメント" },
  source:   { row: "bg-slate-800 hover:bg-slate-750", badge: "bg-indigo-700 text-indigo-100",  label: "参照要件" },
  body:     { row: "bg-slate-900 hover:bg-slate-800", badge: "bg-blue-800 text-blue-200",      label: "前提" },
  negation: { row: "bg-slate-900 hover:bg-slate-800", badge: "bg-purple-800 text-purple-200",  label: "否定前提" },
  head:     { row: "bg-emerald-950 hover:bg-emerald-900", badge: "bg-emerald-600 text-emerald-100", label: "結論" },
  blank:    { row: "bg-slate-800",                    badge: "bg-slate-600 text-slate-400",    label: "区切り" },
};

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function B1SwrlWorkbench() {
  const [active, setActive] = useState("I-B1-07");
  const [copied, setCopied] = useState<string | null>(null);

  const rule = GENERATED_RULES.find((r) => r.id === active)!;

  const handleCopy = () => {
    navigator.clipboard.writeText(rule.swrl);
    setCopied(rule.id);
    setTimeout(() => setCopied(null), 2000);
  };

  const annotated = rule ? buildAnnotated(rule.swrl, rule.id, rule.source) : [];

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-5 h-5 text-amber-500" />
          <h1 className="text-lg font-bold text-slate-800">SWRLルール生成（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 法令要件からSWRLルール（I/V-Rules）を自動生成・管理（{GENERATED_RULES.length}ルール）
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "I-Rules（中間推論）", value: GENERATED_RULES.filter((r) => r.type === "I-Rule").length, color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-100" },
          { label: "V-Rules（違反検知）", value: GENERATED_RULES.filter((r) => r.type === "V-Rule").length, color: "text-amber-700",  bg: "bg-amber-50 border-amber-100"   },
          { label: "Critical違反ルール",  value: GENERATED_RULES.filter((r) => r.severity === "Critical").length, color: "text-red-700", bg: "bg-red-50 border-red-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[280px_1fr] gap-4">
        {/* ルール選択リスト */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-slate-600 uppercase tracking-wide">ルール一覧</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {GENERATED_RULES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setActive(r.id)}
                  className={cn(
                    "w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors",
                    active === r.id && "bg-violet-50 border-r-2 border-violet-500"
                  )}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded border", r.typeCls)}>{r.type}</span>
                    <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded border", r.severityCls)}>{r.severity}</span>
                  </div>
                  <div className="text-[11.5px] font-bold text-slate-700 font-mono">{r.id}</div>
                  <div className="text-[10px] text-slate-400 truncate">{r.article}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 詳細パネル */}
        {rule && (
          <Card>
            <CardHeader className="pb-2 border-b border-slate-100 bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", rule.typeCls)}>{rule.type}</span>
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", rule.severityCls)}>{rule.severity}</span>
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", rule.statusCls)}>{rule.status}</span>
                  </div>
                  <CardTitle className="text-sm font-bold text-slate-800">{rule.id} — {rule.title}</CardTitle>
                  <div className="text-[11px] text-slate-500 mt-0.5">{rule.article} ／ 出典: {rule.source}</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-4">

              {/* アノテーション付き SWRLコード */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider">
                      {rule.id} — 完全SWRLコード ＋ 行ごとの対訳
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {(["body","negation","head"] as LineKind[]).map((k) => (
                        <span key={k} className={cn("px-1.5 py-0.5 rounded text-[8px] font-medium", KIND_STYLE[k].badge)}>
                          {KIND_STYLE[k].label}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-600 border border-slate-200 px-2 py-0.5 rounded hover:bg-slate-50 transition-colors"
                    >
                      {copied === rule.id ? <CheckCircle2 className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      {copied === rule.id ? "コピー済" : "コピー"}
                    </button>
                  </div>
                </div>

                {/* 3カラムグリッド */}
                <div className="rounded-lg overflow-hidden border border-slate-700">
                  {/* ヘッダー行 */}
                  <div className="grid bg-slate-700 border-b border-slate-600" style={{ gridTemplateColumns: "2.5rem 1fr 1fr" }}>
                    <div className="px-2 py-1.5 text-[9px] text-slate-400 font-semibold text-center">#</div>
                    <div className="px-3 py-1.5 text-[9px] text-slate-300 font-semibold border-l border-slate-600">SWRLコード</div>
                    <div className="px-3 py-1.5 text-[9px] text-slate-300 font-semibold border-l border-slate-600">日本語説明</div>
                  </div>
                  {/* アノテーション行 */}
                  {annotated.map((sl) => {
                    const s = KIND_STYLE[sl.kind];
                    return (
                      <div
                        key={sl.no}
                        className={cn("grid border-b border-slate-800 last:border-0 group transition-colors", s.row)}
                        style={{ gridTemplateColumns: "2.5rem 1fr 1fr" }}
                      >
                        <div className="px-2 py-2 text-[9px] text-slate-500 font-mono text-right select-none border-r border-slate-700 flex items-start justify-end pt-2.5">
                          {sl.no}
                        </div>
                        <div className="px-3 py-2 border-r border-slate-700 min-w-0">
                          <code className={cn(
                            "text-[10.5px] font-mono leading-5 whitespace-pre-wrap break-all",
                            sl.kind === "comment" || sl.kind === "source" ? "text-slate-500 italic" :
                            sl.kind === "head"     ? "text-emerald-300" :
                            sl.kind === "negation" ? "text-purple-300"  :
                            sl.kind === "blank"    ? "text-slate-600"   :
                            "text-slate-100"
                          )}>
                            {sl.raw || " "}
                          </code>
                        </div>
                        <div className="px-3 py-2 flex items-start gap-1.5 min-w-0">
                          <span className={cn("shrink-0 mt-0.5 text-[8px] font-semibold px-1.5 py-0.5 rounded", s.badge)}>
                            {KIND_STYLE[sl.kind].label}
                          </span>
                          <span className={cn(
                            "text-[10px] leading-snug break-words",
                            sl.kind === "head"     ? "text-emerald-300" :
                            sl.kind === "negation" ? "text-purple-300"  :
                            sl.kind === "comment" || sl.kind === "source" ? "text-slate-400 italic" :
                            "text-slate-300"
                          )}>
                            {sl.jp}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* テストケース */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                <div className="text-[10px] font-semibold text-blue-700 uppercase tracking-wider mb-1">テストケース</div>
                <div className="text-[12px] text-blue-900 font-mono">{rule.testCase}</div>
              </div>

              <div className="flex gap-2">
                <Link href="/b1/rules">
                  <span className="text-[11px] text-violet-600 hover:underline cursor-pointer flex items-center gap-1">
                    I/V一覧で確認 <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
                <span className="text-slate-300">|</span>
                <Link href="/b1/matrix">
                  <span className="text-[11px] text-amber-600 hover:underline cursor-pointer flex items-center gap-1">
                    マトリクス <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

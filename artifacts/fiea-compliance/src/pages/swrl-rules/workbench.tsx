import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  FileText,
  Cpu,
  Code2,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  Wand2,
  Pencil,
  Tag,
  GitBranch,
  FlaskConical,
  BookOpen,
  ArrowRight,
  CircleDot,
  Layers,
  History,
  PlayCircle,
  BookMarked,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

interface ArticleOption {
  id: string;
  number: string;
  title: string;
  text: string;
  highlights: { text: string; color: string }[];
  ner: { actor: string; input: string; action: string; modality: string; condition: string };
}

interface IrRule {
  when: string[];
  then: string[];
  fiboMapping: { label: string; value: string }[];
}

interface SwrlOutput {
  id: string;
  comment: string;
  confidence: number;
  source: string;
  body: string;
  status: "draft" | "review" | "active";
  validation: {
    swrlSyntax: boolean;
    owlDlSafeRule: boolean;
    classResolution: boolean;
    fiboAlignment: { passed: number; total: number };
    xai: boolean;
    sandboxResult: string;
    nextStep: string;
  };
}

interface WorkbenchEntry {
  article: ArticleOption;
  ir: IrRule;
  swrl: SwrlOutput;
}

// ── Sample data ────────────────────────────────────────────────────────────

const ARTICLES: ArticleOption[] = [
  {
    id: "art-40-1",
    number: "第40条 第1号",
    title: "適合性原則（知識・経験・財産状況）",
    text: "金融商品取引業者等は、顧客の知識、経験、財産の状況及び金融商品取引契約を締結する目的に照らして不適当と認められる勧誘を行って、投資者の保護に欠けることのないよう、その業務を行わなければならない。",
    highlights: [
      { text: "顧客の知識、経験、財産の状況", color: "bg-yellow-200" },
      { text: "不適当と認められる勧誘", color: "bg-red-200" },
    ],
    ner: {
      actor: "金融商品取引業者",
      input: "顧客属性",
      action: "勧誘",
      modality: "義務",
      condition: "不適当",
    },
  },
  {
    id: "art-40-2",
    number: "第40条 第2号",
    title: "適合性原則（虚偽告知の禁止）",
    text: "金融商品取引業者等は、顧客に対し、不確実な事項について断定的判断を提供し、又は確実であると誤解させるおそれのあることを告げる行為を行ってはならない。",
    highlights: [
      { text: "断定的判断を提供", color: "bg-yellow-200" },
      { text: "誤解させるおそれ", color: "bg-red-200" },
    ],
    ner: {
      actor: "金融商品取引業者",
      input: "顧客対応",
      action: "情報提供",
      modality: "禁止",
      condition: "断定的判断",
    },
  },
  {
    id: "art-37-3",
    number: "第37条の3",
    title: "書面交付義務",
    text: "金融商品取引業者等は、金融商品取引契約を締結しようとするときは、内閣府令で定めるところにより、あらかじめ、顧客に対し、書面を交付しなければならない。",
    highlights: [
      { text: "書面を交付", color: "bg-yellow-200" },
      { text: "あらかじめ", color: "bg-blue-200" },
    ],
    ner: {
      actor: "金融商品取引業者",
      input: "顧客情報",
      action: "書面交付",
      modality: "義務",
      condition: "事前",
    },
  },
];

const WORKBENCH_DATA: Record<string, WorkbenchEntry> = {
  "art-40-1": {
    article: ARTICLES[0],
    ir: {
      when: [
        "Customer(?c) ∧ FinancialProduct(?p)",
        "SolicitationOf(?c, ?p)",
        "knowledge(?c, Low)",
        "experience(?c, ?e) ∧ leq(?e, 1)",
        "purpose(?c, StableReturn)",
        "complexity(?p, High)",
      ],
      then: [
        "SuitabilityViolationCandidate(?c, ?p)",
        "severity = High  /  modality = obligation",
      ],
      fiboMapping: [
        { label: "Customer", value: "fibo-be:Person" },
        { label: "FinancialProduct", value: "fibo-fbc:Security" },
        { label: "Rule", value: "fibo-fnd-aap:SuitabilityRule" },
      ],
    },
    swrl: {
      id: "R-021-AUTO",
      comment: "適合性原則違反検知",
      confidence: 0.92,
      source: "REQ-002",
      status: "draft",
      body: `# Auto-generated from FIEA Art.40(1)
# source: REQ-002 / confidence 0.92
Customer(?c)
  ∧ FinancialProduct(?p)
  ∧ SolicitationOf(?c, ?p)
  ∧ knowledge(?c, Low)
  ∧ experience(?c, ?e)
  ∧ swrlb:lessThan(?e, 2)
  ∧ purpose(?c, StableReturn)
  ∧ complexity(?p, High)
  ∧ riskClass(?p, ?r)
  ∧ swrlb:greaterThan(?r, 3)
→ SuitabilityViolationCandidate(?c, ?p)`,
      validation: {
        swrlSyntax: true,
        owlDlSafeRule: true,
        classResolution: true,
        fiboAlignment: { passed: 3, total: 3 },
        xai: true,
        sandboxResult: "4/5 PASS (TC-031失敗)",
        nextStep: "本番(Drools)へ転機はSWRLAPI-Drools-Engineと同一SWRL 資産を配備",
      },
    },
  },
  "art-40-2": {
    article: ARTICLES[1],
    ir: {
      when: [
        "Customer(?c) ∧ SolicitationRecord(?s)",
        "hasCustomer(?s, ?c)",
        "containsAssertion(?s, ?a)",
        "assertionType(?a, Definitive)",
        "assertionCertainty(?a, ?cert) ∧ lessThan(?cert, 1.0)",
      ],
      then: [
        "MisleadingAssertionViolation(?c, ?s)",
        "severity = Critical  /  modality = prohibition",
      ],
      fiboMapping: [
        { label: "SolicitationRecord", value: "fibo-fbc:Contract" },
        { label: "Assertion", value: "fibo-fnd:Statement" },
        { label: "Rule", value: "fibo-fnd-aap:DisclosureRule" },
      ],
    },
    swrl: {
      id: "R-022-AUTO",
      comment: "断定的判断提供違反検知",
      confidence: 0.88,
      source: "REQ-003",
      status: "draft",
      body: `# Auto-generated from FIEA Art.40(2)
# source: REQ-003 / confidence 0.88
Customer(?c)
  ∧ SolicitationRecord(?s)
  ∧ hasCustomer(?s, ?c)
  ∧ containsAssertion(?s, ?a)
  ∧ assertionType(?a, Definitive)
  ∧ assertionCertainty(?a, ?cert)
  ∧ swrlb:lessThan(?cert, 1.0)
→ MisleadingAssertionViolation(?c, ?s)`,
      validation: {
        swrlSyntax: true,
        owlDlSafeRule: true,
        classResolution: true,
        fiboAlignment: { passed: 2, total: 3 },
        xai: false,
        sandboxResult: "3/5 PASS (TC-044, TC-045失敗)",
        nextStep: "FIBO参照を fibo-fnd:Statement に修正後、再検証が必要",
      },
    },
  },
  "art-37-3": {
    article: ARTICLES[2],
    ir: {
      when: [
        "Customer(?c) ∧ FinancialProduct(?p)",
        "ContractProposal(?cp)",
        "hasProposer(?cp, ?c)",
        "hasProduct(?cp, ?p)",
        "swrlb:not(hasDocumentDelivered(?cp, true))",
      ],
      then: [
        "DocumentDeliveryViolation(?c, ?cp)",
        "severity = High  /  modality = obligation",
      ],
      fiboMapping: [
        { label: "ContractProposal", value: "fibo-fbc:ContractOffer" },
        { label: "Document", value: "fibo-fnd:Document" },
        { label: "Rule", value: "fibo-fnd-aap:DisclosureRule" },
      ],
    },
    swrl: {
      id: "R-018-AUTO",
      comment: "書面交付義務違反検知",
      confidence: 0.95,
      source: "REQ-001",
      status: "review",
      body: `# Auto-generated from FIEA Art.37-3
# source: REQ-001 / confidence 0.95
Customer(?c)
  ∧ FinancialProduct(?p)
  ∧ ContractProposal(?cp)
  ∧ hasProposer(?cp, ?c)
  ∧ hasProduct(?cp, ?p)
  ∧ swrlb:not(hasDocumentDelivered(?cp, true))
→ DocumentDeliveryViolation(?c, ?cp)`,
      validation: {
        swrlSyntax: true,
        owlDlSafeRule: true,
        classResolution: true,
        fiboAlignment: { passed: 3, total: 3 },
        xai: true,
        sandboxResult: "5/5 PASS",
        nextStep: "Rule Registry へ登録済み。本番デプロイ待ち",
      },
    },
  },
};

// ── Step indicator ─────────────────────────────────────────────────────────

const STEPS = [
  { n: 1, label: "条文選択" },
  { n: 2, label: "ルール抽出 (LLM+NLP)" },
  { n: 3, label: "構造化・正規化" },
  { n: 4, label: "SWRL変換" },
  { n: 5, label: "検証" },
];

function StepBar({ active }: { active: number }) {
  return (
    <div className="flex items-center gap-0 mb-5">
      {STEPS.map((s, i) => {
        const done = s.n < active;
        const current = s.n === active;
        return (
          <div key={s.n} className="flex items-center">
            <div className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors",
              done    && "text-emerald-700",
              current && "text-white bg-blue-600",
              !done && !current && "text-slate-400"
            )}>
              {done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              ) : current ? (
                <CircleDot className="w-3.5 h-3.5" />
              ) : (
                <Circle className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">{`①②③④⑤`[i]}</span>
              <span>{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn("w-8 h-px mx-1", s.n < active ? "bg-emerald-400" : "bg-slate-200")} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── NER chip ───────────────────────────────────────────────────────────────

function NerChip({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px]">
      <span className="text-slate-400 font-medium">{label}:</span>
      <span className={`px-1.5 py-0.5 rounded font-semibold ${color}`}>{value}</span>
    </span>
  );
}

// ── Validation row ────────────────────────────────────────────────────────

function VRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2 className={cn("w-3.5 h-3.5 flex-shrink-0", ok ? "text-emerald-500" : "text-slate-300")} />
      <span className={cn("text-[11px]", ok ? "text-slate-700" : "text-slate-400 line-through")}>{label}</span>
    </div>
  );
}

// ── Highlighted article text ───────────────────────────────────────────────

function ArticleText({ text, highlights }: { text: string; highlights: { text: string; color: string }[] }) {
  let result: (string | JSX.Element)[] = [text];
  highlights.forEach((h, hi) => {
    result = result.flatMap((part, pi) => {
      if (typeof part !== "string") return [part];
      const idx = part.indexOf(h.text);
      if (idx === -1) return [part];
      return [
        part.slice(0, idx),
        <mark key={`${hi}-${pi}`} className={`${h.color} rounded px-0.5`}>{h.text}</mark>,
        part.slice(idx + h.text.length),
      ];
    });
  });
  return <p className="text-sm leading-relaxed text-slate-700">{result}</p>;
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function SwrlWorkbench() {
  const [selectedArticleId, setSelectedArticleId] = useState("art-40-1");
  const [step, setStep] = useState(3);
  const [extracting, setExtracting] = useState(false);
  const [showIrCollapsed, setShowIrCollapsed] = useState(false);

  const entry = WORKBENCH_DATA[selectedArticleId];
  const { article, ir, swrl } = entry;

  const STATUS_STYLE: Record<string, string> = {
    draft:  "bg-slate-100 text-slate-600 border-slate-200",
    review: "bg-amber-50 text-amber-700 border-amber-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  const STATUS_JP: Record<string, string> = { draft: "ドラフト", review: "レビュー中", active: "有効" };

  function handleExtract() {
    setExtracting(true);
    setStep(2);
    setTimeout(() => { setStep(3); setExtracting(false); }, 1400);
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1">
            <BookMarked className="w-3.5 h-3.5" />
            <span>オントロジー / SWRL変換ワークベンチ</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Wand2 className="w-6 h-6 text-primary" />
              SWRL変換 — 条文 → ルール → SWRL
            </h1>
            <Badge className="bg-blue-600 text-white text-[10px] font-mono">M1 適合性原則</Badge>
            <Badge variant="outline" className="font-mono text-[10px] text-slate-400">SCR-SWRL-01</Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <History className="w-3.5 h-3.5" /> 履歴
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <PlayCircle className="w-3.5 h-3.5" /> 検証実行
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700">
            <BookMarked className="w-3.5 h-3.5" /> ルールセットへ登録
          </Button>
        </div>
      </div>

      {/* Step bar */}
      <StepBar active={step} />

      {/* Article selector */}
      <div className="flex items-center gap-3 mb-1">
        <span className="text-xs font-medium text-slate-500">条文選択:</span>
        <div className="flex gap-2 flex-wrap">
          {ARTICLES.map((a) => (
            <button
              key={a.id}
              onClick={() => { setSelectedArticleId(a.id); setStep(3); }}
              className={cn(
                "px-3 py-1 rounded border text-xs font-medium transition-colors",
                selectedArticleId === a.id
                  ? "bg-amber-600 text-white border-amber-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-amber-50 hover:border-amber-300"
              )}
            >
              {a.number}
            </button>
          ))}
        </div>
      </div>

      {/* 3-panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">

        {/* ── Panel 1: 条文（入力） ── */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="px-4 py-3 border-b border-border bg-amber-50/60">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-amber-500 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">①</div>
              <span className="text-sm font-semibold text-slate-700">金商法条文（入力）</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-slate-500">
              <FileText className="w-3 h-3" />
              <span className="font-mono font-semibold text-amber-700">{article.number}</span>
              <span className="text-slate-400">—</span>
              <span>{article.title}</span>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {/* Article text */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <ArticleText text={article.text} highlights={article.highlights} />
            </div>

            {/* NER */}
            <div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2">
                <Tag className="w-3 h-3" /> エンティティ抽出 (NER)
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                <NerChip label="Actor"    value={article.ner.actor}    color="bg-blue-100 text-blue-800" />
                <NerChip label="Input"    value={article.ner.input}    color="bg-purple-100 text-purple-800" />
                <NerChip label="Action"   value={article.ner.action}   color="bg-teal-100 text-teal-800" />
                <NerChip label="Modality" value={article.ner.modality} color="bg-rose-100 text-rose-800" />
                <NerChip label="Condition" value={article.ner.condition} color="bg-amber-100 text-amber-800" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs flex-1">
                <Pencil className="w-3.5 h-3.5" /> 編集
              </Button>
              <Button
                size="sm"
                className={cn("gap-1.5 text-xs flex-1 bg-blue-600 hover:bg-blue-700", extracting && "opacity-80")}
                onClick={handleExtract}
                disabled={extracting}
              >
                <Cpu className="w-3.5 h-3.5" />
                {extracting ? "抽出中..." : "ルール抽出"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ── Panel 2: 構造化ルール（IR） ── */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="px-4 py-3 border-b border-border bg-blue-50/60">
            <div className="flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-500 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">②</div>
                <span className="text-sm font-semibold text-slate-700">構造化ルール（IR — 中間表現）</span>
              </div>
              <button onClick={() => setShowIrCollapsed((v) => !v)} className="text-slate-400 hover:text-slate-600">
                {showIrCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </CardHeader>
          {!showIrCollapsed && (
            <CardContent className="p-4 space-y-4">
              {/* WHEN */}
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">WHEN（前提）</p>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                  {ir.when.map((w, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-slate-300 text-[10px] mt-0.5 font-mono w-4 flex-shrink-0">·</span>
                      <code className="text-[11px] text-slate-700 font-mono break-all">{w}</code>
                    </div>
                  ))}
                </div>
              </div>

              {/* THEN */}
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">THEN（結論）</p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-1.5">
                  {ir.then.map((t, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-blue-300 text-[10px] mt-0.5 font-mono w-4 flex-shrink-0">·</span>
                      <code className="text-[11px] text-blue-800 font-mono break-all">{t}</code>
                    </div>
                  ))}
                </div>
              </div>

              {/* FIBO Mapping */}
              <div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2">
                  <Layers className="w-3 h-3" /> MAPPING（FIBO接続）
                </div>
                <div className="space-y-1">
                  {ir.fiboMapping.map((m, i) => (
                    <div key={i} className="flex items-center gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-slate-600 w-28 flex-shrink-0">{m.label}</span>
                      <ArrowRight className="w-3 h-3 text-slate-300 flex-shrink-0" />
                      <code className="text-teal-700 font-mono text-[10px] bg-teal-50 border border-teal-200 rounded px-1.5 py-0.5">{m.value}</code>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-1">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs flex-1">
                  <Pencil className="w-3.5 h-3.5" /> 正規化編集
                </Button>
                <Button size="sm" className="gap-1.5 text-xs flex-1 bg-blue-600 hover:bg-blue-700">
                  <Code2 className="w-3.5 h-3.5" /> SWRL生成
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        {/* ── Panel 3: SWRLルール（出力） ── */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="px-4 py-3 border-b border-border bg-slate-50">
            <div className="flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-slate-600 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">③</div>
                <span className="text-sm font-semibold text-slate-700">SWRLルール（出力）</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-slate-700">{swrl.id}</span>
                <Badge variant="outline" className={cn("text-[9px]", STATUS_STYLE[swrl.status])}>
                  {STATUS_JP[swrl.status]}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {/* SWRL code */}
            <div className="bg-slate-900 rounded-lg p-3 overflow-x-auto">
              <pre className="text-[11px] font-mono text-slate-100 leading-relaxed whitespace-pre-wrap break-all">
                {swrl.body}
              </pre>
            </div>

            {/* Confidence */}
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-slate-400">信頼スコア:</span>
              <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                <div
                  className="bg-blue-500 h-1.5 rounded-full"
                  style={{ width: `${swrl.confidence * 100}%` }}
                />
              </div>
              <span className="font-bold text-slate-700">{Math.round(swrl.confidence * 100)}%</span>
              <span className="text-slate-400 font-mono text-[10px]">src: {swrl.source}</span>
            </div>

            {/* Validation section */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                <FlaskConical className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  設計時検証 — Pellet (OWL DL 完全推論)
                </span>
                <span className="ml-auto text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5">
                  DESIGN
                </span>
              </div>
              <div className="p-3 space-y-1.5">
                <VRow ok={swrl.validation.swrlSyntax}    label="SWRL 構文 OK (W3C SWRL 公式)" />
                <VRow ok={swrl.validation.owlDlSafeRule} label="OWL DL Safe Rule 準拠 / DL 完全推論で予落検出" />
                <VRow ok={swrl.validation.classResolution} label="クラス階層整合・分類推論 (Pellet 2.5)" />
                <VRow
                  ok={swrl.validation.fiboAlignment.passed === swrl.validation.fiboAlignment.total}
                  label={`FIBO 参照: ${swrl.validation.fiboAlignment.passed}/${swrl.validation.fiboAlignment.total} 解決 / SWRLAPI 互換`}
                />
                <VRow ok={swrl.validation.xai} label="説明可能性 (XAI) — proof tree 取得済" />
                <div className="flex items-start gap-2 pt-1">
                  <GitBranch className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <span className="text-[11px] text-amber-700">
                    Sandbox dry-run: {swrl.validation.sandboxResult}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 bg-slate-50 rounded p-2 mt-1 border border-slate-200 leading-snug">
                  {swrl.validation.nextStep}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs flex-1">
                <PlayCircle className="w-3.5 h-3.5" /> Pellet ドライラン
              </Button>
              <Button size="sm" className="gap-1.5 text-xs flex-1 bg-blue-600 hover:bg-blue-700">
                <BookOpen className="w-3.5 h-3.5" /> Rule Registry へ登録
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

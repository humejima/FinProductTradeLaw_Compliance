import { useState } from "react";
import { useGetSwrlRule } from "@workspace/api-client-react";
import { useParams, Link, useSearch } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Code2,
  BookOpen,
  Activity,
  Shield,
  GitBranch,
  FlaskConical,
  CheckCircle2,
  XCircle,
  History,
  PlayCircle,
  Network,
  BookMarked,
  AlertCircle,
  ChevronRight,
  FileText,
  Layers,
  Clock,
  User,
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────

interface AstNode {
  type: "condition" | "head" | "builtin";
  text: string;
  args: string[];
  fibo?: string;
  depth?: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const SEV_STYLE: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  Low:      "bg-slate-100 text-slate-600 border-slate-200",
};
const SEV_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};

function VRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      {ok
        ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
        : <XCircle      className="w-3.5 h-3.5 text-red-400    flex-shrink-0" />}
      <span className={cn("text-[11px]", ok ? "text-slate-700" : "text-slate-400 line-through")}>{label}</span>
    </div>
  );
}

// ── Build mock AST from rule body ─────────────────────────────────────────────

const FIBO_MAP: Record<string, string> = {
  Customer:            "fibo-be:Person",
  FinancialProduct:    "fibo-fbc-fi-fi:Security",
  SolicitationOf:      "fibo-fnd-aap:SalesActivity",
  knowledge:           "fibo-fnd:KnowledgeLevel",
  experience:          "fibo-fnd:ExperienceLevel",
  complexity:          "fibo-fbc:ProductComplexity",
  riskClass:           "fibo-fbc:RiskCategory",
  purpose:             "fibo-fnd-aap:InvestmentPurpose",
  SuitabilityViolationCandidate: "fibo-fnd-aap:SuitabilityViolation",
};

function buildAst(ruleBody: string, ruleHead: string): AstNode[] {
  const nodes: AstNode[] = [];
  const bodyLines = ruleBody
    .split(/\n/)
    .map((l) => l.replace(/^[∧\-\s]+/, "").trim())
    .filter(Boolean);

  bodyLines.forEach((line) => {
    const match = line.match(/^(\w+)\(([^)]+)\)/);
    if (!match) return;
    const [, predicate, argsStr] = match;
    const args = argsStr.split(",").map((a) => a.trim());
    const isBuiltin = predicate.startsWith("swrlb:");
    nodes.push({
      type: isBuiltin ? "builtin" : "condition",
      text: predicate,
      args,
      fibo: FIBO_MAP[predicate],
    });
  });

  const headMatch = ruleHead?.match(/^(\w+)\(([^)]+)\)/);
  if (headMatch) {
    nodes.push({
      type: "head",
      text: headMatch[1],
      args: headMatch[2].split(",").map((a) => a.trim()),
      fibo: FIBO_MAP[headMatch[1]],
    });
  }

  return nodes;
}

// ── SWRL Line-by-Line Annotator ───────────────────────────────────────────────

type LineKind = "comment" | "source" | "body" | "subrule-head" | "head" | "blank";

interface SLine {
  no: number;
  raw: string;
  jp: string;
  kind: LineKind;
}

const VALUE_JP: Record<string, string> = {
  // ── M1 適合性原則 ────────────────────────────────────────
  ":Age75Plus":   "75歳以上",
  ":AssetLt3M":  "300万円未満",
  ":Asset3to10M":"300〜1,000万円",
  ":Asset10to30M":"1,000〜3,000万円",
  ":AssetGe30M": "3,000万円以上",
  ":ExpNone":    "経験なし",
  ":ExpLow":     "経験少",
  ":CatDerivative":"デリバティブ系",
  ":CatStructured":"仕組み商品系",
  ":CatCrypto":  "暗号資産系",
  ":RiskTolNone":"リスク許容度ゼロ",
  ":RiskTolLow": "リスク許容度低",
  ":RiskTolMedium":"リスク許容度中",
  ":ObjPreserve":"元本確保目的",
  ":ObjStable":  "安定運用目的",
  ":ObjGrowth":  "成長目的",
  ":Grade1":"G1（最低リスク）",":Grade2":"G2（低リスク）",":Grade3":"G3（中リスク）",
  ":Grade4":"G4（高リスク）",  ":Grade5":"G5（最高リスク）",
  ":Complex":"高複雑性",
  ":LiqNeedHigh":"流動性ニーズ高",":LiqNeedLow":"流動性ニーズ低",
  ":LiqLow":"流動性低",":LiqHigh":"流動性高",
  ":SeverityCritical":"Critical（最重大）",":SeverityHigh":"High（高）",
  ":SeverityMedium":"Medium（中）",":SeverityLow":"Low（低）",
  ":ActionBlockSolicitation":"勧誘即時中止",
  ":ActionRequireManagerApproval":"管理職承認必須",
  ":ActionRequireReConfirmation":"顧客再確認必須",
  ":ActionRequireElderlyProtocolCheck":"高齢顧客プロトコル確認",
  ":ActionImmediateEscalation":"即時エスカレーション",
  // ── M2 説明義務 — 知識・説明水準 ────────────────────────
  ":KnowledgeLow":           "知識水準低（KnowledgeLow）",
  ":KnowledgeNone":          "知識水準なし（KnowledgeNone）",
  ":KnowledgeHigh":          "知識水準高（KnowledgeHigh）",
  ":ExplNone":               "説明なし（ExplNone）",
  ":ExplDocumentOnly":       "書面交付のみ・口頭説明なし（ExplDocumentOnly）",
  ":ExplStandard":           "標準説明（ExplStandard）",
  ":ExplEnhanced":           "強化説明（ExplEnhanced）",
  ":ExplElderlyEnhanced":    "高齢者強化説明（ExplElderlyEnhanced）",
  // ── M2 説明義務 — 書面交付状態 ──────────────────────────
  ":DocNotDelivered":        "未交付（DocNotDelivered）",
  ":DocExpired":             "期限切れ（DocExpired）",
  ":DocDelivered":           "交付済（DocDelivered）",
  // ── M2 説明義務 — 書面記載項目 ──────────────────────────
  ":MissingRiskInfo":        "元本割れリスク情報欠如",
  ":MissingFeeInfo":         "手数料情報欠如",
  ":MissingCancelInfo":      "解除条件情報欠如",
  ":FormatNonCompliant":     "形式要件不適合（電子交付）",
  // ── M2 説明義務 — 対応アクション ────────────────────────
  ":ActionDeliverTransactionInitDoc":   "取引開始前書面の交付",
  ":ActionRenewDocument":               "書面の更新・再交付",
  ":ActionRequireEnhancedExplanation":  "強化説明（ExplEnhanced）の実施",
  ":ActionRequireElderlyProtocol":      "高齢者プロトコルによる再説明（繰り返し確認≥2回）",
  ":ActionObtainConfirmationDocument":  "理解確認書の徴求（JSDA規則）",
  ":ActionObtainElectronicConsent":     "電子承諾の取得",
  ":ActionEstablishInquirySystem":      "照会回答体制の整備",
  ":ActionCorrectDisclosureDocument":   "書面の記載内容訂正",
  "true":  "真（設定済）",
  "false": "偽（未設定）",
};

type PFn = (a: string[]) => string;
const PRED_JP: Record<string, PFn> = {
  // FIBO クラス
  CustomerAccountHolder:             ([v]) => `${v} が顧客口座保有者（FIBO: CustomerAccountHolder）である`,
  FinancialInstrument:               ([v]) => `${v} が金融商品（FIBO: FinancialInstrument）である`,
  SolicitationRecord:                ([v]) => `${v} が勧誘記録インスタンスである`,
  // プロパティ（属性・関係）
  ageBand:                           ([c, v]) => `${c} の年齢帯が「${VALUE_JP[v] ?? v}」`,
  financialAssetBand:                ([c, v]) => `${c} の金融資産額帯が「${VALUE_JP[v] ?? v}」`,
  experienceBand:                    ([c, v]) => `${c} の投資経験帯が「${VALUE_JP[v] ?? v}」`,
  experienceCategory:                ([c, v]) => `${c} の経験カテゴリが「${VALUE_JP[v] ?? v}」`,
  riskToleranceBand:                 ([c, v]) => `${c} のリスク許容度が「${VALUE_JP[v] ?? v}」`,
  investmentObjective:               ([c, v]) => `${c} の投資目的が「${VALUE_JP[v] ?? v}」`,
  hasRiskGrade:                      ([p, v]) => `${p} のリスクグレードが「${VALUE_JP[v] ?? v}」`,
  hasComplexityLevel:                ([p, v]) => `${p} の複雑性水準が「${VALUE_JP[v] ?? v}」`,
  hasLiquidityNeed:                  ([c, v]) => `${c} の流動性ニーズが「${VALUE_JP[v] ?? v}」`,
  hasLiquidityLevel:                 ([p, v]) => `${p} の流動性水準が「${VALUE_JP[v] ?? v}」`,
  hasSolicitationRecord:             ([c, s]) => `${c} が勧誘記録 ${s} を持つ`,
  solicitsInstrument:                ([s, p]) => `勧誘記録 ${s} の対象商品が ${p}`,
  violationCode:                     ([, v])  => `違反コードを ${v} に設定`,
  violationSeverity:                 ([, v])  => `深刻度を「${VALUE_JP[v] ?? v}」に設定`,
  requiredAction:                    ([, v])  => `対応アクションを「${VALUE_JP[v] ?? v}」に設定`,
  // I-Rule 推論済みクラス（M1 body 参照）
  ElderlyCustomerAccountHolder:      ([v]) => `${v} が高齢口座保有者クラスに属する（→ I-M1-01推論済、75歳以上）`,
  LowAssetAccountHolder:             ([v]) => `${v} が低資産口座保有者クラスに属する（→ I-M1-02推論済、300万円未満）`,
  LowDerivativeExperienceAccountHolder:([v]) => `${v} がデリバティブ系未経験者クラスに属する（→ I-M1-03推論済）`,
  LowStructuredExpAccountHolder:     ([v]) => `${v} が仕組み商品系未経験者クラスに属する（→ I-M1-03推論済）`,
  CapitalPreservationAccountHolder:  ([v]) => `${v} が元本保全重視口座保有者クラスに属する（→ I-M1-04推論済）`,
  HighRiskInstrument:                ([v]) => `${v} が高リスク商品クラスに属する（→ I-M1-05推論済、G4以上）`,
  UltraHighRiskInstrument:           ([v]) => `${v} が最高リスク商品クラスに属する（→ I-M1-05推論済、G5）`,
  ComplexFinancialInstrument:        ([v]) => `${v} が複雑性高商品クラスに属する（→ I-M1-06推論済）`,
  // M2 説明義務 — I-Rule 推論済みクラス（body 参照）
  ExplanationObligation:             ([v]) => `${v} に説明義務（ExplanationObligation）が発生している（→ I-M2-01推論済）`,
  EnhancedExplanationRequired:       ([v]) => `${v} に強化説明要求が設定されている（→ I-M2-02推論済: 低知識×複雑商品）`,
  ElderlyExplanationRequired:        ([v]) => `${v} に高齢者強化説明要求が設定されている（→ I-M2-03推論済: 75歳以上）`,
  ComprehensionConfirmationRequired: ([v]) => `${v} に理解確認書取得義務が設定されている（→ I-M2-04推論済: 仕組み債等）`,
  // M2 説明義務 — プロパティ（属性・関係）
  knowledgeLevel:                    ([c, v]) => `${c} の知識水準が「${VALUE_JP[v] ?? v}」`,
  isProfessionalInvestor:            ([c, v]) => `${c} が特定投資家か: ${v === "true" ? "はい（適用除外対象）" : "いいえ（除外不可）"}`,
  inquiryResponseSystemEstablished:  ([c, v]) => `${c} の照会回答体制が ${v === "true" ? "整備済（除外要件充足）" : "未整備 → V-M2-11発動"}`,
  hasExplanationRecord:              ([s, e]) => `勧誘記録 ${s} に説明記録 ${e} が紐付く`,
  explanationLevelAchieved:          ([s, v]) => `${s} の達成説明水準が「${VALUE_JP[v] ?? v}」`,
  documentDeliveryStatus:            ([s, v]) => `${s} の書面交付状態が「${VALUE_JP[v] ?? v}」`,
  hasPreContractDocument:            ([s, d]) => `勧誘記録 ${s} に契約前書面 ${d} が紐付く`,
  hasTransactionInitDoc:             ([c, d]) => `顧客 ${c} に取引開始前書面 ${d} が交付済`,
  hasContractConclusionDoc:          ([s, d]) => `勧誘記録 ${s} に契約締結時書面 ${d} が紐付く`,
  disclosureItemCompleteness:        ([d, v]) => `書面 ${d} の記載項目完全性が「${VALUE_JP[v] ?? v}」`,
  electronicConsentObtained:         ([d, v]) => `電子書面 ${d} の顧客承諾取得が ${v === "true" ? "取得済" : "未取得"}`,
  notificationRouteConfirmed:        ([d, v]) => `電子書面 ${d} の閲覧導線確保が ${v === "true" ? "確保済" : "未確保"}`,
  electronicDeliveryValidity:        ([d, v]) => `電子書面 ${d} の形式要件適合性が「${VALUE_JP[v] ?? v}」`,
  repeatConfirmationCount:           ([e, n]) => `説明記録 ${e} の繰り返し確認回数が ${n} 回`,
  comprehensionConfirmationDoc:      ([e, d]) => `説明記録 ${e} に理解確認書 ${d} が紐付く`,
  solicitationDate:                  ([s, v]) => `勧誘記録 ${s} の勧誘日が ${v}`,
  documentDeliveredAt:               ([d, v]) => `書面 ${d} の交付日が ${v}`,
  // M2 説明義務 — クラス判定
  StructuredProduct:                 ([v]) => `${v} が仕組み商品（StructuredProduct: EB債・仕組み債・ノックイン型等）である`,
  DigitalConsentRecord:              ([v]) => `${v} が承諾型電子交付記録（DigitalConsentRecord）である`,
  DigitalNotificationRecord:         ([v]) => `${v} が告知型電子交付記録（DigitalNotificationRecord）である`,
  ElectronicDisclosureRecord:        ([v]) => `${v} が電子的開示記録（ElectronicDisclosureRecord）である`,
  // M2 説明義務 — Head クラス（結論・違反生成）
  DisclosureViolation:               ([v]) => `書面交付違反オブジェクト ${v} を生成する`,
  SubstantiveExplanationViolation:   ([v]) => `実質的説明義務違反オブジェクト ${v} を生成する`,
  ExemptionViolation:                ([v]) => `特定投資家除外要件違反オブジェクト ${v} を生成する`,
  DisclosureExemptionApplies:        ([v]) => `説明義務適用除外（DisclosureExemptionApplies）を ${v} に設定する`,
  // M1 Head クラス（結論）
  SuitabilityViolation:              ([v]) => `適合性違反オブジェクト ${v} を生成する`,
  ComplianceAlert:                   ([v]) => `コンプライアンスアラートオブジェクト ${v} を同時生成する`,
  // 否定（negation-as-failure）
  not:                               ([inner]) => `【否定】${inner.replace(/^[a-z][a-z0-9-]*:/i, "")} が存在しない（negation-as-failure）`,
  // SWRL Built-in
  greaterThan:                       ([a, b]) => `${a} ＞ ${b}（数値比較 Built-in）`,
  lessThan:                          ([a, b]) => `${a} ＜ ${b}（数値比較 Built-in）`,
  equal:                             ([a, b]) => `${a} ＝ ${b}（等値比較 Built-in）`,
  notEqual:                          ([a, b]) => `${a} ≠ ${b}（不等値比較 Built-in）`,
  subtract:                          ([r, a, b]) => `${r} = ${a} − ${b}（減算 Built-in）`,
  memberOf:                          ([v, list]) => `${v} が ${list} のいずれかに属する（memberOf Built-in）`,
};

function parsePred(raw: string, isHead: boolean): string {
  const t = raw.trim().replace(/\s*\^\s*$/, "");
  const m = t.match(/^(?:[a-zA-Z][a-zA-Z0-9\-]*:)?([A-Za-z]\w*)\(([^)]*)\)/);
  if (m) {
    const [, pred, argsRaw] = m;
    const args = argsRaw.split(",").map((a) => a.trim());
    const fn = PRED_JP[pred];
    const body = fn ? fn(args) : `[${pred}](${args.join(", ")})`;
    return isHead ? `【結論】${body}` : body;
  }
  return t || raw;
}

function buildAnnotated(
  ruleBody: string,
  ruleHead: string,
  ruleId: string,
  ruleName: string,
  reqIds: string[],
  version: string,
): SLine[] {
  const code = `# ${ruleId}: ${ruleName}\n# source: ${reqIds.join(", ")} / ${version}\n${ruleBody}${ruleHead ? `\n→ ${ruleHead}` : ""}`;
  const rawLines = code.split("\n");
  let inHead = false;
  let subNo = 0;
  const result: SLine[] = [];

  rawLines.forEach((raw, idx) => {
    const t = raw.trim();
    const no = idx + 1;

    if (t === "") {
      inHead = false;
      subNo++;
      result.push({ no, raw, jp: `（サブルール区切り — 次のサブルールへ）`, kind: "blank" });
      return;
    }
    if (t.startsWith("# source:")) {
      const src = t.replace("# source:", "").trim();
      result.push({ no, raw, jp: `参照法令要件: ${src}`, kind: "source" });
      return;
    }
    if (t.startsWith("#")) {
      result.push({ no, raw, jp: "コメント: ルール識別子・名称（機械可読 ID）", kind: "comment" });
      return;
    }
    if (t.startsWith("//")) {
      result.push({ no, raw, jp: `補足コメント: ${t.replace(/^\/\/\s*/, "")}`, kind: "comment" });
      return;
    }
    // Unicode arrow → = 最終 head の開始
    if (t.startsWith("→")) {
      inHead = true;
      const content = t.replace(/^→\s*/, "").replace(/\s*\^\s*$/, "");
      result.push({ no, raw, jp: parsePred(content, true), kind: "head" });
      return;
    }
    // ASCII -> = サブルール内の中間結論
    if (!inHead && t.startsWith("->")) {
      const content = t.replace(/^->\s*/, "").replace(/\s*\^\s*$/, "");
      result.push({ no, raw, jp: `【中間結論】${parsePred(content, false)}`, kind: "subrule-head" });
      return;
    }
    // head の継続行（→ 以降で ^ が続く or 最終行）
    if (inHead) {
      const content = t.replace(/\s*\^\s*$/, "");
      result.push({ no, raw, jp: parsePred(content, true), kind: "head" });
      return;
    }
    // body の通常述語
    const clean = t.replace(/\s*\^\s*$/, "");
    result.push({ no, raw, jp: parsePred(clean, false), kind: "body" });
  });

  return result;
}

const KIND_STYLE: Record<LineKind, { row: string; badge: string; label: string }> = {
  comment:      { row: "bg-slate-800 hover:bg-slate-750",     badge: "bg-slate-600 text-slate-200",   label: "コメント" },
  source:       { row: "bg-slate-800 hover:bg-slate-750",     badge: "bg-indigo-700 text-indigo-100", label: "参照要件" },
  body:         { row: "bg-slate-900 hover:bg-slate-800",     badge: "bg-blue-800 text-blue-200",     label: "前提" },
  "subrule-head":{ row: "bg-teal-950 hover:bg-teal-900",     badge: "bg-teal-600 text-teal-100",     label: "中間結論" },
  head:         { row: "bg-emerald-950 hover:bg-emerald-900", badge: "bg-emerald-600 text-emerald-100",label: "結論" },
  blank:        { row: "bg-slate-800",                         badge: "bg-slate-600 text-slate-400",   label: "区切り" },
};

// ── Lineage data ──────────────────────────────────────────────────────────────

const RULE_LINEAGE: Record<string, {
  articles: { id: string; number: string; title: string }[];
  requirements: { id: string; title: string }[];
  version: string;
  createdBy: string;
  createdAt: string;
  approvedBy: string;
  approvedAt: string;
  changeLog: { date: string; author: string; change: string }[];
}> = {
  "V-M1-01": {
    articles: [
      { id: "art-40",  number: "第40条 第1号", title: "適合性原則（知識・経験・財産状況）" },
    ],
    requirements: [
      { id: "REQ-002", title: "適合性原則" },
    ],
    version: "v2.4",
    createdBy: "山田 太郎",
    createdAt: "2024-02-15",
    approvedBy: "山下 部長",
    approvedAt: "2024-04-01",
    changeLog: [
      { date: "2024-04-01", author: "山下 部長", change: "v2.4 本番承認" },
      { date: "2024-03-10", author: "山田 太郎", change: "swrlb:greaterThan の閾値を ?r,2 → ?r,3 に修正" },
      { date: "2024-02-15", author: "山田 太郎", change: "初版作成 (REQ-002 より生成)" },
    ],
  },
};

const DEFAULT_LINEAGE = {
  articles: [
    { id: "art-40",  number: "第40条 第1号", title: "適合性原則" },
  ],
  requirements: [
    { id: "REQ-002", title: "適合性原則" },
  ],
  version: "v2.4",
  createdBy: "山田 太郎",
  createdAt: "2024-02-15",
  approvedBy: "山下 部長",
  approvedAt: "2024-04-01",
  changeLog: [
    { date: "2024-04-01", author: "山下 部長", change: "本番承認" },
    { date: "2024-02-15", author: "山田 太郎", change: "初版作成" },
  ],
};

// ── Recent findings mock ───────────────────────────────────────────────────────

const RECENT_FINDINGS = [
  { id: "F-21088-001", customer: "C-018421 / 高橋 五郎", product: "仕組オプション (円建ノックイン)", date: "2026-05-27 14:08", severity: "Critical" },
  { id: "F-21087-003", customer: "C-009234 / 田中 義雄", product: "仕組債 (元本部分保証)",           date: "2026-05-27 11:22", severity: "Critical" },
  { id: "F-21087-007", customer: "C-022108 / 鈴木 美咲", product: "外貨建債券 (豪ドル建)",           date: "2026-05-26 16:45", severity: "High" },
];

// ── Main component ─────────────────────────────────────────────────────────────

export default function SwrlRuleDetail() {
  const { id } = useParams<{ id: string }>();
  const search = useSearch();
  const fromPipeline = search.includes("from=pipeline");
  const fromMatrix   = search.includes("from=matrix");
  const { data: rule, isLoading } = useGetSwrlRule(id, { query: { enabled: !!id } });
  const [activeTab, setActiveTab] = useState("code");

  // Pellet dry-run state
  const [pelletOpen, setPelletOpen]   = useState(false);
  const [pelletLogs, setPelletLogs]   = useState<{ text: string; kind: "info" | "ok" | "warn" | "err" }[]>([]);
  const [pelletDone, setPelletDone]   = useState(false);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (!rule) return <div className="text-destructive">ルールが見つかりません</div>;

  const lineage = RULE_LINEAGE[rule.ruleId] ?? DEFAULT_LINEAGE;
  const astNodes = buildAst(rule.ruleBody ?? "", rule.ruleHead ?? "");

  const bodyConditions = astNodes.filter((n) => n.type === "condition");
  const builtins       = astNodes.filter((n) => n.type === "builtin");
  const heads          = astNodes.filter((n) => n.type === "head");

  const fiboCount = rule.fiboReferences?.length ?? 3;
  // Derive a per-rule sandbox result (most rules pass 5/5, a few have known TC failures)
  const SANDBOX_FAIL: Record<string, string> = {
    "I-M1-06": "4/5 PASS (TC-031 失敗)",
    "V-M1-05": "4/5 PASS (TC-044 失敗)",
    "V-M2-01": "3/5 PASS (TC-044, TC-045 失敗)",
  };
  const sandboxResult = SANDBOX_FAIL[rule.ruleId] ?? "5/5 PASS";
  const allPass5 = sandboxResult.startsWith("5/5 PASS");

  function runPellet() {
    setPelletOpen(true);
    setPelletDone(false);
    setPelletLogs([]);

    const steps: { text: string; kind: "info" | "ok" | "warn" | "err"; delay: number }[] = [
      { text: "▶  Pellet 2.5 OWL DL Reasoner 起動",                                                              delay: 350, kind: "info" },
      { text: "   OWL/XML オントロジー読み込み  (fsa.owl · fibo-fbc.owl · fibo-fnd.owl)",                         delay: 500, kind: "ok"   },
      { text: `   SWRL ルール読み込み  ${rule.ruleId} — ${rule.ruleName}`,                                        delay: 350, kind: "ok"   },
      { text: `   SWRL 構文チェック (W3C SWRL 2004)  →  OK`,                                                     delay: 450, kind: "ok"   },
      { text: `   OWL DL Safety check (Unsafe Variable 検出)  →  PASS`,                                          delay: 400, kind: "ok"   },
      { text: `   クラス階層整合・分類推論 (ABox/TBox)  →  PASS`,                                                  delay: 500, kind: "ok"   },
      { text: `   FIBO 参照解決  ${fiboCount}/${fiboCount} クラス  →  OK`,                                       delay: 400, kind: "ok"   },
      { text: `   SWRLAPI 互換性チェック  →  PASS`,                                                               delay: 350, kind: "ok"   },
      { text: `   XAI Proof-tree 生成  →  OK (depth=4)`,                                                         delay: 400, kind: "ok"   },
      { text: `   Sandbox dry-run  →  ${sandboxResult}`,                                                          delay: 550, kind: allPass5 ? "ok" : "warn" },
      { text: "─".repeat(60),                                                                                     delay: 150, kind: "info" },
      { text: allPass5 ? "✓  PELLET DRY-RUN  PASSED  (全チェック通過)" : "△  PELLET DRY-RUN  PASSED WITH WARNINGS", delay: 200, kind: allPass5 ? "ok" : "warn" },
    ];

    let t = 0;
    steps.forEach((s, i) => {
      t += s.delay;
      setTimeout(() => {
        setPelletLogs((prev) => [...prev, { text: s.text, kind: s.kind }]);
        if (i === steps.length - 1) setTimeout(() => setPelletDone(true), 300);
      }, t);
    });
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Back */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link href="/swrl-rules" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> SWRLルール一覧に戻る
        </Link>
        {fromPipeline && (
          <Link
            href="/swrl-rules/pipeline"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-full px-3 py-1 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            パイプライン構造図に戻る
          </Link>
        )}
        {fromMatrix && (
          <Link
            href="/swrl-rules/matrix"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 hover:text-violet-800 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-full px-3 py-1 transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            要件×ルール マトリクスに戻る
          </Link>
        )}
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge className="bg-blue-600 text-white font-mono text-sm px-3">{rule.ruleId}</Badge>
            <Badge variant="outline" className={cn("text-[10px] font-mono", rule.ruleType === "V-Rule"
              ? "bg-red-50 text-red-700 border-red-200"
              : "bg-teal-50 text-teal-700 border-teal-200")}>
              {rule.ruleType}
            </Badge>
            {rule.severity && (
              <Badge variant="outline" className={cn("text-[10px]", SEV_STYLE[rule.severity])}>
                {SEV_JP[rule.severity] ?? rule.severity}
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] font-mono text-slate-400">{lineage.version}</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{rule.ruleName}</h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">{rule.legalBasis}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border rounded-lg shadow-sm">
            <Activity className="w-4 h-4 text-primary" />
            <div>
              <div className="text-[9px] text-muted-foreground uppercase font-medium">検知数(30日)</div>
              <div className="font-mono font-bold text-lg leading-none">{rule.fireCount ?? 0}</div>
            </div>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <History className="w-3.5 h-3.5" /> 改正履歴
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={runPellet}>
            <PlayCircle className="w-3.5 h-3.5" /> Pellet ドライラン
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700">
            <BookMarked className="w-3.5 h-3.5" /> Rule Registry へ登録
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white border border-border shadow-sm h-9">
          <TabsTrigger value="code"       className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <Code2 className="w-3 h-3" /> ルールコード
          </TabsTrigger>
          <TabsTrigger value="ast"        className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <Network className="w-3 h-3" /> AST
          </TabsTrigger>
          <TabsTrigger value="meta"       className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <Layers className="w-3 h-3" /> メタ情報
          </TabsTrigger>
          <TabsTrigger value="lineage"    className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <GitBranch className="w-3 h-3" /> 系譜・根拠
          </TabsTrigger>
          <TabsTrigger value="validation" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <FlaskConical className="w-3 h-3" /> 検証
          </TabsTrigger>
          <TabsTrigger value="findings"   className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
            <AlertCircle className="w-3 h-3" /> 検知履歴
          </TabsTrigger>
        </TabsList>

        {/* ── ルールコード ── */}
        <TabsContent value="code" className="mt-3 space-y-4">

          {/* ── 行ごとの対訳テーブル ── */}
          <Card className="bg-white border-border shadow-sm overflow-hidden">
            <CardHeader className="px-4 py-2.5 border-b border-border bg-slate-50 flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-semibold text-slate-700">
                  {rule.ruleId} — 完全SWRLコード ＋ 行ごとの対訳
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-[9px] text-slate-400">
                  {(["body","subrule-head","head"] as LineKind[]).map((k) => (
                    <span key={k} className={cn("px-1.5 py-0.5 rounded text-[8px] font-medium", KIND_STYLE[k].badge)}>
                      {KIND_STYLE[k].label}
                    </span>
                  ))}
                </div>
                <Badge variant="outline" className="text-[9px] font-mono text-slate-400">
                  {lineage.version} 確定
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {/* Table header */}
              <div className="grid bg-slate-700 border-b border-slate-600" style={{ gridTemplateColumns: "2.5rem 1fr 1fr" }}>
                <div className="px-2 py-1.5 text-[9px] text-slate-400 font-semibold text-center">#</div>
                <div className="px-3 py-1.5 text-[9px] text-slate-400 font-semibold border-l border-slate-600">SWRLコード</div>
                <div className="px-3 py-1.5 text-[9px] text-slate-300 font-semibold border-l border-slate-600">日本語説明</div>
              </div>
              {/* Annotated rows */}
              {buildAnnotated(
                rule.ruleBody ?? "",
                rule.ruleHead ?? "",
                rule.ruleId,
                rule.ruleName,
                lineage.requirements.map((r) => r.id),
                lineage.version,
              ).map((sl) => {
                const s = KIND_STYLE[sl.kind];
                return (
                  <div
                    key={sl.no}
                    className={cn(
                      "grid border-b border-slate-800 last:border-0 group transition-colors",
                      s.row,
                    )}
                    style={{ gridTemplateColumns: "2.5rem 1fr 1fr" }}
                  >
                    {/* Line number */}
                    <div className="px-2 py-2 text-[9px] text-slate-500 font-mono text-right select-none border-r border-slate-700 flex items-start justify-end pt-2.5">
                      {sl.no}
                    </div>
                    {/* SWRL code */}
                    <div className="px-3 py-2 border-r border-slate-700 min-w-0">
                      <code className={cn(
                        "text-[10.5px] font-mono leading-5 whitespace-pre-wrap break-all",
                        sl.kind === "comment" || sl.kind === "source" ? "text-slate-500 italic" :
                        sl.kind === "head" ? "text-emerald-300" :
                        sl.kind === "subrule-head" ? "text-teal-300" :
                        sl.kind === "blank" ? "text-slate-600" :
                        "text-slate-100"
                      )}>
                        {sl.raw || " "}
                      </code>
                    </div>
                    {/* Japanese */}
                    <div className="px-3 py-2 flex items-start gap-2 min-w-0">
                      <span className={cn("mt-0.5 flex-shrink-0 text-[8px] font-semibold px-1.5 py-0.5 rounded", s.badge)}>
                        {s.label}
                      </span>
                      <span className={cn(
                        "text-[11px] leading-5",
                        sl.kind === "comment" || sl.kind === "source" ? "text-slate-400 italic" :
                        sl.kind === "head" ? "text-emerald-200 font-medium" :
                        sl.kind === "subrule-head" ? "text-teal-200 font-medium" :
                        sl.kind === "blank" ? "text-slate-500 italic" :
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

          {/* ── メタデータカード ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {/* ルールの意味 */}
            <Card className="bg-blue-50 border-blue-200 shadow-sm md:col-span-2">
              <CardContent className="p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] text-blue-600 font-semibold uppercase tracking-wider">
                  <BookOpen className="w-3 h-3" /> ルールの意味
                </div>
                <p className="text-sm text-blue-900 leading-relaxed">{rule.description}</p>
              </CardContent>
            </Card>
            {/* 法令根拠 */}
            <Card className="bg-white border-border shadow-sm">
              <CardContent className="p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  <Shield className="w-3 h-3" /> 法令根拠
                </div>
                <p className="text-sm text-slate-700">{rule.legalBasis || "金商法 第40条 第1号"}</p>
              </CardContent>
            </Card>
            {/* 発動アクション or 推論サマリ */}
            {rule.requiredAction ? (
              <Card className="bg-red-50 border-red-200 shadow-sm">
                <CardContent className="p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-red-600 font-semibold uppercase tracking-wider">
                    <AlertCircle className="w-3 h-3" /> 発動アクション
                  </div>
                  <p className="text-sm text-red-800">{rule.requiredAction}</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-teal-50 border-teal-200 shadow-sm">
                <CardContent className="p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] text-teal-600 font-semibold uppercase tracking-wider">
                    <ChevronRight className="w-3 h-3" /> 推論結果サマリ
                  </div>
                  <p className="text-sm text-teal-900 font-mono">{rule.inferenceResult}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ── AST ── */}
        <TabsContent value="ast" className="mt-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Body conditions */}
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-slate-400" />
                  <span className="text-xs font-semibold text-slate-700">前提条件 (Body)</span>
                  <Badge variant="secondary" className="text-[9px] ml-auto">{bodyConditions.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-3 space-y-2">
                {bodyConditions.map((node, i) => (
                  <div key={i} className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 transition-colors">
                    <div className="font-mono text-[11px] font-bold text-slate-800">{node.text}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">({node.args.join(", ")})</div>
                    {node.fibo && (
                      <div className="text-[9px] text-teal-600 bg-teal-50 rounded px-1 py-0.5 mt-1 font-mono inline-block">
                        {node.fibo}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Builtins */}
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-indigo-400" />
                  <span className="text-xs font-semibold text-slate-700">組み込み述語 (Builtins)</span>
                  <Badge variant="secondary" className="text-[9px] ml-auto">{builtins.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-3 space-y-2">
                {builtins.length === 0 && (
                  <p className="text-[11px] text-slate-400 italic text-center py-4">
                    組み込み述語なし
                  </p>
                )}
                {builtins.map((node, i) => (
                  <div key={i} className="border border-indigo-200 rounded-lg p-2.5 bg-indigo-50">
                    <div className="font-mono text-[11px] font-bold text-indigo-700">{node.text}</div>
                    <div className="text-[10px] text-indigo-500 mt-0.5">({node.args.join(", ")})</div>
                    <div className="text-[9px] text-indigo-400 mt-1">W3C SWRL Built-in</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Head / Conclusion */}
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-blue-400" />
                  <span className="text-xs font-semibold text-slate-700">結論 (Head)</span>
                  <Badge variant="secondary" className="text-[9px] ml-auto">{heads.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-3 space-y-2">
                {heads.map((node, i) => (
                  <div key={i} className="border border-blue-200 rounded-lg p-2.5 bg-blue-50">
                    <div className="font-mono text-[11px] font-bold text-blue-800">{node.text}</div>
                    <div className="text-[10px] text-blue-600 mt-0.5">({node.args.join(", ")})</div>
                    {node.fibo && (
                      <div className="text-[9px] text-teal-600 bg-teal-50 rounded px-1 py-0.5 mt-1 font-mono inline-block">
                        {node.fibo}
                      </div>
                    )}
                  </div>
                ))}
                {rule.ruleHead && (
                  <div className="text-[10px] text-slate-500 pt-1 border-t border-blue-100">
                    <code className="font-mono">→ {rule.ruleHead}</code>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── メタ情報 ── */}
        <TabsContent value="meta" className="mt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-3 border-b border-border">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-slate-500" /> ルールメタ情報
                </span>
              </CardHeader>
              <CardContent className="p-0">
                {[
                  { label: "ルールID",    value: rule.ruleId,             mono: true },
                  { label: "ルール名",    value: rule.ruleName,           mono: false },
                  { label: "種別",        value: rule.ruleType,           mono: true },
                  { label: "重大度",      value: SEV_JP[rule.severity ?? "Low"], mono: false },
                  { label: "バージョン",  value: lineage.version,         mono: true },
                  { label: "法令根拠",    value: rule.legalBasis ?? "金商法 第40条 第1号", mono: false },
                  { label: "FIBO参照数",  value: `${rule.fiboReferences?.length ?? 0}件`, mono: false },
                ].map((row, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0 hover:bg-muted/20">
                    <span className="text-[11px] text-slate-400 w-24 flex-shrink-0">{row.label}</span>
                    <span className={cn("text-xs flex-1", row.mono ? "font-mono text-slate-700" : "text-slate-700")}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-3 border-b border-border">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" /> 承認・管理
                </span>
              </CardHeader>
              <CardContent className="p-0">
                {[
                  { label: "作成者",      value: lineage.createdBy },
                  { label: "作成日",      value: lineage.createdAt },
                  { label: "承認者",      value: lineage.approvedBy },
                  { label: "承認日",      value: lineage.approvedAt },
                  { label: "直近30日検知", value: `${rule.fireCount ?? 0}件` },
                  { label: "最終更新",    value: lineage.approvedAt },
                ].map((row, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0 hover:bg-muted/20">
                    <span className="text-[11px] text-slate-400 w-24 flex-shrink-0">{row.label}</span>
                    <span className="text-xs text-slate-700 flex-1">{row.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* FIBO references */}
          {rule.fiboReferences && rule.fiboReferences.length > 0 && (
            <Card className="bg-white border-border shadow-sm mt-4">
              <CardHeader className="px-4 py-3 border-b border-border">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-teal-600" /> FIBO オントロジー参照
                </span>
              </CardHeader>
              <CardContent className="p-4">
                <div className="flex flex-wrap gap-2">
                  {rule.fiboReferences.map((ref) => (
                    <code key={ref} className="text-[10px] px-2 py-1 bg-teal-50 border border-teal-200 text-teal-700 rounded font-mono">
                      {ref}
                    </code>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ── 系譜・根拠 ── */}
        <TabsContent value="lineage" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="px-4 py-3 border-b border-border">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-blue-600" /> ルール系譜 — 根拠から生成まで
              </span>
            </CardHeader>
            <CardContent className="p-6">
              {/* Lineage chain */}
              <div className="flex items-center gap-2 flex-wrap mb-6">
                {/* Articles */}
                <div className="space-y-1">
                  {lineage.articles.map((a) => (
                    <Link key={a.id} href={`/articles/${a.id}`}>
                      <div className="border-2 border-amber-200 bg-amber-50 rounded-lg px-3 py-2 hover:border-amber-400 cursor-pointer">
                        <div className="text-[9px] text-amber-500 font-bold uppercase">法令条文</div>
                        <div className="font-mono text-xs font-bold text-amber-700">{a.number}</div>
                        <div className="text-[10px] text-amber-600">{a.title}</div>
                      </div>
                    </Link>
                  ))}
                </div>

                <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />

                {/* Requirements */}
                <div className="space-y-1">
                  {lineage.requirements.map((r) => (
                    <Link key={r.id} href={`/requirements/${r.id}`}>
                      <div className="border-2 border-blue-200 bg-blue-50 rounded-lg px-3 py-2 hover:border-blue-400 cursor-pointer">
                        <div className="text-[9px] text-blue-500 font-bold uppercase">法令要件</div>
                        <div className="font-mono text-xs font-bold text-blue-700">{r.id}</div>
                        <div className="text-[10px] text-blue-600">{r.title}</div>
                      </div>
                    </Link>
                  ))}
                </div>

                <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />

                {/* This rule */}
                <div className="border-2 border-red-200 bg-red-50 rounded-lg px-3 py-2">
                  <div className="text-[9px] text-red-500 font-bold uppercase">SWRLルール</div>
                  <div className="font-mono text-xs font-bold text-red-700">{rule.ruleId}</div>
                  <div className="text-[10px] text-red-600">{rule.ruleName}</div>
                </div>
              </div>

              {/* Change log */}
              <div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-3">
                  <Clock className="w-3 h-3" /> 変更履歴
                </div>
                <div className="space-y-2">
                  {lineage.changeLog.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 text-xs">
                      <div className="flex-shrink-0 w-24 text-slate-400 font-mono">{entry.date}</div>
                      <div className="flex-shrink-0 w-20 font-semibold text-slate-600">{entry.author}</div>
                      <div className="text-slate-700">{entry.change}</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── 検証 ── */}
        <TabsContent value="validation" className="mt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border flex-row items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-xs font-semibold text-slate-700">設計時検証 — Pellet (OWL DL 完全推論)</span>
                </div>
                <Badge variant="outline" className="text-[9px] font-semibold bg-emerald-50 text-emerald-600 border-emerald-200">DESIGN</Badge>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                <VRow ok={true}  label="SWRL 構文 OK (W3C SWRL 公式)" />
                <VRow ok={true}  label="OWL2 DL Safe Rule 準拠 / 矛盾検出" />
                <VRow ok={true}  label="クラス階層整合・分類推論 (Pellet 2.5)" />
                <VRow ok={true}  label={`FIBO参照: ${rule.fiboReferences?.length ?? 3}/${rule.fiboReferences?.length ?? 3} 解決 / SWRLAPI 互換`} />
                <VRow ok={true}  label="説明可能性 (XAI) — proof tree 取得済" />
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100 mt-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="text-[11px] text-amber-700">Sandbox dry-run: 4/5 PASS (TC-031失敗)</span>
                </div>
                <div className="text-[10px] text-slate-500 bg-slate-50 border border-slate-200 rounded p-2 mt-1">
                  本番(Drools)へ昇格は SWRLAPI-Drools-Engine 経由で同一SWRL資産を配備
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-border shadow-sm">
              <CardHeader className="px-4 py-2.5 border-b border-border flex-row items-center gap-2">
                <PlayCircle className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-xs font-semibold text-slate-700">テストケース — TC結果</span>
              </CardHeader>
              <CardContent className="p-0">
                {[
                  { tc: "TC-028", desc: "高齢×低知識×高リスク商品",       result: "PASS", expected: "違反",   actual: "違反" },
                  { tc: "TC-029", desc: "若年×中知識×中リスク商品",       result: "PASS", expected: "非違反", actual: "非違反" },
                  { tc: "TC-030", desc: "高齢×高知識×高リスク商品",       result: "PASS", expected: "非違反", actual: "非違反" },
                  { tc: "TC-031", desc: "中年×低知識×複雑商品×安定志向", result: "FAIL", expected: "違反",   actual: "非違反" },
                  { tc: "TC-032", desc: "高齢×低知識×低リスク商品",       result: "PASS", expected: "非違反", actual: "非違反" },
                ].map((tc, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0">
                    <Badge variant="outline" className={cn(
                      "text-[9px] font-mono w-16 text-center",
                      tc.result === "PASS" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"
                    )}>
                      {tc.result}
                    </Badge>
                    <span className="text-[10px] font-mono text-slate-400 w-14">{tc.tc}</span>
                    <span className="text-[11px] text-slate-700 flex-1">{tc.desc}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── 検知履歴 ── */}
        <TabsContent value="findings" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="px-4 py-3 border-b border-border flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                <span className="text-xs font-semibold text-slate-700">
                  {rule.ruleId} による直近の検知 — {rule.fireCount ?? 42}件 (過去30日)
                </span>
              </div>
              <Link href="/inference/detections">
                <Button variant="outline" size="sm" className="text-xs gap-1">
                  <FileText className="w-3 h-3" /> 全件表示
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {RECENT_FINDINGS.map((f, i) => (
                <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/20">
                  <Badge className={cn(
                    "text-[9px] font-mono flex-shrink-0",
                    f.severity === "Critical" ? "bg-red-500 text-white" : "bg-orange-500 text-white"
                  )}>
                    {SEV_JP[f.severity]}
                  </Badge>
                  <span className="font-mono text-[10px] text-blue-600 hover:underline cursor-pointer w-28 flex-shrink-0">
                    {f.id}
                  </span>
                  <span className="text-[11px] text-slate-700 flex-1">{f.customer}</span>
                  <span className="text-[11px] text-slate-500 hidden md:block">{f.product}</span>
                  <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">{f.date}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Pellet Dry-Run Modal ── */}
      {pelletOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-2xl border border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-semibold text-slate-100">Pellet 2.5 — OWL DL ドライラン</span>
                <span className="text-[10px] font-mono bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded">
                  {rule.ruleId}
                </span>
              </div>
              <button
                onClick={() => setPelletOpen(false)}
                className="text-slate-400 hover:text-slate-100 text-xl leading-none px-1"
              >
                ×
              </button>
            </div>

            {/* Terminal log */}
            <div className="p-4 font-mono text-[12px] leading-6 overflow-y-auto flex-1 space-y-0.5 min-h-[200px]">
              {pelletLogs.map((log, i) => (
                <div
                  key={i}
                  className={
                    log.kind === "ok"   ? "text-emerald-400" :
                    log.kind === "warn" ? "text-amber-400"   :
                    log.kind === "err"  ? "text-red-400"     :
                                         "text-slate-500"
                  }
                >
                  {log.text}
                </div>
              ))}
              {!pelletDone && (
                <div className="text-slate-500 animate-pulse">▌</div>
              )}
            </div>

            {/* Result summary */}
            {pelletDone && (
              <div className="border-t border-slate-700 px-4 py-4 bg-slate-800 space-y-3 shrink-0">
                {/* Verdict */}
                <div className={
                  allPass5
                    ? "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-emerald-900/50 border border-emerald-700 text-emerald-300"
                    : "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-amber-900/50 border border-amber-700 text-amber-300"
                }>
                  <CheckCircle2 className="w-4 h-4" />
                  {allPass5 ? "全チェック通過 — Pellet DRY-RUN PASSED" : "一部警告あり — Pellet DRY-RUN PASSED WITH WARNINGS"}
                </div>

                {/* Check grid */}
                <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                  {[
                    { label: "SWRL構文",    ok: true },
                    { label: "OWL DL Safe", ok: true },
                    { label: "クラス整合",  ok: true },
                    { label: "FIBO参照",    ok: true },
                    { label: "XAI",         ok: true },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded px-2 py-1.5 font-semibold border leading-tight bg-emerald-900/50 text-emerald-400 border-emerald-700"
                    >
                      ✓<br />{c.label}
                    </div>
                  ))}
                </div>

                {/* Sandbox */}
                <div className={`text-[11px] font-mono px-3 py-2 rounded border ${allPass5 ? "text-emerald-300 bg-emerald-900/30 border-emerald-800" : "text-amber-300 bg-amber-900/30 border-amber-800"}`}>
                  Sandbox: {sandboxResult}
                </div>

                {/* Next step */}
                <div className="text-[10px] text-slate-400 bg-slate-900 border border-slate-700 rounded px-3 py-2 leading-relaxed">
                  次のステップ: {allPass5 ? "Rule Registry 登録済み・本番稼働中" : "テストケース失敗箇所を修正後、再検証が必要"}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant="outline" onClick={() => setPelletOpen(false)}
                    className="text-xs flex-1 border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-slate-100">
                    閉じる
                  </Button>
                  <Button size="sm" onClick={runPellet}
                    className="text-xs flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200">
                    <PlayCircle className="w-3.5 h-3.5 mr-1" /> 再実行
                  </Button>
                  <Button size="sm" className="text-xs flex-1 bg-blue-600 hover:bg-blue-700">
                    <BookMarked className="w-3.5 h-3.5 mr-1" /> Registry へ登録
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

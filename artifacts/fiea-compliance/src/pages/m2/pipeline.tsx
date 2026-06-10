import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText, Code2, Shield, Layers, ArrowRight,
  ZoomIn, ZoomOut, RotateCcw, ExternalLink, ChevronRight, PackageOpen,
} from "lucide-react";

// ── 静的データ（seed-data.ts と同期） ─────────────────────────────────────────

const M2_ARTICLES = [
  { id: "art-37-2",        code: "第37条の2",      title: "取引開始前書面の交付義務" },
  { id: "art-37-3",        code: "第37条の3",      title: "契約締結前書面の交付・実質的説明義務" },
  { id: "art-37-4",        code: "第37条の4",      title: "契約締結時書面の交付義務" },
  { id: "art-45",          code: "第45条",          title: "特定投資家への説明義務適用除外" },
  { id: "art-cabinet-117", code: "内閣府令117条",  title: "高齢顧客・低知識顧客への強化説明義務" },
];

// 法令要件: articleIds（複数条文対応）+ I-Rule経由でV-Ruleへ
const M2_REQUIREMENTS = [
  {
    id: "req-m2-01", reqId: "Req-M2-01",
    title: "書面交付義務（取引開始前・契約前・契約締結時）",
    articleIds: ["art-37-2", "art-37-3", "art-37-4"],
    iRuleIds: ["I-M2-01"] as string[],
    ruleIds:  ["V-M2-01", "V-M2-02", "V-M2-03", "V-M2-04", "V-M2-09", "V-M2-10", "V-M2-12"],
  },
  {
    id: "req-m2-02", reqId: "Req-M2-02",
    title: "実質的説明義務（説明水準の充足）",
    articleIds: ["art-37-3"],
    iRuleIds: ["I-M2-01", "I-M2-02", "I-M2-03", "I-M2-04"],
    ruleIds:  ["V-M2-05", "V-M2-06", "V-M2-07", "V-M2-08"],
  },
  {
    id: "req-m2-03", reqId: "Req-M2-03",
    title: "特定投資家の説明義務適用除外管理",
    articleIds: ["art-45"],
    iRuleIds: ["I-M2-05"],
    ruleIds:  ["V-M2-11"],
  },
  {
    id: "req-m2-04", reqId: "Req-M2-04",
    title: "高齢顧客・低知識顧客の強化説明プロセス管理",
    articleIds: ["art-cabinet-117"],
    iRuleIds: ["I-M2-02", "I-M2-03", "I-M2-04"],
    ruleIds:  ["V-M2-06", "V-M2-07", "V-M2-08"],
  },
  {
    id: "req-m2-05", reqId: "Req-M2-05",
    title: "特定投資家の照会回答体制整備確認",
    articleIds: ["art-45"],
    iRuleIds: ["I-M2-05"],
    ruleIds:  ["V-M2-11"],
  },
];

// I-Rules（中間推論）— M2固有 5本
const M2_IRULES = [
  {
    id: "irule-m2-01", ruleId: "I-M2-01",
    ruleName: "説明義務発生判定（標準説明要求）",
    detail: "SolicitationRecord(?s) ∧ not(isProfessionalInvestor(?c, true))\n→ ExplanationObligation(?s)",
    note: "",
  },
  {
    id: "irule-m2-02", ruleId: "I-M2-02",
    ruleName: "強化説明要求判定（低知識×複雑商品）",
    detail: "ExplanationObligation(?s) ∧ knowledgeLevel ∈ {Low,None} ∧ ComplexFI(?p)\n→ EnhancedExplanationRequired(?s)",
    note: "商品リスクプロファイル",
  },
  {
    id: "irule-m2-03", ruleId: "I-M2-03",
    ruleName: "高齢者強化説明要求判定（75歳以上）",
    detail: "ExplanationObligation(?s) ∧ ElderlyCustomerAccountHolder(?c)  // Age75Plus\n→ ElderlyExplanationRequired(?s)",
    note: "",
  },
  {
    id: "irule-m2-04", ruleId: "I-M2-04",
    ruleName: "確認書取得義務発生判定（仕組み債・複雑投信）",
    detail: "ExplanationObligation(?s) ∧ (StructuredProduct(?p) OR ComplexFI(?p))\n→ ComprehensionConfirmationRequired(?s)",
    note: "",
  },
  {
    id: "irule-m2-05", ruleId: "I-M2-05",
    ruleName: "特定投資家の説明義務適用除外判定",
    detail: "isProfessionalInvestor(?c, true) ∧ inquiryResponseSystemEstablished(?c, true)\n→ DisclosureExemptionApplies(?s)",
    note: "",
  },
];

// V-Rules（違反検出）— M2固有 12本
const M2_RULES = [
  {
    id: "rule-v-m2-01", ruleId: "V-M2-01", severity: "High",
    ruleName: "取引開始前書面の未交付（第37条の2）",
    ruleBody: "CustomerAccountHolder(?c) ^\nhasSolicitationRecord(?c, ?s) ^\nnot(hasTransactionInitDoc(?c, ?d))",
    ruleHead: "DisclosureViolation(?s) ^\nviolationCode(?s, \"VD01-NO-TRANSACTION-INIT-DOC\") ^\nviolationSeverity(?s, :SeverityHigh)",
  },
  {
    id: "rule-v-m2-02", ruleId: "V-M2-02", severity: "Critical",
    ruleName: "契約前書面の未提供・期限切れ（第37条の3）",
    ruleBody: "SolicitationRecord(?s) ^\nExplanationObligation(?s) ^\ndocumentDeliveryStatus(?s, :DocNotDelivered)",
    ruleHead: "DisclosureViolation(?s) ^\nviolationCode(?s, \"VD02A-NO-PRECONTRACT-DOC\") ^\nviolationSeverity(?s, :SeverityCritical)",
  },
  {
    id: "rule-v-m2-03", ruleId: "V-M2-03", severity: "Critical",
    ruleName: "契約前書面の必須記載項目欠如（第37条の3第1項各号）",
    ruleBody: "SolicitationRecord(?s) ^\nhasPreContractDocument(?s, ?d) ^\ndisclosureItemCompleteness(?d, :MissingRiskInfo)",
    ruleHead: "DisclosureViolation(?s) ^\nviolationCode(?s, \"VD03A-MISSING-RISK-INFO\") ^\nviolationSeverity(?s, :SeverityCritical)",
  },
  {
    id: "rule-v-m2-04", ruleId: "V-M2-04", severity: "High",
    ruleName: "電子交付の手続要件違反（第37条の3第3項・2025年改正）",
    ruleBody: "SolicitationRecord(?s) ^\nDigitalConsentRecord(?d) ^\nelectronicConsentObtained(?d, false)",
    ruleHead: "DisclosureViolation(?s) ^\nviolationCode(?s, \"VD04A-ELECTRONIC-CONSENT-MISSING\") ^\nviolationSeverity(?s, :SeverityHigh)",
  },
  {
    id: "rule-v-m2-05", ruleId: "V-M2-05", severity: "Critical",
    ruleName: "実質的説明義務違反（説明未実施・書面のみ）",
    ruleBody: "SolicitationRecord(?s) ^\nExplanationObligation(?s) ^\nexplanationLevelAchieved(?s, :ExplNone)",
    ruleHead: "SubstantiveExplanationViolation(?s) ^\nviolationCode(?s, \"VD05-NO-SUBSTANTIVE-EXPLANATION\") ^\nviolationSeverity(?s, :SeverityCritical)",
  },
  {
    id: "rule-v-m2-06", ruleId: "V-M2-06", severity: "High",
    ruleName: "強化説明不足（低知識×複雑商品への標準説明のみ）",
    ruleBody: "SolicitationRecord(?s) ^\nEnhancedExplanationRequired(?s) ^\nexplanationLevelAchieved(?e, :ExplStandard)",
    ruleHead: "SubstantiveExplanationViolation(?s) ^\nviolationCode(?s, \"VD06-ENHANCED-EXPLANATION-INSUFFICIENT\") ^\nviolationSeverity(?s, :SeverityHigh)",
  },
  {
    id: "rule-v-m2-07", ruleId: "V-M2-07", severity: "High",
    ruleName: "高齢者向け強化説明の未実施・不足（内閣府令117条）",
    ruleBody: "SolicitationRecord(?s) ^\nElderlyExplanationRequired(?s) ^\nexplanationLevelAchieved(?e, ?lv) ^\nnotEqual(?lv, :ExplElderlyEnhanced)",
    ruleHead: "SubstantiveExplanationViolation(?s) ^\nviolationCode(?s, \"VD07A-ELDERLY-EXPLANATION-MISSING\") ^\nviolationSeverity(?s, :SeverityHigh)",
  },
  {
    id: "rule-v-m2-08", ruleId: "V-M2-08", severity: "High",
    ruleName: "確認書の未取得（仕組み債・複雑投信）",
    ruleBody: "SolicitationRecord(?s) ^\nComprehensionConfirmationRequired(?s) ^\nnot(comprehensionConfirmationDoc(?e, ?d))",
    ruleHead: "SubstantiveExplanationViolation(?s) ^\nviolationCode(?s, \"VD08-COMPREHENSION-CONFIRM-MISSING\") ^\nviolationSeverity(?s, :SeverityHigh)",
  },
  {
    id: "rule-v-m2-09", ruleId: "V-M2-09", severity: "High",
    ruleName: "契約締結時書面の未交付（第37条の4）",
    ruleBody: "SolicitationRecord(?s) ^\nExplanationObligation(?s) ^\nnot(hasContractConclusionDoc(?s, ?d))",
    ruleHead: "DisclosureViolation(?s) ^\nviolationCode(?s, \"VD09-NO-CONTRACT-CONCLUSION-DOC\") ^\nviolationSeverity(?s, :SeverityHigh)",
  },
  {
    id: "rule-v-m2-10", ruleId: "V-M2-10", severity: "Medium",
    ruleName: "契約締結時書面の遅延交付（第37条の4）",
    ruleBody: "SolicitationRecord(?s) ^\nhasContractConclusionDoc(?s, ?d) ^\nsubtract(?diff, ?dd, ?sd) ^\ngreaterThan(?diff, 2)",
    ruleHead: "DisclosureViolation(?s) ^\nviolationCode(?s, \"VD10-CONTRACT-DOC-DELAYED\") ^\nviolationSeverity(?s, :SeverityMedium)",
  },
  {
    id: "rule-v-m2-11", ruleId: "V-M2-11", severity: "High",
    ruleName: "特定投資家除外要件の未充足（第45条）",
    ruleBody: "isProfessionalInvestor(?c, true) ^\ninquiryResponseSystemEstablished(?c, false)",
    ruleHead: "ExemptionViolation(?s) ^\nviolationCode(?s, \"VD11-EXEMPTION-WITHOUT-INQUIRY-SYSTEM\") ^\nviolationSeverity(?s, :SeverityHigh)",
  },
  {
    id: "rule-v-m2-12", ruleId: "V-M2-12", severity: "Medium",
    ruleName: "電子交付の形式要件違反（重要事項の強調表示・文字サイズ等）",
    ruleBody: "ElectronicDisclosureRecord(?d) ^\nelectronicDeliveryValidity(?d, :FormatNonCompliant)",
    ruleHead: "DisclosureViolation(?s) ^\nviolationCode(?s, \"VD12-ELECTRONIC-FORMAT-NONCOMPLIANT\") ^\nviolationSeverity(?s, :SeverityMedium)",
  },
];

// ── カラートークン ─────────────────────────────────────────────────────────────

const COL = {
  article: { bg: "bg-blue-50",    border: "border-blue-300",   text: "text-blue-800",   badge: "bg-blue-100 text-blue-700 border-blue-300",     dot: "#3b82f6" },
  req:     { bg: "bg-violet-50",  border: "border-violet-300", text: "text-violet-800", badge: "bg-violet-100 text-violet-700 border-violet-300", dot: "#8b5cf6" },
  irule:   { bg: "bg-teal-50",    border: "border-teal-300",   text: "text-teal-800",   badge: "bg-teal-100 text-teal-700 border-teal-200",       dot: "#14b8a6" },
  vrule:   { bg: "bg-red-50",     border: "border-red-300",    text: "text-red-800",    badge: "bg-red-100 text-red-700 border-red-200",          dot: "#ef4444" },
  swrl:    { bg: "bg-slate-900",  border: "border-slate-700",  text: "text-slate-200",  badge: "bg-slate-700 text-slate-300 border-slate-600",    dot: "#94a3b8" },
  product: { bg: "bg-amber-50",   border: "border-amber-300",  text: "text-amber-800",  badge: "bg-amber-100 text-amber-700 border-amber-200",    dot: "#f59e0b" },
} as const;

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-300",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  Low:      "bg-slate-100 text-slate-500 border-slate-200",
};

// ── SVGコネクタ ───────────────────────────────────────────────────────────────

interface NodeRef { id: string; el: HTMLDivElement | null; }
type ConnEdge = { fromId: string; toId: string; color: string };

function useSvgLines(
  nodeRefs: React.MutableRefObject<NodeRef[]>,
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
    const newPaths: { d: string; color: string; key: string }[] = [];
    for (const edge of edgesRef.current) {
      const from = nodeRefs.current.find((n) => n.id === edge.fromId);
      const to   = nodeRefs.current.find((n) => n.id === edge.toId);
      if (!from?.el || !to?.el) continue;
      const fR = from.el.getBoundingClientRect();
      const tR = to.el.getBoundingClientRect();
      const x1 = (fR.right - cRect.left) / z;
      const y1 = (fR.top - cRect.top + fR.height / 2) / z;
      const x2 = (tR.left  - cRect.left) / z;
      const y2 = (tR.top - cRect.top + tR.height / 2) / z;
      const cx1 = x1 + (x2 - x1) * 0.45;
      const cx2 = x2 - (x2 - x1) * 0.45;
      newPaths.push({ d: `M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2}`, color: edge.color, key: `${edge.fromId}→${edge.toId}` });
    }
    setPaths((prev) => {
      if (prev.length === newPaths.length && prev.every((p, i) => p.d === newPaths[i].d && p.key === newPaths[i].key)) return prev;
      return newPaths;
    });
  }, [nodeRefs, containerRef]);

  useEffect(() => {
    edgesRef.current = edges;
    zoomRef.current  = zoom;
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

// ── ノードカード ───────────────────────────────────────────────────────────────

interface NodeCardProps {
  id: string;
  colorKey: keyof typeof COL;
  title: string;
  sub?: string;
  badge?: string;
  note?: string;
  code?: string;
  href?: string;
  onRef: (id: string, el: HTMLDivElement | null) => void;
}

function NodeCard({ id, colorKey, title, sub, badge, note, code, href, onRef }: NodeCardProps) {
  const c = COL[colorKey];
  return (
    <div
      ref={(el) => onRef(id, el)}
      className={cn("rounded-lg border p-2 shadow-sm hover:shadow-md transition-shadow w-full", c.bg, c.border)}
    >
      <div className="flex items-start justify-between gap-1 mb-0.5">
        <div className="font-mono font-bold text-[9px] text-slate-400 truncate">{id}</div>
        {badge && (
          <Badge variant="outline" className={cn("text-[8px] flex-shrink-0 px-1 py-0 leading-tight", SEV_CLS[badge] ?? c.badge)}>{badge}</Badge>
        )}
      </div>
      <p className={cn("text-[10px] font-semibold leading-tight mb-0.5", c.text)}>{title}</p>
      {sub && <p className="text-[8px] text-slate-500 leading-snug">{sub}</p>}
      {note && (
        <div className="mt-1 flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 border border-amber-200 rounded-md">
          <PackageOpen className="w-2 h-2 text-amber-500 flex-shrink-0" />
          <span className="text-[7.5px] text-amber-700 font-semibold">入力: {note}</span>
        </div>
      )}
      {code && (
        <pre className="mt-1 text-[7.5px] font-mono text-green-300 bg-slate-800 rounded p-1 leading-relaxed overflow-hidden whitespace-pre-wrap line-clamp-4">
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

// ── カラムヘッダー ──────────────────────────────────────────────────────────────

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

export default function M2Pipeline() {
  const [selectedArticleId, setSelectedArticleId] = useState<string>("all");
  const [zoom, setZoom] = useState(1);

  const containerRef  = useRef<HTMLDivElement>(null);
  const nodeRefsStore = useRef<NodeRef[]>([]);

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    const existing = nodeRefsStore.current.find((n) => n.id === id);
    if (existing) existing.el = el;
    else nodeRefsStore.current.push({ id, el });
  }, []);

  const isAll        = selectedArticleId === "all";
  const article      = M2_ARTICLES.find((a) => a.id === selectedArticleId);
  const filteredReqs = isAll
    ? M2_REQUIREMENTS
    : M2_REQUIREMENTS.filter((r) => r.articleIds.includes(selectedArticleId));
  const allIRuleIds    = new Set(filteredReqs.flatMap((r) => r.iRuleIds));
  const allVRuleIds    = new Set(filteredReqs.flatMap((r) => r.ruleIds));
  const filteredIRules = M2_IRULES.filter((r) => allIRuleIds.has(r.ruleId));
  const filteredVRules = M2_RULES.filter((r) => allVRuleIds.has(r.ruleId));

  // エッジ生成
  const edges = useMemo<ConnEdge[]>(() => {
    const list: ConnEdge[] = [];
    filteredReqs.forEach((req) => {
      const artFromId = isAll ? req.articleIds[0] : selectedArticleId;
      list.push({ fromId: artFromId, toId: req.id, color: COL.req.dot });
      req.iRuleIds.forEach((iRuleId) => {
        const ir = M2_IRULES.find((r) => r.ruleId === iRuleId);
        if (ir) list.push({ fromId: req.id, toId: ir.id, color: COL.irule.dot });
      });
      req.ruleIds.forEach((vRuleId) => {
        const vr = M2_RULES.find((r) => r.ruleId === vRuleId);
        if (!vr) return;
        if (req.iRuleIds.length > 0) {
          req.iRuleIds.forEach((iRuleId) => {
            const ir = M2_IRULES.find((r) => r.ruleId === iRuleId);
            if (ir) list.push({ fromId: ir.id, toId: vr.id, color: COL.vrule.dot });
          });
        } else {
          list.push({ fromId: req.id, toId: vr.id, color: COL.vrule.dot });
        }
        list.push({ fromId: vr.id, toId: `swrl-${vr.id}`, color: COL.swrl.dot });
      });
    });
    const seen = new Set<string>();
    return list.filter((e) => {
      const k = `${e.fromId}→${e.toId}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [selectedArticleId, filteredReqs, isAll]);

  const paths = useSvgLines(nodeRefsStore, edges, containerRef, zoom);

  const COL_W = 210;
  const GAP   = 44;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 mb-4 flex-shrink-0 flex-wrap">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
            <Link href="/m2/law"><span className="hover:text-blue-600 cursor-pointer">法令ダッシュ</span></Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/m2/requirements"><span className="hover:text-blue-600 cursor-pointer">要件マッピング</span></Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-600 font-semibold">パイプライン構造図</span>
          </div>
          <h1 className="text-lg font-bold text-slate-800">
            M2 パイプライン構造図 — 条文 → 要件 → I-Rules → V-Rules → SWRLコード
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            第37条の2〜4・第45条・内閣府令117条 → Req-M2 → 分類推論（5本）→ 違反検出（12本）→ SWRLコードの5段階パイプライン
          </p>
        </div>
        <div className="flex items-center gap-1 bg-white border border-border rounded-lg shadow-sm px-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom((z) => Math.max(z - 0.15, 0.45))}>
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <span className="text-[11px] font-mono text-slate-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom((z) => Math.min(z + 0.15, 1.6))}>
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom(1)}>
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* 商品リスクプロファイル通知 */}
      <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl flex-shrink-0 flex-wrap">
        <PackageOpen className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span className="text-[11px] text-amber-800 font-medium">
          <strong>商品リスクプロファイルの管理</strong>（I-M2-02/04の入力）：
          ComplexFinancialInstrument・StructuredProduct 分類は FIBO クラス階層 ＋ 商品マスタのリスクプロファイル設定に基づく。設定は
        </span>
        <Link href="/fibo/product-risk">
          <span className="text-[11px] text-blue-600 underline cursor-pointer hover:text-blue-800">商品リスク設定ページ（M1共通）</span>
        </Link>
        <span className="text-[11px] text-amber-800">で管理。</span>
      </div>

      {/* 条文セレクター */}
      <div className="flex items-center gap-2 mb-4 flex-shrink-0 flex-wrap">
        <span className="text-[11px] font-semibold text-slate-500">対象条文：</span>
        <button
          onClick={() => { setSelectedArticleId("all"); nodeRefsStore.current = []; }}
          className={cn(
            "px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all",
            isAll ? "bg-slate-800 text-white border-slate-800 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400",
          )}
        >
          全条文
        </button>
        {M2_ARTICLES.map((art) => (
          <button
            key={art.id}
            onClick={() => { setSelectedArticleId(art.id); nodeRefsStore.current = []; }}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-all",
              selectedArticleId === art.id
                ? "bg-slate-800 text-white border-slate-800 shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-400",
            )}
          >
            {art.code}
          </button>
        ))}
        {!isAll && article && <span className="text-[11px] text-slate-400 ml-1">— {article.title}</span>}
      </div>

      {/* パイプラインキャンバス */}
      <div className="flex-1 min-h-0 overflow-auto bg-slate-50 border border-border rounded-xl">
        <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left", minWidth: `${(COL_W + GAP) * 5}px` }}>
          <div ref={containerRef} className="relative p-6" style={{ minHeight: "600px" }}>
            {/* SVGオーバーレイ */}
            <svg className="pointer-events-none absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
              <defs>
                {(["req","irule","vrule","swrl"] as const).map((k) => (
                  <marker key={k} id={`arr-${k}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill={COL[k].dot} />
                  </marker>
                ))}
              </defs>
              {paths.map((p) => {
                const markerKey =
                  p.color === COL.req.dot   ? "req"   :
                  p.color === COL.irule.dot ? "irule" :
                  p.color === COL.vrule.dot ? "vrule" : "swrl";
                return (
                  <path key={p.key} d={p.d} stroke={p.color} strokeWidth={1.5} fill="none"
                    opacity={0.55} strokeDasharray="4 2" markerEnd={`url(#arr-${markerKey})`} />
                );
              })}
            </svg>

            {/* 5カラムグリッド */}
            <div
              className="relative z-10"
              style={{
                display: "grid",
                gridTemplateColumns: `${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px ${GAP}px ${COL_W}px`,
                alignItems: "start",
              }}
            >
              {/* Col 1: 条文 */}
              <div className="space-y-2">
                <ColHeader icon={FileText} label="条文" count={isAll ? M2_ARTICLES.length : 1} color="bg-blue-500" />
                {isAll
                  ? M2_ARTICLES.map((art) => (
                      <NodeCard key={art.id} id={art.id} colorKey="article"
                        title={art.code} sub={art.title} onRef={registerRef} />
                    ))
                  : article && (
                      <NodeCard id={article.id} colorKey="article"
                        title={article.code} sub={article.title} badge="対象" onRef={registerRef} />
                    )
                }
              </div>
              <div />

              {/* Col 2: 法令要件 */}
              <div className="space-y-2">
                <ColHeader icon={Layers} label="法令要件（Req-M2）" count={filteredReqs.length} color="bg-violet-500" />
                {filteredReqs.length === 0
                  ? <p className="text-[10px] text-slate-400 italic">この条文に対応する要件なし</p>
                  : filteredReqs.map((req) => (
                    <NodeCard key={req.id} id={req.id} colorKey="req"
                      title={req.reqId} sub={req.title}
                      href="/m2/requirements"
                      onRef={registerRef}
                    />
                  ))}
              </div>
              <div />

              {/* Col 3: I-Rules（中間推論） */}
              <div className="space-y-2">
                <ColHeader icon={Shield} label="I-Rules（中間推論）" count={filteredIRules.length} color="bg-teal-500" />
                {filteredIRules.length === 0
                  ? (
                    <div className="rounded-xl border-2 border-dashed border-teal-200 p-3 text-center">
                      <p className="text-[10px] text-teal-400 italic">この条文は直接V-Ruleへ</p>
                      <p className="text-[9px] text-teal-300">（分類推論ステップ不要）</p>
                    </div>
                  )
                  : filteredIRules.map((ir) => (
                    <NodeCard key={ir.id} id={ir.id} colorKey="irule"
                      title={ir.ruleId} sub={ir.ruleName}
                      note={ir.note || undefined}
                      badge="I-Rule"
                      onRef={registerRef}
                    />
                  ))}
              </div>
              <div />

              {/* Col 4: V-Rules（違反検出） */}
              <div className="space-y-2">
                <ColHeader icon={Shield} label="V-Rules（違反検出）" count={filteredVRules.length} color="bg-red-500" />
                {filteredVRules.length === 0
                  ? <p className="text-[10px] text-slate-400 italic">ルールなし</p>
                  : filteredVRules.map((rule) => (
                    <NodeCard key={rule.id} id={rule.id} colorKey="vrule"
                      title={rule.ruleId} sub={rule.ruleName}
                      badge={rule.severity}
                      href="/m2/rules"
                      onRef={registerRef}
                    />
                  ))}
              </div>
              <div />

              {/* Col 5: SWRLコード */}
              <div className="space-y-2">
                <ColHeader icon={Code2} label="SWRLコード" count={filteredVRules.length} color="bg-slate-600" />
                {filteredVRules.map((rule) => (
                  <NodeCard key={`swrl-${rule.id}`} id={`swrl-${rule.id}`} colorKey="swrl"
                    title={`${rule.ruleId} Body`}
                    code={rule.ruleBody}
                    href="/m2/rules"
                    onRef={registerRef}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 凡例 */}
      <div className="flex items-center gap-4 mt-3 flex-shrink-0 flex-wrap">
        {[
          { color: COL.article.dot, label: "条文" },
          { color: COL.req.dot,     label: "法令要件" },
          { color: COL.irule.dot,   label: "I-Rule（中間推論）" },
          { color: COL.vrule.dot,   label: "V-Rule（違反検出）" },
          { color: COL.swrl.dot,    label: "SWRLコード" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <div className="w-3 h-1.5 rounded-full" style={{ background: l.color }} />
            {l.label}
          </div>
        ))}
        <ArrowRight className="w-3 h-3 text-slate-300 mx-1" />
        <span className="text-[10px] text-slate-400">
          {isAll ? "条文タブをクリックすると対応する要件・ルールを絞り込めます" : "条文を切り替えると対応する要件・ルールが絞り込まれます"}
        </span>
      </div>
    </div>
  );
}

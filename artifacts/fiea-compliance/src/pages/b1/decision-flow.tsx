import { useState, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChevronDown, ChevronRight, CheckCircle2, XCircle, AlertTriangle,
  Shield, Brain, FileDown, User, Building2, Info, Database, Loader2,
} from "lucide-react";

// ── 顧客マスタ型（APIレスポンス）───────────────────────────────────────────────

interface CorporateCustomer {
  id: string;
  corporateId: string;
  companyName: string;
  industry: string;
  capital: string;
  employees: number;
  hq: string;
  rank: "A" | "B" | "C";
  isProfessional: boolean;
  isHedgePurpose: boolean;
  derivativeExp: "ExpNone" | "ExpLow" | "ExpMedium" | "ExpHigh";
  riskTolBand: string;
  creditLineApproved: boolean;
  latestProduct: string;
  suitabilityProfile: {
    hedgePurposeVerified: boolean;
    solicitationConsentDate: string | null;
    consentStatus: "confirmed" | "pending" | "refused";
  };
  violations: number;
  status: "ok" | "warning" | "alert";
}

const DERIV_EXP_LABELS: Record<string, string> = {
  ExpNone: "経験なし",
  ExpLow:  "低（1〜3件）",
  ExpMedium: "中（4〜9件）",
  ExpHigh: "高（10件以上）",
};
const CONSENT_LABELS: Record<string, string> = {
  confirmed: "同意確認済",
  pending:   "確認待ち",
  refused:   "拒否",
};
const RISK_TOL_LABELS: Record<string, string> = {
  RiskTolNone: "許容度ゼロ",
  RiskTolLow:  "低",
  RiskTolMedium: "中",
  RiskTolHigh: "高",
};

// ── チェックシート用プロファイル ────────────────────────────────────────────────

interface CustomerProfile {
  id: string;
  name: string;
  instrument: string;
  productType: string;
  firedRules: Set<string>;
  iRuleFired: Set<string>;
  hedgePurpose: boolean;
  professionalInvestor: boolean;
  // 顧客マスタから取得した登録済みフィールド
  industry?: string;
  capital?: string;
  derivativeExp?: string;
  riskTolBand?: string;
  creditLineApproved?: boolean;
  consentStatus?: "confirmed" | "pending" | "refused";
  solicitationConsentDate?: string | null;
  hedgePurposeVerified?: boolean;
  hq?: string;
  employees?: number;
  rank?: "A" | "B" | "C";
  latestProduct?: string;
}

function deriveCustomerProfile(c: CorporateCustomer): CustomerProfile {
  const firedRules = new Set<string>();
  const iRuleFired = new Set<string>();

  // I-B1-09: 特定投資家
  if (c.isProfessional) iRuleFired.add("I-B1-09");

  // I-B1-08: ヘッジ目的確認済（実需確認 + 確認書面あり）
  if (c.isHedgePurpose && c.suitabilityProfile.hedgePurposeVerified)
    iRuleFired.add("I-B1-08");

  // I-B1-07: 勧誘受託意思なし（ヘッジ/特定投資家除外なし）
  if (
    c.suitabilityProfile.consentStatus !== "confirmed" &&
    !c.isHedgePurpose &&
    !c.isProfessional
  ) iRuleFired.add("I-B1-07");

  // V-B1-16: デリバ無経験 × 高リスクOTC（特定投資家除外なし）
  if (c.derivativeExp === "ExpNone" && !c.isProfessional)
    firedRules.add("V-B1-16");

  // V-B1-11: 再勧誘禁止違反（拒否済み顧客への再勧誘）
  if (c.suitabilityProfile.consentStatus === "refused")
    firedRules.add("V-B1-11");

  // V-B1-12: 不招請勧誘（ヘッジ/特定投資家の除外なしかつ拒否）
  if (
    c.suitabilityProfile.consentStatus === "refused" &&
    !c.isHedgePurpose &&
    !c.isProfessional
  ) firedRules.add("V-B1-12");

  const productType = c.latestProduct.includes("オプション") ? "通貨オプション"
    : c.latestProduct.includes("スワップ") ? "金利スワップ"
    : "その他デリバ";

  return {
    id: c.corporateId,
    name: c.companyName,
    instrument: c.latestProduct,
    productType,
    firedRules,
    iRuleFired,
    hedgePurpose: c.isHedgePurpose,
    professionalInvestor: c.isProfessional,
    industry: c.industry,
    capital: c.capital,
    derivativeExp: c.derivativeExp,
    riskTolBand: c.riskTolBand,
    creditLineApproved: c.creditLineApproved,
    consentStatus: c.suitabilityProfile.consentStatus,
    solicitationConsentDate: c.suitabilityProfile.solicitationConsentDate,
    hedgePurposeVerified: c.suitabilityProfile.hedgePurposeVerified,
    hq: c.hq,
    employees: c.employees,
    rank: c.rank,
    latestProduct: c.latestProduct,
  };
}

// ── チェックシート定義 ────────────────────────────────────────────────────────

type ItemStatus = "ok" | "violation" | "warning" | "manual" | "registered" | "na";

interface CheckItem {
  id: string;
  name: string;
  description: string;
  autoRules?: string[];              // V-Ruleが発火 → violation
  iRules?: string[];                 // I-Ruleが発火 → 分類適用済
  violationIfFired?: boolean;        // true=発火でNG、false=発火でOK（I-Rule用）
  inputType: "auto" | "boolean" | "text";
  required: boolean;
  currencyOptionOnly?: boolean;
  registryValue?: (c: CustomerProfile) => string | undefined; // 顧客マスタから自動入力
}

interface Section {
  id: string;
  title: string;
  color: string;
  border: string;
  bg: string;
  items: CheckItem[];
}

const SECTIONS: Section[] = [
  {
    id: "suitability",
    title: "適合性判定",
    color: "text-slate-700", border: "border-slate-300", bg: "bg-slate-50",
    items: [
      {
        id: "knowledge-eval",
        name: "知識評価",
        description: "顧客知識が商品難易度に見合うか。V-M1-09 / V-B1-14 発火で不適合判定。",
        autoRules: ["V-M1-09", "V-B1-14"],
        inputType: "auto",
        required: true,
      },
      {
        id: "exp-eval",
        name: "経験評価",
        description: "顧客経験が商品難易度に見合うか。V-B1-16 / V-M1-01 発火で不適合判定。",
        autoRules: ["V-B1-16", "V-M1-01"],
        inputType: "auto",
        required: true,
      },
      {
        id: "asset-eval",
        name: "財産状況評価",
        description: "財産状況・損失耐性の評価。V-M1-02 発火で不適合判定。",
        autoRules: ["V-M1-02"],
        inputType: "auto",
        required: true,
      },
      {
        id: "purpose-eval",
        name: "目的評価",
        description: "契約締結目的の適切性の評価。I-B1-08（ヘッジ目的）発火で目的適切と判定。",
        iRules: ["I-B1-08"],
        violationIfFired: false,
        inputType: "auto",
        required: true,
      },
      {
        id: "product-suitability",
        name: "商品適合性評価",
        description: "顧客属性と商品リスク・難易度の整合性評価。全V-Rule非発火で適合。",
        autoRules: ["V-B1-11", "V-B1-12", "V-B1-13", "V-B1-14", "V-B1-15", "V-B1-16"],
        inputType: "auto",
        required: true,
      },
    ],
  },
  {
    id: "corporate-auth",
    title: "法人属性・権限確認",
    color: "text-sky-700", border: "border-sky-300", bg: "bg-sky-50",
    items: [
      { id: "corporate-entity", name: "法人格確認済", description: "登記簿謄本等により法人格を確認済か", inputType: "boolean", required: true,
        registryValue: (c) => c.name ? "顧客登録済" : undefined },
      { id: "articles-scope", name: "定款目的範囲内確認済", description: "取引が法人目的の範囲内であるか", inputType: "boolean", required: true },
      { id: "authority", name: "権限・代表権確認済", description: "契約締結者の代表権・代理権等を確認済か", inputType: "boolean", required: true },
      { id: "board-resolution", name: "機関意思決定確認済", description: "取締役会決議・稟議等の機関決定を確認済か", inputType: "boolean", required: true },
      {
        id: "professional-investor",
        name: "特定投資家該当性",
        description: "特定投資家に該当するか。該当する場合、各種禁止行為規制の適用除外となる（金商法第45条）。",
        iRules: ["I-B1-09"],
        violationIfFired: false,
        inputType: "auto",
        required: true,
      },
    ],
  },
  {
    id: "financial-purpose",
    title: "財務属性・利用目的",
    color: "text-emerald-700", border: "border-emerald-300", bg: "bg-emerald-50",
    items: [
      { id: "capital", name: "資本金", description: "直近期の資本金", inputType: "text", required: false,
        registryValue: (c) => c.capital },
      { id: "revenue", name: "年間売上高", description: "直近期の年間売上高", inputType: "text", required: false },
      { id: "net-assets", name: "純資産額", description: "直近期の純資産額", inputType: "text", required: false },
      {
        id: "asset-check",
        name: "財産状況評価（高リスク×低資産チェック）",
        description: "低資産顧客（純資産300万円未満）への高リスク商品勧誘がないか確認。V-M1-02 が発火した場合は財産状況不適合。",
        autoRules: ["V-M1-02"],
        iRules: ["I-M1-02"],
        inputType: "auto",
        required: true,
      },
      {
        id: "hedge-purpose",
        name: "ヘッジ目的確認（不招請勧誘除外適用）",
        description: "法人顧客が事業上のリスクをヘッジする目的があるか。ヘッジ目的の場合、不招請勧誘禁止の除外が適用される（I-B1-08）。",
        iRules: ["I-B1-08"],
        violationIfFired: false,
        inputType: "auto",
        required: true,
      },
      { id: "credit-line", name: "与信枠設定状況", description: "与信枠が設定済か、申請要か等", inputType: "boolean", required: false,
        registryValue: (c) => c.creditLineApproved !== undefined ? (c.creditLineApproved ? "承認済み" : "未承認") : undefined },
      { id: "purpose", name: "利用目的", description: "借入ヘッジ、外貨建債務ヘッジ等の利用目的", inputType: "text", required: true,
        registryValue: (c) => c.hedgePurpose ? "ヘッジ目的" : undefined },
      { id: "speculation", name: "投機性確認結果", description: "実需と無関係な投機目的かの確認結果", inputType: "boolean", required: true },
    ],
  },
  {
    id: "knowledge-exp",
    title: "知識・経験・体制",
    color: "text-violet-700", border: "border-violet-300", bg: "bg-violet-50",
    items: [
      {
        id: "deriv-exp",
        name: "デリバ取引経験有無",
        description: "デリバティブ取引経験の有無。未経験 × 店頭デリバ × Grade4以上は V-B1-16 発火。",
        autoRules: ["V-B1-16", "V-M1-01"],
        iRules: ["I-B1-07", "I-M1-03"],
        inputType: "auto",
        required: true,
        registryValue: (c) => c.derivativeExp ? DERIV_EXP_LABELS[c.derivativeExp] ?? c.derivativeExp : undefined,
      },
      { id: "deriv-exp-products", name: "主な経験商品", description: "金利SW、為替予約、通貨OP等の経験商品", inputType: "text", required: false,
        registryValue: (c) => c.latestProduct },
      { id: "deriv-exp-years", name: "取引経験年数", description: "デリバ取引経験年数", inputType: "text", required: false,
        registryValue: (c) => {
          const m: Record<string, string> = { ExpNone: "0年（未経験）", ExpLow: "1〜3年程度", ExpMedium: "4〜9年程度", ExpHigh: "10年以上" };
          return c.derivativeExp ? m[c.derivativeExp] : undefined;
        }},
      { id: "recent-transactions", name: "直近取引実績概要", description: "直近3年の件数、元本等の概要", inputType: "text", required: false },
      { id: "market-knowledge", name: "相場知識評価", description: "金利・為替相場知識の評価（十分／一部／不足）", inputType: "text", required: true,
        registryValue: (c) => {
          const m: Record<string, string> = { ExpNone: "不足", ExpLow: "限定的", ExpMedium: "一部", ExpHigh: "十分" };
          if (c.professionalInvestor) return "十分（特定投資家）";
          return c.derivativeExp ? m[c.derivativeExp] : undefined;
        }},
      { id: "product-understanding", name: "商品特性理解度", description: "商品特性・損益構造・リスクの理解度", inputType: "text", required: true,
        registryValue: (c) => {
          if (c.professionalInvestor) return "高（特定投資家）";
          const m: Record<string, string> = { ExpNone: "低", ExpLow: "一部", ExpMedium: "中程度", ExpHigh: "高" };
          return c.derivativeExp ? m[c.derivativeExp] : undefined;
        }},
      { id: "risk-mgmt-dept", name: "リスク管理部門有無", description: "財務・リスク管理部門等の有無", inputType: "boolean", required: false,
        registryValue: (c) => {
          if (!c.rank) return undefined;
          if (c.rank === "A" || c.professionalInvestor) return "あり（A格）";
          if (c.rank === "B" && (c.employees ?? 0) >= 300) return "あり見込み";
          return "要確認";
        }},
      { id: "internal-rules", name: "社内規程整備有無", description: "デリバ取引に関する社内規程の有無", inputType: "boolean", required: false,
        registryValue: (c) => {
          if (!c.rank) return undefined;
          if (c.rank === "A") return "整備済（A格）";
          if (c.rank === "B") return "一部整備（B格）";
          return "要確認（C格）";
        }},
      { id: "approval-process", name: "決裁プロセス整備有無", description: "決裁権限・承認フローの有無", inputType: "boolean", required: false,
        registryValue: (c) => {
          if (!c.rank) return undefined;
          if (c.rank === "A") return "整備済（A格）";
          if (c.rank === "B") return "あり（B格）";
          return "要確認（C格）";
        }},
    ],
  },
  {
    id: "disclosure",
    title: "契約締結前交付書面・説明",
    color: "text-amber-700", border: "border-amber-300", bg: "bg-amber-50",
    items: [
      {
        id: "doc-delivered",
        name: "交付書面交付済",
        description: "契約締結前交付書面（第37条の3書面）を交付済か。未交付の場合 V-M1-08 発火。",
        autoRules: ["V-M1-08"],
        inputType: "auto",
        required: true,
      },
      { id: "doc-date", name: "交付書面交付日", description: "交付日", inputType: "text", required: false },
      {
        id: "doc-expiry",
        name: "交付書面有効期限確認済",
        description: "有効期限管理を確認済か。有効期限切れの場合 V-B1-08B 発火（B1拡張）。",
        autoRules: ["V-B1-08B"],
        inputType: "auto",
        required: true,
      },
      { id: "loss-risk-explained", name: "損失リスク説明実施", description: "損失リスクを説明済か", inputType: "boolean", required: true },
      { id: "exercise-period-explained", name: "権利行使期間説明実施（オプション）", description: "オプション等の権利行使期間を説明済か", inputType: "boolean", required: false, currencyOptionOnly: true },
      { id: "termination-explained", name: "中途解約清算説明実施", description: "中途解約・清算損益を説明済か", inputType: "boolean", required: true },
      {
        id: "simulation-explained",
        name: "シミュレーション説明実施（非線形損益）",
        description: "数値例・シナリオで非線形損益の説明を実施したか。未実施の場合 V-B1-14 発火（通貨オプション）。",
        autoRules: ["V-B1-14"],
        inputType: "auto",
        required: false,
        currencyOptionOnly: true,
      },
      {
        id: "barrier-explained",
        name: "バリア条件説明実施",
        description: "バリア付通貨オプションのノックイン/ノックアウト条件を説明したか。未説明の場合 V-B1-OPT-01 発火。",
        autoRules: ["V-B1-OPT-01"],
        inputType: "auto",
        required: false,
        currencyOptionOnly: true,
      },
      {
        id: "premium-explained",
        name: "プレミアム説明実施",
        description: "オプション料（プレミアム）の説明を実施したか。未説明の場合 V-B1-OPT-02 発火。",
        autoRules: ["V-B1-OPT-02"],
        inputType: "auto",
        required: false,
        currencyOptionOnly: true,
      },
      {
        id: "comprehension",
        name: "顧客理解確認済",
        description: "顧客が理解したことを確認済か。低知識顧客×複雑商品×未確認の場合 V-M1-09 発火。",
        autoRules: ["V-M1-09"],
        inputType: "auto",
        required: true,
      },
      { id: "materials-approved", name: "使用資料適正性", description: "承認済み資料のみを使用したか", inputType: "boolean", required: true },
    ],
  },
  {
    id: "solicitation",
    title: "勧誘規制・禁止行為",
    color: "text-red-700", border: "border-red-300", bg: "bg-red-50",
    items: [
      {
        id: "solicitation-consent",
        name: "勧誘受託意思確認済",
        description: "OTCデリバへの勧誘受託意思を確認済か。未確認かつ法人ヘッジ/特定投資家除外非該当の場合 I-B1-07 発火。",
        iRules: ["I-B1-07"],
        violationIfFired: true,
        inputType: "auto",
        required: true,
        registryValue: (c) => c.consentStatus ? CONSENT_LABELS[c.consentStatus] ?? c.consentStatus : undefined,
      },
      {
        id: "re-solicitation",
        name: "再勧誘禁止違反有無",
        description: "顧客が拒絶した後に再度勧誘していないか。拒絶後再勧誘の場合 V-B1-11 発火（金商法第38条の2第2号）。",
        autoRules: ["V-B1-11"],
        inputType: "auto",
        required: true,
      },
      {
        id: "unsolicited",
        name: "不招請勧誘非該当確認",
        description: "顧客の求めによらない勧誘（不招請勧誘）に該当しないか。ヘッジ目的・特定投資家でない場合は V-B1-12 発火（金商法第38条の2第1号）。",
        autoRules: ["V-B1-12"],
        inputType: "auto",
        required: true,
      },
      {
        id: "assertive-judgment",
        name: "断定的判断提供有無",
        description: "将来の利益について断定的判断を提供していないか。提供した場合 V-B1-13 発火（Critical・即時エスカレーション）。",
        autoRules: ["V-B1-13"],
        inputType: "auto",
        required: true,
      },
      {
        id: "false-explanation",
        name: "虚偽説明・不告知有無",
        description: "虚偽説明・重要事項不告知がないか（金商法第38条第1号）",
        inputType: "boolean",
        required: true,
      },
      {
        id: "loss-compensation",
        name: "損失補填・特別利益提供禁止",
        description: "損失補填または特別利益提供の約束をしていないか。約束した場合 V-B1-15 発火（Critical・即時エスカレーション）。",
        autoRules: ["V-B1-15"],
        inputType: "auto",
        required: true,
      },
      {
        id: "actual-hedge-need",
        name: "実需確認（通貨オプション）",
        description: "通貨オプション勧誘時に実需（ヘッジ対象の外貨取引等）が存在するか。実需なし×特定投資家非該当の場合 V-B1-OPT-03 発火。",
        autoRules: ["V-B1-OPT-03"],
        inputType: "auto",
        required: false,
        currencyOptionOnly: true,
      },
    ],
  },
];

// ── ステータス計算 ─────────────────────────────────────────────────────────────

function computeItemStatus(item: CheckItem, customer: CustomerProfile): ItemStatus {
  // SWRL自動判定（autoまたはiRulesがある場合はSWRL優先）
  if (item.inputType === "auto" || item.autoRules?.length || item.iRules?.length) {
    const vFired = (item.autoRules ?? []).some((r) => customer.firedRules.has(r));
    if (vFired) return "violation";

    if (item.iRules && item.iRules.length > 0) {
      const iFired = item.iRules.some((r) => customer.iRuleFired.has(r));
      if (iFired) return item.violationIfFired === false ? "ok" : "violation";
      if (item.violationIfFired === true) return "ok";
      if (item.violationIfFired === false) return "warning";
    }

    if (item.inputType === "auto") return "ok";
  }

  // 顧客マスタから自動入力できる場合は「登録済」
  if (item.registryValue) {
    const val = item.registryValue(customer);
    if (val !== undefined) return "registered";
  }

  return "manual";
}

function overallJudgment(customer: CustomerProfile): { label: string; color: string; bg: string; desc: string } {
  const critical = ["V-B1-13", "V-B1-15"].some((r) => customer.firedRules.has(r));
  const high = ["V-B1-11", "V-B1-12", "V-B1-16", "V-M1-01", "V-M1-02", "V-B1-08B", "V-M1-08"].some((r) => customer.firedRules.has(r));
  if (critical) return { label: "不適合（即時エスカレーション）", color: "text-red-700", bg: "bg-red-50 border-red-300", desc: "Critical 違反が検知されました。即時にコンプライアンス部へエスカレーションし、取引を停止してください。" };
  if (high)    return { label: "不適合", color: "text-orange-700", bg: "bg-orange-50 border-orange-300", desc: "High 違反が検知されました。是正措置を完了するまで取引は行えません。" };
  if (customer.iRuleFired.size > 0) return { label: "条件付き適合", color: "text-amber-700", bg: "bg-amber-50 border-amber-300", desc: "適合性の条件が確認されました。取引上限・定期モニタリング等の追加条件を設定のうえ取引可。" };
  return { label: "適合", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-300", desc: "全SWRL評価ルールにおいて違反は検知されませんでした。取引可能です。" };
}

// ── UI部品 ────────────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  ok:         { icon: CheckCircle2, cls: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200", label: "適合" },
  violation:  { icon: XCircle,      cls: "text-red-600",     bg: "bg-red-50 border-red-200",         label: "違反検知" },
  warning:    { icon: AlertTriangle,cls: "text-amber-600",   bg: "bg-amber-50 border-amber-200",     label: "要確認" },
  manual:     { icon: Info,         cls: "text-slate-400",   bg: "bg-slate-50 border-slate-200",     label: "手入力" },
  registered: { icon: Database,     cls: "text-violet-600",  bg: "bg-violet-50 border-violet-200",   label: "登録済" },
  na:         { icon: Info,         cls: "text-slate-300",   bg: "bg-slate-50 border-slate-100",     label: "N/A" },
};

function StatusBadge({ status }: { status: ItemStatus }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span className={cn("flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border flex-shrink-0", cfg.cls, cfg.bg)}>
      <Icon className="w-3 h-3" />{cfg.label}
    </span>
  );
}

function RuleBadge({ id }: { id: string }) {
  const isV = id.startsWith("V-");
  return (
    <span className={cn(
      "text-[9px] font-bold font-mono px-1.5 py-0.5 rounded border",
      isV ? "bg-red-50 text-red-700 border-red-200" : "bg-teal-50 text-teal-700 border-teal-200"
    )}>
      {id}
    </span>
  );
}

// テーブル列定義: 必/任 | チェック項目 | 確認内容 | 入力値 | 根拠ルール | 判定
const COL = "grid-cols-[14px_160px_1fr_96px_108px_60px]";

function TableHeader() {
  return (
    <div className={cn("grid gap-0 border-b border-slate-200 bg-slate-50", COL)}>
      <div className="px-2 py-1" />
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">チェック項目</div>
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">確認内容</div>
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">入力値</div>
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide">根拠ルール</div>
      <div className="px-2 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wide text-center">判定</div>
    </div>
  );
}

function CheckItemRow({ item, customer }: { item: CheckItem; customer: CustomerProfile }) {
  const status = computeItemStatus(item, customer);
  const regVal = item.registryValue?.(customer);
  const allVRules = item.autoRules ?? [];
  const allIRules = item.iRules ?? [];

  return (
    <div className={cn(
      "grid gap-0 border-b border-slate-100 last:border-0 transition-colors items-center",
      COL,
      status === "violation"  ? "bg-red-50/50"    :
      status === "registered" ? "bg-violet-50/20" :
      "hover:bg-slate-50/50"
    )}>
      {/* 必/任 */}
      <div className="px-1 py-1 flex items-center justify-center">
        {item.required
          ? <span className="text-[8.5px] text-red-400 font-bold leading-none">必</span>
          : <span className="text-[8.5px] text-slate-200 leading-none">任</span>}
      </div>

      {/* チェック項目 */}
      <div className="px-2 py-1 flex items-center gap-1 min-w-0">
        <span className="text-[11.5px] font-semibold text-slate-800 leading-tight truncate">{item.name}</span>
        {item.currencyOptionOnly && (
          <span className="flex-shrink-0 text-[8px] bg-blue-50 text-blue-600 border border-blue-200 px-1 rounded font-semibold">通貨OP</span>
        )}
      </div>

      {/* 確認内容 */}
      <div className="px-2 py-1 min-w-0">
        <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">{item.description}</p>
      </div>

      {/* 入力値 */}
      <div className="px-2 py-1 min-w-0">
        {regVal ? (
          <span className="text-[10px] font-semibold text-violet-700 bg-violet-50 border border-violet-200 rounded px-1.5 py-0.5 inline-flex items-center gap-1">
            <Database className="w-2.5 h-2.5 flex-shrink-0" />{regVal}
          </span>
        ) : status === "manual" ? (
          <span className="text-[10px] text-slate-300 italic">手入力</span>
        ) : (
          <span className="text-[10px] text-slate-300">—</span>
        )}
      </div>

      {/* 根拠ルール */}
      <div className="px-2 py-1 flex flex-wrap gap-1 items-center">
        {allVRules.map((r) => <RuleBadge key={r} id={r} />)}
        {allIRules.map((r) => <RuleBadge key={r} id={r} />)}
        {allVRules.length === 0 && allIRules.length === 0 && (
          <span className="text-[9px] text-slate-200">—</span>
        )}
      </div>

      {/* 判定 */}
      <div className="px-1 py-1 flex items-center justify-center">
        <StatusBadge status={status} />
      </div>
    </div>
  );
}

// ── 法人属性・権限確認サマリー（適合性判定セクション内埋め込み）─────────────────

type SummaryRow = {
  required: boolean;
  name: string;
  description: string;
  regValue?: string;
  rules?: string[];
  status: ItemStatus;
};

function CorporateAuthSummaryRow({ row }: { row: SummaryRow }) {
  return (
    <div className={cn(
      "grid gap-0 border-b border-slate-100 last:border-0 items-center transition-colors",
      COL,
      row.status === "violation" ? "bg-red-50/50" :
      row.status === "registered" ? "bg-violet-50/20" :
      "hover:bg-slate-50/50",
    )}>
      <div className="px-1 py-1 flex items-center justify-center">
        {row.required
          ? <span className="text-[8.5px] text-red-400 font-bold leading-none">必</span>
          : <span className="text-[8.5px] text-slate-200 leading-none">任</span>}
      </div>
      <div className="px-2 py-1 flex items-center gap-1 min-w-0">
        <span className="text-[11.5px] font-semibold text-slate-800 leading-tight truncate">{row.name}</span>
      </div>
      <div className="px-2 py-1 min-w-0">
        <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">{row.description}</p>
      </div>
      <div className="px-2 py-1 min-w-0">
        {row.regValue ? (
          <span className="text-[10px] font-semibold text-violet-700 bg-violet-50 border border-violet-200 rounded px-1.5 py-0.5 inline-flex items-center gap-1">
            <Database className="w-2.5 h-2.5 flex-shrink-0" />{row.regValue}
          </span>
        ) : (
          <span className="text-[10px] text-slate-300">—</span>
        )}
      </div>
      <div className="px-2 py-1 flex flex-wrap gap-1 items-center">
        {row.rules?.map((r) => <RuleBadge key={r} id={r} />) ?? (
          <span className="text-[9px] text-slate-200">—</span>
        )}
      </div>
      <div className="px-1 py-1 flex items-center justify-center">
        <StatusBadge status={row.status} />
      </div>
    </div>
  );
}

function CorporateAuthSummary({ customer }: { customer: CustomerProfile }) {
  const rows: SummaryRow[] = [
    {
      required: true,
      name: "法人格確認済",
      description: "登記簿謄本等により法人格を確認済か",
      regValue: customer.name ? "顧客登録済" : undefined,
      status: customer.name ? "registered" : "manual",
    },
    {
      required: true,
      name: "権限・代表権確認済",
      description: "契約締結者の代表権・代理権等を確認済か",
      status: "manual",
    },
    {
      required: true,
      name: "機関意思決定確認済",
      description: "取締役会決議・稟議等の機関決定を確認済か",
      status: "manual",
    },
    {
      required: true,
      name: "特定投資家該当性",
      description: "特定投資家に該当するか。該当する場合、各種禁止行為規制の適用除外となる（金商法第45条）。",
      regValue: customer.professionalInvestor ? "該当" : "非該当",
      rules: customer.iRuleFired.has("I-B1-09") ? ["I-B1-09"] : undefined,
      status: customer.professionalInvestor ? "ok" : "na",
    },
    {
      required: false,
      name: "取引ランク",
      description: "社内リスク格付（A=優良・B=標準・C=要注意）",
      regValue: customer.rank ?? undefined,
      status: customer.rank === "A" ? "ok" : customer.rank === "C" ? "warning" : "na",
    },
    {
      required: false,
      name: "与信枠設定状況",
      description: "与信枠が設定済か、申請要か等",
      regValue: customer.creditLineApproved !== undefined
        ? (customer.creditLineApproved ? "承認済み" : "未承認") : undefined,
      status: customer.creditLineApproved === true ? "ok"
        : customer.creditLineApproved === false ? "violation" : "manual",
    },
    {
      required: true,
      name: "勧誘同意",
      description: "勧誘受諾の意思確認状況（確認済・確認待ち・拒否）",
      regValue: customer.consentStatus
        ? CONSENT_LABELS[customer.consentStatus] ?? customer.consentStatus : undefined,
      rules: customer.iRuleFired.has("I-B1-07") ? ["I-B1-07"] : undefined,
      status: customer.consentStatus === "confirmed" ? "ok"
        : customer.consentStatus === "refused" ? "violation" : "warning",
    },
    {
      required: false,
      name: "従業員数",
      description: "組織規模の参考指標（リスク管理体制評価に利用）",
      regValue: customer.employees !== undefined
        ? `${customer.employees.toLocaleString()}名` : undefined,
      status: "na",
    },
  ];

  return (
    <div className="border-b border-sky-200">
      <div className={cn("grid gap-0 bg-sky-50/80 border-b border-sky-200", COL)}>
        <div className="px-1 py-1" />
        <div className="px-2 py-1 text-[9px] font-bold text-sky-600 uppercase tracking-wide col-span-5">
          法人属性・権限確認サマリー
        </div>
      </div>
      {rows.map((row) => <CorporateAuthSummaryRow key={row.name} row={row} />)}
    </div>
  );
}

function SectionCard({
  section,
  customer,
  defaultOpen,
}: {
  section: Section;
  customer: CustomerProfile;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  const violations = section.items.filter(
    (it) => computeItemStatus(it, customer) === "violation"
  ).length;
  const registered = section.items.filter(
    (it) => computeItemStatus(it, customer) === "registered"
  ).length;

  const isSuitability = section.id === "suitability";

  return (
    <Card className={cn("overflow-hidden shadow-sm", isSuitability && "border-2 border-red-500 shadow-red-100")}>
      <CardHeader className="p-0">
        <button
          className={cn("w-full flex items-center gap-2 px-3 py-1.5 text-left hover:opacity-90 transition-opacity", section.bg)}
          onClick={() => setOpen(!open)}
        >
          {open ? <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />}
          <span className={cn("text-[12px] font-bold", section.color)}>{section.title}</span>
          <span className="text-[10px] text-slate-400">（{section.items.length} 項目）</span>
          {violations > 0 && (
            <span className="text-[9px] font-bold text-red-600 bg-red-100 border border-red-200 px-1.5 py-0 rounded">
              {violations} 件違反
            </span>
          )}
          {registered > 0 && (
            <span className="text-[9px] font-semibold text-violet-600 bg-violet-50 border border-violet-200 px-1.5 py-0 rounded flex items-center gap-0.5">
              <Database className="w-2.5 h-2.5" />{registered} 件登録済
            </span>
          )}
        </button>
      </CardHeader>
      {open && (
        <CardContent className="p-0">
          {isSuitability && <CorporateAuthSummary customer={customer} />}
          <TableHeader />
          {section.items.map((item) => (
            <CheckItemRow key={item.id} item={item} customer={customer} />
          ))}
        </CardContent>
      )}
    </Card>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function B1CheckSheet() {
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [customerId, setCustomerId] = useState<string>("");
  const [apiLoading, setApiLoading] = useState(true);
  const [apiSource, setApiSource] = useState<"neo4j" | "memory" | null>(null);

  useEffect(() => {
    fetch("/api/b1/customers")
      .then((r) => r.json() as Promise<{ data: CorporateCustomer[]; source: "neo4j" | "memory" }>)
      .then((json) => {
        const profiles = json.data.map(deriveCustomerProfile);
        setCustomers(profiles);
        if (profiles.length > 0) setCustomerId(profiles[0].id);
        setApiSource(json.source);
      })
      .catch(() => {
        // フォールバック：スタティックデータ
        const fallback: CustomerProfile[] = [
          { id: "CC-B1-001", name: "株式会社東洋貿易", instrument: "USD/JPY 通貨オプション（バリア付）", productType: "通貨オプション", firedRules: new Set(["V-B1-13"]), iRuleFired: new Set(["I-B1-08"]), hedgePurpose: true, professionalInvestor: false, capital: "—", creditLineApproved: true, consentStatus: "confirmed" },
          { id: "CC-B1-008", name: "山田機工株式会社", instrument: "円金利スワップ 5年", productType: "金利スワップ", firedRules: new Set(), iRuleFired: new Set(["I-B1-08", "I-B1-09"]), hedgePurpose: true, professionalInvestor: true, consentStatus: "confirmed" },
          { id: "CC-B1-007", name: "東海物産株式会社", instrument: "USD/JPY 通貨オプション Grade5", productType: "通貨オプション", firedRules: new Set(["V-B1-11", "V-B1-12", "V-B1-16"]), iRuleFired: new Set(), hedgePurpose: false, professionalInvestor: false, derivativeExp: "ExpNone", consentStatus: "refused" },
        ];
        setCustomers(fallback);
        setCustomerId(fallback[0].id);
      })
      .finally(() => setApiLoading(false));
  }, []);

  const customer = useMemo(
    () => customers.find((c) => c.id === customerId) ?? customers[0],
    [customers, customerId]
  );

  const judgment = useMemo(() => customer ? overallJudgment(customer) : null, [customer]);

  const totalViolations = useMemo(() => {
    if (!customer) return 0;
    let v = 0;
    for (const section of SECTIONS) {
      for (const item of section.items) {
        if (computeItemStatus(item, customer) === "violation") v++;
      }
    }
    return v;
  }, [customer]);

  const totalFiredVRules = customer?.firedRules.size ?? 0;
  const totalFiredIRules = customer?.iRuleFired.size ?? 0;

  const registeredCount = useMemo(() => {
    if (!customer) return 0;
    let n = 0;
    for (const section of SECTIONS)
      for (const item of section.items)
        if (computeItemStatus(item, customer) === "registered") n++;
    return n;
  }, [customer]);

  if (apiLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span className="text-sm">顧客マスタ取得中…</span>
      </div>
    );
  }

  if (!customer || !judgment) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      {/* ヘッダー */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Shield className="w-7 h-7 text-primary" />
              適合性チェックシート（B1）
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">FIEA 金商法</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            店頭デリバティブ取引に係る法人顧客適合性評価 — SWRL推論エンジンによる自動判定
          </p>
        </div>
        <div className="flex items-center gap-2">
          {apiSource && (
            <span className={cn(
              "flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full border",
              apiSource === "neo4j" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"
            )}>
              <Database className="w-3 h-3" />
              {apiSource === "neo4j" ? "Neo4j" : "In-Memory"}
            </span>
          )}
          <Button variant="outline" size="sm" className="text-xs">
            <FileDown className="w-3.5 h-3.5 mr-1" />PDF出力
          </Button>
        </div>
      </div>

      {/* 顧客セレクタ */}
      <Card className="bg-white shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex-shrink-0">
              <Building2 className="w-3.5 h-3.5" />評価対象顧客
            </div>
            <div className="flex gap-2 flex-wrap">
              {customers.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCustomerId(c.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-all",
                    c.id === customerId
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                  )}
                >
                  <User className="w-3 h-3" />
                  <span>{c.name}</span>
                  <span className="font-mono text-[10px] opacity-70">{c.id}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 選択顧客情報 */}
          <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">商品名</div>
              <div className="font-medium text-slate-700">{customer.instrument}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">商品類型</div>
              <div className="font-medium text-slate-700">{customer.productType}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">V-Rule 発火</div>
              <div className={cn("font-bold", totalFiredVRules > 0 ? "text-red-600" : "text-emerald-600")}>
                {totalFiredVRules} 件
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">I-Rule 適用</div>
              <div className="font-bold text-teal-600">{totalFiredIRules} 件</div>
            </div>
          </div>
          {registeredCount > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[10px] text-violet-600">
              <Database className="w-3 h-3" />
              <span>顧客マスタから <strong>{registeredCount} 項目</strong> を自動入力済み（手入力不要）</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SWRL評価サマリー */}
      <div className="grid grid-cols-3 gap-3">
        <div className={cn("border-2 rounded-lg px-4 py-3 space-y-1", judgment.bg)}>
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">総合判定</div>
          <div className={cn("text-[14px] font-extrabold", judgment.color)}>{judgment.label}</div>
          <div className="text-[10px] text-slate-500 leading-snug">{judgment.desc}</div>
        </div>
        <div className="border rounded-lg px-4 py-3 space-y-1 bg-white">
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">発火 V-Rules</div>
          <div className={cn("text-2xl font-bold", totalFiredVRules > 0 ? "text-red-600" : "text-emerald-600")}>{totalFiredVRules}</div>
          <div className="flex flex-wrap gap-1 mt-1">
            {[...customer.firedRules].map((r) => <RuleBadge key={r} id={r} />)}
            {totalFiredVRules === 0 && <span className="text-[10px] text-slate-400">なし（全条件クリア）</span>}
          </div>
        </div>
        <div className="border rounded-lg px-4 py-3 space-y-1 bg-white">
          <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">適用 I-Rules</div>
          <div className="text-2xl font-bold text-teal-600">{totalFiredIRules}</div>
          <div className="flex flex-wrap gap-1 mt-1">
            {[...customer.iRuleFired].map((r) => <RuleBadge key={r} id={r} />)}
            {totalFiredIRules === 0 && <span className="text-[10px] text-slate-400">分類なし</span>}
          </div>
        </div>
      </div>

      {/* 凡例 */}
      <div className="flex items-center gap-4 flex-wrap text-[10px] text-slate-500">
        <span className="font-semibold">凡例：</span>
        {(Object.entries(STATUS_CONFIG) as [ItemStatus, typeof STATUS_CONFIG[ItemStatus]][]).map(([k, v]) => {
          const Icon = v.icon;
          return (
            <span key={k} className="flex items-center gap-1">
              <Icon className={cn("w-3 h-3", v.cls)} />{v.label}
            </span>
          );
        })}
        <span className="ml-2 flex items-center gap-1">
          <span className="text-[9px] bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.5 rounded font-bold font-mono">V-XXX</span>違反検出ルール
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[9px] bg-teal-50 text-teal-700 border border-teal-200 px-1.5 py-0.5 rounded font-bold font-mono">I-XXX</span>中間推論ルール
        </span>
        <span className="flex items-center gap-1">
          <span className="text-[9px] bg-blue-50 text-blue-600 border border-blue-200 px-1.5 py-0.5 rounded font-semibold">通貨OP</span>通貨オプション専用
        </span>
      </div>

      {/* チェックシート本体 */}
      <div className="space-y-3">
        {SECTIONS.map((section, i) => (
          <SectionCard
            key={section.id}
            section={section}
            customer={customer}
            defaultOpen={i < 2 || section.items.some((it) => computeItemStatus(it, customer) === "violation")}
          />
        ))}
      </div>

      {/* 発火ルール詳細 */}
      {totalFiredVRules > 0 && (
        <Card className="border-red-200 bg-red-50/40 shadow-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-red-500" />
              <span className="text-sm font-bold text-red-700">SWRLエンジン 発火ルール詳細</span>
              <Badge variant="outline" className="text-[10px] bg-red-50 text-red-600 border-red-200 ml-auto">
                {totalFiredVRules} V-Rule 発火
              </Badge>
            </div>
            {[...customer.firedRules].map((ruleId) => {
              const RULE_DESC: Record<string, { name: string; basis: string; sev: string }> = {
                "V-B1-11": { name: "再勧誘禁止違反", basis: "金商法第38条の2第2号", sev: "High" },
                "V-B1-12": { name: "不招請勧誘", basis: "金商法第38条の2第1号", sev: "High" },
                "V-B1-13": { name: "断定的判断提供禁止違反", basis: "金商法第38条第2号", sev: "Critical" },
                "V-B1-14": { name: "通貨オプション非線形損益未説明", basis: "金商法第37条の3+第40条の2", sev: "High" },
                "V-B1-15": { name: "損失補填・特別利益提供禁止違反", basis: "金商法第39条", sev: "Critical" },
                "V-B1-16": { name: "デリバティブ無経験×高リスクOTC", basis: "金商法第40条", sev: "High" },
                "V-B1-08B": { name: "書面有効期限切れ", basis: "金商法第37条の3", sev: "High" },
                "V-B1-OPT-01": { name: "バリア条件説明不足", basis: "金商法第37条の3+第40条の2", sev: "High" },
                "V-B1-OPT-02": { name: "プレミアム説明不足", basis: "金商法第37条の3", sev: "Medium" },
                "V-B1-OPT-03": { name: "実需なし通貨オプション勧誘", basis: "金商法第40条", sev: "High" },
                "V-M1-01": { name: "経験不整合", basis: "金商法第40条", sev: "High" },
                "V-M1-02": { name: "高リスク×低資産", basis: "金商法第40条", sev: "High" },
                "V-M1-08": { name: "書面未交付", basis: "金商法第37条の3", sev: "High" },
                "V-M1-09": { name: "説明不足（低知識×複雑）", basis: "金商法第40条の2+内閣府令117条", sev: "Medium" },
              };
              const SEV_CLS: Record<string, string> = {
                Critical: "text-red-600 bg-red-100 border-red-300",
                High:     "text-orange-600 bg-orange-100 border-orange-300",
                Medium:   "text-amber-600 bg-amber-100 border-amber-300",
              };
              const info = RULE_DESC[ruleId];
              if (!info) return null;
              return (
                <div key={ruleId} className="flex items-start gap-3 bg-white border border-red-200 rounded-lg px-3 py-2.5">
                  <span className="font-mono text-xs font-black text-red-700 min-w-[90px]">{ruleId}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-700">{info.name}</div>
                    <div className="text-[10px] text-slate-500">{info.basis}</div>
                  </div>
                  <span className={cn("text-[9px] font-bold px-2 py-0.5 rounded border", SEV_CLS[info.sev])}>
                    {info.sev}
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <p className="text-[10px] text-slate-400 text-right">
        FIEA準拠 — チェックシート記録は5年間保存義務。SWRL評価結果は推論エンジンによる自動判定。
      </p>
    </div>
  );
}

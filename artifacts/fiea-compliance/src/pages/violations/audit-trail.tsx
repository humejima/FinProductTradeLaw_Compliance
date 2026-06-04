import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ScrollText, Search, Download, User, Zap,
  ChevronRight, CheckCircle2, XCircle, AlertTriangle,
  Info, ExternalLink, Cpu,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── 型定義 ────────────────────────────────────────────────────────────────────

interface SwrlCondition {
  swrl: string;
  japanese: string;
  status: "OK" | "NG" | "SKIP";
  value?: string;
}

interface EvaluatedRule {
  ruleId: string;
  ruleName: string;
  ruleType: "V-Rule" | "I-Rule";
  fired: boolean;
  conditions: SwrlCondition[];
  head?: { swrl: string; japanese: string }[];
  skipReason?: string;
}

interface AuditDetail {
  context: {
    customer?: string;
    solicitation?: string;
    instrument?: string;
    note?: string;
  };
  evaluatedRules: EvaluatedRule[];
}

interface TrailEvent {
  id: string;
  time: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
  category: string;
  auditDetail?: AuditDetail;
}

// ── 評価データ ────────────────────────────────────────────────────────────────

const TRAIL_EVENTS: TrailEvent[] = [
  {
    id: "E-001",
    time: "2026-06-02 15:12",
    actor: "山田 太郎",
    action: "violation_resolved",
    target: "VIO-2026-001",
    detail: "是正完了として解決",
    category: "是正",
    auditDetail: {
      context: {
        customer: "鈴木 美代 (C-00003, 78歳)",
        solicitation: "SOL-20260325-001",
        instrument: "為替オプション",
        note: "高齢顧客保護プロトコルに基づき是正完了。以下は元の違反検知評価。",
      },
      evaluatedRules: [
        {
          ruleId: "V-M1-04",
          ruleName: "高齢者への複雑商品勧誘（内閣府令117条）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:ElderlyCustomerAccountHolder(?c)", japanese: "顧客が高齢口座保有者（75歳以上）である", status: "OK", value: "鈴木 美代 (78歳) → 高齢口座保有者" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "顧客に勧誘記録が紐付いている", status: "OK", value: "SOL-20260325-001 が存在" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "勧誘記録が金融商品を対象としている", status: "OK", value: "為替オプションへの勧誘" },
            { swrl: "fsa:ComplexFinancialInstrument(?p)", japanese: "対象商品が複合金融商品クラスに属する", status: "OK", value: "為替オプション → ComplexFinancialInstrument に該当" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?s)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?s, "V04-ELDERLY-COMPLEX-INSTRUMENT")', japanese: "違反コード V04-ELDERLY-COMPLEX-INSTRUMENT を付与" },
            { swrl: "fsa:violationSeverity(?s, :SeverityHigh)", japanese: "重要度「高」を設定" },
            { swrl: "fsa:requiredAction(?s, :ActionRequireElderlyProtocolCheck)", japanese: "高齢者特別プロトコル確認を要求" },
          ],
        },
        {
          ruleId: "V-M1-05",
          ruleName: "高齢×低資産への最高リスク勧誘（複合）",
          ruleType: "V-Rule",
          fired: false,
          conditions: [
            { swrl: "fsa:ElderlyCustomerAccountHolder(?c)", japanese: "顧客が高齢口座保有者（75歳以上）である", status: "OK", value: "鈴木 美代 → 高齢口座保有者" },
            { swrl: "fsa:LowAssetAccountHolder(?c)", japanese: "金融資産が300万円未満（低資産口座保有者）", status: "NG", value: "金融資産 820万円 → LowAssetAccountHolder に非該当" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録の存在", status: "SKIP" },
            { swrl: "fsa:UltraHighRiskInstrument(?p)", japanese: "対象商品が超高リスク商品", status: "SKIP" },
          ],
          skipReason: "fsa:LowAssetAccountHolder の条件不成立により評価中断",
        },
      ],
    },
  },
  {
    id: "E-002",
    time: "2026-06-02 14:55",
    actor: "推論エンジン",
    action: "violation_detected",
    target: "VIO-2026-002",
    detail: "V-04 発火: 高齢顧客追加説明義務違反",
    category: "検知",
    auditDetail: {
      context: {
        customer: "田中 義雄 (C-00001, 80歳)",
        solicitation: "SOL-20260310-001",
        instrument: "日経225先物",
        note: "SWRL推論エンジンがリアルタイム評価を実行。16ルールを順次評価。",
      },
      evaluatedRules: [
        {
          ruleId: "V-M1-04",
          ruleName: "高齢者への複雑商品勧誘（内閣府令117条）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:ElderlyCustomerAccountHolder(?c)", japanese: "顧客が高齢口座保有者（75歳以上）である", status: "OK", value: "田中 義雄 (80歳) → I-01 推論済み" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "顧客に勧誘記録が紐付いている", status: "OK", value: "SOL-20260310-001 が存在" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "勧誘記録が金融商品を対象としている", status: "OK", value: "日経225先物 (INS-001) への勧誘" },
            { swrl: "fsa:ComplexFinancialInstrument(?p)", japanese: "対象商品が複合金融商品クラスに属する", status: "OK", value: "日経225先物 → DerivativeInstrument → ComplexFinancialInstrument" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?s)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?s, "V04-ELDERLY-COMPLEX-INSTRUMENT")', japanese: "違反コード V04-ELDERLY-COMPLEX-INSTRUMENT を付与" },
            { swrl: "fsa:violationSeverity(?s, :SeverityHigh)", japanese: "重要度「高」を設定" },
            { swrl: "fsa:requiredAction(?s, :ActionRequireElderlyProtocolCheck)", japanese: "高齢者特別プロトコル確認アクションを要求" },
          ],
        },
        {
          ruleId: "V-M1-01",
          ruleName: "未経験者への最高リスク商品勧誘",
          ruleType: "V-Rule",
          fired: false,
          conditions: [
            { swrl: "fibo-fbc-pas-caa:CustomerAccountHolder(?c)", japanese: "顧客が口座保有者クラスのインスタンス", status: "OK", value: "田中 義雄 → CustomerAccountHolder" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録が存在する", status: "OK", value: "SOL-20260310-001" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "商品への勧誘が行われた", status: "OK", value: "日経225先物" },
            { swrl: "fsa:LowDerivativeExperienceAccountHolder(?c)", japanese: "デリバティブ取引経験が低い口座保有者", status: "NG", value: "田中 義雄 → derivativeExperience=Experienced (I-03 非発火)" },
            { swrl: "fsa:UltraHighRiskInstrument(?p)", japanese: "対象商品が超高リスク商品（Grade5）", status: "SKIP" },
          ],
          skipReason: "fsa:LowDerivativeExperienceAccountHolder の条件不成立により評価中断",
        },
        {
          ruleId: "V-M1-05",
          ruleName: "高齢×低資産への最高リスク勧誘（複合）",
          ruleType: "V-Rule",
          fired: false,
          conditions: [
            { swrl: "fsa:ElderlyCustomerAccountHolder(?c)", japanese: "顧客が高齢口座保有者（75歳以上）", status: "OK", value: "田中 義雄 (80歳)" },
            { swrl: "fsa:LowAssetAccountHolder(?c)", japanese: "金融資産が300万円未満（低資産）", status: "NG", value: "金融資産 2,500万円 → LowAssetAccountHolder に非該当" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録の存在", status: "SKIP" },
            { swrl: "fsa:UltraHighRiskInstrument(?p)", japanese: "超高リスク商品への勧誘", status: "SKIP" },
          ],
          skipReason: "fsa:LowAssetAccountHolder の条件不成立により評価中断",
        },
      ],
    },
  },
  {
    id: "E-003",
    time: "2026-06-02 14:40",
    actor: "佐藤 花子",
    action: "exception_approved",
    target: "EXC-2026-003",
    detail: "例外申請を承認（理由: 特別顧客承認済み）",
    category: "承認",
    auditDetail: {
      context: {
        note: "例外承認イベント。SWRL違反が検知されたが、コンプライアンス委員会の審査により例外として承認。",
      },
      evaluatedRules: [
        {
          ruleId: "V-M1-06",
          ruleName: "リスク許容度超過商品の勧誘",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fibo-fbc-pas-caa:CustomerAccountHolder(?c)", japanese: "顧客が口座保有者", status: "OK", value: "顧客 C-00005" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録が存在する", status: "OK", value: "SOL-20260315-001" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "商品への勧誘が行われた", status: "OK", value: "高配当社債" },
            { swrl: "fsa:riskTolerance(?c, ?rt)", japanese: "顧客のリスク許容度が設定されている", status: "OK", value: "riskTolerance = Conservative" },
            { swrl: "fsa:riskLevel(?p, ?rl)", japanese: "商品のリスクレベルが設定されている", status: "OK", value: "riskLevel = High" },
            { swrl: "fsa:exceeds(?rl, ?rt)", japanese: "商品リスクが顧客許容度を超過している", status: "OK", value: "High > Conservative → 超過確定" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?s)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?s, "V06-RISK-TOL-EXCEEDED")', japanese: "違反コード V06-RISK-TOL-EXCEEDED を付与" },
            { swrl: "fsa:violationSeverity(?s, :SeverityMedium)", japanese: "重要度「中」を設定" },
          ],
        },
      ],
    },
  },
  {
    id: "E-004",
    time: "2026-06-02 14:30",
    actor: "推論エンジン",
    action: "violation_detected",
    target: "VIO-2026-003",
    detail: "V-09 発火: 低知識顧客×複雑商品説明不足",
    category: "検知",
    auditDetail: {
      context: {
        customer: "度辺 智子 (C-00006, KnowledgeLow)",
        solicitation: "SOL-20260320-001",
        instrument: "ビットコイン現物ETF",
        note: "知識水準「低」の顧客に複合商品を勧誘した際に標準説明のみで完了。拡充説明義務違反。",
      },
      evaluatedRules: [
        {
          ruleId: "V-M2-02",
          ruleName: "低知識顧客×複雑商品への不十分な説明",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fibo-fbc-pas-caa:CustomerAccountHolder(?c)", japanese: "顧客が口座保有者クラスのインスタンス", status: "OK", value: "度辺 智子 → CustomerAccountHolder" },
            { swrl: "fsa:knowledgeLevel(?c, :KnowledgeLow)", japanese: "顧客の知識水準が「低（KnowledgeLow）」である", status: "OK", value: "knowledgeLevel = KnowledgeLow（投資経験なし）" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "顧客に勧誘記録が紐付いている", status: "OK", value: "SOL-20260320-001 が存在" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "勧誘記録が金融商品を対象としている", status: "OK", value: "ビットコイン現物ETF (INS-006)" },
            { swrl: "fsa:ComplexFinancialInstrument(?p)", japanese: "対象商品が複合金融商品クラスに属する", status: "OK", value: "ビットコイン現物ETF → CryptoAssetInstrument → ComplexFinancialInstrument" },
            { swrl: "fsa:hasExplanationRecord(?s, ?e)", japanese: "勧誘に対して説明記録が存在する", status: "OK", value: "EXP-20260320-001 が存在" },
            { swrl: "fsa:explanationLevel(?e, :ExplanationStandard)", japanese: "説明レベルが「標準（ExplanationStandard）」のみ", status: "OK", value: "explanationLevel = ExplanationStandard（拡充説明なし）→ 不十分と判定" },
          ],
          head: [
            { swrl: "fsa:EnhancedExplanationRequired(?s)", japanese: "拡充説明必要フラグを対象勧誘に付与" },
            { swrl: 'fsa:violationCode(?s, "V09-EXPLANATION-INSUFFICIENT")', japanese: "違反コード V09-EXPLANATION-INSUFFICIENT を付与" },
            { swrl: "fsa:violationSeverity(?s, :SeverityMedium)", japanese: "重要度「中」を設定" },
          ],
        },
        {
          ruleId: "V-M2-01",
          ruleName: "説明記録なし勧誘（説明義務違反）",
          ruleType: "V-Rule",
          fired: false,
          conditions: [
            { swrl: "fibo-fbc-pas-caa:CustomerAccountHolder(?c)", japanese: "顧客が口座保有者", status: "OK", value: "度辺 智子" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録の存在", status: "OK", value: "SOL-20260320-001" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "商品への勧誘", status: "OK", value: "ビットコイン現物ETF" },
            { swrl: "fsa:NO-EXPLANATION-RECORD(?s)", japanese: "勧誘に説明記録が存在しない", status: "NG", value: "EXP-20260320-001 が存在するため非該当" },
          ],
          skipReason: "fsa:NO-EXPLANATION-RECORD の条件不成立（説明記録は存在するが内容が不十分）",
        },
      ],
    },
  },
  {
    id: "E-005",
    time: "2026-06-02 13:20",
    actor: "田中 一郎",
    action: "case_created",
    target: "CASE-2026-012",
    detail: "コンプライアンス案件を新規作成",
    category: "案件",
  },
  {
    id: "E-006",
    time: "2026-06-02 12:00",
    actor: "システム",
    action: "backup_created",
    target: "BK-009",
    detail: "オントロジーバックアップ自動実行",
    category: "システム",
  },
  {
    id: "E-007",
    time: "2026-06-01 16:00",
    actor: "鈴木 次郎",
    action: "rule_updated",
    target: "V-M1-04",
    detail: "SWRLルール: triggerCondition を更新",
    category: "変更",
    auditDetail: {
      context: {
        note: "V-04ルールのtriggerConditionプロパティを更新。変更前: 'Elderly AND Complex'、変更後: 'ElderlyCustomerAccountHolder AND ComplexFinancialInstrument'（FIBOクラス名に統一）",
      },
      evaluatedRules: [],
    },
  },
];

// ── スタイル定数 ──────────────────────────────────────────────────────────────

const CATEGORY_STYLE: Record<string, string> = {
  "検知": "bg-red-50 text-red-700 border-red-200",
  "是正": "bg-green-50 text-green-700 border-green-200",
  "承認": "bg-blue-50 text-blue-700 border-blue-200",
  "案件": "bg-purple-50 text-purple-700 border-purple-200",
  "変更": "bg-amber-50 text-amber-700 border-amber-200",
  "システム": "bg-slate-50 text-slate-600 border-slate-200",
};

// ── 条件ステータスバッジ ───────────────────────────────────────────────────────

function ConditionBadge({ status }: { status: "OK" | "NG" | "SKIP" }) {
  if (status === "OK") return (
    <span className="flex items-center gap-1 text-emerald-600 font-bold text-[10px] min-w-[44px]">
      <CheckCircle2 className="w-3.5 h-3.5" /> TRUE
    </span>
  );
  if (status === "NG") return (
    <span className="flex items-center gap-1 text-red-600 font-bold text-[10px] min-w-[44px]">
      <XCircle className="w-3.5 h-3.5" /> FALSE
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-slate-400 font-bold text-[10px] min-w-[44px]">
      <span className="w-3.5 h-3.5 inline-block text-center leading-none">—</span> SKIP
    </span>
  );
}

// ── ルール評価ブロック ─────────────────────────────────────────────────────────

function EvaluatedRuleBlock({ rule }: { rule: EvaluatedRule }) {
  const okCount = rule.conditions.filter((c) => c.status === "OK").length;
  const ngCount = rule.conditions.filter((c) => c.status === "NG").length;

  return (
    <div className={cn(
      "rounded-xl border-2 overflow-hidden",
      rule.fired ? "border-red-300 bg-red-50/40" : "border-slate-200 bg-slate-50/50"
    )}>
      {/* ルールヘッダー */}
      <div className={cn(
        "flex items-center justify-between px-4 py-2.5",
        rule.fired ? "bg-red-100/80" : "bg-slate-100/80"
      )}>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-black text-slate-700">{rule.ruleId}</span>
          <span className={cn(
            "text-[9px] font-bold px-1.5 py-0.5 rounded",
            rule.ruleType === "V-Rule"
              ? "bg-red-100 text-red-700 border border-red-200"
              : "bg-teal-100 text-teal-700 border border-teal-200"
          )}>{rule.ruleType}</span>
          <span className="text-xs text-slate-600 font-medium">{rule.ruleName}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500">{okCount}OK / {ngCount}NG</span>
          {rule.fired ? (
            <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-100 border border-red-200 px-2 py-0.5 rounded-full">
              <AlertTriangle className="w-3 h-3" /> 発火
            </span>
          ) : (
            <span className="text-[10px] text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
              非発火
            </span>
          )}
        </div>
      </div>

      {/* 条件リスト */}
      <div className="divide-y divide-slate-100">
        {rule.conditions.map((cond, i) => (
          <div key={i} className={cn(
            "flex items-start gap-3 px-4 py-2.5",
            cond.status === "NG" && "bg-red-50",
            cond.status === "SKIP" && "opacity-50",
          )}>
            <div className="pt-0.5 flex-shrink-0">
              <ConditionBadge status={cond.status} />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              {/* SWRL */}
              <code className={cn(
                "block text-[10px] font-mono px-2 py-0.5 rounded",
                cond.status === "NG"
                  ? "bg-red-100 text-red-800"
                  : cond.status === "SKIP"
                  ? "bg-slate-100 text-slate-400"
                  : "bg-emerald-50 text-emerald-800"
              )}>
                {cond.swrl}
              </code>
              {/* 日本語 */}
              <p className="text-xs text-slate-600 px-1">{cond.japanese}</p>
              {/* 実値 */}
              {cond.value && cond.status !== "SKIP" && (
                <p className={cn(
                  "text-[10px] px-2 py-0.5 rounded font-medium",
                  cond.status === "OK"
                    ? "text-emerald-700 bg-emerald-50 border border-emerald-100"
                    : "text-red-700 bg-red-50 border border-red-100"
                )}>
                  実値: {cond.value}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* スキップ理由 */}
      {rule.skipReason && (
        <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
          <span className="text-[10px] text-slate-500 font-medium">{rule.skipReason}</span>
        </div>
      )}

      {/* 推論結果 (Head) */}
      {rule.fired && rule.head && rule.head.length > 0 && (
        <div className="border-t-2 border-red-200 bg-red-50/60 px-4 py-3">
          <div className="text-[10px] font-bold text-red-700 mb-2 flex items-center gap-1.5">
            <ChevronRight className="w-3.5 h-3.5" /> 推論結果 (THEN):
          </div>
          <div className="space-y-1.5">
            {rule.head.map((h, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-red-400 font-mono text-[9px] pt-0.5 flex-shrink-0">→</span>
                <div className="flex-1 min-w-0">
                  <code className="block text-[10px] font-mono bg-red-100 text-red-800 px-1.5 py-0.5 rounded mb-0.5">{h.swrl}</code>
                  <span className="text-[10px] text-red-700">{h.japanese}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── 詳細モーダル ──────────────────────────────────────────────────────────────

function AuditDetailModal({
  event,
  open,
  onClose,
}: {
  event: TrailEvent;
  open: boolean;
  onClose: () => void;
}) {
  const d = event.auditDetail;
  const firedRules  = d?.evaluatedRules.filter((r) => r.fired)  ?? [];
  const checkedRules = d?.evaluatedRules.filter((r) => !r.fired) ?? [];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-3 border-b border-border">
          <DialogTitle className="flex items-center gap-2 text-base">
            <ScrollText className="w-4 h-4 text-primary" />
            監査ログ詳細 — {event.target}
          </DialogTitle>
        </DialogHeader>

        {/* イベント概要 */}
        <div className="grid grid-cols-2 gap-3 py-3 text-xs">
          <div className="space-y-1">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">イベントID / 日時</div>
            <div className="font-mono font-bold">{event.id} — {event.time}</div>
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">操作者</div>
            <div className="flex items-center gap-1.5">
              {event.actor === "推論エンジン" || event.actor === "システム"
                ? <Cpu className="w-3.5 h-3.5 text-primary" />
                : <User className="w-3.5 h-3.5 text-slate-500" />}
              <span>{event.actor}</span>
            </div>
          </div>
          <div className="space-y-1 col-span-2">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">詳細</div>
            <div className="text-slate-700">{event.detail}</div>
          </div>
        </div>

        {/* 評価コンテキスト */}
        {d?.context && (d.context.customer || d.context.solicitation || d.context.instrument || d.context.note) && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-1.5 text-xs">
            <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" /> 評価コンテキスト
            </div>
            {d.context.customer     && <div><span className="text-blue-400 font-semibold w-16 inline-block">顧客:</span> {d.context.customer}</div>}
            {d.context.solicitation && <div><span className="text-blue-400 font-semibold w-16 inline-block">勧誘ID:</span> {d.context.solicitation}</div>}
            {d.context.instrument   && <div><span className="text-blue-400 font-semibold w-16 inline-block">商品:</span> {d.context.instrument}</div>}
            {d.context.note         && <div className="text-slate-500 italic pt-1">{d.context.note}</div>}
          </div>
        )}

        {/* 発火ルール */}
        {firedRules.length > 0 && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <span className="text-sm font-bold text-red-700">発火ルール（全条件 OK → 違反生成）</span>
              <Badge variant="outline" className="text-[10px] bg-red-50 text-red-600 border-red-200 ml-auto">
                {firedRules.length} ルール発火
              </Badge>
            </div>
            {firedRules.map((r) => <EvaluatedRuleBlock key={r.ruleId} rule={r} />)}
          </div>
        )}

        {/* 評価済み・非発火ルール */}
        {checkedRules.length > 0 && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-bold text-slate-600">評価済みルール（条件不成立 → 非発火）</span>
              <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-500 border-slate-200 ml-auto">
                {checkedRules.length} ルール確認済み
              </Badge>
            </div>
            {checkedRules.map((r) => <EvaluatedRuleBlock key={r.ruleId} rule={r} />)}
          </div>
        )}

        {/* SWRL評価なしのイベント */}
        {(!d || d.evaluatedRules.length === 0) && (
          <div className="py-8 text-center">
            <Info className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-400">
              {d?.context?.note ?? "このイベントタイプにはSWRL条件評価がありません。"}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function AuditTrail() {
  const [search, setSearch] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<TrailEvent | null>(null);

  const filtered = TRAIL_EVENTS.filter((e) =>
    !search || e.actor.includes(search) || e.target.includes(search) || e.detail.includes(search)
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <ScrollText className="w-7 h-7 text-primary" />証跡管理
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P36</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            違反対応における全操作ログ・証跡文書の管理・保管（改ざん防止）
          </p>
        </div>
        <Button variant="outline" size="sm" className="text-xs">
          <Download className="w-3.5 h-3.5 mr-1" />CSV出力
        </Button>
      </div>

      <Card className="bg-white border-border shadow-sm">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="操作者・対象・詳細で検索..."
              className="pl-8 h-8 text-xs"
            />
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} 件</span>
        </div>

        <div className="divide-y divide-border">
          {filtered.map((e) => (
            <div
              key={e.id}
              className="px-5 py-3 hover:bg-muted/20 transition-colors flex items-start gap-4"
            >
              <div className="text-[10px] text-slate-400 font-mono whitespace-nowrap mt-0.5 min-w-[120px]">
                {e.time}
              </div>
              <div className="flex items-center gap-1.5 min-w-[120px]">
                <span className="text-slate-400">
                  {e.actor === "推論エンジン" || e.actor === "システム"
                    ? <Zap className="w-3 h-3" />
                    : <User className="w-3 h-3" />}
                </span>
                <span className="text-xs text-slate-600 font-medium">{e.actor}</span>
              </div>
              <Badge
                variant="outline"
                className={cn("text-[10px] flex-shrink-0", CATEGORY_STYLE[e.category])}
              >
                {e.category}
              </Badge>
              <div className="flex-1 min-w-0">
                <span className="font-mono text-xs font-bold text-primary">{e.target}</span>
                <span className="text-xs text-slate-600 ml-2">{e.detail}</span>
              </div>
              {e.auditDetail ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-[11px] h-7 px-2.5 flex-shrink-0 gap-1 border-primary/30 text-primary hover:bg-primary/5"
                  onClick={() => setSelectedEvent(e)}
                >
                  <ExternalLink className="w-3 h-3" />
                  詳細
                </Button>
              ) : (
                <div className="w-[52px] flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
      </Card>

      {selectedEvent && (
        <AuditDetailModal
          event={selectedEvent}
          open={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}

import { useState } from "react";
import { cn } from "@/lib/utils";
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
  ShieldCheck, Clock, User, FileText, Cpu, GitBranch,
  Search, Download, AlertTriangle, CheckCircle2, XCircle,
  Info, ChevronRight, ExternalLink, Zap,
} from "lucide-react";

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
  ts: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
  cat: string;
  result: string;
  auditDetail?: AuditDetail;
}

// ── データ ────────────────────────────────────────────────────────────────────

const TRAIL: TrailEvent[] = [
  {
    id: "TR-B1-001",
    action: "SWRL推論エンジン実行",
    actor: "システム（自動）",
    target: "全法人顧客 127件",
    ts: "2026-06-14 09:00:00",
    cat: "推論",
    result: "完了",
    detail: "B1全SWRLルール（V-B1-11〜V-B1-16 + V-B1-OPT + I-B1-07〜09）を評価。違反14件を新規検知。",
    auditDetail: {
      context: {
        note: "スケジュール実行。全法人顧客 127件を対象に B1 SWRL ルールセットを一括評価。V-B1-13（断定的判断禁止）で2件、V-B1-16（経験不足）で8件、V-B1-11（再勧誘禁止）で4件を新規検知。",
      },
      evaluatedRules: [
        {
          ruleId: "V-B1-13",
          ruleName: "断定的判断の提供禁止（金商法38条2号）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "株式会社東洋貿易 → CorporateCustomer" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録が紐付いている", status: "OK", value: "SOL-B1-0098 が存在" },
            { swrl: "fsa:hasDefinitiveJudgmentProvision(?s, true)", japanese: "断定的判断の提供フラグが真である", status: "OK", value: "definitiveJudgmentProvision = true（電話録音照合）" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?v)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?v, "V-B1-13-DEFINITIVE-JUDGMENT")', japanese: "違反コードを付与" },
            { swrl: "fsa:violationSeverity(?v, :SeverityCritical)", japanese: "重要度 Critical を設定" },
          ],
        },
        {
          ruleId: "V-B1-16",
          ruleName: "経験のミスマッチ（デリバ経験 vs 商品グレード）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "8件の顧客が該当" },
            { swrl: "fsa:derivativeExperience(?c, :ExpLow)", japanese: "デリバ経験が「低（1〜3件）」である", status: "OK", value: "derivativeExperience = ExpLow" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録が存在する", status: "OK", value: "各顧客の勧誘記録確認済み" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "商品への勧誘が行われた", status: "OK", value: "Grade4/5 商品への勧誘を確認" },
            { swrl: "fsa:productGrade(?p, ?g)", japanese: "商品グレードが設定されている", status: "OK", value: "Grade4 または Grade5" },
            { swrl: "fsa:exceedsExperienceThreshold(?g, :ExpLow)", japanese: "商品グレードが経験閾値を超過している", status: "OK", value: "Grade4+ > ExpLow → 超過確定" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?v)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?v, "V-B1-16-EXPERIENCE-MISMATCH")', japanese: "違反コードを付与" },
            { swrl: "fsa:violationSeverity(?v, :SeverityHigh)", japanese: "重要度 High を設定" },
          ],
        },
      ],
    },
  },
  {
    id: "TR-B1-002",
    action: "違反アラート生成",
    actor: "システム（自動）",
    target: "A-B1-001（V-B1-13）",
    ts: "2026-06-14 09:00:05",
    cat: "アラート",
    result: "完了",
    detail: "株式会社東洋貿易 × USD/JPY通貨オプション。断定的判断の提供を検知。Critical → 即時エスカレーション対象。",
    auditDetail: {
      context: {
        customer: "株式会社東洋貿易（CC-B1-001）",
        solicitation: "SOL-B1-0098",
        instrument: "USD/JPY 通貨オプション（バリア付）",
        note: "電話録音解析により「必ず利益が出る」との断定的発言を検知。V-B1-13 発火 → Critical アラート即時生成。コンプライアンス部へ自動エスカレーション。",
      },
      evaluatedRules: [
        {
          ruleId: "V-B1-13",
          ruleName: "断定的判断の提供禁止（金商法38条2号）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "株式会社東洋貿易 → CorporateCustomer 確認済み" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録が紐付いている", status: "OK", value: "SOL-B1-0098 が存在（電話録音 #REC-20260614-001）" },
            { swrl: "fsa:hasDefinitiveJudgmentProvision(?s, true)", japanese: "断定的判断の提供フラグが真である", status: "OK", value: "「必ず利益が出る」発言 → definitiveJudgmentProvision = true" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?v)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?v, "V-B1-13-DEFINITIVE-JUDGMENT")', japanese: "違反コード V-B1-13-DEFINITIVE-JUDGMENT を付与" },
            { swrl: "fsa:violationSeverity(?v, :SeverityCritical)", japanese: "重要度「Critical」を設定" },
            { swrl: "fsa:requiredAction(?v, :ActionImmediateEscalation)", japanese: "即時エスカレーションアクションを要求" },
          ],
        },
        {
          ruleId: "V-B1-OPT-01",
          ruleName: "通貨オプション — バリア条件の説明義務",
          ruleType: "V-Rule",
          fired: false,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "株式会社東洋貿易" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録が存在する", status: "OK", value: "SOL-B1-0098" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "商品への勧誘が行われた", status: "OK", value: "USD/JPY バリア付通貨オプション" },
            { swrl: "fsa:BarrierOptionInstrument(?p)", japanese: "対象商品がバリア付オプションである", status: "OK", value: "KnockOut バリア条件あり → BarrierOptionInstrument 確認" },
            { swrl: "fsa:hasBarrierExplanationRecord(?s, ?e)", japanese: "バリア条件の説明記録が存在する", status: "NG", value: "バリア条件説明記録なし → 非発火（別途 V-B1-OPT-01 違反として記録予定）" },
          ],
          skipReason: "hasBarrierExplanationRecord の条件不成立 — 本イベントでは V-B1-13 のみ処理、OPT-01 は別アラートで記録",
        },
      ],
    },
  },
  {
    id: "TR-B1-003",
    action: "例外承認 申請",
    actor: "山田 担当",
    target: "VIO-B1-003（V-B1-16）",
    ts: "2026-06-13 16:55:10",
    cat: "例外",
    result: "審査中",
    detail: "関西精機株式会社。デリバ経験「中（4〜9件）」と記録されているが商品グレードが4。上位承認申請中。",
    auditDetail: {
      context: {
        customer: "関西精機株式会社（CC-B1-003）",
        solicitation: "SOL-B1-0091",
        instrument: "日経平均先物（Grade 4）",
        note: "V-B1-16 発火。顧客のデリバ経験「中（4〜9件）」は Grade4 の閾値ギリギリ。担当者は経験を「高」相当と主張し例外申請を提出。リスク管理委員会で審査中。",
      },
      evaluatedRules: [
        {
          ruleId: "V-B1-16",
          ruleName: "経験のミスマッチ（デリバ経験 vs 商品グレード）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "関西精機株式会社 → CorporateCustomer" },
            { swrl: "fsa:derivativeExperience(?c, :ExpMid)", japanese: "デリバ経験が「中（4〜9件）」である", status: "OK", value: "derivativeExperience = ExpMid（4〜9件）" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録が存在する", status: "OK", value: "SOL-B1-0091 が存在" },
            { swrl: "fsa:solicitsInstrument(?s, ?p)", japanese: "商品への勧誘が行われた", status: "OK", value: "日経平均先物（Grade 4）" },
            { swrl: "fsa:productGrade(?p, :Grade4)", japanese: "商品グレードが Grade4 である", status: "OK", value: "productGrade = Grade4" },
            { swrl: "fsa:exceedsExperienceThreshold(:Grade4, :ExpMid)", japanese: "Grade4 が ExpMid の閾値を超過している", status: "OK", value: "Grade4 要件: ExpHigh 以上 → ExpMid は不足" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?v)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?v, "V-B1-16-EXPERIENCE-MISMATCH")', japanese: "違反コード V-B1-16-EXPERIENCE-MISMATCH を付与" },
            { swrl: "fsa:violationSeverity(?v, :SeverityHigh)", japanese: "重要度「High」を設定" },
          ],
        },
        {
          ruleId: "I-B1-07",
          ruleName: "デリバ経験グレード分類（中間ルール）",
          ruleType: "I-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "関西精機株式会社" },
            { swrl: "fsa:derivativeTransactionCount(?c, ?n)", japanese: "デリバ取引件数が記録されている", status: "OK", value: "derivativeTransactionCount = 7（4〜9件の範囲）" },
            { swrl: "swrlb:greaterThanOrEqual(?n, 4)", japanese: "取引件数が 4 以上である", status: "OK", value: "7 ≥ 4 → TRUE" },
            { swrl: "swrlb:lessThanOrEqual(?n, 9)", japanese: "取引件数が 9 以下である", status: "OK", value: "7 ≤ 9 → TRUE" },
          ],
          head: [
            { swrl: "fsa:derivativeExperience(?c, :ExpMid)", japanese: "デリバ経験を「中（ExpMid）」として分類" },
          ],
        },
      ],
    },
  },
  {
    id: "TR-B1-004",
    action: "是正措置 完了登録",
    actor: "鈴木 担当",
    target: "VIO-B1-005（V-B1-08B）",
    ts: "2026-06-13 14:30:22",
    cat: "是正",
    result: "完了",
    detail: "中央貿易株式会社。書面有効期限切れ → 最新版書面を再交付・顧客署名取得。是正完了日: 2026-06-13。",
    auditDetail: {
      context: {
        customer: "中央貿易株式会社（CC-B1-005）",
        solicitation: "SOL-B1-0085",
        instrument: "EUR/USD 通貨スワップ",
        note: "V-B1-08B（書面有効期限切れ）の是正措置完了登録。最新版リスク説明書（v2026.06）を再交付し、代表者署名を取得。是正後の推論では非発火を確認。",
      },
      evaluatedRules: [
        {
          ruleId: "V-B1-08B",
          ruleName: "書面有効期限切れ（リスク説明書の更新義務）",
          ruleType: "V-Rule",
          fired: false,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "中央貿易株式会社 → CorporateCustomer" },
            { swrl: "fsa:hasRiskDisclosureDocument(?c, ?d)", japanese: "リスク説明書が紐付いている", status: "OK", value: "RDD-B1-005-v2026.06（再交付版）が存在" },
            { swrl: "fsa:documentExpiryDate(?d, ?exp)", japanese: "書面の有効期限が設定されている", status: "OK", value: "expiryDate = 2027-06-13（1年有効）" },
            { swrl: "fsa:isExpired(?exp)", japanese: "有効期限が切れている", status: "NG", value: "2027-06-13 > 2026-06-13（現在日） → 有効期限内" },
          ],
          skipReason: "isExpired の条件不成立 — 再交付後の書面は有効期限内。是正完了を確認。",
        },
      ],
    },
  },
  {
    id: "TR-B1-005",
    action: "法人顧客プロファイル更新",
    actor: "佐藤 担当",
    target: "CC-B1-003（関西精機株式会社）",
    ts: "2026-06-13 11:20:44",
    cat: "顧客",
    result: "完了",
    detail: "デリバ経験区分を「低（1〜3件）」→「中（4〜9件）」に更新。与信枠承認済みに変更。",
  },
  {
    id: "TR-B1-006",
    action: "案件 クローズ",
    actor: "田中 課長",
    target: "CASE-B1-002（東海物産）",
    ts: "2026-06-12 17:00:00",
    cat: "案件",
    result: "完了",
    detail: "再勧誘禁止違反（V-B1-11）・不招請勧誘（V-B1-12）・経験不足（V-B1-16）の3件。取引不可判定で案件クローズ。",
    auditDetail: {
      context: {
        customer: "東海物産株式会社（CC-B1-007）",
        note: "3件の違反が重複発火。デシジョンフロー最終判定 V-B1-JUDGE-01（不適合）により取引不可。案件をクローズし、既存ポジションの縮小手続きを開始。",
      },
      evaluatedRules: [
        {
          ruleId: "V-B1-11",
          ruleName: "再勧誘禁止（金商法第38条第4号）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "東海物産株式会社 → CorporateCustomer" },
            { swrl: "fsa:hasRejectionRecord(?c, ?r)", japanese: "購入を拒否した記録が存在する", status: "OK", value: "REJ-B1-2026-03-01（2026-03-01 拒否記録あり）" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "その後に再度勧誘が行われた", status: "OK", value: "SOL-B1-0089（2026-06-01）→ 拒否後に再勧誘" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?v)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?v, "V-B1-11-RE-SOLICITATION")', japanese: "違反コードを付与" },
            { swrl: "fsa:violationSeverity(?v, :SeverityHigh)", japanese: "重要度 High を設定" },
          ],
        },
        {
          ruleId: "V-B1-12",
          ruleName: "不招請勧誘の禁止（金商法第38条第5号）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "東海物産株式会社" },
            { swrl: "fsa:hasSolicitationRecord(?c, ?s)", japanese: "勧誘記録が存在する", status: "OK", value: "SOL-B1-0089" },
            { swrl: "fsa:isUnsolicitedSolicitation(?s, true)", japanese: "顧客の求めによらない勧誘（不招請）である", status: "OK", value: "unsolicitedFlag = true（顧客からの要請なし）" },
            { swrl: "fsa:I-B1-09-ProfessionalInvestor(?c)", japanese: "プロ投資家除外に非該当", status: "NG", value: "東海物産は特定投資家非該当 → 除外不適用 → 発火継続" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?v)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?v, "V-B1-12-UNSOLICITED")', japanese: "違反コードを付与" },
            { swrl: "fsa:violationSeverity(?v, :SeverityHigh)", japanese: "重要度 High を設定" },
          ],
        },
        {
          ruleId: "V-B1-16",
          ruleName: "経験のミスマッチ（デリバ経験 vs 商品グレード）",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "東海物産株式会社" },
            { swrl: "fsa:derivativeExperience(?c, :ExpLow)", japanese: "デリバ経験が「低（1〜3件）」である", status: "OK", value: "derivativeExperience = ExpLow（取引実績 2件）" },
            { swrl: "fsa:productGrade(?p, :Grade5)", japanese: "商品グレードが Grade5 である", status: "OK", value: "通貨オプション → Grade5（最高リスク）" },
            { swrl: "fsa:exceedsExperienceThreshold(:Grade5, :ExpLow)", japanese: "Grade5 が ExpLow の閾値を超過", status: "OK", value: "Grade5 要件: ExpHigh → ExpLow は大幅不足" },
          ],
          head: [
            { swrl: "fsa:SuitabilityViolation(?v)", japanese: "適合性違反インスタンスを生成" },
            { swrl: 'fsa:violationCode(?v, "V-B1-16-EXPERIENCE-MISMATCH")', japanese: "違反コードを付与" },
            { swrl: "fsa:violationSeverity(?v, :SeverityHigh)", japanese: "重要度 High を設定" },
          ],
        },
      ],
    },
  },
  {
    id: "TR-B1-007",
    action: "SWRL推論エンジン実行",
    actor: "システム（自動）",
    target: "全法人顧客 124件",
    ts: "2026-06-13 09:00:00",
    cat: "推論",
    result: "完了",
    detail: "B1全SWRLルール評価。新規違反検知 11件。",
  },
  {
    id: "TR-B1-008",
    action: "デシジョンフロー承認",
    actor: "コンプライアンス部",
    target: "SOL-B1-0097（山田機工）",
    ts: "2026-06-12 15:45:00",
    cat: "承認",
    result: "完了",
    detail: "円金利スワップ5年（固定受取）。条件付き適合（V-B1-JUDGE-02）。取引上限設定・四半期モニタリング条件で承認。",
    auditDetail: {
      context: {
        customer: "山田機工株式会社（CC-B1-008）",
        solicitation: "SOL-B1-0097",
        instrument: "円金利スワップ 5年（固定受取・変動払）",
        note: "デシジョンフロー全ステージを通過。Iルール4要件適格、Vルール全条件非該当。最終判定 V-B1-JUDGE-02（条件付き適合）。取引上限3億円・四半期モニタリングを条件に承認。",
      },
      evaluatedRules: [
        {
          ruleId: "I-B1-08",
          ruleName: "ヘッジ目的確認（不招請勧誘除外適用）",
          ruleType: "I-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "山田機工株式会社 → CorporateCustomer" },
            { swrl: "fsa:hasHedgePurposeDeclaration(?c, true)", japanese: "ヘッジ目的申告書が提出されている", status: "OK", value: "hedgePurposeDeclaration = true（製造コスト変動リスクヘッジ）" },
            { swrl: "fsa:hasSpecificHedgePlan(?c, ?p)", japanese: "具体的なヘッジ計画が存在する", status: "OK", value: "HedgePlan-B1-008（円金利リスクに対する固定金利受取）" },
          ],
          head: [
            { swrl: "fsa:HedgePurposeCustomer(?c)", japanese: "ヘッジ目的顧客として分類（不招請勧誘禁止の除外適用）" },
          ],
        },
        {
          ruleId: "V-B1-JUDGE-02",
          ruleName: "最終判定 — 条件付き適合",
          ruleType: "V-Rule",
          fired: true,
          conditions: [
            { swrl: "fsa:CorporateCustomer(?c)", japanese: "法人顧客インスタンスである", status: "OK", value: "山田機工株式会社" },
            { swrl: "fsa:IRuleQualified(?c)", japanese: "Iルール4要件を満たしている", status: "OK", value: "4要件すべて適格（ヘッジ/経験/リスクグレード/プロ判定）" },
            { swrl: "fsa:VRuleNoViolation(?c)", japanese: "Vルール違反が存在しない", status: "OK", value: "V-B1-11〜16 すべて非発火" },
            { swrl: "fsa:hasConditionalRisk(?c)", japanese: "一定の条件付きリスクが存在する", status: "OK", value: "リスクグレード3（中程度）→ 条件付き適合トリガー" },
          ],
          head: [
            { swrl: "fsa:ConditionalSuitability(?c)", japanese: "条件付き適合判定を付与" },
            { swrl: "fsa:requiredAction(?c, :ActionQuarterlyMonitoring)", japanese: "四半期モニタリングを要求" },
            { swrl: "fsa:requiredAction(?c, :ActionTransactionLimit)", japanese: "取引上限設定を要求" },
          ],
        },
      ],
    },
  },
];

// ── スタイル定数 ──────────────────────────────────────────────────────────────

const CAT_CLS: Record<string, string> = {
  推論:    "bg-violet-50 text-violet-700 border-violet-200",
  アラート: "bg-red-50 text-red-700 border-red-200",
  例外:    "bg-amber-50 text-amber-700 border-amber-200",
  是正:    "bg-green-50 text-green-700 border-green-200",
  顧客:    "bg-blue-50 text-blue-700 border-blue-200",
  案件:    "bg-slate-100 text-slate-700 border-slate-200",
  承認:    "bg-emerald-50 text-emerald-700 border-emerald-200",
};
const CAT_ICON: Record<string, typeof ShieldCheck> = {
  推論: Cpu, アラート: ShieldCheck, 例外: Clock,
  是正: FileText, 顧客: User, 案件: GitBranch, 承認: ShieldCheck,
};
const RES_CLS: Record<string, string> = {
  完了:   "text-green-600",
  審査中: "text-amber-600",
  エラー: "text-red-600",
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
              <p className="text-xs text-slate-600 px-1">{cond.japanese}</p>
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

      {rule.skipReason && (
        <div className="px-4 py-2 bg-slate-100 border-t border-slate-200 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
          <span className="text-[10px] text-slate-500 font-medium">{rule.skipReason}</span>
        </div>
      )}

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
  const firedRules   = d?.evaluatedRules.filter((r) => r.fired)  ?? [];
  const checkedRules = d?.evaluatedRules.filter((r) => !r.fired) ?? [];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-3 border-b border-border">
          <DialogTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="w-4 h-4 text-primary" />
            監査ログ詳細（B1）— {event.target}
          </DialogTitle>
        </DialogHeader>

        {/* イベント概要 */}
        <div className="grid grid-cols-2 gap-3 py-3 text-xs">
          <div className="space-y-1">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">イベントID / 日時</div>
            <div className="font-mono font-bold">{event.id} — {event.ts}</div>
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">操作者</div>
            <div className="flex items-center gap-1.5">
              {event.actor.includes("システム") || event.actor.includes("エンジン")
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

export default function B1AuditTrail() {
  const [search, setSearch]           = useState("");
  const [selectedEvent, setSelectedEvent] = useState<TrailEvent | null>(null);

  const filtered = TRAIL.filter((e) =>
    !search ||
    e.actor.includes(search) ||
    e.target.includes(search) ||
    e.action.includes(search) ||
    e.detail.includes(search)
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* ヘッダー */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-primary" />証跡管理（B1）
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">B1 FIEA</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            B1デリバ適合性原則 — 全操作・推論・是正・承認の監査ログ（FIEA 5年間保存対応）
          </p>
        </div>
        <Button variant="outline" size="sm" className="text-xs">
          <Download className="w-3.5 h-3.5 mr-1" />CSV出力
        </Button>
      </div>

      {/* KPIバー */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総ログ件数",   value: TRAIL.length,                                         sub: "直近7日間",      color: "text-slate-700",  bg: "bg-slate-50 border-slate-200" },
          { label: "システム自動", value: TRAIL.filter((t) => t.actor.includes("システム")).length, sub: "SWRL推論・アラート", color: "text-violet-700", bg: "bg-violet-50 border-violet-200" },
          { label: "人手操作",    value: TRAIL.filter((t) => !t.actor.includes("システム")).length, sub: "担当者・管理職",  color: "text-blue-700",  bg: "bg-blue-50 border-blue-200" },
          { label: "審査中",      value: TRAIL.filter((t) => t.result === "審査中").length,       sub: "要対応",         color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
            <div className="text-[10px] text-slate-500">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* ログ一覧 */}
      <Card className="bg-white border-border shadow-sm">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="操作者・対象・アクション・詳細で検索..."
              className="pl-8 h-8 text-xs"
            />
          </div>
          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} 件</span>
        </div>

        <div className="divide-y divide-border">
          {filtered.map((e) => {
            const Icon = CAT_ICON[e.cat] ?? FileText;
            return (
              <div
                key={e.id}
                className="px-5 py-3 hover:bg-muted/20 transition-colors flex items-start gap-4"
              >
                <div className="text-[10px] text-slate-400 font-mono whitespace-nowrap mt-0.5 min-w-[130px]">
                  {e.ts}
                </div>
                <div className="flex items-center gap-1.5 min-w-[110px]">
                  <span className="text-slate-400">
                    {e.actor.includes("システム") || e.actor.includes("エンジン")
                      ? <Zap className="w-3 h-3" />
                      : <User className="w-3 h-3" />}
                  </span>
                  <span className="text-xs text-slate-600 font-medium truncate max-w-[90px]">{e.actor}</span>
                </div>
                <Badge
                  variant="outline"
                  className={cn("text-[10px] flex-shrink-0", CAT_CLS[e.cat])}
                >
                  <Icon className="w-2.5 h-2.5 mr-1" />
                  {e.cat}
                </Badge>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-slate-800">{e.action}</span>
                    <span className={cn("text-[10px] font-semibold", RES_CLS[e.result] ?? "text-slate-500")}>
                      {e.result}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-primary">{e.target}</span>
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
            );
          })}
        </div>
      </Card>

      <p className="text-[10px] text-slate-400 text-right">
        FIEA準拠 — 証跡は5年間保存義務。このビューは直近7日分を表示。
      </p>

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

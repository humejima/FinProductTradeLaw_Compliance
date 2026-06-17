import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import {
  Zap, Copy, CheckCircle2, ArrowRight, Code2, ArrowLeft,
  Activity, History, PlayCircle, BookMarked, BookOpen, Shield,
  AlertCircle, GitBranch, FlaskConical, Layers, Clock, User,
  ChevronRight, FileText, Network,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ── ルールデータ ─────────────────────────────────────────────────────────────

interface RuleData {
  id: string; title: string; article: string; severity: string;
  severityCls: string; source: string; status: string; statusCls: string;
  type: string; typeCls: string; swrl: string; testCase: string;
  description: string; legalBasis: string; inferenceResult?: string;
  requiredAction?: string; fireCount: number;
  fiboRefs: string[];
  testCases: { tc: string; desc: string; result: "PASS" | "FAIL"; expected: string; actual: string }[];
  findings: { id: string; customer: string; product: string; date: string; severity: string }[];
  lineage: {
    articles: { id: string; number: string; title: string }[];
    requirements: { id: string; title: string }[];
    version: string; createdBy: string; createdAt: string;
    approvedBy: string; approvedAt: string;
    changeLog: { date: string; author: string; change: string }[];
  };
}

const RULES: RuleData[] = [
  {
    id: "I-B1-07", type: "I-Rule", typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    title: "勧誘受託意思確認書未取得 → SolicitationConsentMissing（High）",
    article: "第38条の2第2号", severity: "High", severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "法人向け店頭デリバティブ取引において、顧客から勧誘受託意思確認書を取得していない場合に中間状態 SolicitationConsentMissing を生成する。V-B1-12（不招請勧誘）の前提条件として機能するI-Ruleである。",
    legalBasis: "金商法 第38条の2第2号（不招請勧誘の禁止）",
    inferenceResult: "SolicitationConsentMissing(?vio) — V-B1-12 の前提条件となる中間状態を生成。ヘッジ除外・特定投資家除外が適用されない場合に V-B1-12 が連鎖する。",
    fireCount: 7,
    fiboRefs: ["fibo-fbc-fi-fi:OTCDerivative","fibo-be:LegalEntity","fibo-fnd-aap:SalesActivity"],
    swrl: `CorporateDerivativeTransaction(?t) ^
hasCustomer(?t, ?c) ^
NOT hasSolicitationConsentRecord(?t, ?r)
→
SolicitationConsentMissing(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-003（東海物産 × USD/JPY通貨スワップ）: 勧誘受託意思確認書なし → I-B1-07 検知 ✓",
    testCases: [
      { tc: "TC-B1-01", desc: "確認書あり → 検知なし",        result: "PASS", expected: "非検知", actual: "非検知" },
      { tc: "TC-B1-02", desc: "確認書なし → SolicitationConsentMissing", result: "PASS", expected: "検知", actual: "検知" },
      { tc: "TC-B1-03", desc: "確認書なし＋ヘッジ除外 → V-B1-12スキップ", result: "PASS", expected: "検知(中間のみ)", actual: "検知(中間のみ)" },
    ],
    findings: [
      { id: "F-B1-2187", customer: "CC-B1-002 / 東海物産株式会社", product: "USD/JPY通貨スワップ 3年", date: "2026-06-10 14:22", severity: "High" },
      { id: "F-B1-2154", customer: "CC-B1-007 / 九州食品流通", product: "EUR/JPY通貨オプション（コール）", date: "2026-06-08 09:45", severity: "High" },
    ],
    lineage: {
      articles: [{ id: "art-38-2", number: "第38条の2第2号", title: "不招請勧誘の禁止" }],
      requirements: [{ id: "Req-B1-03", title: "勧誘受託意思確認義務" }],
      version: "v1.2", createdBy: "田中 法務", createdAt: "2025-09-01",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-10-15",
      changeLog: [
        { date: "2025-10-15", author: "山下 部長", change: "v1.2 本番承認" },
        { date: "2025-09-15", author: "田中 法務",  change: "NOT節の述語を修正（NULLチェック強化）" },
        { date: "2025-09-01", author: "田中 法務",  change: "初版作成（Req-B1-03より生成）" },
      ],
    },
  },
  {
    id: "I-B1-08", type: "I-Rule", typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    title: "法人ヘッジ目的 → CorporateHedgeExemptCandidate（除外候補）",
    article: "第38条の2第2号（ただし書）", severity: "Low", severityCls: "bg-slate-100 text-slate-600 border-slate-200",
    source: "Req-B1-01", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "法人顧客がヘッジ目的（事業上の為替・金利リスクを回避する目的）でOTCデリバティブ取引を行う場合、不招請勧誘禁止の適用除外候補として分類する。V-B1-12の連鎖をブロックする重要なI-Ruleである。",
    legalBasis: "金商法 第38条の2第2号（ただし書）—ヘッジ目的法人の適用除外",
    inferenceResult: "CorporateHedgeExemptCandidate(?c) — V-B1-12 の NOT CorporateHedgeExemptCandidate(?c) 条件により連鎖をブロック。適合性チェックシートの「OP実需確認」でも参照される。",
    fireCount: 14,
    fiboRefs: ["fibo-be:LegalEntity","fibo-fnd-aap:HedgingActivity","fibo-fbc-fi-fi:OTCDerivative"],
    swrl: `CorporateCustomer(?c) ^
hasHedgePurposeRecord(?c, ?hr) ^
HedgePurposeRecord(?hr) ^
hedgePurposeVerified(?hr, true) ^
hasBusinessHedgeNeed(?c, true)
→
CorporateHedgeExemptCandidate(?c)`,
    testCase: "corp-B1-012（製造業 × 外貨建債務ヘッジ）: ヘッジ目的証跡あり → I-B1-08 検知 → 不招請勧誘除外 ✓",
    testCases: [
      { tc: "TC-B1-04", desc: "ヘッジ証跡あり＋verified=true → 除外候補", result: "PASS", expected: "除外候補", actual: "除外候補" },
      { tc: "TC-B1-05", desc: "ヘッジ証跡あり＋verified=false → 除外不可", result: "PASS", expected: "非検知", actual: "非検知" },
      { tc: "TC-B1-06", desc: "ヘッジ証跡なし → 除外不可",                 result: "PASS", expected: "非検知", actual: "非検知" },
    ],
    findings: [
      { id: "F-B1-2201", customer: "CC-B1-001 / 株式会社東洋貿易", product: "USD/JPY FXフォワード 6M", date: "2026-06-14 11:10", severity: "Low" },
    ],
    lineage: {
      articles: [{ id: "art-38-2-tb", number: "第38条の2第2号（ただし書）", title: "ヘッジ目的法人の適用除外" }],
      requirements: [{ id: "Req-B1-01", title: "ヘッジ目的確認義務" }],
      version: "v1.1", createdBy: "鈴木 法務", createdAt: "2025-08-20",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-09-30",
      changeLog: [
        { date: "2025-09-30", author: "山下 部長", change: "v1.1 本番承認" },
        { date: "2025-08-20", author: "鈴木 法務",  change: "初版作成" },
      ],
    },
  },
  {
    id: "I-B1-09", type: "I-Rule", typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    title: "特定投資家該当 → ProfessionalInvestorExempt（V-Rule除外）",
    article: "第45条", severity: "Low", severityCls: "bg-slate-100 text-slate-600 border-slate-200",
    source: "Req-B1-07", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "法人顧客が特定投資家（適格機関投資家または政令31条）に該当する場合、V-B1-12（不招請勧誘）およびV-B1-16（経験ミスマッチ）の適用を除外する。金融機関・大企業等の法人が対象。",
    legalBasis: "金商法 第45条（特定投資家に対する除外規定）",
    inferenceResult: "ProfessionalInvestorExempt(?c) — V-B1-12・V-B1-16 の NOT ProfessionalInvestorExempt(?c) 条件によりこれらV-Ruleの連鎖をブロック。",
    fireCount: 5,
    fiboRefs: ["fibo-be:LegalEntity","fibo-fbc-fi-fi:QualifiedInstitutionalBuyer","fibo-fnd-law:Regulation"],
    swrl: `CorporateCustomer(?c) ^
isProfessionalInvestor(?c, true) ^
professionalInvestorCategory(?c, ?cat) ^
swrlb:memberOf(?cat, {:QIICategory, :PolicyClass31})
→
ProfessionalInvestorExempt(?c)`,
    testCase: "corp-B1-005（銀行）: isProfessionalInvestor=true → I-B1-09 検知 → V-B1-12・V-B1-16スキップ ✓",
    testCases: [
      { tc: "TC-B1-07", desc: "銀行・QII該当 → 適用除外",     result: "PASS", expected: "除外", actual: "除外" },
      { tc: "TC-B1-08", desc: "一般法人 → 除外なし",           result: "PASS", expected: "非検知", actual: "非検知" },
      { tc: "TC-B1-09", desc: "政令31条該当法人 → 適用除外",   result: "PASS", expected: "除外", actual: "除外" },
    ],
    findings: [],
    lineage: {
      articles: [{ id: "art-45", number: "第45条", title: "特定投資家への適用除外" }],
      requirements: [{ id: "Req-B1-07", title: "特定投資家該当性確認義務" }],
      version: "v1.0", createdBy: "田中 法務", createdAt: "2025-08-01",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-09-01",
      changeLog: [
        { date: "2025-09-01", author: "山下 部長", change: "v1.0 本番承認" },
        { date: "2025-08-01", author: "田中 法務",  change: "初版作成" },
      ],
    },
  },
  {
    id: "V-B1-11", type: "V-Rule", typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    title: "再勧誘禁止違反 → SolicitationRefusalViolation（High）",
    article: "第38条の2第1号", severity: "High", severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "顧客が勧誘を断った（拒否記録あり）にもかかわらず、同一の取引について再度勧誘を行った場合に違反を検知する。金商法第38条の2第1号が禁じる再勧誘行為への対応ルール。",
    legalBasis: "金商法 第38条の2第1号（再勧誘の禁止）",
    requiredAction: "即時勧誘中止・記録保全・コンプライアンス部への報告・再発防止策の策定",
    fireCount: 3,
    fiboRefs: ["fibo-fbc-fi-fi:OTCDerivative","fibo-be:LegalEntity","fibo-fnd-aap:SalesActivity"],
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
    testCases: [
      { tc: "TC-B1-10", desc: "拒否記録あり＋再勧誘あり → 違反",   result: "PASS", expected: "違反", actual: "違反" },
      { tc: "TC-B1-11", desc: "拒否記録なし → 非違反",               result: "PASS", expected: "非違反", actual: "非違反" },
      { tc: "TC-B1-12", desc: "拒否記録あり＋再勧誘なし → 非違反", result: "PASS", expected: "非違反", actual: "非違反" },
    ],
    findings: [
      { id: "F-B1-2190", customer: "CC-B1-002 / 東海物産株式会社", product: "金利スワップ 5年", date: "2026-06-12 15:33", severity: "High" },
    ],
    lineage: {
      articles: [{ id: "art-38-2-1", number: "第38条の2第1号", title: "再勧誘の禁止" }],
      requirements: [{ id: "Req-B1-03", title: "勧誘受託意思確認義務（再勧誘禁止含む）" }],
      version: "v1.3", createdBy: "佐藤 コンプラ", createdAt: "2025-09-10",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-11-01",
      changeLog: [
        { date: "2025-11-01", author: "山下 部長",   change: "v1.3 本番承認" },
        { date: "2025-10-05", author: "佐藤 コンプラ", change: "solicitationAfterRefusal 述語追加" },
        { date: "2025-09-10", author: "佐藤 コンプラ", change: "初版作成" },
      ],
    },
  },
  {
    id: "V-B1-12", type: "V-Rule", typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    title: "不招請勧誘 → UnsolicitedSolicitationViolation（High）",
    article: "第38条の2第2号", severity: "High", severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "I-B1-07（勧誘受託意思確認未取得）が検知済みで、かつヘッジ除外（I-B1-08）・特定投資家除外（I-B1-09）のいずれも適用されない場合に不招請勧誘違反を検知する。複数のI-Ruleを連鎖させる複合V-Rule。",
    legalBasis: "金商法 第38条の2第2号（不招請勧誘の禁止）",
    requiredAction: "取引を即時中断し勧誘を停止。顧客への説明・記録保全・コンプライアンス部門へのエスカレーション",
    fireCount: 4,
    fiboRefs: ["fibo-fbc-fi-fi:OTCDerivative","fibo-be:LegalEntity","fibo-fnd-aap:SalesActivity"],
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
    testCases: [
      { tc: "TC-B1-13", desc: "確認書なし×除外なし → 不招請勧誘",       result: "PASS", expected: "違反", actual: "違反" },
      { tc: "TC-B1-14", desc: "確認書なし×ヘッジ除外 → V-B1-12スキップ", result: "PASS", expected: "非違反", actual: "非違反" },
      { tc: "TC-B1-15", desc: "確認書なし×特定投資家除外 → スキップ",    result: "PASS", expected: "非違反", actual: "非違反" },
    ],
    findings: [
      { id: "F-B1-2195", customer: "CC-B1-007 / 九州食品流通", product: "USD/JPY通貨オプション Grade5", date: "2026-06-13 10:18", severity: "High" },
      { id: "F-B1-2183", customer: "CC-B1-002 / 東海物産株式会社", product: "USD/JPY通貨スワップ 3年", date: "2026-06-10 14:25", severity: "High" },
    ],
    lineage: {
      articles: [{ id: "art-38-2-2", number: "第38条の2第2号", title: "不招請勧誘の禁止" }],
      requirements: [{ id: "Req-B1-03", title: "勧誘受託意思確認義務" }],
      version: "v1.2", createdBy: "佐藤 コンプラ", createdAt: "2025-09-15",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-11-01",
      changeLog: [
        { date: "2025-11-01", author: "山下 部長", change: "v1.2 本番承認" },
        { date: "2025-09-15", author: "佐藤 コンプラ", change: "初版作成（I-B1-07連鎖設計）" },
      ],
    },
  },
  {
    id: "V-B1-13", type: "V-Rule", typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    title: "断定的判断提供 → DeterministicJudgmentViolation（Critical）",
    article: "第38条第2号", severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-200",
    source: "Req-B1-04", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "勧誘記録に断定的判断の提供（例：「必ず上がる」「絶対損しない」）が含まれる場合に Critical 違反を検知する。即時エスカレーションフラグが付与され、担当者の勧誘資格停止を含む重大対応が求められる。",
    legalBasis: "金商法 第38条第2号（断定的判断の提供禁止）",
    requiredAction: "即時エスカレーション（コンプライアンス→リスク管理委員会→経営層）・担当者の勧誘資格停止・全録音の保全・顧客への謝罪説明",
    fireCount: 1,
    fiboRefs: ["fibo-fbc-fi-fi:OTCDerivative","fibo-be:LegalEntity","fibo-fnd-aap:SalesActivity"],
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
    testCases: [
      { tc: "TC-B1-16", desc: "断定的発言あり → Critical違反", result: "PASS", expected: "Critical違反", actual: "Critical違反" },
      { tc: "TC-B1-17", desc: "断定的発言なし → 非違反",       result: "PASS", expected: "非違反", actual: "非違反" },
      { tc: "TC-B1-18", desc: "「可能性がある」表現 → 非違反", result: "PASS", expected: "非違反", actual: "非違反" },
    ],
    findings: [
      { id: "F-B1-2199", customer: "CC-B1-001 / 株式会社東洋貿易", product: "USD/JPY通貨スワップ 1年", date: "2026-06-14 16:55", severity: "Critical" },
    ],
    lineage: {
      articles: [{ id: "art-38-2h", number: "第38条第2号", title: "断定的判断の提供禁止" }],
      requirements: [{ id: "Req-B1-04", title: "断定的判断提供禁止" }],
      version: "v1.1", createdBy: "田中 法務", createdAt: "2025-10-01",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-11-15",
      changeLog: [
        { date: "2025-11-15", author: "山下 部長", change: "v1.1 即時エスカレーションフラグ追加" },
        { date: "2025-10-01", author: "田中 法務",  change: "初版作成" },
      ],
    },
  },
  {
    id: "V-B1-15", type: "V-Rule", typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    title: "損失補填約束 → LossCompensationViolation（Critical）",
    article: "第39条", severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-200",
    source: "Req-B1-05", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "店頭デリバティブ取引において損失補填または特別利益提供の約束が含まれる場合に Critical 違反を検知する。金商法第39条が禁じる行為であり、即時エスカレーションが必要。",
    legalBasis: "金商法 第39条（損失補填等の禁止）",
    requiredAction: "即時エスカレーション・取引の見直し・顧客への補填約束の無効確認・金融庁への報告検討",
    fireCount: 1,
    fiboRefs: ["fibo-fbc-fi-fi:OTCDerivative","fibo-be:LegalEntity"],
    swrl: `CorporateDerivativeTransaction(?t) ^
hasLossCompensationPromise(?t, true)
→
LossCompensationViolation(?vio) ^
hasViolationSeverity(?vio, :Critical) ^
requiresImmediateEscalation(?vio, true) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-004（山田機工）: 損失補填約束検知 → V-B1-15（Critical）即時エスカレ ✓",
    testCases: [
      { tc: "TC-B1-19", desc: "損失補填約束あり → Critical違反", result: "PASS", expected: "Critical違反", actual: "Critical違反" },
      { tc: "TC-B1-20", desc: "補填約束なし → 非違反",           result: "PASS", expected: "非違反", actual: "非違反" },
    ],
    findings: [
      { id: "F-B1-2145", customer: "CC-B1-005 / 山田機工株式会社", product: "金利キャップ 3年", date: "2026-06-05 13:40", severity: "Critical" },
    ],
    lineage: {
      articles: [{ id: "art-39", number: "第39条", title: "損失補填等の禁止" }],
      requirements: [{ id: "Req-B1-05", title: "損失補填禁止確認" }],
      version: "v1.0", createdBy: "鈴木 法務", createdAt: "2025-08-15",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-09-15",
      changeLog: [
        { date: "2025-09-15", author: "山下 部長", change: "v1.0 本番承認" },
        { date: "2025-08-15", author: "鈴木 法務",  change: "初版作成" },
      ],
    },
  },
  {
    id: "V-B1-16", type: "V-Rule", typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    title: "デリバ無経験×高リスクOTC → ExperienceMismatchViolation（High）",
    article: "第40条", severity: "High", severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-02", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "デリバティブ取引経験がない（ExperienceNone）法人顧客に対して、リスクグレード4以上の高リスクOTC商品を勧誘した場合に経験ミスマッチ違反を検知する。特定投資家除外が適用されない場合に限る。",
    legalBasis: "金商法 第40条（適合性原則）",
    requiredAction: "勧誘を中断し、経験確認・リスク許容度評価を実施。Grade3以下の商品への切り替えを検討。コンプライアンス部へ報告。",
    fireCount: 6,
    fiboRefs: ["fibo-fbc-fi-fi:OTCDerivative","fibo-be:LegalEntity","fibo-fbc:RiskGrade"],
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
    testCases: [
      { tc: "TC-B1-21", desc: "経験なし×Grade4 → 違反",          result: "PASS", expected: "違反", actual: "違反" },
      { tc: "TC-B1-22", desc: "経験あり×Grade4 → 非違反",         result: "PASS", expected: "非違反", actual: "非違反" },
      { tc: "TC-B1-23", desc: "経験なし×Grade3 → 非違反",         result: "PASS", expected: "非違反", actual: "非違反" },
      { tc: "TC-B1-24", desc: "経験なし×Grade5×特定投資家 → スキップ", result: "PASS", expected: "非違反", actual: "非違反" },
    ],
    findings: [
      { id: "F-B1-2198", customer: "CC-B1-007 / 九州食品流通", product: "USD/JPY通貨オプション Grade5", date: "2026-06-13 10:20", severity: "High" },
      { id: "F-B1-2176", customer: "CC-B1-002 / 東海物産株式会社", product: "EUR金利スワップション", date: "2026-06-09 15:45", severity: "High" },
    ],
    lineage: {
      articles: [{ id: "art-40", number: "第40条", title: "適合性原則（経験・知識）" }],
      requirements: [{ id: "Req-B1-02", title: "デリバティブ経験整合性確認" }],
      version: "v1.2", createdBy: "田中 法務", createdAt: "2025-09-05",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-11-01",
      changeLog: [
        { date: "2025-11-01", author: "山下 部長",  change: "v1.2 greaterThan閾値を3に固定（Grade4以上）" },
        { date: "2025-09-05", author: "田中 法務",  change: "初版作成" },
      ],
    },
  },
  {
    id: "V-B1-OPT-01", type: "V-Rule", typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    title: "バリア条件未説明 → BarrierConditionExplanationDeficiency（High）",
    article: "第40条の2", severity: "High", severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-06", status: "確定済", statusCls: "bg-green-100 text-green-700 border-green-200",
    description: "バリア機能（ノックイン・ノックアウト）を含む通貨オプション取引において、バリア条件の説明が未実施の場合に違反を検知する。通貨OP適合性チェックシート（別紙A）のOP説明義務セクションと連動する。",
    legalBasis: "金商法 第40条の2（デリバティブ取引等の特則）",
    requiredAction: "バリア条件の説明資料を作成し顧客に説明。説明記録を作成し証跡管理に登録。",
    fireCount: 2,
    fiboRefs: ["fibo-fbc-fi-fi:BarrierOption","fibo-be:LegalEntity","fibo-fbc-fi-fi:CurrencyOption"],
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
    testCases: [
      { tc: "TC-B1-25", desc: "バリアあり×説明なし → 違反",     result: "PASS", expected: "違反", actual: "違反" },
      { tc: "TC-B1-26", desc: "バリアあり×説明あり → 非違反",   result: "PASS", expected: "非違反", actual: "非違反" },
      { tc: "TC-B1-27", desc: "バリアなし → 適用外",             result: "PASS", expected: "非違反", actual: "非違反" },
    ],
    findings: [
      { id: "F-B1-2202", customer: "CC-B1-004 / 中央貿易株式会社", product: "USD/JPY ノックイン通貨OP", date: "2026-06-15 09:30", severity: "High" },
    ],
    lineage: {
      articles: [{ id: "art-40-2", number: "第40条の2", title: "デリバティブ取引等の特則（通貨OP説明義務）" }],
      requirements: [{ id: "Req-B1-06", title: "通貨OP追加説明義務（バリア条件）" }],
      version: "v1.0", createdBy: "佐藤 コンプラ", createdAt: "2025-10-20",
      approvedBy: "山下 コンプラ部長", approvedAt: "2025-12-01",
      changeLog: [
        { date: "2025-12-01", author: "山下 部長",   change: "v1.0 本番承認" },
        { date: "2025-10-20", author: "佐藤 コンプラ", change: "初版作成（通貨OP別紙A対応）" },
      ],
    },
  },
];

// ── アノテーション ──────────────────────────────────────────────────────────

type LineKind = "comment" | "source" | "body" | "negation" | "head" | "blank";
interface SLine { no: number; raw: string; jp: string; kind: LineKind }

const VAL_JP: Record<string, string> = {
  ":High": "High（高）", ":Critical": "Critical（最重大）", ":Medium": "Medium（中）", ":Low": "Low（低）",
  ":ExperienceNone": "経験なし（ExperienceNone）",
  ":QIICategory": "適格機関投資家（QII）", ":PolicyClass31": "政令31条クラス",
  "true": "真（設定済み）", "false": "偽（未設定）",
};

type PFn = (a: string[]) => string;
const PRED_JP: Record<string, PFn> = {
  CorporateDerivativeTransaction: ([v]) => `${v} が法人向け店頭デリバティブ取引インスタンスである`,
  CorporateCustomer:              ([v]) => `${v} が法人顧客インスタンスである`,
  CurrencyOptionTransaction:      ([v]) => `${v} が通貨オプション取引インスタンスである`,
  HedgePurposeRecord:             ([v]) => `${v} がヘッジ目的証跡記録インスタンスである`,
  SolicitationRefusalRecord:      ([v]) => `${v} が勧誘拒否記録インスタンスである`,
  SolicitationRecord:             ([v]) => `${v} が勧誘記録インスタンスである`,
  CurrencyOptionExplanationRecord:([v]) => `${v} が通貨オプション説明記録インスタンスである`,
  OTCDerivativeProduct:           ([v]) => `${v} が店頭デリバティブ商品インスタンスである`,
  SolicitationConsentMissing:     ([v]) => `${v} が「勧誘受託意思確認未取得（I-B1-07）」中間状態インスタンスである`,
  CorporateHedgeExemptCandidate:  ([v]) => `${v} がヘッジ目的除外候補（I-B1-08）として分類済みである`,
  ProfessionalInvestorExempt:     ([v]) => `${v} が特定投資家 V-Rule 適用除外（I-B1-09）として分類済みである`,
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
  hasBarrierFeature:              ([t, v]) => `取引 ${t} にバリア機能が${v === "true" ? "含まれる" : "含まれない"}`,
  hasViolationSeverity:           ([vio, v]) => `違反 ${vio} の深刻度を「${VAL_JP[v] ?? v}」に設定`,
  greaterThan: ([a, b]) => `${a} ＞ ${b}（数値比較: Grade${Number(b) + 1}以上）`,
  memberOf:    ([v, list]) => `${v} が ${list} のいずれかに属する（memberOf Built-in）`,
};

const HEAD_CLASSES = new Set([
  "SolicitationConsentMissing","CorporateHedgeExemptCandidate","ProfessionalInvestorExempt",
  "SolicitationRefusalViolation","UnsolicitedSolicitationViolation",
  "DeterministicJudgmentViolation","LossCompensationViolation",
  "ExperienceMismatchViolation","BarrierConditionExplanationDeficiency",
]);

const HEAD_JP: Record<string, PFn> = {
  SolicitationConsentMissing:     ([v]) => `【結論】勧誘受託意思確認未取得 中間状態 ${v} を生成する`,
  CorporateHedgeExemptCandidate:  ([v]) => `【結論】${v} を不招請勧誘適用除外候補（ヘッジ目的）として分類する`,
  ProfessionalInvestorExempt:     ([v]) => `【結論】${v} を特定投資家 V-Rule 適用除外として分類する`,
  SolicitationRefusalViolation:   ([v]) => `【結論】再勧誘禁止違反オブジェクト ${v} を生成する`,
  UnsolicitedSolicitationViolation:([v]) => `【結論】不招請勧誘違反オブジェクト ${v} を生成する`,
  DeterministicJudgmentViolation: ([v]) => `【結論】断定的判断提供禁止違反オブジェクト ${v} を生成する`,
  LossCompensationViolation:      ([v]) => `【結論】損失補填・特別利益提供違反オブジェクト ${v} を生成する`,
  ExperienceMismatchViolation:    ([v]) => `【結論】経験ミスマッチ違反オブジェクト ${v} を生成する`,
  BarrierConditionExplanationDeficiency: ([v]) => `【結論】バリア条件説明不足違反オブジェクト ${v} を生成する`,
};

function parseLine(raw: string, isHead: boolean): string {
  const t = raw.trim().replace(/\s*\^\s*$/, "");
  if (t.startsWith("NOT ")) {
    const inner = t.slice(4).trim();
    const base = parseLine(inner, false);
    return `【否定】${base} が存在しない（negation-as-failure）`;
  }
  const m = t.match(/^(?:[a-zA-Z][a-zA-Z0-9\-]*:)?([A-Za-z]\w*)\(([^)]*)\)/);
  if (m) {
    const [, pred, argsRaw] = m;
    const args = argsRaw.split(",").map((a) => a.trim());
    if (isHead && HEAD_CLASSES.has(pred) && HEAD_JP[pred]) return HEAD_JP[pred](args);
    const fn = PRED_JP[pred];
    const body = fn ? fn(args) : `${pred}(${args.join(", ")})`;
    return isHead ? `【結論】${body}` : body;
  }
  const bi = t.match(/^swrlb:([A-Za-z]\w*)\(([^)]*)\)/);
  if (bi) {
    const [, pred, argsRaw] = bi;
    const args = argsRaw.split(",").map((a) => a.trim());
    const fn = PRED_JP[pred];
    return fn ? fn(args) : `swrlb:${pred}(${args.join(", ")})`;
  }
  return t || raw;
}

function buildAnnotated(rule: RuleData): SLine[] {
  const lines: SLine[] = [
    { no: 1, raw: `# ${rule.id}: ${rule.title}`, jp: "コメント: ルール識別子・名称（機械可読 ID）", kind: "comment" },
    { no: 2, raw: `# source: ${rule.source} / v1.0`, jp: `参照法令要件: ${rule.source}`, kind: "source" },
  ];
  let inHead = false;
  rule.swrl.split("\n").forEach((raw) => {
    const no = lines.length + 1;
    const t = raw.trim();
    if (t === "") { lines.push({ no, raw, jp: "（空行）", kind: "blank" }); return; }
    if (t === "→") { inHead = true; lines.push({ no, raw, jp: "【区切り】以下が結論（THEN 部）", kind: "head" }); return; }
    if (t.startsWith("→")) {
      inHead = true;
      lines.push({ no, raw, jp: parseLine(t.slice(1).trim().replace(/\s*\^\s*$/, ""), true), kind: "head" });
      return;
    }
    if (inHead) { lines.push({ no, raw, jp: parseLine(t.replace(/\s*\^\s*$/, ""), true), kind: "head" }); return; }
    const content = t.replace(/\s*\^\s*$/, "");
    lines.push({ no, raw, jp: parseLine(content, false), kind: content.startsWith("NOT ") ? "negation" : "body" });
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

const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中", Low: "低" };
const SEV_STYLE: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High: "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Low: "bg-slate-100 text-slate-600 border-slate-200",
};

// ── メインコンポーネント ──────────────────────────────────────────────────────

export default function B1SwrlWorkbench() {
  const [activeId, setActiveId]   = useState("I-B1-07");
  const [activeTab, setActiveTab] = useState("code");
  const [copied, setCopied]       = useState<string | null>(null);
  const [pelletOpen, setPelletOpen] = useState(false);
  const [pelletLogs, setPelletLogs] = useState<{ text: string; kind: "info"|"ok"|"warn"|"err" }[]>([]);
  const [pelletDone, setPelletDone] = useState(false);

  const rule = RULES.find((r) => r.id === activeId) ?? RULES[0];
  const annotated = buildAnnotated(rule);

  // AST 解析
  const bodyLines = annotated.filter((l) => l.kind === "body" || l.kind === "negation");
  const headLines = annotated.filter((l) => l.kind === "head" && l.raw !== "→");
  const biLines   = annotated.filter((l) => l.raw.trim().startsWith("swrlb:"));

  function runPellet() {
    setPelletOpen(true); setPelletDone(false); setPelletLogs([]);
    const steps: { text: string; kind: "info"|"ok"|"warn"|"err"; delay: number }[] = [
      { text: "▶  Pellet 2.5 OWL DL Reasoner 起動",                                                 delay: 350, kind: "info" },
      { text: "   OWL/XML オントロジー読み込み  (fsa.owl · fibo-fbc.owl · fibo-fnd.owl)",            delay: 500, kind: "ok"   },
      { text: `   SWRL ルール読み込み  ${rule.id} — ${rule.title}`,                                  delay: 350, kind: "ok"   },
      { text: "   SWRL 構文チェック (W3C SWRL 2004)  →  OK",                                        delay: 450, kind: "ok"   },
      { text: "   OWL DL Safety check (Unsafe Variable 検出)  →  PASS",                              delay: 400, kind: "ok"   },
      { text: "   クラス階層整合・分類推論 (ABox/TBox)  →  PASS",                                    delay: 500, kind: "ok"   },
      { text: `   FIBO 参照解決  ${rule.fiboRefs.length}/${rule.fiboRefs.length} クラス  →  OK`,     delay: 400, kind: "ok"   },
      { text: "   SWRLAPI 互換性チェック  →  PASS",                                                  delay: 350, kind: "ok"   },
      { text: "   XAI Proof-tree 生成  →  OK (depth=4)",                                             delay: 400, kind: "ok"   },
      { text: `   Sandbox dry-run  →  ${rule.testCases.length}/${rule.testCases.length} PASS`,        delay: 550, kind: "ok"   },
      { text: "─".repeat(55),                                                                         delay: 150, kind: "info" },
      { text: "✓  PELLET DRY-RUN  PASSED  (全チェック通過)",                                         delay: 200, kind: "ok"   },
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

  const handleCopy = () => {
    navigator.clipboard.writeText(rule.swrl);
    setCopied(rule.id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">

      {/* 戻るリンク */}
      <Link href="/b1/rules" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1">
        <ArrowLeft className="w-3.5 h-3.5" /> SWRLルール（I/V）一覧に戻る
      </Link>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "I-Rules（中間推論）", value: RULES.filter((r) => r.type === "I-Rule").length, color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-100" },
          { label: "V-Rules（違反検知）", value: RULES.filter((r) => r.type === "V-Rule").length, color: "text-amber-700",  bg: "bg-amber-50 border-amber-100"   },
          { label: "Critical違反ルール",  value: RULES.filter((r) => r.severity === "Critical").length, color: "text-red-700", bg: "bg-red-50 border-red-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[260px_1fr] gap-4 items-start">

        {/* ── ルール選択リスト ── */}
        <Card className="sticky top-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-slate-600 uppercase tracking-wide">ルール一覧</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {RULES.map((r) => (
                <button key={r.id} onClick={() => { setActiveId(r.id); setActiveTab("code"); }}
                  className={cn("w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors",
                    activeId === r.id && "bg-violet-50 border-r-2 border-violet-500")}>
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

        {/* ── 詳細パネル ── */}
        <div className="space-y-4 min-w-0">

          {/* ヘッダー */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <Badge className="bg-blue-600 text-white font-mono text-sm px-3">{rule.id}</Badge>
                <Badge variant="outline" className={cn("text-[10px] font-mono", rule.type === "V-Rule" ? "bg-red-50 text-red-700 border-red-200" : "bg-teal-50 text-teal-700 border-teal-200")}>{rule.type}</Badge>
                <Badge variant="outline" className={cn("text-[10px]", SEV_STYLE[rule.severity])}>{SEV_JP[rule.severity] ?? rule.severity}</Badge>
                <Badge variant="outline" className="text-[10px] font-mono text-slate-400">{rule.lineage.version}</Badge>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">{rule.title}</h1>
              <p className="text-xs text-slate-400 mt-1 font-mono">{rule.legalBasis}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border rounded-lg shadow-sm">
                <Activity className="w-4 h-4 text-primary" />
                <div>
                  <div className="text-[9px] text-muted-foreground uppercase font-medium">検知数(30日)</div>
                  <div className="font-mono font-bold text-lg leading-none">{rule.fireCount}</div>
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

          {/* タブ */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-white border border-border shadow-sm h-9">
              {[
                { value: "code",       icon: <Code2 className="w-3 h-3" />,       label: "ルールコード" },
                { value: "ast",        icon: <Network className="w-3 h-3" />,      label: "AST" },
                { value: "meta",       icon: <Layers className="w-3 h-3" />,       label: "メタ情報" },
                { value: "lineage",    icon: <GitBranch className="w-3 h-3" />,    label: "系譜・根拠" },
                { value: "validation", icon: <FlaskConical className="w-3 h-3" />, label: "検証" },
                { value: "findings",   icon: <AlertCircle className="w-3 h-3" />,  label: "検知履歴" },
              ].map((t) => (
                <TabsTrigger key={t.value} value={t.value}
                  className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 gap-1">
                  {t.icon}{t.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* ── ルールコード ── */}
            <TabsContent value="code" className="mt-3 space-y-4">
              <Card className="bg-white border-border shadow-sm overflow-hidden">
                <CardHeader className="px-4 py-2.5 border-b border-border bg-slate-50 flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-xs font-semibold text-slate-700">{rule.id} — 完全SWRLコード ＋ 行ごとの対訳</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {(["body","negation","head"] as LineKind[]).map((k) => (
                        <span key={k} className={cn("px-1.5 py-0.5 rounded text-[8px] font-medium", KIND_STYLE[k].badge)}>
                          {KIND_STYLE[k].label}
                        </span>
                      ))}
                    </div>
                    <Badge variant="outline" className="text-[9px] font-mono text-slate-400">{rule.lineage.version} 確定</Badge>
                    <button onClick={handleCopy}
                      className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-600 border border-slate-200 px-2 py-0.5 rounded hover:bg-slate-50 transition-colors">
                      {copied === rule.id ? <CheckCircle2 className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      {copied === rule.id ? "コピー済" : "コピー"}
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid bg-slate-700 border-b border-slate-600" style={{ gridTemplateColumns: "2.5rem 1fr 1fr" }}>
                    <div className="px-2 py-1.5 text-[9px] text-slate-400 font-semibold text-center">#</div>
                    <div className="px-3 py-1.5 text-[9px] text-slate-300 font-semibold border-l border-slate-600">SWRLコード</div>
                    <div className="px-3 py-1.5 text-[9px] text-slate-300 font-semibold border-l border-slate-600">日本語説明</div>
                  </div>
                  {annotated.map((sl) => {
                    const s = KIND_STYLE[sl.kind];
                    return (
                      <div key={sl.no} className={cn("grid border-b border-slate-800 last:border-0 group transition-colors", s.row)}
                        style={{ gridTemplateColumns: "2.5rem 1fr 1fr" }}>
                        <div className="px-2 py-2 text-[9px] text-slate-500 font-mono text-right select-none border-r border-slate-700 flex items-start justify-end pt-2.5">{sl.no}</div>
                        <div className="px-3 py-2 border-r border-slate-700 min-w-0">
                          <code className={cn("text-[10.5px] font-mono leading-5 whitespace-pre-wrap break-all",
                            sl.kind === "comment" || sl.kind === "source" ? "text-slate-500 italic" :
                            sl.kind === "head"     ? "text-emerald-300" :
                            sl.kind === "negation" ? "text-purple-300"  :
                            sl.kind === "blank"    ? "text-slate-600"   : "text-slate-100")}>
                            {sl.raw || " "}
                          </code>
                        </div>
                        <div className="px-3 py-2 flex items-start gap-2 min-w-0">
                          <span className={cn("mt-0.5 flex-shrink-0 text-[8px] font-semibold px-1.5 py-0.5 rounded", s.badge)}>{s.label}</span>
                          <span className={cn("text-[11px] leading-5",
                            sl.kind === "comment" || sl.kind === "source" ? "text-slate-400 italic" :
                            sl.kind === "head"     ? "text-emerald-200 font-medium" :
                            sl.kind === "negation" ? "text-purple-200 font-medium"  :
                            sl.kind === "blank"    ? "text-slate-500 italic"        : "text-slate-200")}>
                            {sl.jp}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* メタカード */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                <Card className="bg-blue-50 border-blue-200 shadow-sm md:col-span-2">
                  <CardContent className="p-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[10px] text-blue-600 font-semibold uppercase tracking-wider">
                      <BookOpen className="w-3 h-3" /> ルールの意味
                    </div>
                    <p className="text-sm text-blue-900 leading-relaxed">{rule.description}</p>
                  </CardContent>
                </Card>
                <Card className="bg-white border-border shadow-sm">
                  <CardContent className="p-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                      <Shield className="w-3 h-3" /> 法令根拠
                    </div>
                    <p className="text-sm text-slate-700">{rule.legalBasis}</p>
                  </CardContent>
                </Card>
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
                <Card className="bg-white border-border shadow-sm">
                  <CardHeader className="px-4 py-2.5 border-b border-border">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-slate-400" />
                      <span className="text-xs font-semibold text-slate-700">前提条件 (Body)</span>
                      <Badge variant="secondary" className="text-[9px] ml-auto">{bodyLines.length}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 space-y-2">
                    {bodyLines.map((l, i) => (
                      <div key={i} className={cn("border rounded-lg p-2.5 hover:border-blue-200 transition-colors",
                        l.kind === "negation" ? "bg-purple-50 border-purple-200" : "bg-slate-50 border-slate-200 hover:bg-blue-50")}>
                        <div className="font-mono text-[10px] font-bold text-slate-800 break-all">{l.raw.replace(/\s*\^\s*$/, "").trim()}</div>
                        <div className="text-[9px] text-slate-500 mt-0.5 leading-snug">{l.jp}</div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Card className="bg-white border-border shadow-sm">
                  <CardHeader className="px-4 py-2.5 border-b border-border">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-indigo-400" />
                      <span className="text-xs font-semibold text-slate-700">組み込み述語 (Builtins)</span>
                      <Badge variant="secondary" className="text-[9px] ml-auto">{biLines.length}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 space-y-2">
                    {biLines.length === 0 && <p className="text-[11px] text-slate-400 italic text-center py-4">組み込み述語なし</p>}
                    {biLines.map((l, i) => (
                      <div key={i} className="border border-indigo-200 rounded-lg p-2.5 bg-indigo-50">
                        <div className="font-mono text-[10px] font-bold text-indigo-700 break-all">{l.raw.replace(/\s*\^\s*$/, "").trim()}</div>
                        <div className="text-[9px] text-indigo-500 mt-0.5">{l.jp}</div>
                        <div className="text-[8px] text-indigo-400 mt-1">W3C SWRL Built-in</div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Card className="bg-white border-border shadow-sm">
                  <CardHeader className="px-4 py-2.5 border-b border-border">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-xs font-semibold text-slate-700">結論 (Head)</span>
                      <Badge variant="secondary" className="text-[9px] ml-auto">{headLines.length}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 space-y-2">
                    {headLines.map((l, i) => (
                      <div key={i} className="border border-emerald-200 rounded-lg p-2.5 bg-emerald-50">
                        <div className="font-mono text-[10px] font-bold text-emerald-800 break-all">{l.raw.replace(/\s*\^\s*$/, "").trim()}</div>
                        <div className="text-[9px] text-emerald-600 mt-0.5 leading-snug">{l.jp}</div>
                      </div>
                    ))}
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
                      { label: "ルールID",    value: rule.id,            mono: true },
                      { label: "ルール名",    value: rule.title,         mono: false },
                      { label: "種別",        value: rule.type,          mono: true },
                      { label: "重大度",      value: SEV_JP[rule.severity] ?? rule.severity, mono: false },
                      { label: "バージョン",  value: rule.lineage.version, mono: true },
                      { label: "法令根拠",    value: rule.legalBasis,    mono: false },
                      { label: "FIBO参照数",  value: `${rule.fiboRefs.length}件`, mono: false },
                    ].map((row, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0 hover:bg-muted/20">
                        <span className="text-[11px] text-slate-400 w-24 flex-shrink-0">{row.label}</span>
                        <span className={cn("text-xs flex-1", row.mono ? "font-mono text-slate-700" : "text-slate-700")}>{row.value}</span>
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
                      { label: "作成者",       value: rule.lineage.createdBy },
                      { label: "作成日",       value: rule.lineage.createdAt },
                      { label: "承認者",       value: rule.lineage.approvedBy },
                      { label: "承認日",       value: rule.lineage.approvedAt },
                      { label: "直近30日検知", value: `${rule.fireCount}件` },
                      { label: "最終更新",     value: rule.lineage.approvedAt },
                    ].map((row, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0 hover:bg-muted/20">
                        <span className="text-[11px] text-slate-400 w-24 flex-shrink-0">{row.label}</span>
                        <span className="text-xs text-slate-700 flex-1">{row.value}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
              {rule.fiboRefs.length > 0 && (
                <Card className="bg-white border-border shadow-sm mt-4">
                  <CardHeader className="px-4 py-3 border-b border-border">
                    <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-teal-600" /> FIBO オントロジー参照
                    </span>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="flex flex-wrap gap-2">
                      {rule.fiboRefs.map((ref) => (
                        <code key={ref} className="text-[10px] px-2 py-1 bg-teal-50 border border-teal-200 text-teal-700 rounded font-mono">{ref}</code>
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
                  <div className="flex items-center gap-2 flex-wrap mb-6">
                    <div className="space-y-1">
                      {rule.lineage.articles.map((a) => (
                        <div key={a.id} className="border-2 border-amber-200 bg-amber-50 rounded-lg px-3 py-2">
                          <div className="text-[9px] text-amber-500 font-bold uppercase">法令条文</div>
                          <div className="font-mono text-xs font-bold text-amber-700">{a.number}</div>
                          <div className="text-[10px] text-amber-600">{a.title}</div>
                        </div>
                      ))}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                    <div className="space-y-1">
                      {rule.lineage.requirements.map((r) => (
                        <div key={r.id} className="border-2 border-blue-200 bg-blue-50 rounded-lg px-3 py-2">
                          <div className="text-[9px] text-blue-500 font-bold uppercase">法令要件</div>
                          <div className="font-mono text-xs font-bold text-blue-700">{r.id}</div>
                          <div className="text-[10px] text-blue-600">{r.title}</div>
                        </div>
                      ))}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                    <div className="border-2 border-red-200 bg-red-50 rounded-lg px-3 py-2">
                      <div className="text-[9px] text-red-500 font-bold uppercase">SWRLルール</div>
                      <div className="font-mono text-xs font-bold text-red-700">{rule.id}</div>
                      <div className="text-[10px] text-red-600">{rule.title}</div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-3">
                      <Clock className="w-3 h-3" /> 変更履歴
                    </div>
                    <div className="space-y-2">
                      {rule.lineage.changeLog.map((entry, i) => (
                        <div key={i} className="flex items-start gap-3 text-xs">
                          <div className="flex-shrink-0 w-24 text-slate-400 font-mono">{entry.date}</div>
                          <div className="flex-shrink-0 w-24 font-semibold text-slate-600">{entry.author}</div>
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
                    {[
                      "SWRL 構文 OK (W3C SWRL 公式)",
                      "OWL2 DL Safe Rule 準拠 / 矛盾検出",
                      "クラス階層整合・分類推論 (Pellet 2.5)",
                      `FIBO参照: ${rule.fiboRefs.length}/${rule.fiboRefs.length} 解決 / SWRLAPI 互換`,
                      "説明可能性 (XAI) — proof tree 取得済",
                    ].map((label, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span className="text-[11px] text-slate-700">{label}</span>
                      </div>
                    ))}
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
                    {rule.testCases.map((tc, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-0">
                        <Badge variant="outline" className={cn("text-[9px] font-mono w-14 text-center flex-shrink-0",
                          tc.result === "PASS" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200")}>
                          {tc.result}
                        </Badge>
                        <span className="text-[10px] font-mono text-slate-400 w-16 flex-shrink-0">{tc.tc}</span>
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
                      {rule.id} による直近の検知 — {rule.fireCount}件 (過去30日)
                    </span>
                  </div>
                  <Link href="/b1/violations">
                    <Button variant="outline" size="sm" className="text-xs gap-1">
                      <FileText className="w-3 h-3" /> 全件表示
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="p-0">
                  {rule.findings.length === 0 && (
                    <p className="text-sm text-slate-400 text-center py-8">直近30日の検知なし</p>
                  )}
                  {rule.findings.map((f, i) => (
                    <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/20">
                      <Badge className={cn("text-[9px] font-mono flex-shrink-0",
                        f.severity === "Critical" ? "bg-red-500 text-white" : "bg-orange-500 text-white")}>
                        {SEV_JP[f.severity]}
                      </Badge>
                      <span className="font-mono text-[10px] text-blue-600 hover:underline cursor-pointer w-28 flex-shrink-0">{f.id}</span>
                      <span className="text-[11px] text-slate-700 flex-1">{f.customer}</span>
                      <span className="text-[11px] text-slate-500 hidden md:block truncate max-w-[200px]">{f.product}</span>
                      <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">{f.date}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <div className="mt-2 flex gap-2">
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
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Pellet モーダル */}
      {pelletOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-2xl border border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-semibold text-slate-100">Pellet 2.5 — OWL DL ドライラン</span>
                <span className="text-[10px] font-mono bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded">{rule.id}</span>
              </div>
              <button onClick={() => setPelletOpen(false)} className="text-slate-400 hover:text-slate-100 text-xl leading-none px-1">×</button>
            </div>
            <div className="p-4 font-mono text-[12px] leading-6 overflow-y-auto flex-1 space-y-0.5 min-h-[200px]">
              {pelletLogs.map((log, i) => (
                <div key={i} className={log.kind === "ok" ? "text-emerald-400" : log.kind === "warn" ? "text-amber-400" : log.kind === "err" ? "text-red-400" : "text-slate-500"}>
                  {log.text}
                </div>
              ))}
              {!pelletDone && <div className="text-slate-500 animate-pulse">▌</div>}
            </div>
            {pelletDone && (
              <div className="border-t border-slate-700 px-4 py-4 bg-slate-800 space-y-3 shrink-0">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-emerald-900/50 border border-emerald-700 text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" /> 全チェック通過 — Pellet DRY-RUN PASSED
                </div>
                <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                  {["SWRL構文","OWL DL Safe","クラス整合","FIBO参照","XAI"].map((c) => (
                    <div key={c} className="rounded px-2 py-1.5 font-semibold border leading-tight bg-emerald-900/50 text-emerald-400 border-emerald-700">✓<br/>{c}</div>
                  ))}
                </div>
                <div className="text-[11px] font-mono px-3 py-2 rounded border text-emerald-300 bg-emerald-900/30 border-emerald-800">
                  Sandbox: {rule.testCases.length}/{rule.testCases.length} PASS
                </div>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant="outline" onClick={() => setPelletOpen(false)}
                    className="text-xs flex-1 border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-slate-100">閉じる</Button>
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

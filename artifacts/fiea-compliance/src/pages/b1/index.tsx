import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import {
  ArrowRight, Shield, AlertOctagon, CheckCircle2, Clock,
  TrendingUp, FileWarning, Brain, Database, GitBranch,
  Building2, Layers, BadgeAlert, FileText,
} from "lucide-react";

type NodeColor = "blue" | "indigo" | "violet" | "orange" | "red" | "green" | "amber" | "slate";

const COLOR_MAP: Record<NodeColor, { border: string; bg: string; icon: string; count: string }> = {
  blue:   { border: "border-blue-200",   bg: "bg-blue-50",   icon: "text-blue-600",   count: "text-blue-700"   },
  indigo: { border: "border-indigo-200", bg: "bg-indigo-50", icon: "text-indigo-600", count: "text-indigo-700" },
  violet: { border: "border-violet-200", bg: "bg-violet-50", icon: "text-violet-600", count: "text-violet-700" },
  orange: { border: "border-orange-200", bg: "bg-orange-50", icon: "text-orange-600", count: "text-orange-700" },
  red:    { border: "border-red-200",    bg: "bg-red-50",    icon: "text-red-600",    count: "text-red-700"    },
  green:  { border: "border-green-200",  bg: "bg-green-50",  icon: "text-green-600",  count: "text-green-700"  },
  amber:  { border: "border-amber-200",  bg: "bg-amber-50",  icon: "text-amber-600",  count: "text-amber-700"  },
  slate:  { border: "border-slate-200",  bg: "bg-slate-50",  icon: "text-slate-500",  count: "text-slate-600"  },
};

function FlowNode({
  icon, label, sub, count, countLabel, color, href, dim,
}: {
  icon: React.ReactNode; label: string; sub?: string; count?: number;
  countLabel?: string; color: NodeColor; href?: string; dim?: boolean;
}) {
  const c = COLOR_MAP[color];
  const inner = (
    <div className={cn(
      "flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-lg border shadow-sm min-w-[84px] w-[84px] transition-all",
      c.border, c.bg,
      href && "cursor-pointer hover:shadow-md hover:scale-105",
      dim && "opacity-40",
    )}>
      <div className={cn("w-7 h-7 flex items-center justify-center rounded-md", c.icon)}>{icon}</div>
      {count !== undefined && <div className={cn("text-2xl font-bold leading-none", c.count)}>{count}</div>}
      <div className="text-center">
        <div className="text-[11px] font-semibold text-slate-700 leading-tight">{label}</div>
        {sub        && <div className="text-[10px] text-slate-400 leading-tight">{sub}</div>}
        {countLabel && <div className={cn("text-[10px] font-medium leading-tight", c.count)}>{countLabel}</div>}
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function Arrow({ down }: { down?: boolean }) {
  if (down) return (
    <div className="flex flex-col items-center text-slate-300 my-0.5">
      <div className="w-px h-4 bg-slate-200" />
      <ArrowRight className="w-3 h-3 rotate-90 text-slate-400" />
    </div>
  );
  return (
    <div className="flex items-center self-center">
      <div className="w-3 h-px bg-slate-300" />
      <ArrowRight className="w-3 h-3 text-slate-400" />
    </div>
  );
}

function SevBadge({ sev }: { sev: string }) {
  const map: Record<string, string> = {
    Critical: "bg-red-100 text-red-700 border-red-200",
    High:     "bg-orange-100 text-orange-700 border-orange-200",
    Medium:   "bg-yellow-100 text-yellow-700 border-yellow-200",
    Low:      "bg-slate-100 text-slate-500 border-slate-200",
  };
  const jp: Record<string, string> = { Critical: "重大", High: "高", Medium: "中", Low: "低" };
  return (
    <span className={cn("text-[11px] font-semibold border px-1.5 py-0.5 rounded", map[sev] ?? map.Low)}>
      {jp[sev] ?? sev}
    </span>
  );
}

const KPI = [
  { label: "OTC取引件数",   value: 127, sub: "今月累計",    icon: <Database className="w-5 h-5" />,     color: "text-blue-600",   bg: "bg-blue-50",   border: "border-blue-100" },
  { label: "適合判定済",    value: 98,  sub: "適合 + 条件付", icon: <CheckCircle2 className="w-5 h-5" />, color: "text-green-600",  bg: "bg-green-50",  border: "border-green-100" },
  { label: "違反検知",      value: 14,  sub: "是正待ち含む",  icon: <AlertOctagon className="w-5 h-5" />,  color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-100" },
  { label: "Critical件数",  value: 3,   sub: "即時対応必要",  icon: <BadgeAlert className="w-5 h-5" />,   color: "text-red-600",    bg: "bg-red-50",    border: "border-red-100" },
];

const RECENT_VIOLATIONS = [
  { id: "V-B1-13-001", customer: "株式会社東洋貿易", product: "USD/JPY 通貨オプション", rule: "V-B1-13", ruleName: "断定的判断提供",       sev: "Critical", date: "2026-06-13", status: "Open" },
  { id: "V-B1-15-001", customer: "山田機工株式会社",  product: "金利スワップ 5年",       rule: "V-B1-15", ruleName: "損失補填禁止",         sev: "Critical", date: "2026-06-12", status: "Escalated" },
  { id: "V-B1-16-001", customer: "東海物産株式会社",  product: "USD/JPY 通貨スワップ",   rule: "V-B1-16", ruleName: "デリバ無経験×高リスク", sev: "High",     date: "2026-06-12", status: "InReview" },
  { id: "V-B1-12-001", customer: "関西精機株式会社",  product: "金利キャップ",           rule: "V-B1-12", ruleName: "不招請勧誘",           sev: "High",     date: "2026-06-11", status: "InReview" },
  { id: "VOPT01-001",  customer: "中央貿易株式会社",  product: "ノックイン通貨オプション", rule: "V-B1-OPT-01", ruleName: "バリア条件未説明", sev: "High",     date: "2026-06-10", status: "Open" },
];

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-yellow-100 text-yellow-700 border-yellow-200",
};
const STATUS_CLS: Record<string, string> = {
  Open:      "bg-red-100 text-red-700",
  InReview:  "bg-amber-100 text-amber-700",
  Escalated: "bg-purple-100 text-purple-700",
  Resolved:  "bg-green-100 text-green-700",
};
const STATUS_JP: Record<string, string> = {
  Open: "未対応", InReview: "審査中", Escalated: "エスカレ済", Resolved: "対応済",
};

const RULE_COVERAGE = [
  { id: "V-B1-11", name: "再勧誘禁止違反",             sev: "High",     basis: "金商法第38条の2第2号", checks: 127, triggered: 2 },
  { id: "V-B1-12", name: "不招請勧誘",                 sev: "High",     basis: "金商法第38条の2第1号", checks: 127, triggered: 1 },
  { id: "V-B1-13", name: "断定的判断提供",             sev: "Critical", basis: "金商法第38条第2号",    checks: 127, triggered: 1 },
  { id: "V-M1-08", name: "書面未交付",                 sev: "High",     basis: "金商法第37条の3",      checks: 127, triggered: 2 },
  { id: "V-B1-08B",name: "書面有効期限切れ",           sev: "High",     basis: "金商法第37条の3",      checks: 127, triggered: 1 },
  { id: "V-B1-16", name: "デリバ無経験×高リスクOTC",  sev: "High",     basis: "金商法第40条",         checks: 127, triggered: 3 },
  { id: "V-M1-02", name: "高リスク×低資産",            sev: "High",     basis: "金商法第40条",         checks: 127, triggered: 2 },
  { id: "V-B1-15", name: "損失補填禁止",               sev: "Critical", basis: "金商法第39条",         checks: 127, triggered: 1 },
  { id: "V-B1-14", name: "通貨オプション非線形未説明", sev: "High",     basis: "金商法第37条の3",      checks: 89,  triggered: 1 },
  { id: "V-B1-OPT-01", name: "バリア条件未説明",      sev: "High",     basis: "金商法第37条の3",      checks: 43,  triggered: 1 },
  { id: "V-B1-OPT-03", name: "実需なし通貨オプション", sev: "High",    basis: "金商法第40条",         checks: 89,  triggered: 0 },
];

export default function B1Dashboard() {
  return (
    <div className="max-w-7xl mx-auto space-y-5">

      {/* ── ヘッダー ── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Layers className="w-6 h-6 text-violet-600" />
            <h1 className="text-3xl font-bold tracking-tight">B1 OTCデリバ適合性原則ダッシュボード</h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">v2.0</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            金商法第40条・第38条の2に基づくデリバティブ取引適合性原則 — SWRL知識モデル デリバティブ対応版
          </p>
        </div>
        <Link href="/b1/decision-flow">
          <div className="flex items-center gap-1.5 text-sm font-medium text-violet-600 hover:text-violet-800 cursor-pointer border border-violet-200 bg-violet-50 px-3 py-1.5 rounded-lg transition-all hover:shadow-sm">
            <GitBranch className="w-4 h-4" />
            デシジョンフロー
          </div>
        </Link>
      </div>

      {/* ── KPI ── */}
      <div className="grid grid-cols-4 gap-4">
        {KPI.map((k) => (
          <Card key={k.label} className={cn("border", k.border)}>
            <CardContent className="pt-5 pb-4 flex items-center gap-4">
              <div className={cn("w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0", k.bg, k.color)}>
                {k.icon}
              </div>
              <div>
                <div className={cn("text-3xl font-bold leading-none", k.color)}>{k.value}</div>
                <div className="text-[13px] font-medium text-slate-600 mt-1">{k.label}</div>
                <div className="text-[11px] text-slate-400">{k.sub}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── ワークフロー ── */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-violet-500" />
            OTCデリバティブ適合性チェックフロー（今月）
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <FlowNode icon={<Building2 className="w-4 h-4" />} label="法人顧客" sub="CDD取込"      count={127} color="blue" />
            <Arrow />
            <FlowNode icon={<FileText className="w-4 h-4" />}   label="勧誘意思" sub="確認済"       count={118} color="indigo" />
            <Arrow />
            <FlowNode icon={<FileText className="w-4 h-4" />}   label="書面交付" sub="37条の3"      count={115} color="violet" />
            <Arrow />
            <FlowNode icon={<Shield className="w-4 h-4" />}     label="適合判定" sub="SWRL推論"     count={109} color="blue" href="/b1/decision-flow" />
            <Arrow />
            <FlowNode icon={<Brain className="w-4 h-4" />}      label="違反検知" sub="B1ルール"     count={14}  color="orange" href="/b1/violations" />
            <Arrow />
            <FlowNode icon={<AlertOctagon className="w-4 h-4" />} label="是正対応" sub="エスカレ"  count={3}   color="red" href="/b1/violations" />
            <Arrow />
            <FlowNode icon={<CheckCircle2 className="w-4 h-4" />} label="完了"    sub="適合済"      count={98}  color="green" />
          </div>
        </CardContent>
      </Card>

      {/* ── 下段 2列 ── */}
      <div className="grid grid-cols-[1fr_440px] gap-5">

        {/* ── ルールカバレッジ ── */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Shield className="w-4 h-4 text-violet-500" />
              ルールカバレッジ（B1 V-Rules / V-M1継承）
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-500 w-[130px]">規則ID</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-500">規則名</th>
                    <th className="text-center px-3 py-2.5 font-semibold text-slate-500 w-[64px]">重篤度</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-slate-500 w-[64px]">チェック</th>
                    <th className="text-right px-3 py-2.5 font-semibold text-slate-500 w-[48px]">検知</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-slate-500 w-[110px]">検知率</th>
                  </tr>
                </thead>
                <tbody>
                  {RULE_COVERAGE.map((r, i) => {
                    const rate = r.checks > 0 ? (r.triggered / r.checks) * 100 : 0;
                    return (
                      <tr key={r.id} className={cn("border-b border-slate-50", i % 2 === 0 ? "bg-white" : "bg-slate-50/40")}>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-violet-700">{r.id}</td>
                        <td className="px-3 py-2.5 text-slate-700">{r.name}</td>
                        <td className="px-3 py-2.5 text-center"><SevBadge sev={r.sev} /></td>
                        <td className="px-3 py-2.5 text-right text-slate-500">{r.checks}</td>
                        <td className="px-3 py-2.5 text-right font-semibold text-slate-700">{r.triggered}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={cn("h-full rounded-full", r.triggered === 0 ? "bg-green-400" : r.sev === "Critical" ? "bg-red-500" : "bg-orange-400")}
                                style={{ width: `${Math.max(rate * 3, rate > 0 ? 8 : 0)}%`, maxWidth: "100%" }}
                              />
                            </div>
                            <span className="text-[11px] text-slate-400 w-9 text-right">{rate.toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* ── 直近違反 + I-Rules ── */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <FileWarning className="w-4 h-4 text-orange-500" />
                  直近の違反（B1）
                </CardTitle>
                <Link href="/b1/violations">
                  <span className="text-[12px] text-violet-600 hover:underline cursor-pointer">すべて表示 →</span>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-50">
                {RECENT_VIOLATIONS.map((v) => (
                  <div key={v.id} className="px-3 py-3">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="font-mono text-[11px] text-violet-600">{v.rule}</div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <SevBadge sev={v.sev} />
                        <span className={cn("text-[11px] font-semibold px-1.5 py-0.5 rounded", STATUS_CLS[v.status])}>
                          {STATUS_JP[v.status]}
                        </span>
                      </div>
                    </div>
                    <div className="text-[13px] font-medium text-slate-700 truncate">{v.customer}</div>
                    <div className="text-[11px] text-slate-400 truncate">{v.product} — {v.ruleName}</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">{v.date}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* ── I-Rules サマリ ── */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Brain className="w-4 h-4 text-indigo-500" />
                中間推論クラス（I-Rules）
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { id: "I-B1-07", name: "SolicitationConsentMissing",     sev: "High",   new: true },
                  { id: "I-B1-08", name: "CorporateHedgeExemptCandidate",  sev: "Medium", new: true },
                  { id: "I-B1-09", name: "ProfessionalInvestorExempt",     sev: "Low",    new: true },
                  { id: "I-M1-05", name: "HighRiskInstrument",             sev: "High",   new: false },
                  { id: "I-M1-06", name: "UltraHighRiskInstrument",        sev: "High",   new: false },
                ].map((r) => (
                  <div key={r.id} className="flex items-center justify-between bg-slate-50 rounded px-3 py-2 border border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-indigo-600">{r.id}</span>
                      {r.new && <span className="text-[10px] bg-violet-100 text-violet-600 px-1.5 rounded font-semibold">NEW</span>}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-500 truncate max-w-[140px]">{r.name}</span>
                      <SevBadge sev={r.sev} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

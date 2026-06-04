import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import {
  Scale, ShieldAlert, CheckCircle2, AlertTriangle,
  ArrowRight, Lock, Eye, FileCheck, Handshake,
  Zap, TrendingUp, Clock, BookOpen,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { m4SwrlRules } from "@/data/m4-swrl-rules";

// ── 静的モックデータ ─────────────────────────────────────────────────────────

const MOCK = {
  totalTransactions: 42,
  coiDetected: 8,
  violationCount: 12,
  disclosureRate: 75,
  criticalCount: 5,
  highCount: 5,
  mediumCount: 2,
  complianceRate: 71,
  articleRates: [
    { label: "第36条の2 利益相反管理体制",    rate: 75, color: "bg-violet-500", border: "border-l-violet-500" },
    { label: "第40条 誠実義務・顧客最優先",   rate: 83, color: "bg-blue-500",   border: "border-l-blue-500"   },
    { label: "監督指針IV-3-4 チャイニーズウォール", rate: 67, color: "bg-amber-500",  border: "border-l-amber-500"  },
  ],
};

const TRANSACTION_TYPE_DATA = [
  { type: "自己取引",    total: 15, violations: 4 },
  { type: "グループ関連", total: 18, violations: 5 },
  { type: "情報優位",    total: 9,  violations: 3 },
];

const SEV_DATA = [
  { sev: "Critical", count: 5 },
  { sev: "High",     count: 5 },
  { sev: "Medium",   count: 2 },
];

const SEV_COLOR: Record<string, string> = { Critical: "#ef4444", High: "#f97316", Medium: "#f59e0b" };

const RECENT_VIOLATIONS = [
  { id: "V001", code: "V-M4-06", name: "チャイニーズウォール違反",  severity: "Critical", status: "Open",     txType: "グループ関連", detected: "2026-06-01" },
  { id: "V002", code: "V-M4-01", name: "利益相反の未識別",          severity: "Critical", status: "Open",     txType: "自己取引",    detected: "2026-06-02" },
  { id: "V003", code: "V-M4-08", name: "誠実義務違反",             severity: "High",     status: "InReview", txType: "グループ関連", detected: "2026-06-02" },
  { id: "V004", code: "V-M4-03", name: "未開示",                   severity: "High",     status: "Open",     txType: "情報優位",    detected: "2026-06-03" },
  { id: "V005", code: "V-M4-12", name: "不当配分（IPO）",           severity: "High",     status: "Open",     txType: "自己取引",    detected: "2026-06-03" },
];

// ── 共通コンポーネント ─────────────────────────────────────────────────────

type NodeColor = "blue" | "indigo" | "violet" | "orange" | "red" | "green" | "amber" | "rose" | "slate";
const COLOR_MAP: Record<NodeColor, { border: string; bg: string; icon: string; count: string }> = {
  blue:   { border: "border-blue-200",   bg: "bg-blue-50",   icon: "text-blue-600",   count: "text-blue-700"   },
  indigo: { border: "border-indigo-200", bg: "bg-indigo-50", icon: "text-indigo-600", count: "text-indigo-700" },
  violet: { border: "border-violet-200", bg: "bg-violet-50", icon: "text-violet-600", count: "text-violet-700" },
  orange: { border: "border-orange-200", bg: "bg-orange-50", icon: "text-orange-600", count: "text-orange-700" },
  red:    { border: "border-red-200",    bg: "bg-red-50",    icon: "text-red-600",    count: "text-red-700"    },
  green:  { border: "border-green-200",  bg: "bg-green-50",  icon: "text-green-600",  count: "text-green-700"  },
  amber:  { border: "border-amber-200",  bg: "bg-amber-50",  icon: "text-amber-600",  count: "text-amber-700"  },
  rose:   { border: "border-rose-200",   bg: "bg-rose-50",   icon: "text-rose-600",   count: "text-rose-700"   },
  slate:  { border: "border-slate-200",  bg: "bg-slate-50",  icon: "text-slate-500",  count: "text-slate-600"  },
};

function FlowNode({ icon, label, sub, count, color, href, dim }: {
  icon: React.ReactNode; label: string; sub?: string; count?: number;
  color: NodeColor; href?: string; dim?: boolean;
}) {
  const c = COLOR_MAP[color];
  const inner = (
    <div className={cn(
      "flex flex-col items-center gap-1 px-2 py-2 rounded-lg border shadow-sm min-w-[72px] w-[72px] transition-all",
      c.border, c.bg,
      href && "cursor-pointer hover:shadow-md hover:scale-105",
      dim && "opacity-40",
    )}>
      <div className={cn("w-6 h-6 flex items-center justify-center rounded-md", c.icon)}>{icon}</div>
      {count !== undefined && <div className={cn("text-xl font-bold leading-none", c.count)}>{count}</div>}
      <div className="text-center">
        <div className="text-[10px] font-semibold text-slate-700 leading-tight">{label}</div>
        {sub && <div className="text-[9px] text-slate-400 leading-tight">{sub}</div>}
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function Arrow() {
  return (
    <div className="flex items-center text-slate-300 self-center">
      <div className="w-3 h-px bg-slate-300" />
      <ArrowRight className="w-3 h-3 text-slate-400" />
    </div>
  );
}

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

const iRules = m4SwrlRules.filter((r) => r.ruleType === "I-Rule");
const vRules = m4SwrlRules.filter((r) => r.ruleType === "V-Rule");

// ── メインコンポーネント ───────────────────────────────────────────────────

export default function M4Dashboard() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ヘッダー */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Scale className="w-7 h-7 text-violet-600" />
          利益相反管理ダッシュボード（M4）
        </h1>
        <p className="text-muted-foreground text-sm">
          金商法第36条の2・第40条 ／ SWRL 17ルール（I-M4-01〜I-M4-05・V-M4-01〜V-M4-12）
        </p>
      </div>

      {/* ── 処理フロー ─────────────────────────────────────────────────── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
            利益相反管理コンプライアンス処理フロー（第36条の2）
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 pb-5 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            <FlowNode icon={<Handshake className="w-4 h-4" />} label="取引入力" sub="関連当事者" count={MOCK.totalTransactions} color="blue" href="/m4/transactions" />
            <Arrow />
            <FlowNode icon={<Eye className="w-4 h-4" />} label="FIBO正規化" sub="共有オント" color="indigo" href="/m4/ontology/map" />
            <Arrow />
            <FlowNode icon={<Scale className="w-4 h-4" />} label="COI識別" sub="三類型判定" count={MOCK.coiDetected} color="violet" href="/m4/matrix" />
            <Arrow />
            <FlowNode icon={<Zap className="w-4 h-4" />} label="SWRL推論" sub="17ルール" color="amber" href="/m4/inference" />
            <Arrow />
            <div className="flex flex-col gap-1.5 self-center">
              <FlowNode icon={<ShieldAlert className="w-4 h-4" />} label="違反検知" sub="V-M4-01〜12" count={MOCK.violationCount} color="red" href="/m4/violations" />
              <div className="flex gap-1 justify-center">
                <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full border font-semibold", SEV_CLS["Critical"])}>重大 {MOCK.criticalCount}</span>
                <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full border font-semibold", SEV_CLS["High"])}>高 {MOCK.highCount}</span>
              </div>
            </div>
            <Arrow />
            <div className="flex flex-col gap-1.5 self-center">
              <FlowNode icon={<CheckCircle2 className="w-4 h-4" />} label="適合" sub="コンプライアンス" color="green" dim />
              <FlowNode icon={<AlertTriangle className="w-4 h-4" />} label="是正・開示" sub="顧客通知等" color="orange" href="/m4/violations" />
            </div>
          </div>
          {/* 凡例 */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-[11px] text-slate-500">
            {[
              { dot: "bg-blue-400",   label: "処理ステップ（クリックで詳細）" },
              { dot: "bg-red-400",    label: "要是正（未識別・未開示等）" },
              { dot: "bg-orange-400", label: "是正措置中（開示・同意等）" },
              { dot: "bg-green-400",  label: "適合・完了" },
            ].map(({ dot, label }) => (
              <span key={label} className="flex items-center gap-1.5">
                <span className={cn("w-2.5 h-2.5 rounded-full inline-block", dot)} />
                {label}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── KPI カード ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "取引総数",      value: MOCK.totalTransactions, sub: "関連当事者取引（今月）", color: "text-slate-700",  bg: "bg-slate-50",  border: "border-slate-200",  Icon: Handshake,    href: "/m4/transactions" },
          { label: "COI識別件数",   value: MOCK.coiDetected,       sub: "利益相反状況（3類型）", color: "text-violet-700", bg: "bg-violet-50", border: "border-violet-200", Icon: Scale,        href: "/m4/matrix"       },
          { label: "違反件数（総）", value: MOCK.violationCount,    sub: `重大 ${MOCK.criticalCount} / 高 ${MOCK.highCount} / 中 ${MOCK.mediumCount}`, color: "text-red-700", bg: "bg-red-50", border: "border-red-200", Icon: ShieldAlert, href: "/m4/violations" },
          { label: "適合率",        value: `${MOCK.complianceRate}%`, sub: "COI識別後コンプライアンス", color: "text-indigo-700", bg: "bg-indigo-50", border: "border-indigo-200", Icon: TrendingUp, href: "/m4/violations" },
        ].map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className={cn("border shadow-sm cursor-pointer hover:shadow-md transition-shadow", s.border, s.bg)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className={cn("text-2xl font-bold", s.color)}>{s.value}</p>
                  <p className="text-[11px] text-slate-600 font-medium mt-0.5">{s.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{s.sub}</p>
                </div>
                <s.Icon className={cn("w-6 h-6 opacity-40", s.color)} />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* ── チャート ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-6">
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold text-slate-600">取引種別・違反状況</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={TRANSACTION_TYPE_DATA} barCategoryGap="30%">
                <XAxis dataKey="type" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total"      name="取引総数" fill="#93c5fd" radius={[3,3,0,0]} />
                <Bar dataKey="violations" name="違反あり" fill="#f87171" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold text-slate-600">違反 重篤度分布</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={SEV_DATA} barCategoryGap="40%">
                <XAxis dataKey="sev" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="件数" radius={[4,4,0,0]}>
                  {SEV_DATA.map((s) => (
                    <Cell key={s.sev} fill={SEV_COLOR[s.sev] ?? "#94a3b8"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ── 直近違反リスト ─────────────────────────────────────────────── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              直近違反（V-M4 ルール）
            </span>
            <Link href="/m4/violations">
              <span className="text-xs font-normal text-primary hover:underline cursor-pointer">全件 →</span>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {RECENT_VIOLATIONS.map((v) => (
              <div key={v.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-muted/30">
                <ShieldAlert className={cn("w-4 h-4 mt-0.5 shrink-0",
                  v.severity === "Critical" ? "text-red-500" :
                  v.severity === "High"     ? "text-orange-500" : "text-amber-500")} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border", SEV_CLS[v.severity])}>
                      {SEV_JP[v.severity]}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{v.code}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded border",
                      v.status === "Open"     ? "bg-red-50 text-red-600 border-red-200" :
                      v.status === "InReview" ? "bg-amber-50 text-amber-600 border-amber-200" :
                                                "bg-green-50 text-green-600 border-green-200")}>
                      {v.status === "Open" ? "未対応" : v.status === "InReview" ? "審査中" : "解決済"}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">{v.name}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                    <span>{v.txType}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />{v.detected}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── 条文別コンプライアンス達成率 ─────────────────────────────── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60 flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-violet-500" />
            条文別コンプライアンス達成率
          </CardTitle>
          <Link href="/m4/audit">
            <span className="text-xs text-primary hover:underline flex items-center gap-0.5 cursor-pointer">
              監査レポートへ <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </CardHeader>
        <CardContent className="pt-4 pb-5">
          <div className="space-y-4">
            {MOCK.articleRates.map((art) => (
              <div key={art.label} className={cn("pl-3 border-l-4", art.border)}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-slate-700">{art.label}</span>
                  <span className={cn("text-sm font-bold",
                    art.rate >= 80 ? "text-green-700" : art.rate >= 60 ? "text-amber-700" : "text-red-700")}>
                    {art.rate}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={cn("h-full rounded-full transition-all", art.color)} style={{ width: `${art.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── SWRLルール体系サマリー ──────────────────────────────────── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-violet-500" />
              SWRLルール体系（M4 利益相反管理）— 17ルール
            </span>
            <Link href="/m4/rules">
              <span className="text-xs font-normal text-primary hover:underline cursor-pointer">詳細 →</span>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 gap-4">
            {/* I-Rules */}
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">中間推論（I-Rules）× {iRules.length}</p>
              <div className="space-y-1.5">
                {iRules.map((r) => (
                  <div key={r.ruleId} className="flex items-center gap-2 text-xs bg-violet-50 border border-violet-100 rounded px-2.5 py-1.5">
                    <Zap className="w-3 h-3 text-violet-400 shrink-0" />
                    <span className="font-mono font-semibold text-violet-700 w-14 shrink-0">{r.ruleId}</span>
                    <span className="text-slate-600">{r.ruleName}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* V-Rules */}
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">違反検出（V-Rules）× {vRules.length}</p>
              <div className="space-y-1.5">
                {vRules.map((r) => (
                  <div key={r.ruleId} className="flex items-center gap-2 text-xs bg-slate-50 border border-slate-100 rounded px-2.5 py-1">
                    <span className={cn("font-mono font-semibold w-14 shrink-0",
                      r.severity === "Critical" ? "text-red-600" :
                      r.severity === "High"     ? "text-orange-600" : "text-amber-600")}>{r.ruleId}</span>
                    <span className={cn("px-1 py-0.5 rounded text-[9px] border shrink-0",
                      r.severity === "Critical" ? "bg-red-50 text-red-600 border-red-200" :
                      r.severity === "High"     ? "bg-orange-50 text-orange-600 border-orange-200" :
                                                  "bg-amber-50 text-amber-600 border-amber-200")}>
                      {SEV_JP[r.severity] ?? r.severity}
                    </span>
                    <span className="text-slate-600 truncate">{r.ruleName}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── FIBO共有ノート ─────────────────────────────────────────── */}
      <Card className="bg-violet-50 border-violet-200 shadow-sm">
        <CardContent className="p-4 flex items-start gap-3">
          <div className="p-1.5 rounded-md bg-violet-100">
            <Eye className="w-4 h-4 text-violet-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-violet-800 mb-1">FIBO共有オントロジー（M1/M2/M3/M4共用）</p>
            <p className="text-xs text-violet-700 leading-relaxed">
              <span className="font-mono">fibo-fbc-fi-fi:FinancialInstrument</span>・
              <span className="font-mono">fibo-fbc-pas-caa:CustomerAccountHolder</span> はM1〜M3と同一ノードを共有。
              M4固有クラス（<span className="font-mono">fsa:ConflictOfInterestSituation</span>・<span className="font-mono">fsa:RelatedPartyTransaction</span>等）を追加定義し、
              <span className="font-mono"> INVOLVES / CREATES_COI</span> リレーションで取引・顧客・商品と紐付ける。
            </p>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

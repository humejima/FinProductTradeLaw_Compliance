import { useGetM2Dashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import {
  Database, Brain, FileCheck, FileX, AlertTriangle,
  ArrowRight, CheckCircle2, Clock, BookOpen, ShieldAlert,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

// ── FlowNode（M1と同一実装） ─────────────────────────────
type NodeProps = {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  count?: number;
  countLabel?: string;
  color: "blue" | "indigo" | "orange" | "red" | "green" | "amber" | "rose" | "violet" | "slate";
  href?: string;
  dim?: boolean;
};

const COLOR_MAP = {
  blue:   { border: "border-blue-200",   bg: "bg-blue-50",   icon: "text-blue-600",   count: "text-blue-700",   ring: "ring-blue-200"   },
  indigo: { border: "border-indigo-200", bg: "bg-indigo-50", icon: "text-indigo-600", count: "text-indigo-700", ring: "ring-indigo-200" },
  orange: { border: "border-orange-200", bg: "bg-orange-50", icon: "text-orange-600", count: "text-orange-700", ring: "ring-orange-200" },
  red:    { border: "border-red-200",    bg: "bg-red-50",    icon: "text-red-600",    count: "text-red-700",    ring: "ring-red-200"    },
  green:  { border: "border-green-200",  bg: "bg-green-50",  icon: "text-green-600",  count: "text-green-700",  ring: "ring-green-200"  },
  amber:  { border: "border-amber-200",  bg: "bg-amber-50",  icon: "text-amber-600",  count: "text-amber-700",  ring: "ring-amber-200"  },
  rose:   { border: "border-rose-200",   bg: "bg-rose-50",   icon: "text-rose-600",   count: "text-rose-700",   ring: "ring-rose-200"   },
  violet: { border: "border-violet-200", bg: "bg-violet-50", icon: "text-violet-600", count: "text-violet-700", ring: "ring-violet-200" },
  slate:  { border: "border-slate-200",  bg: "bg-slate-50",  icon: "text-slate-500",  count: "text-slate-600",  ring: "ring-slate-200"  },
};

function FlowNode({ icon, label, sub, count, countLabel, color, href, dim }: NodeProps) {
  const c = COLOR_MAP[color];
  const inner = (
    <div className={cn(
      "flex flex-col items-center gap-1 px-2 py-2 rounded-lg border shadow-sm min-w-[68px] w-[68px] transition-all",
      c.border, c.bg,
      href && "cursor-pointer hover:shadow-md hover:scale-105",
      dim && "opacity-40",
    )}>
      <div className={cn("w-6 h-6 flex items-center justify-center rounded-md", c.icon)}>
        {icon}
      </div>
      {count !== undefined && (
        <div className={cn("text-xl font-bold leading-none", c.count)}>{count}</div>
      )}
      <div className="text-center">
        <div className="text-[10px] font-semibold text-slate-700 leading-tight">{label}</div>
        {sub && <div className="text-[9px] text-slate-400 leading-tight">{sub}</div>}
        {countLabel && <div className={cn("text-[9px] font-medium leading-tight", c.count)}>{countLabel}</div>}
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

function SevBadge({ sev }: { sev: string }) {
  const map: Record<string, string> = {
    Critical: "bg-red-100 text-red-700 border-red-200",
    High:     "bg-orange-100 text-orange-700 border-orange-200",
    Medium:   "bg-amber-100 text-amber-700 border-amber-200",
    Low:      "bg-slate-100 text-slate-600 border-slate-200",
  };
  const label: Record<string, string> = { Critical: "重大", High: "高", Medium: "中", Low: "低" };
  return (
    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border", map[sev] ?? map.Low)}>
      {label[sev] ?? sev}
    </span>
  );
}

// ── ダッシュボード本体 ─────────────────────────────────
export default function M2Dashboard() {
  const { data: d, isLoading } = useGetM2Dashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72 rounded-lg" />
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="text-destructive p-4 border border-destructive/20 rounded-md bg-destructive/10">
        ダッシュボードデータの取得に失敗しました
      </div>
    );
  }

  // チャートデータ
  const explanationStatusData = [
    { label: "記録あり",   count: d.withExplanationRecord,                            color: "#22c55e" },
    { label: "記録なし",   count: d.totalSolicitations - d.withExplanationRecord,      color: "#f97316" },
    { label: "V-08未是正", count: d.v08Count,                                          color: "#ef4444" },
    { label: "V-09未是正", count: d.v09Count,                                          color: "#f59e0b" },
  ];

  const articleRateData = [
    { article: "第40条の2", rate: d.explanationCoverageRate },
    { article: "第37条の3", rate: d.documentDeliveryRate   },
    { article: "府令117条", rate: d.comprehensionRate       },
  ];

  const withoutRecord = d.totalSolicitations - d.withExplanationRecord;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ── ヘッダー ── */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">
          説明義務 ダッシュボード
        </h1>
        <p className="text-muted-foreground text-sm">
          金商法 第37条の3・第40条の2・内閣府令117条 ／ SWRL V-08・V-09 コンプライアンス概要
        </p>
      </div>

      {/* ── 説明義務処理フロー ── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
            説明義務コンプライアンス処理フロー（第40条の2）
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5 pb-6 px-6">

          {/* メインライン */}
          <div className="flex items-stretch gap-0">

            {/* 1. データ取込 */}
            <FlowNode
              icon={<Database className="w-5 h-5" />}
              label="データ取込"
              sub="勧誘記録"
              count={d.totalSolicitations}
              countLabel="件"
              color="blue"
              href="/m2/explanations"
            />
            <Arrow />

            {/* 2. SWRL推論 */}
            <FlowNode
              icon={<Brain className="w-5 h-5" />}
              label="SWRL推論"
              sub="V-08 / V-09"
              count={d.totalSolicitations}
              countLabel="件処理"
              color="indigo"
              href="/m2/rules"
            />
            <Arrow />

            {/* 3. 説明記録確認 */}
            <FlowNode
              icon={<FileCheck className="w-5 h-5" />}
              label="説明記録"
              sub="第40条の2"
              count={d.withExplanationRecord}
              countLabel="件あり"
              color="green"
              href="/m2/explanations"
            />
            <Arrow />

            {/* 4. 違反検知 */}
            <div className="flex flex-col gap-1.5 self-center">
              <FlowNode
                icon={<FileX className="w-5 h-5" />}
                label="V-08"
                sub="記録なし"
                count={d.v08Total}
                countLabel="件"
                color="red"
                href="/m2/violations"
              />
              <FlowNode
                icon={<AlertTriangle className="w-4 h-4" />}
                label="V-09"
                sub="説明不十分"
                count={d.v09Total}
                countLabel="件"
                color="amber"
                href="/m2/violations"
              />
            </div>

            {/* 分岐線 */}
            <div className="flex items-center self-center">
              <div className="w-3 h-px bg-slate-300" />
              <div className="flex flex-col items-center">
                <div className="w-px h-6 bg-slate-300 ml-px" />
                <div className="w-px h-6 bg-slate-300 ml-px" />
              </div>
            </div>

            {/* 分岐コンテナ */}
            <div className="flex flex-col gap-4 ml-1">

              {/* 上分岐: 適合 */}
              <div className="flex items-center gap-0">
                <div className="flex items-center">
                  <div className="w-4 h-px bg-slate-300" />
                  <ArrowRight className="w-3 h-3 text-slate-400 -ml-0.5" />
                </div>
                <div className="flex items-center gap-1 ml-1">
                  <div className="text-[10px] font-bold text-slate-400 mr-1">①</div>
                  <FlowNode
                    icon={<CheckCircle2 className="w-5 h-5" />}
                    label="適合"
                    sub="説明記録完備"
                    count={d.withExplanationRecord - d.v08Count - d.v09Count}
                    countLabel="件"
                    color="green"
                    href="/m2/explanations"
                  />
                </div>
              </div>

              {/* 下分岐: 是正フロー */}
              <div className="flex items-center gap-0">
                <div className="flex items-center">
                  <div className="w-4 h-px bg-slate-300" />
                  <ArrowRight className="w-3 h-3 text-slate-400 -ml-0.5" />
                </div>
                <div className="flex items-center gap-0 ml-1">
                  <div className="text-[10px] font-bold text-slate-400 mr-1">②</div>
                  {/* 是正要 */}
                  <FlowNode
                    icon={<ShieldAlert className="w-5 h-5" />}
                    label="是正要"
                    sub="V-08 + V-09"
                    count={d.v08Count + d.v09Count}
                    countLabel="件"
                    color="orange"
                    href="/m2/violations"
                  />
                  <Arrow />
                  {/* 書面交付 / 拡充説明 */}
                  <div className="flex flex-col gap-1.5">
                    <FlowNode
                      icon={<FileCheck className="w-4 h-4" />}
                      label="書面交付"
                      sub="第37条の3"
                      count={Math.round(d.withExplanationRecord * d.documentDeliveryRate / 100)}
                      countLabel="件済"
                      color="violet"
                      href="/m2/explanations"
                    />
                    <FlowNode
                      icon={<BookOpen className="w-4 h-4" />}
                      label="拡充説明"
                      sub="府令117条"
                      count={Math.round(d.withExplanationRecord * d.comprehensionRate / 100)}
                      countLabel="件済"
                      color="slate"
                      href="/m2/explanations"
                    />
                  </div>
                  <Arrow />
                  {/* 未是正 */}
                  <div className="flex flex-col gap-1.5">
                    <FlowNode
                      icon={<Clock className="w-4 h-4" />}
                      label="未是正"
                      sub="V-08"
                      count={d.v08Count}
                      countLabel="件"
                      color="red"
                      href="/m2/violations"
                    />
                    <FlowNode
                      icon={<Clock className="w-4 h-4" />}
                      label="未是正"
                      sub="V-09"
                      count={d.v09Count}
                      countLabel="件"
                      color="amber"
                      href="/m2/violations"
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* 凡例 */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-[11px] text-slate-500">
            {[
              { dot: "bg-blue-400",   label: "処理ステップ（クリックで詳細）" },
              { dot: "bg-red-400",    label: "要是正（記録なし / 説明不十分）" },
              { dot: "bg-violet-400", label: "措置済み（書面交付・拡充説明）"  },
              { dot: "bg-green-400",  label: "適合・完了"                     },
            ].map(({ dot, label }) => (
              <span key={label} className="flex items-center gap-1.5">
                <span className={cn("w-2.5 h-2.5 rounded-full inline-block", dot)} />
                {label}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── KPI カード ── */}
      <div className="grid grid-cols-4 gap-4">

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">説明カバレッジ率</p>
                <p className="text-4xl font-bold text-foreground">{d.explanationCoverageRate}%</p>
              </div>
              <div className="p-2 bg-primary/10 text-primary rounded-lg border border-primary/20">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">
              {d.withExplanationRecord} / {d.totalSolicitations} 件（第40条の2）
            </div>
          </CardContent>
        </Card>

        <Link href="/m2/violations">
          <Card className="bg-card border-border shadow-sm cursor-pointer hover:border-destructive/40 hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">V-08 未是正</p>
                  <p className="text-4xl font-bold text-foreground">{d.v08Count}</p>
                </div>
                <div className="p-2 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                  <FileX className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-destructive font-medium">
                  説明記録なし <span className="text-muted-foreground font-normal">（計 {d.v08Total}件中）</span>
                </span>
                <span className="flex items-center gap-0.5 text-destructive opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                  違反一覧 <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/m2/violations">
          <Card className="bg-card border-border shadow-sm cursor-pointer hover:border-warning/40 hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">V-09 未是正</p>
                  <p className="text-4xl font-bold text-foreground">{d.v09Count}</p>
                </div>
                <div className="p-2 bg-warning/10 text-warning rounded-lg border border-warning/20">
                  <AlertTriangle className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-warning font-medium">
                  説明不十分 <span className="text-muted-foreground font-normal">（計 {d.v09Total}件中）</span>
                </span>
                <span className="flex items-center gap-0.5 text-warning opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                  違反一覧 <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">書面交付率</p>
                <p className="text-4xl font-bold text-foreground">{d.documentDeliveryRate}%</p>
              </div>
              <div className="p-2 bg-violet-100 text-violet-600 rounded-lg border border-violet-200">
                <FileCheck className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">
              第37条の3 ／ 理解確認率 {d.comprehensionRate}%（府令117条）
            </div>
          </CardContent>
        </Card>

      </div>

      {/* ── 説明記録ステータス内訳 ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "説明記録あり（第40条の2）", count: d.withExplanationRecord, color: "text-green-600", bg: "bg-green-50", border: "border-green-200", href: "/m2/explanations" },
          { label: "記録なし（V-08対象）",       count: withoutRecord,           color: "text-red-600",   bg: "bg-red-50",   border: "border-red-200",   href: "/m2/violations"   },
          { label: "未是正（V-08 + V-09）",      count: d.v08Count + d.v09Count, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200", href: "/m2/violations"   },
        ].map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className={cn("border shadow-sm cursor-pointer hover:shadow-md transition-all", s.border, s.bg)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className={cn("text-3xl font-bold", s.color)}>{s.count}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
                </div>
                <ArrowRight className={cn("w-4 h-4 opacity-40", s.color)} />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* ── 条文別コンプライアンス ── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60 flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            条文別コンプライアンス達成率
          </CardTitle>
          <Link href="/m2/audit">
            <span className="text-xs text-primary hover:underline flex items-center gap-0.5 cursor-pointer">
              監査レポートへ <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </CardHeader>
        <CardContent className="pt-4 pb-5">
          <div className="space-y-4">
            {[
              { label: "第40条の2 説明義務（説明記録保存）", rate: d.explanationCoverageRate, border: "border-l-violet-500", color: "bg-violet-500" },
              { label: "第37条の3 書面交付義務",              rate: d.documentDeliveryRate,   border: "border-l-blue-500",   color: "bg-blue-500"   },
              { label: "内閣府令117条 高齢顧客理解度確認",    rate: d.comprehensionRate,      border: "border-l-amber-500",  color: "bg-amber-500"  },
            ].map((art) => (
              <div key={art.label} className={cn("pl-3 border-l-4", art.border)}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-slate-700">{art.label}</span>
                  <span className={cn("text-sm font-bold",
                    art.rate >= 80 ? "text-green-700" : art.rate >= 60 ? "text-amber-700" : "text-red-700")}>
                    {art.rate}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={cn("h-full rounded-full transition-all", art.color)}
                    style={{ width: `${art.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── チャート ── */}
      <div className="grid grid-cols-2 gap-6">

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-lg font-medium">説明記録ステータス内訳</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={explanationStatusData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{ backgroundColor: "hsl(var(--popover))", borderColor: "hsl(var(--border))", color: "hsl(var(--popover-foreground))", borderRadius: "var(--radius)" }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {explanationStatusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-lg font-medium">条文別コンプライアンス率（%）</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={articleRateData} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="article" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={70} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{ backgroundColor: "hsl(var(--popover))", borderColor: "hsl(var(--border))", color: "hsl(var(--popover-foreground))", borderRadius: "var(--radius)" }}
                  formatter={(v) => [`${v}%`]}
                />
                <Bar dataKey="rate" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>

      {/* ── 直近の違反テーブル ── */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="pb-4 border-b border-border/50 flex-row items-center justify-between">
          <CardTitle className="text-lg font-medium">直近の説明義務違反</CardTitle>
          <Link href="/m2/violations">
            <span className="text-xs text-primary hover:underline flex items-center gap-0.5 cursor-pointer">
              全件表示 <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
                <tr>
                  <th className="px-5 py-3">重要度</th>
                  <th className="px-5 py-3">ルール</th>
                  <th className="px-5 py-3">顧客</th>
                  <th className="px-5 py-3">金融商品</th>
                  <th className="px-5 py-3">根拠条文</th>
                  <th className="px-5 py-3">検出日</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {d.recentDeficiencies.slice(0, 5).map((v) => (
                  <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3"><SevBadge sev={v.severity} /></td>
                    <td className="px-5 py-3 font-mono text-xs font-bold text-primary">{v.ruleId}</td>
                    <td className="px-5 py-3 text-sm">{v.customerName}</td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">{v.instrumentName}</td>
                    <td className="px-5 py-3 font-mono text-xs">{v.legalBasis}</td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">{v.detectedAt.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {d.recentDeficiencies.length === 0 && (
              <p className="px-5 py-8 text-center text-muted-foreground text-sm">
                違反は検出されていません
              </p>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

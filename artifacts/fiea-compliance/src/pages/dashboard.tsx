import { useGetDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import {
  AlertOctagon, CheckCircle2, ShieldAlert, Users, ArrowRight,
  Database, Brain, Radar, FileWarning, BadgeCheck, XCircle, Clock,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

// ── ワークフローノード型 ────────────────────────────────
type NodeProps = {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  count?: number;
  countLabel?: string;
  color: "blue" | "indigo" | "orange" | "red" | "green" | "amber" | "rose" | "slate";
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

function Arrow({ down }: { down?: boolean }) {
  if (down) {
    return (
      <div className="flex flex-col items-center text-slate-300 my-0.5">
        <div className="w-px h-4 bg-slate-200" />
        <ArrowRight className="w-3 h-3 rotate-90 text-slate-400" />
      </div>
    );
  }
  return (
    <div className="flex items-center text-slate-300 self-center">
      <div className="w-3 h-px bg-slate-300" />
      <ArrowRight className="w-3 h-3 text-slate-400" />
    </div>
  );
}

// ── ステータスバッジ（共通） ────────────────────────────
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
export default function Dashboard() {
  const { data: dashboard, isLoading } = useGetDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72 rounded-lg" />
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="text-destructive p-4 border border-destructive/20 rounded-md bg-destructive/10">
        ダッシュボードデータの取得に失敗しました
      </div>
    );
  }

  const d = dashboard;

  const severityLabel: Record<string, string> = { Critical: "重大", High: "高", Medium: "中", Low: "低" };
  const chartColors: Record<string, string> = {
    Critical: "hsl(var(--destructive))",
    High:     "hsl(var(--warning))",
    Medium:   "hsl(var(--chart-5))",
    Low:      "hsl(var(--chart-4))",
  };
  const localizedSeverity = d.violationsBySeverity.map((x) => ({
    ...x,
    severity: severityLabel[x.severity] ?? x.severity,
    _orig: x.severity,
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ── ヘッダー ── */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">
          適合性原則 ダッシュボード
        </h1>
        <p className="text-muted-foreground text-sm">
          コンプライアンス指標とルール違反のリアルタイム概要
        </p>
      </div>

      {/* ── ワークフローパイプライン ── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
            コンプライアンス処理フロー
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5 pb-6 px-6">

          {/* ── メインライン（上段） ── */}
          <div className="flex items-stretch gap-0">
            {/* 1. データ取込 */}
            <FlowNode
              icon={<Database className="w-5 h-5" />}
              label="データ取込"
              sub="勧誘記録"
              count={d.totalSolicitations}
              countLabel="件"
              color="blue"
              href="/solicitations"
            />
            <Arrow />

            {/* 2. 推論実行 */}
            <FlowNode
              icon={<Brain className="w-5 h-5" />}
              label="推論実行"
              sub="SWRL 16ルール"
              count={d.totalSolicitations}
              countLabel="件処理"
              color="indigo"
              href="/inference"
            />
            <Arrow />

            {/* 3. 検知 */}
            <FlowNode
              icon={<Radar className="w-5 h-5" />}
              label="検知"
              sub="違反インスタンス"
              count={d.totalDetections ?? d.pendingViolations + (d.resolvedViolations ?? 0)}
              countLabel="件検出"
              color="orange"
              href="/violations"
            />
            <Arrow />

            {/* 4. 違反・アラート */}
            <div className="flex flex-col gap-1.5 self-center">
              <FlowNode
                icon={<ShieldAlert className="w-5 h-5" />}
                label="違反"
                sub="未解決"
                count={d.pendingViolations}
                countLabel="件"
                color="red"
                href="/violations"
              />
              <FlowNode
                icon={<AlertOctagon className="w-4 h-4" />}
                label="アラート"
                sub="未確認"
                count={d.openAlerts}
                countLabel="件"
                color="rose"
                href="/alerts"
              />
            </div>

            {/* メインラインの右側：分岐 */}
            <div className="flex items-center self-center">
              <div className="w-3 h-px bg-slate-300" />
              {/* 縦分岐線 */}
              <div className="flex flex-col items-center">
                {/* 上ライン → 是正済み */}
                <div className="flex items-center">
                  <div className="w-px h-6 bg-slate-300 ml-px" />
                </div>
                <div className="flex items-center">
                  <div className="w-px h-6 bg-slate-300 ml-px" />
                </div>
              </div>
            </div>

            {/* 分岐コンテナ */}
            <div className="flex flex-col gap-4 ml-1">

              {/* 上分岐: ①是正済み */}
              <div className="flex items-center gap-0">
                <div className="flex items-center">
                  <div className="w-4 h-px bg-slate-300" />
                  <ArrowRight className="w-3 h-3 text-slate-400 -ml-0.5" />
                </div>
                <div className="flex items-center gap-1 ml-1">
                  <div className="text-[10px] font-bold text-slate-400 mr-1">①</div>
                  <FlowNode
                    icon={<CheckCircle2 className="w-5 h-5" />}
                    label="是正済み"
                    sub="Resolved"
                    count={d.resolvedViolations ?? 1}
                    countLabel="件完了"
                    color="green"
                    href="/violations"
                  />
                </div>
              </div>

              {/* 下分岐: ②是正要 → 例外申請 → 承認 */}
              <div className="flex items-center gap-0">
                <div className="flex items-center">
                  <div className="w-4 h-px bg-slate-300" />
                  <ArrowRight className="w-3 h-3 text-slate-400 -ml-0.5" />
                </div>
                <div className="flex items-center gap-0 ml-1">
                  <div className="text-[10px] font-bold text-slate-400 mr-1">②</div>
                  {/* 是正要 */}
                  <FlowNode
                    icon={<FileWarning className="w-5 h-5" />}
                    label="是正要"
                    sub="違反＋アラート"
                    count={(d.totalDetections ?? 0) + d.openAlerts}
                    countLabel="件"
                    color="amber"
                    href="/violations"
                  />
                  <Arrow />
                  {/* 是正済み / 是正待ち */}
                  <div className="flex flex-col gap-1.5">
                    <FlowNode
                      icon={<CheckCircle2 className="w-4 h-4" />}
                      label="是正済み"
                      sub="Resolved"
                      count={d.resolvedViolations}
                      countLabel="件"
                      color="green"
                      href="/violations"
                    />
                    <FlowNode
                      icon={<Clock className="w-4 h-4" />}
                      label="是正待ち"
                      sub="未対応"
                      count={d.openViolations}
                      countLabel="件"
                      color="orange"
                      href="/violations"
                    />
                  </div>
                  <Arrow />
                  {/* 例外申請・審査 */}
                  <div className="flex flex-col items-center gap-0.5">
                    <FlowNode
                      icon={<Clock className="w-4 h-4" />}
                      label="例外申請"
                      sub="審査中"
                      count={d.exceptionPending ?? 1}
                      countLabel="件"
                      color="amber"
                      href="/violations/exceptions"
                    />
                  </div>
                  <Arrow />
                  {/* 承認済み完了 / 却下 */}
                  <div className="flex flex-col gap-1.5">
                    <FlowNode
                      icon={<BadgeCheck className="w-5 h-5" />}
                      label="承認済み"
                      sub="完了"
                      count={d.exceptionApproved ?? 2}
                      countLabel="件"
                      color="green"
                      href="/violations/exceptions"
                    />
                    <FlowNode
                      icon={<XCircle className="w-4 h-4" />}
                      label="却下"
                      sub="再是正要"
                      count={d.exceptionRejected ?? 1}
                      countLabel="件"
                      color="slate"
                      href="/violations/exceptions"
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* ── 凡例 ── */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-[11px] text-slate-500">
            {[
              { dot: "bg-blue-400",   label: "処理ステップ（クリックで詳細）" },
              { dot: "bg-red-400",    label: "要対応（アクション必要）" },
              { dot: "bg-amber-400",  label: "審査待ち（進行中）" },
              { dot: "bg-green-400",  label: "完了・解決済み" },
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">適合率</p>
                <p className="text-4xl font-bold text-foreground">{d.complianceRate.toFixed(1)}%</p>
              </div>
              <div className="p-2 bg-primary/10 text-primary rounded-lg border border-primary/20">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">
              {d.totalSolicitations}件の勧誘記録対象
            </div>
          </CardContent>
        </Card>

        <Link href="/violations">
          <Card className="bg-card border-border shadow-sm cursor-pointer hover:border-destructive/40 hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">未解決違反</p>
                  <p className="text-4xl font-bold text-foreground">{d.pendingViolations}</p>
                </div>
                <div className="p-2 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                  <ShieldAlert className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-destructive font-medium">{d.criticalViolations}件の重大違反 <span className="text-muted-foreground font-normal">要対応</span></span>
                <span className="flex items-center gap-0.5 text-destructive opacity-0 group-hover:opacity-100 transition-opacity font-medium">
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
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">顧客 / 金融商品</p>
                <p className="text-3xl font-bold text-foreground">{d.totalCustomers} / {d.totalInstruments}</p>
              </div>
              <div className="p-2 bg-secondary text-secondary-foreground rounded-lg border border-border">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 text-xs text-muted-foreground">DB登録済みアクティブ件数</div>
          </CardContent>
        </Card>

        <Link href="/alerts">
          <Card className="bg-card border-border shadow-sm cursor-pointer hover:border-warning/40 hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">未確認アラート</p>
                  <p className="text-4xl font-bold text-foreground">{d.openAlerts}</p>
                </div>
                <div className="p-2 bg-warning/10 text-warning rounded-lg border border-warning/20">
                  <AlertOctagon className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">コンプライアンスチーム通知</span>
                <span className="flex items-center gap-0.5 text-warning opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                  アラート一覧 <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* ── 違反ステータス内訳 ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "是正要（違反＋アラート）", count: (d.totalDetections ?? 0) + d.openAlerts, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200", href: "/violations" },
          { label: "審査中（InReview）",    count: d.inReviewViolations, color: "text-blue-600",   bg: "bg-blue-50",   border: "border-blue-200",   href: "/violations/exceptions" },
          { label: "是正済み（Resolved）",  count: d.resolvedViolations ?? 1, color: "text-green-600", bg: "bg-green-50", border: "border-green-200", href: "/violations" },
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

      {/* ── 例外申請ステータス ── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60 flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <BadgeCheck className="w-4 h-4 text-primary" />
            例外申請・承認ワークフロー
          </CardTitle>
          <Link href="/violations/exceptions">
            <span className="text-xs text-primary hover:underline flex items-center gap-0.5 cursor-pointer">
              詳細を見る <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </CardHeader>
        <CardContent className="pt-4 pb-5">
          <div className="flex items-center gap-3">
            {/* 申請フロー棒 */}
            <div className="flex-1 flex items-center gap-2 min-w-0">
              {[
                { label: "審査中",     count: d.exceptionPending ?? 1,  color: "bg-amber-400",  text: "text-amber-700" },
                { label: "承認済み",   count: d.exceptionApproved ?? 2, color: "bg-green-400",  text: "text-green-700" },
                { label: "却下",       count: d.exceptionRejected ?? 1, color: "bg-slate-400",  text: "text-slate-600" },
              ].map((s, i) => {
                const total = (d.exceptionPending ?? 1) + (d.exceptionApproved ?? 2) + (d.exceptionRejected ?? 1);
                const pct   = total > 0 ? Math.round((s.count / total) * 100) : 0;
                return (
                  <div key={s.label} className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between mb-1">
                      <span className={cn("text-xs font-semibold", s.text)}>{s.label}</span>
                      <span className={cn("text-lg font-bold", s.text)}>{s.count}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full transition-all", s.color)} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 text-right">{pct}%</div>
                  </div>
                );
              })}
            </div>

            {/* 全体合計 */}
            <div className="text-center px-4 border-l border-slate-100 shrink-0">
              <div className="text-2xl font-bold text-slate-700">
                {(d.exceptionPending ?? 1) + (d.exceptionApproved ?? 2) + (d.exceptionRejected ?? 1)}
              </div>
              <div className="text-[10px] text-slate-400">申請合計</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── チャート ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-lg font-medium">違反件数（重要度別）</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={localizedSeverity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="severity" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{ backgroundColor: "hsl(var(--popover))", borderColor: "hsl(var(--border))", color: "hsl(var(--popover-foreground))", borderRadius: "var(--radius)" }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {localizedSeverity.map((entry, i) => (
                    <Cell key={i} fill={chartColors[entry._orig] || "hsl(var(--primary))"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-lg font-medium">発火上位 SWRLルール</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.ruleFireCounts.slice(0, 5)} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="ruleId" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={50} />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{ backgroundColor: "hsl(var(--popover))", borderColor: "hsl(var(--border))", color: "hsl(var(--popover-foreground))", borderRadius: "var(--radius)" }}
                  formatter={(value, _name, props) => [value, props.payload.ruleName]}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ── 直近の違反テーブル ── */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="pb-4 border-b border-border/50 flex-row items-center justify-between">
          <CardTitle className="text-lg font-medium">直近の違反</CardTitle>
          <Link href="/violations">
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
                  <th className="px-5 py-3">違反コード</th>
                  <th className="px-5 py-3">重要度</th>
                  <th className="px-5 py-3">顧客</th>
                  <th className="px-5 py-3">金融商品</th>
                  <th className="px-5 py-3">適用ルール</th>
                  <th className="px-5 py-3">検出日時</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {d.recentViolations.slice(0, 5).map((v) => (
                  <tr key={v.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs font-bold text-primary">{v.violationCode}</td>
                    <td className="px-5 py-3"><SevBadge sev={v.severity} /></td>
                    <td className="px-5 py-3 text-sm">{v.customerName}</td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">{v.instrumentName}</td>
                    <td className="px-5 py-3 font-mono text-xs">{v.ruleId}</td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">
                      {new Date(v.detectedAt).toLocaleString("ja-JP")}
                    </td>
                  </tr>
                ))}
                {d.recentViolations.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                      直近の違反はありません。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

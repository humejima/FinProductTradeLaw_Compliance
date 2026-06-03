import { useGetDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { AlertOctagon, CheckCircle2, ShieldAlert, Users, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: dashboard, isLoading } = useGetDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl bg-card border border-border" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl bg-card border border-border" />
          <Skeleton className="h-80 rounded-xl bg-card border border-border" />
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

  const severityLabel: Record<string, string> = {
    Critical: "重大",
    High: "高",
    Medium: "中",
    Low: "低",
  };

  const chartColors: Record<string, string> = {
    Critical: "hsl(var(--destructive))",
    High: "hsl(var(--warning))",
    Medium: "hsl(var(--chart-5))",
    Low: "hsl(var(--chart-4))",
  };

  const localizedSeverity = dashboard.violationsBySeverity.map((d) => ({
    ...d,
    severity: severityLabel[d.severity] ?? d.severity,
    _orig: d.severity,
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">
          適合性原則 ダッシュボード
        </h1>
        <p className="text-muted-foreground text-sm">
          コンプライアンス指標とルール違反のリアルタイム概要
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  適合率
                </p>
                <p className="text-4xl font-bold text-foreground">
                  {dashboard.complianceRate.toFixed(1)}%
                </p>
              </div>
              <div className="p-2 bg-primary/10 text-primary rounded-lg border border-primary/20">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-muted-foreground">
                {dashboard.totalSolicitations}件の勧誘記録対象
              </span>
            </div>
          </CardContent>
        </Card>

        <Link href="/violations">
          <Card className="bg-card border-border shadow-sm cursor-pointer hover:border-destructive/40 hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    未解決違反
                  </p>
                  <p className="text-4xl font-bold text-foreground">
                    {dashboard.pendingViolations}
                  </p>
                </div>
                <div className="p-2 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                  <ShieldAlert className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1">
                  <span className="text-destructive font-medium">
                    {dashboard.criticalViolations}件の重大違反
                  </span>
                  <span className="text-muted-foreground">要対応</span>
                </div>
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
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  顧客 / 金融商品
                </p>
                <p className="text-3xl font-bold text-foreground">
                  {dashboard.totalCustomers} / {dashboard.totalInstruments}
                </p>
              </div>
              <div className="p-2 bg-secondary text-secondary-foreground rounded-lg border border-border">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-muted-foreground">DB登録済みアクティブ件数</span>
            </div>
          </CardContent>
        </Card>

        <Link href="/alerts">
          <Card className="bg-card border-border shadow-sm cursor-pointer hover:border-warning/40 hover:shadow-md transition-all group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    未確認アラート
                  </p>
                  <p className="text-4xl font-bold text-foreground">{dashboard.openAlerts}</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Violations by Severity */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-lg font-medium">違反件数（重要度別）</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={localizedSeverity}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <XAxis
                  dataKey="severity"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    color: "hsl(var(--popover-foreground))",
                    borderRadius: "var(--radius)",
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {localizedSeverity.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={chartColors[entry._orig] || "hsl(var(--primary))"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Rule Fire Counts */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-lg font-medium">発火上位 SWRLルール</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dashboard.ruleFireCounts.slice(0, 5)}
                layout="vertical"
                margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
              >
                <XAxis
                  type="number"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  dataKey="ruleId"
                  type="category"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={50}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    color: "hsl(var(--popover-foreground))",
                    borderRadius: "var(--radius)",
                  }}
                  formatter={(value, _name, props) => [value, props.payload.ruleName]}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Violations */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="pb-4 border-b border-border/50">
          <CardTitle className="text-lg font-medium">直近の違反</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
                <tr>
                  <th className="px-6 py-3">違反コード</th>
                  <th className="px-6 py-3">重要度</th>
                  <th className="px-6 py-3">顧客</th>
                  <th className="px-6 py-3">金融商品</th>
                  <th className="px-6 py-3">適用ルール</th>
                  <th className="px-6 py-3">検出日時</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dashboard.recentViolations.slice(0, 5).map((violation) => (
                  <tr
                    key={violation.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-6 py-3 font-mono text-xs">{violation.violationCode}</td>
                    <td className="px-6 py-3">
                      <span
                        className={`px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider
                          ${
                            violation.severity === "Critical"
                              ? "bg-destructive/20 text-destructive border border-destructive/30"
                              : violation.severity === "High"
                              ? "bg-warning/20 text-warning border border-warning/30"
                              : "bg-chart-5/20 text-chart-5 border border-chart-5/30"
                          }`}
                      >
                        {violation.severity === "Critical"
                          ? "重大"
                          : violation.severity === "High"
                          ? "高"
                          : violation.severity === "Medium"
                          ? "中"
                          : violation.severity}
                      </span>
                    </td>
                    <td className="px-6 py-3">{violation.customerName}</td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {violation.instrumentName}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs">{violation.ruleId}</td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {new Date(violation.detectedAt).toLocaleString("ja-JP")}
                    </td>
                  </tr>
                ))}
                {dashboard.recentViolations.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-muted-foreground"
                    >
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

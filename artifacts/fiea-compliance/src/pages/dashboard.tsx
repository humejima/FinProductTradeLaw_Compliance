import { useGetDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { AlertOctagon, CheckCircle2, ShieldAlert, Users, Briefcase, FileText } from "lucide-react";

export default function Dashboard() {
  const { data: dashboard, isLoading } = useGetDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl bg-card border border-border" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl bg-card border border-border" />
          <Skeleton className="h-80 rounded-xl bg-card border border-border" />
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return <div className="text-destructive p-4 border border-destructive/20 rounded-md bg-destructive/10">Failed to load dashboard data</div>;
  }

  const chartColors: Record<string, string> = {
    'Critical': 'hsl(var(--destructive))',
    'High': 'hsl(var(--warning))',
    'Medium': 'hsl(var(--chart-5))',
    'Low': 'hsl(var(--chart-4))',
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">Suitability Dashboard</h1>
        <p className="text-muted-foreground text-sm">Real-time overview of compliance metrics and rule violations.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Compliance Rate</p>
                <p className="text-4xl font-bold text-foreground">{dashboard.complianceRate.toFixed(1)}%</p>
              </div>
              <div className="p-2 bg-primary/10 text-primary rounded-lg border border-primary/20">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-muted-foreground">Across {dashboard.totalSolicitations} solicitations</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Pending Violations</p>
                <p className="text-4xl font-bold text-foreground">{dashboard.pendingViolations}</p>
              </div>
              <div className="p-2 bg-destructive/10 text-destructive rounded-lg border border-destructive/20">
                <ShieldAlert className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-destructive font-medium">{dashboard.criticalViolations} critical</span>
              <span className="text-muted-foreground ml-2">require attention</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Customers / Instruments</p>
                <p className="text-3xl font-bold text-foreground">{dashboard.totalCustomers} / {dashboard.totalInstruments}</p>
              </div>
              <div className="p-2 bg-secondary text-secondary-foreground rounded-lg border border-border">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-muted-foreground">Active records in database</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Open Alerts</p>
                <p className="text-4xl font-bold text-foreground">{dashboard.openAlerts}</p>
              </div>
              <div className="p-2 bg-warning/10 text-warning rounded-lg border border-warning/20">
                <AlertOctagon className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-muted-foreground">Compliance team notifications</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Violations by Severity */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              Violations by Severity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard.violationsBySeverity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="severity" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted))' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--popover-foreground))', borderRadius: 'var(--radius)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {dashboard.violationsBySeverity.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={chartColors[entry.severity] || 'hsl(var(--primary))'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Rule Fire Counts */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/50">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              Top SWRL Rules Triggered
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard.ruleFireCounts.slice(0, 5)} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="ruleId" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={50} />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--muted))' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--popover-foreground))', borderRadius: 'var(--radius)' }}
                  formatter={(value, name, props) => [value, props.payload.ruleName]}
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
          <CardTitle className="text-lg font-medium">Recent Violations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
                <tr>
                  <th className="px-6 py-3">Code</th>
                  <th className="px-6 py-3">Severity</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Instrument</th>
                  <th className="px-6 py-3">Rule Fired</th>
                  <th className="px-6 py-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dashboard.recentViolations.slice(0, 5).map((violation) => (
                  <tr key={violation.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-3 font-mono text-xs">{violation.violationCode}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider
                        ${violation.severity === 'Critical' ? 'bg-destructive/20 text-destructive border border-destructive/30' : 
                          violation.severity === 'High' ? 'bg-warning/20 text-warning border border-warning/30' : 
                          'bg-chart-5/20 text-chart-5 border border-chart-5/30'}
                      `}>
                        {violation.severity}
                      </span>
                    </td>
                    <td className="px-6 py-3">{violation.customerName}</td>
                    <td className="px-6 py-3 text-muted-foreground">{violation.instrumentName}</td>
                    <td className="px-6 py-3 font-mono text-xs">{violation.ruleId}</td>
                    <td className="px-6 py-3 text-muted-foreground">
                      {new Date(violation.detectedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {dashboard.recentViolations.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                      No recent violations found.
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

import { useGetInstrument } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Briefcase, Activity, ShieldAlert, BookOpen, BrainCircuit } from "lucide-react";

export default function InstrumentDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: inst, isLoading } = useGetInstrument(id, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!inst) {
    return <div className="text-destructive">Instrument not found</div>;
  }

  const formatGrade = (grade: number) => {
    const colors = [
      'bg-chart-4/20 text-chart-4 border-chart-4/30',
      'bg-blue-500/20 text-blue-500 border-blue-500/30',
      'bg-chart-5/20 text-chart-5 border-chart-5/30',
      'bg-warning/20 text-warning border-warning/30',
      'bg-destructive/20 text-destructive border-destructive/30'
    ];
    return colors[grade - 1] || colors[0];
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/instruments" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Instruments
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-mono">
              {inst.instrumentId}
            </Badge>
            <Badge variant="secondary">{inst.instrumentCategory}</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-muted-foreground" /> {inst.instrumentName}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Added to catalog {new Date(inst.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="flex items-center gap-2 p-3 bg-card border border-border rounded-lg shadow-sm">
          <div className="text-center">
            <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mb-1">Risk Grade</div>
            <div className={`font-mono text-xl font-bold w-10 h-10 rounded-full mx-auto inline-flex items-center justify-center border ${formatGrade(inst.riskGrade)}`}>
              {inst.riskGrade}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> Profile & Restrictions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                <span className="text-sm text-muted-foreground">Complexity Level</span>
                <span className="text-sm font-medium">{inst.complexityLevel}</span>
              </div>
              <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                <span className="text-sm text-muted-foreground">Liquidity</span>
                <span className="text-sm font-medium">{inst.liquidityLevel.replace('Liq', '')}</span>
              </div>
              <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                <span className="text-sm text-muted-foreground">Max Loss Rate</span>
                <span className="text-sm font-mono font-bold text-foreground">
                  {(inst.maxLossRate * 100).toFixed(0)}%
                </span>
              </div>
              {inst.requiresDerivativeExp && (
                <div className="p-4 bg-warning/5 border-t border-warning/20 flex gap-3 items-start">
                  <ShieldAlert className="w-5 h-5 text-warning shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-warning">Requires Derivative Experience</div>
                    <div className="text-xs text-muted-foreground mt-1">This product can only be solicited to customers with documented prior experience in derivatives trading.</div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-sidebar border-sidebar-border shadow-sm">
            <CardHeader className="border-b border-sidebar-border pb-4 bg-sidebar/50">
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-muted-foreground" /> Ontology Mapping
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">FIBO Class</div>
              <div className="p-3 bg-background border border-border rounded-md font-mono text-xs text-primary mb-4 break-all">
                {inst.fiboClass}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-blue-400" /> Inferred Classes
              </CardTitle>
              <CardDescription>Generated via SWRL I-Rules</CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              {inst.intermediateClasses && inst.intermediateClasses.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {inst.intermediateClasses.map(cls => (
                    <Badge key={cls} variant="secondary" className="text-xs font-mono bg-blue-500/10 text-blue-500 border border-blue-500/20 px-2 py-1">
                      {cls}
                    </Badge>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground italic py-2">No intermediate classes inferred.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
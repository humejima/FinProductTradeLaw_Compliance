import { useGetSwrlRule } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Code, Info, Shield, BookOpen, Activity, AlertOctagon } from "lucide-react";

export default function SwrlRuleDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: rule, isLoading } = useGetSwrlRule(id, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-6" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!rule) {
    return <div className="text-destructive">Rule not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/swrl-rules" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Rules
      </Link>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-mono px-3 py-1 text-sm">
              {rule.ruleId}
            </Badge>
            <Badge variant="secondary" className="font-mono">{rule.ruleType}</Badge>
            {rule.ruleType === 'V-Rule' && (
              <Badge className={`uppercase tracking-wider
                ${rule.severity === 'Critical' ? 'bg-destructive/20 text-destructive border-destructive/30' : 
                  rule.severity === 'High' ? 'bg-warning/20 text-warning border-warning/30' : 
                  rule.severity === 'Medium' ? 'bg-chart-5/20 text-chart-5 border-chart-5/30' : ''}
              `}>
                {rule.severity}
              </Badge>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{rule.ruleName}</h1>
        </div>
        <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg border border-border">
          <Activity className="w-5 h-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground font-medium uppercase">Fire Count</span>
            <span className="font-mono font-bold text-lg leading-none">{rule.fireCount || 0}</span>
          </div>
        </div>
      </div>

      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="border-b border-border/50 bg-muted/10 pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="w-4 h-4 text-muted-foreground" /> Rule Description
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-foreground/90 leading-relaxed mb-6">{rule.description}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rule.legalBasis && (
              <div className="p-4 rounded-md border border-border bg-sidebar/30">
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Shield className="w-3 h-3" /> Legal Basis
                </div>
                <div className="text-sm font-medium">{rule.legalBasis}</div>
              </div>
            )}
            
            {rule.requiredAction && (
              <div className="p-4 rounded-md border border-destructive/20 bg-destructive/5">
                <div className="text-xs font-medium text-destructive/80 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <AlertOctagon className="w-3 h-3" /> Required Action
                </div>
                <div className="text-sm font-medium text-destructive">{rule.requiredAction}</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[#0d1117] border-border shadow-sm overflow-hidden">
        <CardHeader className="border-b border-white/10 pb-3 pt-4">
          <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
            <Code className="w-4 h-4" /> SWRL Definition
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="p-6 font-mono text-sm space-y-4 overflow-x-auto text-[#e6edf3]">
            <div>
              <div className="text-muted-foreground/70 mb-2 select-none"># Body (Antecedent / Trigger Condition)</div>
              <div className="pl-4 border-l-2 border-[#3fb950] whitespace-pre-wrap leading-relaxed">{rule.ruleBody}</div>
            </div>
            
            <div className="flex items-center text-primary/70 font-bold ml-1 py-2">
              <span className="mr-2">{"->"}</span> <span className="text-xs text-muted-foreground/50 font-normal select-none">implies</span>
            </div>
            
            <div>
              <div className="text-muted-foreground/70 mb-2 select-none"># Head (Consequent / Inference Result)</div>
              <div className="pl-4 border-l-2 border-[#2f81f7] whitespace-pre-wrap leading-relaxed">{rule.ruleHead}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {rule.fiboReferences && rule.fiboReferences.length > 0 && (
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="border-b border-border/50 pb-3 pt-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-muted-foreground" /> FIBO Ontology References
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-4">
            <div className="flex flex-wrap gap-2">
              {rule.fiboReferences.map(fiboRef => (
                <div key={fiboRef} className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-sidebar/50">
                  <div className="w-2 h-2 rounded-full bg-chart-5"></div>
                  <span className="font-mono text-xs text-muted-foreground">{fiboRef}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

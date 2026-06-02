import { useListSwrlRules } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Code, Shield } from "lucide-react";

export default function SwrlRules() {
  const { data: rules, isLoading } = useListSwrlRules();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const iRules = rules?.filter(r => r.ruleType === 'I-Rule') || [];
  const vRules = rules?.filter(r => r.ruleType === 'V-Rule') || [];

  const RuleCard = ({ rule }: { rule: any }) => (
    <Card className="bg-card border-border shadow-sm mb-4 hover:border-primary/30 transition-colors">
      <CardContent className="p-0">
        <div className="flex flex-col lg:flex-row">
          <div className="p-6 lg:w-1/3 border-b lg:border-b-0 lg:border-r border-border/50 bg-muted/10">
            <div className="flex items-center justify-between mb-3">
              <Link href={`/swrl-rules/${rule.id}`}>
                <span className="font-mono text-lg font-bold text-primary hover:underline cursor-pointer">
                  {rule.ruleId}
                </span>
              </Link>
              {rule.ruleType === 'V-Rule' && (
                <Badge className={`text-[10px] font-semibold uppercase tracking-wider
                  ${rule.severity === 'Critical' ? 'bg-destructive/20 text-destructive hover:bg-destructive/30 border-destructive/30' : 
                    rule.severity === 'High' ? 'bg-warning/20 text-warning hover:bg-warning/30 border-warning/30' : 
                    rule.severity === 'Medium' ? 'bg-chart-5/20 text-chart-5 hover:bg-chart-5/30 border-chart-5/30' :
                    'bg-secondary text-secondary-foreground'}
                `}>
                  {rule.severity}
                </Badge>
              )}
              {rule.ruleType === 'I-Rule' && (
                <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/30">
                  Inference
                </Badge>
              )}
            </div>
            <h3 className="font-medium text-foreground mb-2">{rule.ruleName}</h3>
            <p className="text-sm text-muted-foreground mb-4">{rule.description}</p>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-auto">
              <div className="flex items-center gap-1.5" title="Fire Count">
                <Activity className="w-4 h-4 text-primary" />
                <span className="font-mono">{rule.fireCount || 0} hits</span>
              </div>
              {rule.legalBasis && (
                <div className="flex items-center gap-1.5 truncate" title="Legal Basis">
                  <Shield className="w-4 h-4" />
                  <span className="truncate max-w-[120px]">{rule.legalBasis}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="p-6 lg:w-2/3 bg-[#0d1117] relative">
            <div className="absolute top-3 right-3 text-xs text-muted-foreground flex items-center gap-1 opacity-50">
              <Code className="w-3 h-3" /> SWRL
            </div>
            <div className="font-mono text-xs space-y-3 overflow-x-auto text-[#e6edf3]">
              <div>
                <div className="text-muted-foreground mb-1"># Body (IF)</div>
                <div className="pl-3 border-l-2 border-[#3fb950] whitespace-pre-wrap">{rule.ruleBody}</div>
              </div>
              <div className="text-primary/70 font-bold ml-1">{"->"}</div>
              <div>
                <div className="text-muted-foreground mb-1"># Head (THEN)</div>
                <div className="pl-3 border-l-2 border-[#2f81f7] whitespace-pre-wrap">{rule.ruleHead}</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">SWRL Rules</h1>
        <p className="text-muted-foreground text-sm">Semantic Web Rule Language definitions for ontology reasoning.</p>
      </div>

      <Tabs defaultValue="v-rules" className="w-full">
        <TabsList className="mb-4 bg-muted/50 border border-border">
          <TabsTrigger value="v-rules" className="data-[state=active]:bg-card data-[state=active]:text-foreground">
            V-Rules (Violations)
            <Badge variant="secondary" className="ml-2 bg-background">{vRules.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="i-rules" className="data-[state=active]:bg-card data-[state=active]:text-foreground">
            I-Rules (Inference)
            <Badge variant="secondary" className="ml-2 bg-background">{iRules.length}</Badge>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="v-rules" className="focus-visible:outline-none">
          <div className="mb-4 text-sm text-muted-foreground border-l-2 border-warning pl-3 py-1">
            V-Rules deduce suitability violations from factual data and intermediate inferences.
          </div>
          <div className="space-y-4">
            {vRules.map(rule => <RuleCard key={rule.id} rule={rule} />)}
          </div>
        </TabsContent>
        
        <TabsContent value="i-rules" className="focus-visible:outline-none">
          <div className="mb-4 text-sm text-muted-foreground border-l-2 border-blue-500 pl-3 py-1">
            I-Rules deduce intermediate classes (like InexperiencedCustomer) used by V-Rules.
          </div>
          <div className="space-y-4">
            {iRules.map(rule => <RuleCard key={rule.id} rule={rule} />)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

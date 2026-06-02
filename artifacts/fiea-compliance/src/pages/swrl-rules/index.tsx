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

  const iRules = rules?.filter((r) => r.ruleType === "I-Rule") || [];
  const vRules = rules?.filter((r) => r.ruleType === "V-Rule") || [];

  const SEVERITY_JP: Record<string, string> = {
    Critical: "重大", High: "高", Medium: "中", Low: "低",
  };

  const RuleCard = ({ rule }: { rule: any }) => (
    <Card className="bg-card border-border shadow-sm mb-4 hover:border-primary/30 transition-colors">
      <CardContent className="p-0">
        <div className="flex flex-col lg:flex-row">
          {/* Left: metadata */}
          <div className="p-6 lg:w-1/3 border-b lg:border-b-0 lg:border-r border-border/50 bg-muted/10">
            <div className="flex items-center justify-between mb-3">
              <Link href={`/swrl-rules/${rule.id}`}>
                <span className="font-mono text-lg font-bold text-primary hover:underline cursor-pointer">
                  {rule.ruleId}
                </span>
              </Link>
              {rule.ruleType === "V-Rule" ? (
                <Badge
                  className={`text-[10px] font-semibold uppercase tracking-wider border
                    ${rule.severity === "Critical"
                      ? "bg-destructive/20 text-destructive border-destructive/30"
                      : rule.severity === "High"
                      ? "bg-warning/20 text-warning border-warning/30"
                      : rule.severity === "Medium"
                      ? "bg-chart-5/20 text-chart-5 border-chart-5/30"
                      : "bg-secondary text-secondary-foreground border-border"
                    }`}
                >
                  {SEVERITY_JP[rule.severity] ?? rule.severity}
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-[10px]">
                  推論
                </Badge>
              )}
            </div>
            <h3 className="font-medium text-foreground mb-2">{rule.ruleName}</h3>
            <p className="text-sm text-muted-foreground mb-4">{rule.description}</p>

            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-auto">
              <div className="flex items-center gap-1.5" title="発火回数">
                <Activity className="w-4 h-4 text-primary" />
                <span className="font-mono">{rule.fireCount || 0} 発火</span>
              </div>
              {rule.legalBasis && (
                <div className="flex items-center gap-1.5 truncate" title="法的根拠">
                  <Shield className="w-4 h-4" />
                  <span className="truncate max-w-[120px]">{rule.legalBasis}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: SWRL code */}
          <div className="p-6 lg:w-2/3 bg-slate-50 relative rounded-b-lg lg:rounded-b-none lg:rounded-r-lg">
            <div className="absolute top-3 right-3 text-xs text-slate-400 flex items-center gap-1">
              <Code className="w-3 h-3" /> SWRL
            </div>
            <div className="font-mono text-xs space-y-3 overflow-x-auto text-slate-700">
              <div>
                <div className="text-slate-400 mb-1"># Body (IF)</div>
                <div className="pl-3 border-l-2 border-emerald-400 whitespace-pre-wrap text-slate-700">
                  {rule.ruleBody}
                </div>
              </div>
              <div className="text-blue-500 font-bold ml-1">{"->"}</div>
              <div>
                <div className="text-slate-400 mb-1"># Head (THEN)</div>
                <div className="pl-3 border-l-2 border-blue-400 whitespace-pre-wrap text-slate-700">
                  {rule.ruleHead}
                </div>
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
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">SWRLルール</h1>
        <p className="text-muted-foreground text-sm">
          オントロジー推論のためのセマンティックWebルール言語定義
        </p>
      </div>

      <Tabs defaultValue="v-rules" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="v-rules">
            V-Rules（違反ルール）
            <Badge variant="secondary" className="ml-2">{vRules.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="i-rules">
            I-Rules（推論ルール）
            <Badge variant="secondary" className="ml-2">{iRules.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="v-rules" className="focus-visible:outline-none">
          <div className="mb-4 text-sm text-muted-foreground border-l-2 border-warning pl-3 py-1">
            V-Rulesは事実データと中間推論から適合性違反を推論します。
          </div>
          <div className="space-y-4">
            {vRules.map((rule) => (
              <RuleCard key={rule.id} rule={rule} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="i-rules" className="focus-visible:outline-none">
          <div className="mb-4 text-sm text-muted-foreground border-l-2 border-blue-400 pl-3 py-1">
            I-Rulesは中間クラス（InexperiencedCustomer等）を推論します。
          </div>
          <div className="space-y-4">
            {iRules.map((rule) => (
              <RuleCard key={rule.id} rule={rule} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

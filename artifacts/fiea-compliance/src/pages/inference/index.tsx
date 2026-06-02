import { useState } from "react";
import { useListSolicitations, useRunBatchInference } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { PlayCircle, ShieldAlert, CheckCircle2, Cpu, Loader2 } from "lucide-react";
import { getListSolicitationsQueryKey, getGetDashboardQueryKey } from "@workspace/api-client-react";

export default function InferenceConsole() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: solicitations, isLoading } = useListSolicitations();
  const runBatchInference = useRunBatchInference();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lastResult, setLastResult] = useState<any>(null);

  const pendingSolicitations = solicitations?.filter(s => s.status === 'Pending') || [];

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(pendingSolicitations.map(s => s.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelect = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  };

  const executeInference = () => {
    if (selectedIds.size === 0) return;
    
    runBatchInference.mutate(
      { data: { solicitationIds: Array.from(selectedIds) } },
      {
        onSuccess: (res) => {
          toast({
            title: "Inference Batch Complete",
            description: `Processed ${res.totalProcessed} records. ${res.totalViolations} violations found.`,
          });
          setLastResult(res);
          setSelectedIds(new Set());
          queryClient.invalidateQueries({ queryKey: getListSolicitationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
        },
        onError: () => {
          toast({
            title: "Engine Error",
            description: "Failed to execute batch inference.",
            variant: "destructive"
          });
        }
      }
    );
  };

  if (isLoading) {
    return <div className="p-8"><Skeleton className="w-full h-96" /></div>;
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Cpu className="w-7 h-7 text-primary" /> Inference Engine Console
        </h1>
        <p className="text-muted-foreground text-sm">Execute SWRL reasoning on pending solicitation records to verify FIEA Article 40 compliance.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col - Queue */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Execution Queue</CardTitle>
                <CardDescription>Pending records awaiting assessment.</CardDescription>
              </div>
              <Button 
                onClick={executeInference} 
                disabled={selectedIds.size === 0 || runBatchInference.isPending}
                className="bg-primary text-primary-foreground shadow-lg shadow-primary/20"
              >
                {runBatchInference.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <PlayCircle className="w-4 h-4 mr-2" />
                )}
                Run Inference ({selectedIds.size})
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {pendingSolicitations.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
                      <tr>
                        <th className="px-4 py-3 w-12">
                          <Checkbox 
                            checked={selectedIds.size === pendingSolicitations.length && pendingSolicitations.length > 0} 
                            onCheckedChange={handleSelectAll} 
                          />
                        </th>
                        <th className="px-4 py-3">Record ID</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Instrument</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {pendingSolicitations.map(sol => (
                        <tr key={sol.id} className="hover:bg-muted/30">
                          <td className="px-4 py-3">
                            <Checkbox 
                              checked={selectedIds.has(sol.id)} 
                              onCheckedChange={(c) => handleSelect(sol.id, !!c)} 
                            />
                          </td>
                          <td className="px-4 py-3 font-mono text-xs">{sol.solicitationId}</td>
                          <td className="px-4 py-3">{sol.customerName}</td>
                          <td className="px-4 py-3 text-muted-foreground">{sol.instrumentName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground border-b border-border">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-chart-4 mb-3 opacity-50" />
                  <p className="font-medium text-foreground">Queue Empty</p>
                  <p className="text-sm mt-1">All solicitations have been assessed.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Col - Results */}
        <div className="space-y-4">
          <Card className="bg-[#0d1117] border-border shadow-sm h-full flex flex-col">
            <CardHeader className="border-b border-white/10 pb-4">
              <CardTitle className="text-lg text-foreground flex items-center gap-2">
                Engine Output
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 font-mono text-xs text-[#e6edf3] flex-1 overflow-y-auto">
              {runBatchInference.isPending ? (
                <div className="flex flex-col items-center justify-center h-48 space-y-4 opacity-70">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <div className="animate-pulse">Initializing Neo4j Graph...</div>
                  <div className="animate-pulse delay-75">Loading SWRL Rules...</div>
                  <div className="animate-pulse delay-150">Executing Inference...</div>
                </div>
              ) : lastResult ? (
                <div className="space-y-4">
                  <div className="text-[#3fb950] font-bold">✓ BATCH_COMPLETE</div>
                  <div className="text-muted-foreground">Processed: {lastResult.totalProcessed} items</div>
                  <div className={lastResult.totalViolations > 0 ? "text-[#f85149] font-bold" : "text-muted-foreground"}>
                    Violations: {lastResult.totalViolations} found
                  </div>
                  
                  <div className="mt-4 space-y-3 pt-4 border-t border-white/10">
                    {lastResult.results.map((r: any, idx: number) => (
                      <div key={idx} className="bg-white/5 p-2 rounded">
                        <div className="text-muted-foreground mb-1">[{r.solicitationId}]</div>
                        <div className="flex items-center gap-2">
                          {r.result === 'Compliant' ? (
                            <span className="text-[#3fb950]">COMPLIANT</span>
                          ) : (
                            <span className="text-[#f85149] font-bold">NON_COMPLIANT</span>
                          )}
                          <span className="text-muted-foreground">({r.processingTimeMs}ms)</span>
                        </div>
                        {r.rulesFired && r.rulesFired.length > 0 && (
                          <div className="mt-1 text-primary/70">
                            Rules: {r.rulesFired.join(', ')}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground/50 h-full flex items-center justify-center italic">
                  Awaiting execution...
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
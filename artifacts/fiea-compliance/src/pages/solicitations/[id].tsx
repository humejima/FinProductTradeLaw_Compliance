import { useGetSolicitation, useRunInference } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ClipboardCheck, PlayCircle, ShieldAlert, CheckCircle2, AlertOctagon, User, Briefcase } from "lucide-react";
import { getGetSolicitationQueryKey } from "@workspace/api-client-react";

export default function SolicitationDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: sol, isLoading } = useGetSolicitation(id, { query: { enabled: !!id } });
  const runInference = useRunInference();

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!sol) {
    return <div className="text-destructive">Solicitation not found</div>;
  }

  const handleRunInference = () => {
    runInference.mutate({ data: { solicitationId: sol.id } }, {
      onSuccess: (result) => {
        toast({
          title: "Inference Complete",
          description: `Result: ${result.result}. ${result.violations.length} violations found.`,
          variant: result.result === 'Compliant' ? "default" : "destructive",
        });
        queryClient.invalidateQueries({ queryKey: getGetSolicitationQueryKey(id) });
      },
      onError: (err) => {
        toast({ title: "Inference Failed", description: "Engine error", variant: "destructive" });
      }
    });
  };

  const formatStatus = (status: string) => {
    switch(status) {
      case 'Pending': return 'bg-muted text-muted-foreground border-border';
      case 'Assessed': return 'bg-chart-5/20 text-chart-5 border-chart-5/30';
      case 'Compliant': return 'bg-primary/20 text-primary border-primary/30';
      case 'Violation': return 'bg-destructive/20 text-destructive border-destructive/30';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link href="/solicitations" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Records
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-mono">
              {sol.solicitationId}
            </Badge>
            <Badge className={`uppercase tracking-wider font-bold ${formatStatus(sol.status)}`}>
              {sol.status}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <ClipboardCheck className="w-8 h-8 text-muted-foreground" /> Interaction Record
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{new Date(sol.solicitationDate).toLocaleString()}</p>
        </div>
        
        {sol.status === 'Pending' && (
          <Button 
            onClick={handleRunInference} 
            disabled={runInference.isPending}
            className="bg-primary text-primary-foreground shadow-lg shadow-primary/20"
          >
            {runInference.isPending ? "Running Engine..." : <><PlayCircle className="w-4 h-4 mr-2" /> Run Suitability Check</>}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-secondary/50 rounded-full border border-border">
                <User className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Customer</div>
                <Link href={`/customers/${sol.customerId}`} className="text-base font-medium hover:text-primary hover:underline block">
                  {sol.customerName}
                </Link>
                <div className="font-mono text-xs text-muted-foreground mt-0.5">{sol.customerId}</div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="p-3 bg-secondary/50 rounded-full border border-border">
                <Briefcase className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Instrument</div>
                <Link href={`/instruments/${sol.instrumentId}`} className="text-base font-medium hover:text-primary hover:underline block">
                  {sol.instrumentName}
                </Link>
                <div className="font-mono text-xs text-muted-foreground mt-0.5">{sol.instrumentId}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Channel</div>
                <div className="text-sm font-medium">{sol.channel}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Sales Rep</div>
                <div className="text-sm font-mono">{sol.salesRepId}</div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-border/50">
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Explanation Status</div>
              {sol.hasExplanationRecord ? (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-chart-4" /> 
                  <span>Documented ({sol.explanationLevel?.replace('Explanation', '')})</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <AlertOctagon className="w-4 h-4" /> 
                  <span>No explanation documented</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {sol.status === 'Compliant' && (
        <Card className="bg-chart-4/10 border-chart-4/30 shadow-sm">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center">
            <CheckCircle2 className="w-12 h-12 text-chart-4 mb-3" />
            <h3 className="text-lg font-bold text-chart-4">Suitability Confirmed</h3>
            <p className="text-sm text-muted-foreground mt-1">
              No violations of FIEA Article 40 were detected for this transaction.
            </p>
          </CardContent>
        </Card>
      )}

      {sol.status === 'Violation' && sol.violationIds && sol.violationIds.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-destructive" /> Detected Violations
          </h3>
          
          <div className="grid grid-cols-1 gap-4">
            {sol.violationIds.map(vId => (
              <Card key={vId} className="bg-destructive/5 border-destructive/20 shadow-sm relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-destructive"></div>
                <CardContent className="p-4 pl-6 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-destructive font-bold">{vId.substring(0,8)}</span>
                    </div>
                    <div className="text-sm font-medium">Suitability Principle Violation Detected</div>
                  </div>
                  <Link href={`/violations/${vId}`}>
                    <Button variant="outline" size="sm" className="border-destructive/30 text-destructive hover:bg-destructive/10">
                      View Details
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
      
      {sol.status === 'Pending' && (
        <div className="text-center py-12 border border-dashed border-border rounded-xl bg-card/50">
          <PlayCircle className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
          <h3 className="text-lg font-medium text-foreground">Pending Assessment</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            This record has not been evaluated by the SWRL engine. Click "Run Suitability Check" to detect potential violations.
          </p>
        </div>
      )}
    </div>
  );
}
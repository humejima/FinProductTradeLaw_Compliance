import { useGetViolation, useResolveViolation } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, AlertOctagon, Shield, User, Briefcase, Code, Loader2, CheckCircle2 } from "lucide-react";
import { getGetViolationQueryKey, getListViolationsQueryKey, getGetDashboardQueryKey, ViolationResolutionStatus } from "@workspace/api-client-react";

export default function ViolationDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: v, isLoading } = useGetViolation(id, { query: { enabled: !!id } });
  const resolveMutation = useResolveViolation();

  const [status, setStatus] = useState<ViolationResolutionStatus>(ViolationResolutionStatus.InReview);
  const [note, setNote] = useState("");

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!v) return <div className="text-destructive">Violation not found</div>;

  const handleResolve = () => {
    resolveMutation.mutate({ 
      id: v.id, 
      data: { status, resolutionNote: note } 
    }, {
      onSuccess: () => {
        toast({ title: "Violation Updated", description: "Status changed successfully." });
        queryClient.invalidateQueries({ queryKey: getGetViolationQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListViolationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
      },
      onError: () => toast({ title: "Error", description: "Failed to update status", variant: "destructive" })
    });
  };

  const isResolved = v.status === 'Resolved';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/violations" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Violations
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="font-mono bg-destructive/10 text-destructive border-destructive/20 text-base py-1 px-3">
              {v.violationCode}
            </Badge>
            <Badge className={isResolved ? 'bg-chart-4/20 text-chart-4' : 'bg-destructive text-destructive-foreground'}>
              {v.status}
            </Badge>
            <Badge variant="secondary" className="uppercase tracking-wider">{v.severity} SEVERITY</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Suitability Principle Violation</h1>
          <p className="text-sm text-muted-foreground mt-1">Detected at {new Date(v.detectedAt).toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-destructive/5 border-destructive/20 shadow-sm relative overflow-hidden md:col-span-2">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-destructive"></div>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 text-destructive">
              <Shield className="w-5 h-5" /> Legal Context & Required Action
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-xs font-medium text-destructive/70 uppercase tracking-wider mb-1">Legal Basis</div>
              <div className="text-sm font-medium">{v.legalBasis}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-destructive/70 uppercase tracking-wider mb-1">Required Action</div>
              <div className="text-sm font-bold text-destructive bg-destructive/10 p-3 rounded border border-destructive/20">
                {v.requiredAction}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="border-b border-border/50 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Transaction Context</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-start gap-3">
              <User className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-muted-foreground">Customer</div>
                <Link href={`/customers/${v.customerId}`} className="text-sm font-medium hover:text-primary hover:underline">{v.customerName}</Link>
                <div className="text-[10px] font-mono text-muted-foreground">{v.customerId}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Briefcase className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-muted-foreground">Instrument</div>
                <Link href={`/instruments/${v.instrumentId}`} className="text-sm font-medium hover:text-primary hover:underline">{v.instrumentName}</Link>
                <div className="text-[10px] font-mono text-muted-foreground">{v.instrumentId}</div>
              </div>
            </div>
            <div className="pt-3 border-t border-border/50">
              <Link href={`/solicitations/${v.solicitationId}`}>
                <Button variant="outline" size="sm" className="w-full text-xs">View Solicitation Record</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="border-b border-border/50 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Rule Trigger</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-start gap-3">
              <Code className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-muted-foreground">SWRL Rule</div>
                <Link href={`/swrl-rules/${v.ruleId}`} className="text-sm font-mono font-bold hover:text-primary hover:underline">{v.ruleId}</Link>
                <div className="text-xs mt-1">{v.ruleName}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {!isResolved && (
          <Card className="bg-card border-border shadow-sm md:col-span-2">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Compliance Resolution</CardTitle>
              <CardDescription>Update status and add investigation notes</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-full sm:w-1/3">
                  <label className="text-sm font-medium mb-1.5 block">New Status</label>
                  <Select value={status} onValueChange={(v: ViolationResolutionStatus) => setStatus(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ViolationResolutionStatus.InReview}>In Review</SelectItem>
                      <SelectItem value={ViolationResolutionStatus.Escalated}>Escalate</SelectItem>
                      <SelectItem value={ViolationResolutionStatus.Resolved}>Resolve (Close)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-full sm:w-2/3">
                  <label className="text-sm font-medium mb-1.5 block">Resolution Notes</label>
                  <Textarea 
                    placeholder="Document actions taken (e.g. Cancelled trade, issued warning to rep...)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="min-h-[100px] resize-none"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button onClick={handleResolve} disabled={resolveMutation.isPending || !note.trim()} className="bg-primary">
                  {resolveMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                  Update Compliance Status
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
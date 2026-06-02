import { useListSolicitations } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ClipboardCheck, Search, PlayCircle } from "lucide-react";

export default function Solicitations() {
  const { data: solicitations, isLoading } = useListSolicitations();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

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
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-primary" /> Solicitation Records
          </h1>
          <p className="text-muted-foreground text-sm">Log of sales interactions requiring suitability assessments.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/inference">
            <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
              <PlayCircle className="w-4 h-4 mr-2" /> Run Inference
            </Button>
          </Link>
          <Link href="/solicitations/new">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" /> New Record
            </Button>
          </Link>
        </div>
      </div>

      <div className="border border-border rounded-xl bg-card shadow-sm flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-4 bg-muted/20">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search records..." 
              className="w-full bg-background border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">Record ID / Date</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Instrument</th>
                <th className="px-6 py-4">Channel / Rep</th>
                <th className="px-6 py-4">Explanation</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {solicitations?.map((sol) => (
                <tr key={sol.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <Link href={`/solicitations/${sol.id}`}>
                      <div className="font-mono text-sm font-medium text-foreground hover:text-primary hover:underline cursor-pointer">{sol.solicitationId}</div>
                    </Link>
                    <div className="text-xs text-muted-foreground mt-1">{new Date(sol.solicitationDate).toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/customers/${sol.customerId}`}>
                      <div className="font-medium hover:text-primary cursor-pointer">{sol.customerName}</div>
                    </Link>
                    <div className="text-xs text-muted-foreground mt-1 font-mono">{sol.customerId}</div>
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/instruments/${sol.instrumentId}`}>
                      <div className="font-medium hover:text-primary cursor-pointer">{sol.instrumentName}</div>
                    </Link>
                    <div className="text-xs text-muted-foreground mt-1 font-mono">{sol.instrumentId}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div>{sol.channel}</div>
                    <div className="text-xs text-muted-foreground mt-1">Rep: {sol.salesRepId}</div>
                  </td>
                  <td className="px-6 py-4">
                    {sol.hasExplanationRecord ? (
                      <Badge variant="outline" className="bg-chart-4/10 text-chart-4 border-chart-4/20 text-[10px]">
                        Recorded
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-muted text-muted-foreground text-[10px]">
                        Missing
                      </Badge>
                    )}
                    {sol.explanationLevel && (
                      <div className="text-xs text-muted-foreground mt-1">{sol.explanationLevel.replace('Explanation', '')}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={`font-semibold uppercase tracking-wider text-[10px] ${formatStatus(sol.status)}`}>
                      {sol.status}
                    </Badge>
                    {sol.violationIds && sol.violationIds.length > 0 && (
                      <div className="text-xs text-destructive mt-1 font-medium">
                        {sol.violationIds.length} Violations
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {solicitations?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    No solicitation records found. Click "New Record" to log one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
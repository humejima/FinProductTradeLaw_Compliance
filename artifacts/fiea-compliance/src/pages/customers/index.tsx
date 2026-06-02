import { useListCustomers } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Users, Search, BrainCircuit } from "lucide-react";

export default function Customers() {
  const { data: customers, isLoading } = useListCustomers();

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

  // Format helper for bands
  const formatBand = (band: string) => {
    return band.replace(/([A-Z])/g, ' $1').trim().replace(/Age /g, '').replace(/Asset /g, '').replace(/Risk Tol /g, '');
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
            <Users className="w-7 h-7 text-primary" /> Customers
          </h1>
          <p className="text-muted-foreground text-sm">Manage customer profiles and view their 9-band suitability variables.</p>
        </div>
        <Link href="/customers/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" /> New Customer
          </Button>
        </Link>
      </div>

      <div className="border border-border rounded-xl bg-card shadow-sm flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-4 bg-muted/20">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search customers..." 
              className="w-full bg-background border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">ID / Name</th>
                <th className="px-6 py-4">Demographics</th>
                <th className="px-6 py-4">Financials</th>
                <th className="px-6 py-4">Objectives</th>
                <th className="px-6 py-4">Inferred Classes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers?.map((customer) => (
                <tr key={customer.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <Link href={`/customers/${customer.id}`}>
                      <div className="font-medium text-foreground hover:text-primary hover:underline cursor-pointer">{customer.name}</div>
                    </Link>
                    <div className="font-mono text-xs text-muted-foreground mt-1">{customer.customerId}</div>
                    {customer.isProfessional && (
                      <Badge variant="outline" className="mt-2 text-[10px] bg-secondary/50">Professional</Badge>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground w-16">Age:</span>
                        <span className="text-xs font-medium">{formatBand(customer.ageBand)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground w-16">Knowledge:</span>
                        <span className="text-xs font-medium">{formatBand(customer.knowledgeLevel)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground w-16">Assets:</span>
                        <span className="text-xs font-medium">{formatBand(customer.financialAssetBand)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground w-16">Risk Tol:</span>
                        <span className="text-xs font-medium">{formatBand(customer.riskToleranceBand)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground w-16">Objective:</span>
                        <span className="text-xs font-medium">{formatBand(customer.investmentObjective)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground w-16">Horizon:</span>
                        <span className="text-xs font-medium">{formatBand(customer.investmentHorizon)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                      {customer.intermediateClasses && customer.intermediateClasses.length > 0 ? (
                        customer.intermediateClasses.map(cls => (
                          <Badge key={cls} variant="secondary" className="w-fit text-[10px] font-mono bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border border-blue-500/20">
                            <BrainCircuit className="w-3 h-3 mr-1" />
                            {cls}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground italic">No inferences</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {customers?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    No customers found. Click "New Customer" to add one.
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

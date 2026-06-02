import { useGetCustomer, useGetCustomerGraph } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, BrainCircuit, Activity, Network, Clock } from "lucide-react";

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: customer, isLoading } = useGetCustomer(id, { query: { enabled: !!id } });
  const { data: graphData, isLoading: isLoadingGraph } = useGetCustomerGraph(id, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-6" />
        <div className="flex gap-6">
          <Skeleton className="h-64 w-1/3 rounded-xl" />
          <Skeleton className="h-64 w-2/3 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!customer) {
    return <div className="text-destructive">Customer not found</div>;
  }

  const formatBand = (band: string) => {
    if (!band) return '-';
    return band.replace(/([A-Z])/g, ' $1').trim().replace(/Age /g, '').replace(/Asset /g, '').replace(/Risk Tol /g, '').replace(/Obj /g, '').replace(/Liq Need /g, '').replace(/Knowledge /g, '').replace(/Horizon /g, '');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link href="/customers" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Customers
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-mono">
              {customer.customerId}
            </Badge>
            {customer.isProfessional && (
              <Badge variant="secondary" className="bg-purple-500/20 text-purple-500">Professional Investor</Badge>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <User className="w-8 h-8 text-muted-foreground" /> {customer.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Profile created on {new Date(customer.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/solicitations/new?customerId=${customer.id}`}>
            <Button className="bg-primary text-primary-foreground">New Solicitation</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column - Core Data */}
        <div className="space-y-6">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" /> Suitability Variables
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                  <span className="text-sm text-muted-foreground">Age Band</span>
                  <span className="text-sm font-medium">{formatBand(customer.ageBand)}</span>
                </div>
                <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                  <span className="text-sm text-muted-foreground">Financial Assets</span>
                  <span className="text-sm font-medium">{formatBand(customer.financialAssetBand)}</span>
                </div>
                <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                  <span className="text-sm text-muted-foreground">Knowledge Level</span>
                  <span className="text-sm font-medium">{formatBand(customer.knowledgeLevel)}</span>
                </div>
                <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                  <span className="text-sm text-muted-foreground">Risk Tolerance</span>
                  <span className="text-sm font-medium">{formatBand(customer.riskToleranceBand)}</span>
                </div>
                <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                  <span className="text-sm text-muted-foreground">Investment Obj.</span>
                  <span className="text-sm font-medium">{formatBand(customer.investmentObjective)}</span>
                </div>
                <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                  <span className="text-sm text-muted-foreground">Liquidity Need</span>
                  <span className="text-sm font-medium">{formatBand(customer.liquidityNeed)}</span>
                </div>
                <div className="flex justify-between items-center p-4 hover:bg-muted/10">
                  <span className="text-sm text-muted-foreground">Time Horizon</span>
                  <span className="text-sm font-medium">{formatBand(customer.investmentHorizon)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Experience</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {customer.experienceBands?.map(exp => (
                  <div key={exp.category} className="flex justify-between items-center p-4 hover:bg-muted/10">
                    <span className="text-sm text-muted-foreground">{exp.category.replace('Cat', '')}</span>
                    <span className="text-sm font-medium">{formatBand(exp.band).replace('Exp ', '')}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Inferences & History */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-sidebar border-sidebar-border shadow-sm">
            <CardHeader className="border-b border-sidebar-border pb-4 bg-sidebar/50">
              <CardTitle className="text-lg flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-blue-400" /> 
                Inferred Intermediate Classes
              </CardTitle>
              <CardDescription>
                Ontological classes derived automatically from customer variables via SWRL I-Rules.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {customer.intermediateClasses && customer.intermediateClasses.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {customer.intermediateClasses.map(cls => (
                    <div key={cls} className="flex flex-col p-4 rounded-lg border border-blue-500/20 bg-blue-500/5 min-w-[200px]">
                      <span className="font-mono text-sm text-blue-400 font-bold mb-1">{cls}</span>
                      <span className="text-xs text-sidebar-foreground/70">Ontology inferred class</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-lg bg-background/50">
                  <BrainCircuit className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p>No intermediate classes inferred.</p>
                  <p className="text-xs mt-1">Variables do not trigger any I-Rules.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" /> Solicitation History
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {isLoadingGraph ? (
                <div className="p-8 flex justify-center"><Skeleton className="w-full h-32" /></div>
              ) : graphData && graphData.nodes.filter(n => n.type === 'SolicitationRecord').length > 0 ? (
                <div className="divide-y divide-border">
                  {graphData.nodes
                    .filter(n => n.type === 'SolicitationRecord')
                    .map(sol => (
                      <div key={sol.id} className="p-4 flex items-center justify-between hover:bg-muted/10">
                        <div>
                          <div className="font-medium text-sm">
                            <Link href={`/solicitations/${sol.id}`} className="hover:underline hover:text-primary">
                              {sol.properties?.solicitationId as string || sol.id}
                            </Link>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {new Date(sol.properties?.solicitationDate as string || Date.now()).toLocaleDateString()}
                          </div>
                        </div>
                        <Badge className={`
                          ${sol.properties?.status === 'Compliant' ? 'bg-primary/20 text-primary hover:bg-primary/30' : 
                            sol.properties?.status === 'Violation' ? 'bg-destructive/20 text-destructive hover:bg-destructive/30' : 
                            'bg-secondary'}
                        `}>
                          {sol.properties?.status as string || 'Unknown'}
                        </Badge>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No solicitation history found for this customer.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

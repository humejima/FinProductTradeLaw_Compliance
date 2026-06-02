import { useCreateCustomer } from "@workspace/api-client-react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Use enums from the API spec for values
import { 
  CustomerInputAgeBand, 
  CustomerInputFinancialAssetBand,
  CustomerInputKnowledgeLevel,
  CustomerInputRiskToleranceBand,
  CustomerInputInvestmentObjective,
  CustomerInputLiquidityNeed,
  CustomerInputInvestmentHorizon,
  ExperienceBandCategory,
  ExperienceBandBand
} from "@workspace/api-client-react";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  ageBand: z.nativeEnum(CustomerInputAgeBand),
  financialAssetBand: z.nativeEnum(CustomerInputFinancialAssetBand),
  knowledgeLevel: z.nativeEnum(CustomerInputKnowledgeLevel),
  riskToleranceBand: z.nativeEnum(CustomerInputRiskToleranceBand),
  investmentObjective: z.nativeEnum(CustomerInputInvestmentObjective),
  liquidityNeed: z.nativeEnum(CustomerInputLiquidityNeed),
  investmentHorizon: z.nativeEnum(CustomerInputInvestmentHorizon),
  isProfessional: z.boolean().default(false),
  // Simplified for the UI, we'll just handle one experience for now
  expEquity: z.nativeEnum(ExperienceBandBand),
  expDerivative: z.nativeEnum(ExperienceBandBand),
});

export default function CustomerNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createCustomer = useCreateCustomer();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      ageBand: CustomerInputAgeBand.Age30to49,
      financialAssetBand: CustomerInputFinancialAssetBand.Asset3to10M,
      knowledgeLevel: CustomerInputKnowledgeLevel.KnowledgeMedium,
      riskToleranceBand: CustomerInputRiskToleranceBand.RiskTolMedium,
      investmentObjective: CustomerInputInvestmentObjective.ObjGrowth,
      liquidityNeed: CustomerInputLiquidityNeed.LiqNeedMedium,
      investmentHorizon: CustomerInputInvestmentHorizon.Horizon1to5Y,
      isProfessional: false,
      expEquity: ExperienceBandBand.ExpNone,
      expDerivative: ExperienceBandBand.ExpNone,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Transform flat form to experienceBands array
    const experienceBands = [
      { category: ExperienceBandCategory.CatEquity, band: values.expEquity },
      { category: ExperienceBandCategory.CatDerivative, band: values.expDerivative },
    ];

    const data = {
      name: values.name,
      ageBand: values.ageBand,
      financialAssetBand: values.financialAssetBand,
      knowledgeLevel: values.knowledgeLevel,
      riskToleranceBand: values.riskToleranceBand,
      investmentObjective: values.investmentObjective,
      liquidityNeed: values.liquidityNeed,
      investmentHorizon: values.investmentHorizon,
      isProfessional: values.isProfessional,
      experienceBands,
    };

    createCustomer.mutate({ data }, {
      onSuccess: (result) => {
        toast({
          title: "Customer created",
          description: `Successfully created customer ${result.name}`,
        });
        setLocation(`/customers/${result.id}`);
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: "Failed to create customer.",
          variant: "destructive",
        });
        console.error(error);
      }
    });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/customers" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Customers
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">New Customer Profile</h1>
        <p className="text-muted-foreground text-sm">Register a new customer and set their 9-band suitability profile variables.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Basic Information</CardTitle>
              <CardDescription>Primary identity and professional status.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} className="bg-background" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="isProfessional"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border p-4 bg-muted/20">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Professional Investor</FormLabel>
                      <p className="text-xs text-muted-foreground">
                        Check if the customer is a qualified professional investor under FIEA. Exempts them from certain suitability checks.
                      </p>
                    </div>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Suitability Variables (9 Bands)</CardTitle>
              <CardDescription>Variables required for SWRL I-Rule and V-Rule inference.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Demographics & Knowledge */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Demographics & Knowledge</h3>
                  
                  <FormField
                    control={form.control}
                    name="ageBand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Age Band</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select age band" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={CustomerInputAgeBand.AgeUnder30}>Under 30</SelectItem>
                            <SelectItem value={CustomerInputAgeBand.Age30to49}>30 to 49</SelectItem>
                            <SelectItem value={CustomerInputAgeBand.Age50to74}>50 to 74</SelectItem>
                            <SelectItem value={CustomerInputAgeBand.Age75Plus}>75 and Over</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="knowledgeLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Knowledge Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select knowledge level" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={CustomerInputKnowledgeLevel.KnowledgeNone}>None</SelectItem>
                            <SelectItem value={CustomerInputKnowledgeLevel.KnowledgeLow}>Low</SelectItem>
                            <SelectItem value={CustomerInputKnowledgeLevel.KnowledgeMedium}>Medium</SelectItem>
                            <SelectItem value={CustomerInputKnowledgeLevel.KnowledgeHigh}>High</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="financialAssetBand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Financial Assets</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select asset band" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={CustomerInputFinancialAssetBand.AssetLt3M}>Less than 3M JPY</SelectItem>
                            <SelectItem value={CustomerInputFinancialAssetBand.Asset3to10M}>3M to 10M JPY</SelectItem>
                            <SelectItem value={CustomerInputFinancialAssetBand.Asset10to30M}>10M to 30M JPY</SelectItem>
                            <SelectItem value={CustomerInputFinancialAssetBand.AssetGe30M}>30M+ JPY</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Objectives & Risk */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Objectives & Risk Profile</h3>
                  
                  <FormField
                    control={form.control}
                    name="investmentObjective"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Investment Objective</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select objective" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={CustomerInputInvestmentObjective.ObjPreserve}>Preservation</SelectItem>
                            <SelectItem value={CustomerInputInvestmentObjective.ObjStable}>Stable Yield</SelectItem>
                            <SelectItem value={CustomerInputInvestmentObjective.ObjGrowth}>Capital Growth</SelectItem>
                            <SelectItem value={CustomerInputInvestmentObjective.ObjSpeculative}>Speculative</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="riskToleranceBand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Risk Tolerance</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select risk tolerance" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={CustomerInputRiskToleranceBand.RiskTolNone}>None (Risk Averse)</SelectItem>
                            <SelectItem value={CustomerInputRiskToleranceBand.RiskTolLow}>Low</SelectItem>
                            <SelectItem value={CustomerInputRiskToleranceBand.RiskTolMedium}>Medium</SelectItem>
                            <SelectItem value={CustomerInputRiskToleranceBand.RiskTolHigh}>High</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="investmentHorizon"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Horizon</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value={CustomerInputInvestmentHorizon.HorizonLt1Y}>&lt; 1 Year</SelectItem>
                              <SelectItem value={CustomerInputInvestmentHorizon.Horizon1to5Y}>1-5 Years</SelectItem>
                              <SelectItem value={CustomerInputInvestmentHorizon.HorizonGe5Y}>5+ Years</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="liquidityNeed"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Liquidity Need</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value={CustomerInputLiquidityNeed.LiqNeedLow}>Low</SelectItem>
                              <SelectItem value={CustomerInputLiquidityNeed.LiqNeedMedium}>Medium</SelectItem>
                              <SelectItem value={CustomerInputLiquidityNeed.LiqNeedHigh}>High</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

              </div>

              <div className="mt-8 border-t border-border pt-6">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Investment Experience</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="expEquity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Equity Experience</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select experience" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={ExperienceBandBand.ExpNone}>None</SelectItem>
                            <SelectItem value={ExperienceBandBand.ExpLt3Y}>Less than 3 Years</SelectItem>
                            <SelectItem value={ExperienceBandBand.ExpGe3Y}>3+ Years</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="expDerivative"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Derivatives Experience</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select experience" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={ExperienceBandBand.ExpNone}>None</SelectItem>
                            <SelectItem value={ExperienceBandBand.ExpLt3Y}>Less than 3 Years</SelectItem>
                            <SelectItem value={ExperienceBandBand.ExpGe3Y}>3+ Years</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Link href="/customers">
              <Button variant="outline" type="button">Cancel</Button>
            </Link>
            <Button type="submit" disabled={createCustomer.isPending} className="bg-primary">
              {createCustomer.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Customer Profile
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

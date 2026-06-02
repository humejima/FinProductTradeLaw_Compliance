import { useCreateInstrument } from "@workspace/api-client-react";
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

import { 
  InstrumentInputInstrumentCategory,
  InstrumentInputComplexityLevel,
  InstrumentInputLiquidityLevel
} from "@workspace/api-client-react";

const formSchema = z.object({
  instrumentName: z.string().min(2, "Name must be at least 2 characters"),
  instrumentCategory: z.nativeEnum(InstrumentInputInstrumentCategory),
  riskGrade: z.coerce.number().min(1).max(5),
  complexityLevel: z.nativeEnum(InstrumentInputComplexityLevel),
  liquidityLevel: z.nativeEnum(InstrumentInputLiquidityLevel),
  maxLossRate: z.coerce.number().min(0).max(10),
  requiresDerivativeExp: z.boolean().default(false),
  fiboClass: z.string().min(1, "FIBO class mapping is required"),
});

export default function InstrumentNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createInstrument = useCreateInstrument();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      instrumentName: "",
      instrumentCategory: InstrumentInputInstrumentCategory.Equity,
      riskGrade: 3,
      complexityLevel: InstrumentInputComplexityLevel.Moderate,
      liquidityLevel: InstrumentInputLiquidityLevel.LiqMedium,
      maxLossRate: 1.0,
      requiresDerivativeExp: false,
      fiboClass: "fibo-fnd-acc-aeq:EquityInstrument",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createInstrument.mutate({ data: values }, {
      onSuccess: (result) => {
        toast({
          title: "Instrument created",
          description: `Successfully created instrument ${result.instrumentName}`,
        });
        setLocation(`/instruments/${result.id}`);
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: "Failed to create instrument.",
          variant: "destructive",
        });
        console.error(error);
      }
    });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/instruments" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Instruments
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">New Financial Instrument</h1>
        <p className="text-muted-foreground text-sm">Register a product with risk grades and ontology mapping.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Product Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="instrumentName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instrument Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Global Equity Fund A" {...field} className="bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="instrumentCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.values(InstrumentInputInstrumentCategory).map(v => (
                            <SelectItem key={v} value={v}>{v}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="fiboClass"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>FIBO Ontology Class URI</FormLabel>
                      <FormControl>
                        <Input placeholder="fibo-fnd-acc-aeq:EquityInstrument" {...field} className="bg-background font-mono text-sm" />
                      </FormControl>
                      <p className="text-xs text-muted-foreground mt-1">Ontology mapping for semantic reasoning.</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Risk & Complexity Profile</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <FormField
                  control={form.control}
                  name="riskGrade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Risk Grade (1-5)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">1 (Lowest Risk)</SelectItem>
                          <SelectItem value="2">2 (Low Risk)</SelectItem>
                          <SelectItem value="3">3 (Medium Risk)</SelectItem>
                          <SelectItem value="4">4 (High Risk)</SelectItem>
                          <SelectItem value="5">5 (Highest Risk)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="complexityLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Complexity Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select complexity" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.values(InstrumentInputComplexityLevel).map(v => (
                            <SelectItem key={v} value={v}>{v}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="liquidityLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Liquidity</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select liquidity" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.values(InstrumentInputLiquidityLevel).map(v => (
                            <SelectItem key={v} value={v}>{v.replace('Liq', '')}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="maxLossRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Loss Rate (Ratio 0.0 - 10.0)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" min="0" max="10" {...field} className="bg-background font-mono" />
                      </FormControl>
                      <p className="text-xs text-muted-foreground mt-1">E.g., 1.0 = 100% loss possible. &gt;1.0 means debt possible.</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="requiresDerivativeExp"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border p-4 bg-muted/20 md:col-span-2">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Requires Derivative Experience</FormLabel>
                        <p className="text-xs text-muted-foreground">
                          Check if selling this product legally requires the customer to have prior derivatives trading experience.
                        </p>
                      </div>
                    </FormItem>
                  )}
                />

              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Link href="/instruments">
              <Button variant="outline" type="button">Cancel</Button>
            </Link>
            <Button type="submit" disabled={createInstrument.isPending} className="bg-primary">
              {createInstrument.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Instrument
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
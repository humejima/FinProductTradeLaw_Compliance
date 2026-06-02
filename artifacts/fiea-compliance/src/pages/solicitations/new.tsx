import { useCreateSolicitation, useListCustomers, useListInstruments } from "@workspace/api-client-react";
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
  SolicitationInputChannel,
  SolicitationInputExplanationLevel
} from "@workspace/api-client-react";

const formSchema = z.object({
  customerId: z.string().min(1, "Please select a customer"),
  instrumentId: z.string().min(1, "Please select an instrument"),
  channel: z.nativeEnum(SolicitationInputChannel),
  salesRepId: z.string().min(2, "Sales Rep ID is required"),
  hasExplanationRecord: z.boolean().default(false),
  explanationLevel: z.nativeEnum(SolicitationInputExplanationLevel).optional(),
});

export default function SolicitationNew() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Extract customerId from query params if any
  const searchParams = new URLSearchParams(window.location.search);
  const defaultCustomerId = searchParams.get("customerId") || "";

  const { data: customers, isLoading: isLoadingCustomers } = useListCustomers();
  const { data: instruments, isLoading: isLoadingInstruments } = useListInstruments();
  const createSolicitation = useCreateSolicitation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerId: defaultCustomerId,
      instrumentId: "",
      channel: SolicitationInputChannel.InPerson,
      salesRepId: "REP001",
      hasExplanationRecord: true,
      explanationLevel: SolicitationInputExplanationLevel.ExplanationStandard,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createSolicitation.mutate({ data: values }, {
      onSuccess: (result) => {
        toast({
          title: "Solicitation Recorded",
          description: `Record ${result.solicitationId} created. Ready for inference.`,
        });
        setLocation(`/solicitations/${result.id}`);
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: "Failed to record solicitation.",
          variant: "destructive",
        });
        console.error(error);
      }
    });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/solicitations" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Records
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">Record Solicitation</h1>
        <p className="text-muted-foreground text-sm">Log a new sales interaction to be evaluated against FIEA Art. 40.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Interaction Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="customerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Customer</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingCustomers}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingCustomers ? "Loading..." : "Select customer"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {customers?.map(c => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name} ({c.customerId})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="instrumentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Financial Instrument</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingInstruments}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingInstruments ? "Loading..." : "Select instrument"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {instruments?.map(i => (
                            <SelectItem key={i.id} value={i.id}>
                              {i.instrumentName} (Grade {i.riskGrade})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border/50">
                <FormField
                  control={form.control}
                  name="channel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Interaction Channel</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select channel" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.values(SolicitationInputChannel).map(v => (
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
                  name="salesRepId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sales Representative ID</FormLabel>
                      <FormControl>
                        <Input placeholder="REP001" {...field} className="bg-background font-mono" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Explanation & Disclosure (Art 37-3)</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <FormField
                control={form.control}
                name="hasExplanationRecord"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border p-4 bg-muted/20">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Explanation Provided & Recorded</FormLabel>
                      <p className="text-xs text-muted-foreground mt-1">
                        Confirmation that the required pre-contract documents were delivered and explained.
                      </p>
                    </div>
                  </FormItem>
                )}
              />

              {form.watch("hasExplanationRecord") && (
                <FormField
                  control={form.control}
                  name="explanationLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Level of Explanation</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select explanation level" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={SolicitationInputExplanationLevel.ExplanationStandard}>Standard</SelectItem>
                          <SelectItem value={SolicitationInputExplanationLevel.ExplanationEnhanced}>Enhanced (Detailed risk disclosure)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Link href="/solicitations">
              <Button variant="outline" type="button">Cancel</Button>
            </Link>
            <Button type="submit" disabled={createSolicitation.isPending} className="bg-primary">
              {createSolicitation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Record
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
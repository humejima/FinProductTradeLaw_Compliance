import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Layout from "@/components/layout";

// Pages
import Dashboard from "@/pages/dashboard";
import Articles from "@/pages/articles";
import ArticleDetail from "@/pages/articles/[id]";
import Requirements from "@/pages/requirements";
import RequirementDetail from "@/pages/requirements/[id]";
import SwrlRules from "@/pages/swrl-rules";
import SwrlRuleDetail from "@/pages/swrl-rules/[id]";
import Customers from "@/pages/customers";
import CustomerNew from "@/pages/customers/new";
import CustomerDetail from "@/pages/customers/[id]";
import Instruments from "@/pages/instruments";
import InstrumentNew from "@/pages/instruments/new";
import InstrumentDetail from "@/pages/instruments/[id]";
import Solicitations from "@/pages/solicitations";
import SolicitationNew from "@/pages/solicitations/new";
import SolicitationDetail from "@/pages/solicitations/[id]";
import Inference from "@/pages/inference";
import Violations from "@/pages/violations";
import ViolationDetail from "@/pages/violations/[id]";
import Alerts from "@/pages/alerts";
import GraphVis from "@/pages/graph";
import FiboView from "@/pages/fibo";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        
        <Route path="/articles" component={Articles} />
        <Route path="/articles/:id" component={ArticleDetail} />
        
        <Route path="/requirements" component={Requirements} />
        <Route path="/requirements/:id" component={RequirementDetail} />
        
        <Route path="/swrl-rules" component={SwrlRules} />
        <Route path="/swrl-rules/:id" component={SwrlRuleDetail} />
        
        <Route path="/customers" component={Customers} />
        <Route path="/customers/new" component={CustomerNew} />
        <Route path="/customers/:id" component={CustomerDetail} />
        
        <Route path="/instruments" component={Instruments} />
        <Route path="/instruments/new" component={InstrumentNew} />
        <Route path="/instruments/:id" component={InstrumentDetail} />
        
        <Route path="/solicitations" component={Solicitations} />
        <Route path="/solicitations/new" component={SolicitationNew} />
        <Route path="/solicitations/:id" component={SolicitationDetail} />
        
        <Route path="/inference" component={Inference} />
        
        <Route path="/violations" component={Violations} />
        <Route path="/violations/:id" component={ViolationDetail} />
        
        <Route path="/alerts" component={Alerts} />
        
        <Route path="/graph" component={GraphVis} />
        <Route path="/fibo" component={FiboView} />
        
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

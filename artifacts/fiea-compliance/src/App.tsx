import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Layout from "@/components/layout";

// Main menu pages
import Dashboard from "@/pages/dashboard";
import FlowMonitor from "@/pages/flow-monitor";

import Solicitations from "@/pages/solicitations";
import SolicitationNew from "@/pages/solicitations/new";
import SolicitationDetail from "@/pages/solicitations/[id]";
import IngestSettings from "@/pages/solicitations/settings";
import DataTransform from "@/pages/solicitations/transform";

import Inference from "@/pages/inference";
import InferenceManagement from "@/pages/inference/management";
import InferenceDetections from "@/pages/inference/detections";
import XaiView from "@/pages/inference/xai";
import PathVisPage from "@/pages/inference/path-vis";

import Violations from "@/pages/violations";
import ViolationDetail from "@/pages/violations/[id]";
import AuditTrail from "@/pages/violations/audit-trail";
import DecisionFlow from "@/pages/violations/decision-flow";
import ExceptionApproval from "@/pages/violations/exceptions";
import Corrections from "@/pages/violations/corrections";
import CaseManagement from "@/pages/violations/cases";
import Alerts from "@/pages/alerts";

// Admin menu pages
import LawDashboard from "@/pages/law";
import Articles from "@/pages/articles";
import ArticleDetail from "@/pages/articles/[id]";
import ArticleRelatedRequirements from "@/pages/articles/requirements";
import Requirements from "@/pages/requirements";
import RequirementDetail from "@/pages/requirements/[id]";
import SwrlRules from "@/pages/swrl-rules";
import SwrlRuleDetail from "@/pages/swrl-rules/[id]";
import SwrlWorkbench from "@/pages/swrl-rules/workbench";
import SwrlPipeline from "@/pages/swrl-rules/pipeline";
import SwrlMatrix from "@/pages/swrl-rules/matrix";

import FiboView from "@/pages/fibo";
import FiboMap from "@/pages/fibo/map";
import OntoManagement from "@/pages/fibo/management";
import OwlDiff from "@/pages/fibo/diff";
import OntologyBackup from "@/pages/fibo/backup";
import ProductRiskSettings from "@/pages/fibo/product-risk";
import GraphVis from "@/pages/graph";

import AuditLog from "@/pages/audit";
import AuditFiea from "@/pages/audit/fiea";
import ImpactAnalysis from "@/pages/audit/impact";

import Customers from "@/pages/customers";
import CustomerNew from "@/pages/customers/new";
import CustomerDetail from "@/pages/customers/[id]";
import PreScreening from "@/pages/customers/pre-screening";
import BizOps from "@/pages/customers/ops";
import Instruments from "@/pages/instruments";
import InstrumentNew from "@/pages/instruments/new";
import InstrumentDetail from "@/pages/instruments/[id]";
import M2Dashboard from "@/pages/m2";
import M2Explanations from "@/pages/m2/explanations";
import M2Violations from "@/pages/m2/violations";
import M2Rules from "@/pages/m2/rules";
import M2Audit from "@/pages/m2/audit";
import M2Law from "@/pages/m2/law";
import M2Articles from "@/pages/m2/articles";
import M2Requirements from "@/pages/m2/requirements";
import M2Pipeline from "@/pages/m2/pipeline";
import M2Matrix from "@/pages/m2/matrix";
import M2InferenceConsole from "@/pages/m2/inference";
import M2InferenceManagement from "@/pages/m2/inference/management";
import M2InferenceDetections from "@/pages/m2/inference/detections";
import M2XaiView from "@/pages/m2/inference/xai";
import M2PathVisPage from "@/pages/m2/inference/path-vis";
import M2OntologyMap from "@/pages/m2/ontology/map";
import M2OntologyManagement from "@/pages/m2/ontology/management";
import M2FiboView from "@/pages/m2/ontology/fibo";
import M2GraphDB from "@/pages/m2/ontology/graph";
import M2Alerts from "@/pages/m2/alerts";
import M2AuditTrail from "@/pages/m2/audit-trail";
import M2Exceptions from "@/pages/m2/exceptions";
import M2Corrections from "@/pages/m2/corrections";
import M2Cases from "@/pages/m2/cases";
import M2DecisionFlow from "@/pages/m2/decision-flow";
import M3Dashboard from "@/pages/m3";
import M3Advertisements from "@/pages/m3/advertisements";
import M3Violations from "@/pages/m3/violations";
import M3Rules from "@/pages/m3/rules";
import M3Audit from "@/pages/m3/audit";
import M3Law from "@/pages/m3/law";
import M3Articles from "@/pages/m3/articles";
import M3Requirements from "@/pages/m3/requirements";
import M3Pipeline from "@/pages/m3/pipeline";
import M3Matrix from "@/pages/m3/matrix";
import M3InferenceConsole from "@/pages/m3/inference";
import M3InferenceManagement from "@/pages/m3/inference/management";
import M3InferenceDetections from "@/pages/m3/inference/detections";
import M3XaiView from "@/pages/m3/inference/xai";
import M3PathVisPage from "@/pages/m3/inference/path-vis";
import M3OntologyMap from "@/pages/m3/ontology/map";
import M3OntologyManagement from "@/pages/m3/ontology/management";
import M3FiboView from "@/pages/m3/ontology/fibo";
import M3GraphDB from "@/pages/m3/ontology/graph";
import M3Alerts from "@/pages/m3/alerts";
import M3AuditTrail from "@/pages/m3/audit-trail";
import M3Exceptions from "@/pages/m3/exceptions";
import M3Corrections from "@/pages/m3/corrections";
import M3Cases from "@/pages/m3/cases";
import M3DecisionFlow from "@/pages/m3/decision-flow";
import M4Dashboard from "@/pages/m4";
import M4Transactions from "@/pages/m4/transactions";
import M4Violations from "@/pages/m4/violations";
import M4Rules from "@/pages/m4/rules";
import M4Audit from "@/pages/m4/audit";
import M4Law from "@/pages/m4/law";
import M4Articles from "@/pages/m4/articles";
import M4Requirements from "@/pages/m4/requirements";
import M4Pipeline from "@/pages/m4/pipeline";
import M4Matrix from "@/pages/m4/matrix";
import M4InferenceConsole from "@/pages/m4/inference";
import M4InferenceManagement from "@/pages/m4/inference/management";
import M4InferenceDetections from "@/pages/m4/inference/detections";
import M4XaiView from "@/pages/m4/inference/xai";
import M4PathVisPage from "@/pages/m4/inference/path-vis";
import M4OntologyMap from "@/pages/m4/ontology/map";
import M4OntologyManagement from "@/pages/m4/ontology/management";
import M4FiboView from "@/pages/m4/ontology/fibo";
import M4GraphDB from "@/pages/m4/ontology/graph";
import M4Alerts from "@/pages/m4/alerts";
import M4AuditTrail from "@/pages/m4/audit-trail";
import M4Exceptions from "@/pages/m4/exceptions";
import M4Corrections from "@/pages/m4/corrections";
import M4Cases from "@/pages/m4/cases";
import M4DecisionFlow from "@/pages/m4/decision-flow";
import B1Dashboard from "@/pages/b1";
import B1IngestIndex from "@/pages/b1/ingest";
import B1IngestSettings from "@/pages/b1/ingest/settings";
import B1IngestTransform from "@/pages/b1/ingest/transform";
import B1DecisionFlow from "@/pages/b1/decision-flow";
import B1DecisionFlowOP from "@/pages/b1/decision-flow-op";
import B1DecisionFlowOverview from "@/pages/b1/decision-flow-overview";
import B1Violations from "@/pages/b1/violations";
import B1Rules from "@/pages/b1/rules";
import B1Customers from "@/pages/b1/customers";
import B1CustomerNew from "@/pages/b1/customers/new";
import B1CustomerDetail from "@/pages/b1/customers/[id]";
import B1Law from "@/pages/b1/law";
import B1Articles from "@/pages/b1/articles";
import B1Requirements from "@/pages/b1/requirements";
import B1SwrlWorkbench from "@/pages/b1/swrl-workbench";
import B1Pipeline from "@/pages/b1/pipeline";
import B1Matrix from "@/pages/b1/matrix";
import B1Ontology from "@/pages/b1/ontology";
import B1OntologyMap from "@/pages/b1/ontology-map";
import B1OntologyManagement from "@/pages/b1/ontology-management";
import B1OntologyGraph from "@/pages/b1/ontology-graph";
import B1OntologyDiff from "@/pages/b1/ontology-diff";
import B1Alerts from "@/pages/b1/alerts";
import B1AuditTrail from "@/pages/b1/audit-trail";
import B1Exceptions from "@/pages/b1/exceptions";
import B1Corrections from "@/pages/b1/corrections";
import B1Measures from "@/pages/b1/measures";
import B1Cases from "@/pages/b1/cases";
import ManualPage from "@/pages/manual";
import DesignPage from "@/pages/design";
import ScreenFlowPage from "@/pages/screen-flow";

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
        {/* L1-A Dashboard */}
        <Route path="/" component={Dashboard} />
        <Route path="/flow-monitor" component={FlowMonitor} />

        {/* L1-B Data Ingest */}
        <Route path="/solicitations" component={Solicitations} />
        <Route path="/solicitations/new" component={SolicitationNew} />
        <Route path="/solicitations/settings" component={IngestSettings} />
        <Route path="/solicitations/transform" component={DataTransform} />
        <Route path="/solicitations/:id" component={SolicitationDetail} />

        {/* L1-C Inference */}
        <Route path="/inference" component={Inference} />
        <Route path="/inference/management" component={InferenceManagement} />
        <Route path="/inference/detections" component={InferenceDetections} />
        <Route path="/inference/xai" component={XaiView} />
        <Route path="/inference/path-vis" component={PathVisPage} />

        {/* L1-D Response */}
        <Route path="/violations" component={Violations} />
        <Route path="/violations/audit-trail" component={AuditTrail} />
        <Route path="/violations/decision-flow" component={DecisionFlow} />
        <Route path="/violations/exceptions" component={ExceptionApproval} />
        <Route path="/violations/corrections" component={Corrections} />
        <Route path="/violations/cases" component={CaseManagement} />
        <Route path="/violations/:id" component={ViolationDetail} />
        <Route path="/alerts" component={Alerts} />

        {/* L1-E Law → SWRL */}
        <Route path="/law" component={LawDashboard} />
        <Route path="/articles" component={Articles} />
        <Route path="/articles/requirements" component={ArticleRelatedRequirements} />
        <Route path="/articles/:id" component={ArticleDetail} />
        <Route path="/requirements" component={Requirements} />
        <Route path="/requirements/:id" component={RequirementDetail} />
        <Route path="/swrl-rules" component={SwrlRules} />
        <Route path="/swrl-rules/workbench" component={SwrlWorkbench} />
        <Route path="/swrl-rules/pipeline" component={SwrlPipeline} />
        <Route path="/swrl-rules/matrix" component={SwrlMatrix} />
        <Route path="/swrl-rules/:id" component={SwrlRuleDetail} />

        {/* L1-F Ontology */}
        <Route path="/fibo" component={FiboView} />
        <Route path="/fibo/map" component={FiboMap} />
        <Route path="/fibo/management" component={OntoManagement} />
        <Route path="/fibo/product-risk" component={ProductRiskSettings} />
        <Route path="/fibo/diff" component={OwlDiff} />
        <Route path="/fibo/backup" component={OntologyBackup} />
        <Route path="/graph" component={GraphVis} />

        {/* L1-G Audit */}
        <Route path="/audit" component={AuditLog} />
        <Route path="/audit/fiea" component={AuditFiea} />
        <Route path="/audit/impact" component={ImpactAnalysis} />

        {/* M2 説明義務 */}
        <Route path="/m2" component={M2Dashboard} />
        <Route path="/m2/explanations" component={M2Explanations} />
        <Route path="/m2/violations" component={M2Violations} />
        <Route path="/m2/rules" component={M2Rules} />
        <Route path="/m2/audit" component={M2Audit} />
        <Route path="/m2/law" component={M2Law} />
        <Route path="/m2/articles" component={M2Articles} />
        <Route path="/m2/requirements" component={M2Requirements} />
        <Route path="/m2/pipeline" component={M2Pipeline} />
        <Route path="/m2/matrix" component={M2Matrix} />
        <Route path="/m2/inference" component={M2InferenceConsole} />
        <Route path="/m2/inference/management" component={M2InferenceManagement} />
        <Route path="/m2/inference/detections" component={M2InferenceDetections} />
        <Route path="/m2/inference/xai" component={M2XaiView} />
        <Route path="/m2/inference/path-vis" component={M2PathVisPage} />
        <Route path="/m2/ontology/map" component={M2OntologyMap} />
        <Route path="/m2/ontology/management" component={M2OntologyManagement} />
        <Route path="/m2/ontology/fibo" component={M2FiboView} />
        <Route path="/m2/ontology/graph" component={M2GraphDB} />
        <Route path="/m2/alerts" component={M2Alerts} />
        <Route path="/m2/audit-trail" component={M2AuditTrail} />
        <Route path="/m2/exceptions" component={M2Exceptions} />
        <Route path="/m2/corrections" component={M2Corrections} />
        <Route path="/m2/cases" component={M2Cases} />
        <Route path="/m2/decision-flow" component={M2DecisionFlow} />

        {/* M3 広告規制 */}
        <Route path="/m3" component={M3Dashboard} />
        <Route path="/m3/advertisements" component={M3Advertisements} />
        <Route path="/m3/violations" component={M3Violations} />
        <Route path="/m3/rules" component={M3Rules} />
        <Route path="/m3/audit" component={M3Audit} />
        <Route path="/m3/law" component={M3Law} />
        <Route path="/m3/articles" component={M3Articles} />
        <Route path="/m3/requirements" component={M3Requirements} />
        <Route path="/m3/pipeline" component={M3Pipeline} />
        <Route path="/m3/matrix" component={M3Matrix} />
        <Route path="/m3/inference" component={M3InferenceConsole} />
        <Route path="/m3/inference/management" component={M3InferenceManagement} />
        <Route path="/m3/inference/detections" component={M3InferenceDetections} />
        <Route path="/m3/inference/xai" component={M3XaiView} />
        <Route path="/m3/inference/path-vis" component={M3PathVisPage} />
        <Route path="/m3/ontology/map" component={M3OntologyMap} />
        <Route path="/m3/ontology/management" component={M3OntologyManagement} />
        <Route path="/m3/ontology/fibo" component={M3FiboView} />
        <Route path="/m3/ontology/graph" component={M3GraphDB} />
        <Route path="/m3/alerts" component={M3Alerts} />
        <Route path="/m3/audit-trail" component={M3AuditTrail} />
        <Route path="/m3/exceptions" component={M3Exceptions} />
        <Route path="/m3/corrections" component={M3Corrections} />
        <Route path="/m3/cases" component={M3Cases} />
        <Route path="/m3/decision-flow" component={M3DecisionFlow} />

        {/* M4 利益相反管理 */}
        <Route path="/m4" component={M4Dashboard} />
        <Route path="/m4/transactions" component={M4Transactions} />
        <Route path="/m4/violations" component={M4Violations} />
        <Route path="/m4/rules" component={M4Rules} />
        <Route path="/m4/audit" component={M4Audit} />
        <Route path="/m4/law" component={M4Law} />
        <Route path="/m4/articles" component={M4Articles} />
        <Route path="/m4/requirements" component={M4Requirements} />
        <Route path="/m4/pipeline" component={M4Pipeline} />
        <Route path="/m4/matrix" component={M4Matrix} />
        <Route path="/m4/inference" component={M4InferenceConsole} />
        <Route path="/m4/inference/management" component={M4InferenceManagement} />
        <Route path="/m4/inference/detections" component={M4InferenceDetections} />
        <Route path="/m4/inference/xai" component={M4XaiView} />
        <Route path="/m4/inference/path-vis" component={M4PathVisPage} />
        <Route path="/m4/ontology/map" component={M4OntologyMap} />
        <Route path="/m4/ontology/management" component={M4OntologyManagement} />
        <Route path="/m4/ontology/fibo" component={M4FiboView} />
        <Route path="/m4/ontology/graph" component={M4GraphDB} />
        <Route path="/m4/alerts" component={M4Alerts} />
        <Route path="/m4/audit-trail" component={M4AuditTrail} />
        <Route path="/m4/exceptions" component={M4Exceptions} />
        <Route path="/m4/corrections" component={M4Corrections} />
        <Route path="/m4/cases" component={M4Cases} />
        <Route path="/m4/decision-flow" component={M4DecisionFlow} />

        {/* B1: デリバ適合性原則 */}
        <Route path="/b1" component={B1Dashboard} />
        <Route path="/b1/ingest" component={B1IngestIndex} />
        <Route path="/b1/ingest/settings" component={B1IngestSettings} />
        <Route path="/b1/ingest/transform" component={B1IngestTransform} />
        <Route path="/b1/violations" component={B1Violations} />
        <Route path="/b1/decision-flow-overview" component={B1DecisionFlowOverview} />
        <Route path="/b1/decision-flow" component={B1DecisionFlow} />
        <Route path="/b1/decision-flow-op" component={B1DecisionFlowOP} />
        <Route path="/b1/rules" component={B1Rules} />
        <Route path="/b1/customers" component={B1Customers} />
        <Route path="/b1/customers/new" component={B1CustomerNew} />
        <Route path="/b1/customers/:id" component={B1CustomerDetail} />
        <Route path="/b1/law" component={B1Law} />
        <Route path="/b1/articles" component={B1Articles} />
        <Route path="/b1/requirements" component={B1Requirements} />
        <Route path="/b1/swrl-workbench" component={B1SwrlWorkbench} />
        <Route path="/b1/pipeline" component={B1Pipeline} />
        <Route path="/b1/matrix" component={B1Matrix} />
        <Route path="/b1/ontology" component={B1Ontology} />
        <Route path="/b1/ontology/map" component={B1OntologyMap} />
        <Route path="/b1/ontology/management" component={B1OntologyManagement} />
        <Route path="/b1/ontology/graph" component={B1OntologyGraph} />
        <Route path="/b1/ontology/diff" component={B1OntologyDiff} />
        <Route path="/b1/alerts" component={B1Alerts} />
        <Route path="/b1/audit-trail" component={B1AuditTrail} />
        <Route path="/b1/exceptions" component={B1Exceptions} />
        <Route path="/b1/corrections" component={B1Corrections} />
        <Route path="/b1/measures" component={B1Measures} />
        <Route path="/b1/cases" component={B1Cases} />

        {/* Manual */}
        <Route path="/manual" component={ManualPage} />

        {/* Design */}
        <Route path="/design" component={DesignPage} />

        {/* Screen Flow */}
        <Route path="/screen-flow" component={ScreenFlowPage} />

        {/* L1-H Biz Ops */}
        <Route path="/customers" component={Customers} />
        <Route path="/customers/new" component={CustomerNew} />
        <Route path="/customers/pre-screening" component={PreScreening} />
        <Route path="/customers/ops" component={BizOps} />
        <Route path="/customers/:id" component={CustomerDetail} />
        <Route path="/instruments" component={Instruments} />
        <Route path="/instruments/new" component={InstrumentNew} />
        <Route path="/instruments/:id" component={InstrumentDetail} />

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

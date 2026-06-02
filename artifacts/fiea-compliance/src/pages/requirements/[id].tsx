import { useGetRequirement } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CheckCircle2, Code2, BookOpen } from "lucide-react";

export default function RequirementDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: req, isLoading } = useGetRequirement(id, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-6" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!req) {
    return <div className="text-destructive">Requirement not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/requirements" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Requirements
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-sm font-mono px-3 py-1">
              {req.requirementId}
            </Badge>
            <Badge variant="secondary" className={req.status === 'Active' ? 'bg-chart-4/20 text-chart-4' : ''}>
              {req.status || 'Active'}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{req.title}</h1>
        </div>
      </div>

      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="border-b border-border/50">
          <CardTitle className="text-base flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary" /> Requirement Description
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-foreground/90 leading-relaxed">
            {req.description}
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="border-b border-border/50 pb-3 pt-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-muted-foreground" /> Related Articles & FIBO
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-4 space-y-6">
            <div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Legal Basis (FIEA)</div>
              <Link href={`/articles/${req.articleId}`}>
                <div className="flex items-center justify-between p-3 rounded-md border border-border bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group">
                  <span className="font-mono text-sm group-hover:text-primary">{req.articleNumber || req.articleId}</span>
                  <ArrowLeft className="w-4 h-4 rotate-135 text-muted-foreground group-hover:text-primary" />
                </div>
              </Link>
            </div>
            
            {req.fiboClasses && req.fiboClasses.length > 0 && (
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Ontology Mappings</div>
                <div className="space-y-2">
                  {req.fiboClasses.map(fiboClass => (
                    <div key={fiboClass} className="flex items-center gap-2 p-2 rounded border border-border bg-sidebar/50">
                      <div className="w-2 h-2 rounded-full bg-chart-5"></div>
                      <span className="font-mono text-xs text-muted-foreground truncate">{fiboClass}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="border-b border-border/50 pb-3 pt-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Code2 className="w-4 h-4 text-primary" /> Implementing SWRL Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-4">
            <div className="space-y-2">
              {req.ruleIds.map(ruleId => (
                <Link key={ruleId} href={`/swrl-rules/${ruleId}`}>
                  <div className="flex items-center justify-between p-3 rounded-md border border-border bg-sidebar hover:border-primary/50 transition-colors cursor-pointer group">
                    <span className="font-mono font-medium text-sm text-foreground group-hover:text-primary">{ruleId}</span>
                    <ArrowLeft className="w-4 h-4 rotate-135 text-muted-foreground group-hover:text-primary" />
                  </div>
                </Link>
              ))}
              {req.ruleIds.length === 0 && (
                <div className="text-sm text-muted-foreground italic text-center py-4">No rules mapped yet</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

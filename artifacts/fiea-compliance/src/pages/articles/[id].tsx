import { useGetArticle } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, AlertCircle } from "lucide-react";

export default function ArticleDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: article, isLoading } = useGetArticle(id, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-24 mb-6" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (!article) {
    return <div className="text-destructive">Article not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/articles" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Articles
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-sm font-mono px-3 py-1">
              {article.articleNumber}
            </Badge>
            <Badge variant="secondary">{article.category}</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{article.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-muted/20">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" /> Full Text
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="prose prose-sm dark:prose-invert max-w-none text-foreground/90 whitespace-pre-wrap leading-relaxed">
                {article.content}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {article.m1Relevance && (
            <Card className="bg-sidebar border-sidebar-border shadow-sm">
              <CardHeader className="border-b border-sidebar-border pb-3 pt-4">
                <CardTitle className="text-sm flex items-center gap-2 text-warning">
                  <AlertCircle className="w-4 h-4" /> M1 Suitability Relevance
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-4">
                <p className="text-sm text-sidebar-foreground/80 leading-relaxed">
                  {article.m1Relevance}
                </p>
              </CardContent>
            </Card>
          )}

          {article.relatedRequirements && article.relatedRequirements.length > 0 && (
            <Card className="bg-card border-border shadow-sm">
              <CardHeader className="border-b border-border/50 pb-3 pt-4">
                <CardTitle className="text-sm text-muted-foreground">Related Requirements</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-4">
                <div className="flex flex-col gap-2">
                  {article.relatedRequirements.map(req => (
                    <Link key={req} href={`/requirements/${req}`}>
                      <Badge variant="outline" className="w-full justify-start cursor-pointer hover:bg-muted font-mono text-xs py-1.5 px-3">
                        {req}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

import { useListArticles } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowRight } from "lucide-react";

export default function Articles() {
  const { data: articles, isLoading } = useListArticles();

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold tracking-tight mb-6">法令条文</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl bg-card border border-border" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">法令条文</h1>
        <p className="text-muted-foreground text-sm">
          適合性原則に関する金融商品取引法の関連条文
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {articles?.map((article) => (
          <Card
            key={article.id}
            className="bg-card border-border hover:border-primary/50 transition-colors flex flex-col"
          >
            <CardHeader className="pb-3 border-b border-border/50">
              <div className="flex justify-between items-start">
                <Badge variant="outline" className="bg-secondary/50 font-mono text-xs">
                  {article.articleNumber}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {article.category}
                </Badge>
              </div>
              <CardTitle className="text-lg mt-3">{article.title}</CardTitle>
            </CardHeader>
            <CardContent className="py-4 flex-1">
              <p className="text-sm text-muted-foreground line-clamp-3">{article.content}</p>
              {article.relatedRequirements && article.relatedRequirements.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {article.relatedRequirements.map((req) => (
                    <Badge key={req} variant="outline" className="text-[10px] text-muted-foreground border-border/50">
                      要件: {req}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter className="pt-0 pb-4">
              <Link href={`/articles/${article.id}`} className="w-full">
                <div className="w-full text-sm text-primary flex items-center justify-end font-medium hover:underline">
                  全文を見る <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

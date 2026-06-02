import { useListRequirements } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Code2 } from "lucide-react";

export default function Requirements() {
  const { data: requirements, isLoading } = useListRequirements();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">Business Requirements</h1>
        <p className="text-muted-foreground text-sm">System requirements derived from FIEA articles mapped to SWRL Rules.</p>
      </div>

      <div className="border border-border rounded-xl overflow-hidden bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4 whitespace-nowrap">Req ID</th>
                <th className="px-6 py-4">Title & Description</th>
                <th className="px-6 py-4">Article</th>
                <th className="px-6 py-4">SWRL Rules</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {requirements?.map((req) => (
                <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link href={`/requirements/${req.id}`}>
                      <span className="font-mono font-semibold text-primary hover:underline cursor-pointer">
                        {req.requirementId}
                      </span>
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-foreground mb-1">{req.title}</div>
                    <div className="text-xs text-muted-foreground line-clamp-2">{req.description}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link href={`/articles/${req.articleId}`}>
                      <Badge variant="outline" className="bg-secondary/20 cursor-pointer hover:bg-secondary/50 font-mono text-[10px]">
                        <FileText className="w-3 h-3 mr-1" />
                        {req.articleNumber || req.articleId}
                      </Badge>
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {req.ruleIds.map(ruleId => (
                        <Link key={ruleId} href={`/swrl-rules/${ruleId}`}>
                          <Badge variant="secondary" className="cursor-pointer hover:bg-primary/20 hover:text-primary font-mono text-[10px]">
                            <Code2 className="w-3 h-3 mr-1" />
                            {ruleId}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

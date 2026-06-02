import { useListFiboClasses } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ExternalLink, Database } from "lucide-react";

export default function FiboView() {
  const { data: classes, isLoading } = useListFiboClasses();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const formatUsageType = (type: string) => {
    if (type.includes('直接使用')) return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
    if (type.includes('拡張')) return 'bg-purple-500/20 text-purple-500 border-purple-500/30';
    return 'bg-warning/20 text-warning border-warning/30'; // 独自定義
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground flex items-center gap-2">
          <BookOpen className="w-7 h-7 text-primary" /> FIBO Ontology Dictionary
        </h1>
        <p className="text-muted-foreground text-sm">
          Financial Industry Business Ontology mappings used for semantic reasoning in the M1 Suitability engine.
        </p>
      </div>

      <div className="border border-border rounded-xl bg-card shadow-sm flex flex-col">
        <div className="p-4 border-b border-border bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Database className="w-4 h-4 text-muted-foreground" /> Extracted from Neo4j Schema
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">FIBO Class / URI</th>
                <th className="px-6 py-4">Usage Type</th>
                <th className="px-6 py-4">Labels</th>
                <th className="px-6 py-4">M1 Suitability Usage Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {classes?.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-mono text-sm font-bold text-foreground mb-1">{c.localName}</div>
                    <div className="text-[10px] text-muted-foreground font-mono flex items-center gap-1 bg-background border border-border p-1 rounded w-fit">
                      {c.fiboUri} <ExternalLink className="w-3 h-3" />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant="outline" className={`font-medium ${formatUsageType(c.usageType)}`}>
                      {c.usageType}
                    </Badge>
                    <div className="text-[10px] text-muted-foreground mt-2 uppercase tracking-wider">Module: {c.fiboModule}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-foreground">{c.japaneseLabel}</div>
                    <div className="text-xs text-muted-foreground italic mt-1">{c.englishLabel}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-foreground/90 max-w-md">
                      {c.m1Usage || c.definition}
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
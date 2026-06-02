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

  const usageTypeStyle = (type: string) => {
    if (type.includes("直接使用")) return "bg-blue-50 text-blue-700 border-blue-200";
    if (type.includes("拡張"))    return "bg-purple-50 text-purple-700 border-purple-200";
    return "bg-amber-50 text-amber-700 border-amber-200";
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground flex items-center gap-2">
          <BookOpen className="w-7 h-7 text-primary" /> FIBOオントロジー辞書
        </h1>
        <p className="text-muted-foreground text-sm">
          M1適合性エンジンのセマンティック推論に使用するFIBO金融オントロジーマッピング
        </p>
      </div>

      <div className="border border-border rounded-xl bg-card shadow-sm flex flex-col">
        <div className="p-4 border-b border-border bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Database className="w-4 h-4" /> Neo4jスキーマから抽出
          </div>
          <Badge variant="secondary" className="text-xs">
            {classes?.length ?? 0} クラス
          </Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">FIBOクラス / URI</th>
                <th className="px-6 py-4">使用種別</th>
                <th className="px-6 py-4">ラベル</th>
                <th className="px-6 py-4">M1適合性での使用コンテキスト</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {classes?.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-mono text-sm font-bold text-foreground mb-1">
                      {c.localName}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono flex items-center gap-1 bg-slate-50 border border-slate-200 p-1 rounded w-fit">
                      {c.fiboUri} <ExternalLink className="w-3 h-3" />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge
                      variant="outline"
                      className={`font-medium ${usageTypeStyle(c.usageType)}`}
                    >
                      {c.usageType}
                    </Badge>
                    <div className="text-[10px] text-muted-foreground mt-2 uppercase tracking-wider">
                      モジュール: {c.fiboModule}
                    </div>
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

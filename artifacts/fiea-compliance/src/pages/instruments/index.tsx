import { useListInstruments } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Briefcase, Search, BrainCircuit, ShieldAlert } from "lucide-react";

export default function Instruments() {
  const { data: instruments, isLoading } = useListInstruments();

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  const gradeColor = (grade: number) => {
    const colors = [
      "bg-chart-4/20 text-chart-4 border-chart-4/30",
      "bg-blue-500/20 text-blue-500 border-blue-500/30",
      "bg-chart-5/20 text-chart-5 border-chart-5/30",
      "bg-warning/20 text-warning border-warning/30",
      "bg-destructive/20 text-destructive border-destructive/30",
    ];
    return colors[grade - 1] || colors[0];
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-primary" /> 金融商品マスター
          </h1>
          <p className="text-muted-foreground text-sm">
            リスクグレードとオントロジー分類を含む商品カタログ
          </p>
        </div>
        <Link href="/instruments/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" /> 商品追加
          </Button>
        </Link>
      </div>

      <div className="border border-border rounded-xl bg-card shadow-sm flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-4 bg-muted/20">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="金融商品を検索..."
              className="w-full bg-background border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">ID / 商品名</th>
                <th className="px-6 py-4">カテゴリ</th>
                <th className="px-6 py-4 text-center">リスクグレード</th>
                <th className="px-6 py-4">複雑度 / 流動性</th>
                <th className="px-6 py-4">制限</th>
                <th className="px-6 py-4">推論済クラス</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {instruments?.map((inst) => (
                <tr key={inst.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <Link href={`/instruments/${inst.id}`}>
                      <div className="font-medium text-foreground hover:text-primary hover:underline cursor-pointer">
                        {inst.instrumentName}
                      </div>
                    </Link>
                    <div className="font-mono text-xs text-muted-foreground mt-1">
                      {inst.instrumentId}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className="bg-secondary/50 font-medium">
                      {inst.instrumentCategory}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Badge
                      variant="outline"
                      className={`font-mono font-bold w-8 h-8 rounded-full inline-flex items-center justify-center p-0 ${gradeColor(inst.riskGrade)}`}
                    >
                      {inst.riskGrade}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground w-16">複雑度:</span>
                        <span className="text-xs font-medium">{inst.complexityLevel}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground w-16">流動性:</span>
                        <span className="text-xs font-medium">{inst.liquidityLevel.replace("Liq", "")}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                      {inst.requiresDerivativeExp && (
                        <Badge variant="outline" className="text-[10px] bg-warning/10 text-warning border-warning/20 w-fit">
                          <ShieldAlert className="w-3 h-3 mr-1" /> デリバティブ経験必須
                        </Badge>
                      )}
                      {inst.maxLossRate > 0 && (
                        <div className="text-xs text-muted-foreground">
                          最大損失率:{" "}
                          <span className="font-mono text-foreground">
                            {(inst.maxLossRate * 100).toFixed(0)}%
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                      {inst.intermediateClasses && inst.intermediateClasses.length > 0 ? (
                        inst.intermediateClasses.map((cls) => (
                          <Badge
                            key={cls}
                            variant="secondary"
                            className="w-fit text-[10px] font-mono bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border border-blue-500/20"
                          >
                            <BrainCircuit className="w-3 h-3 mr-1" />
                            {cls}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground italic">推論結果なし</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {instruments?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    金融商品が登録されていません。「商品追加」から登録してください。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

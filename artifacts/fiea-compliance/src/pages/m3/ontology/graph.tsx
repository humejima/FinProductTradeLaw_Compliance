import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function M3GraphDB() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-emerald-500" />
          GraphDB（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M3 広告規制 Neo4j グラフ可視化 ／ Advertisement → FinancialInstrument 関係図
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">Neo4j グラフ</CardTitle>
        </CardHeader>
        <CardContent className="py-16 text-center text-muted-foreground">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          <p className="text-sm font-medium">グラフ可視化は M1 の GraphDB と統合済み</p>
          <p className="text-xs mt-1">Advertisement ノードは Neo4j に追加され、FIBO ノードと接続されています</p>
          <div className="mt-4 flex justify-center">
            <Link href="/graph">
              <span className="flex items-center gap-1 text-sm text-primary hover:underline cursor-pointer">
                M1 GraphDB を開く <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

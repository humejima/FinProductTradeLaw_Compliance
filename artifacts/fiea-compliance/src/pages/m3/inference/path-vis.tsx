import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Network } from "lucide-react";

export default function M3PathVis() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Network className="w-6 h-6 text-emerald-500" />
          推論パス可視化（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">SWRL推論チェーンのグラフ可視化</p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="py-16 text-center text-muted-foreground">
          <Network className="w-12 h-12 mx-auto mb-4 text-slate-300" />
          <p className="text-sm font-medium">推論パス可視化</p>
          <p className="text-xs mt-1">Advertisement → SWRL推論 → AdvertisingViolation の連鎖グラフを表示します</p>
        </CardContent>
      </Card>
    </div>
  );
}

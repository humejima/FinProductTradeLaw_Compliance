import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Network, ArrowRight, BookOpen, Zap, FileText, CheckCircle2 } from "lucide-react";

const STAGES = [
  { id: "S1", label: "法令取込",     desc: "第37条・第38条・内閣府令70〜73条をテキスト取込・構造化",           icon: BookOpen, color: "bg-blue-50 border-blue-200 text-blue-700",   badge: "完了" },
  { id: "S2", label: "要件分解",     desc: "広告審査要件・禁止表現・手数料表示・リスク表示・過去実績表示を分解", icon: FileText, color: "bg-indigo-50 border-indigo-200 text-indigo-700", badge: "完了" },
  { id: "S3", label: "FIBOマッピング", desc: "fsa:Advertisement / fsa:AdvertisementRecord 等FIBOクラスに対応付け", icon: Network, color: "bg-violet-50 border-violet-200 text-violet-700",  badge: "完了" },
  { id: "S4", label: "SWRL生成",     desc: "I-A01〜I-A05（中間推論）/ V-A01〜V-A12（違反検出）を自動生成",      icon: Zap,     color: "bg-amber-50 border-amber-200 text-amber-700",    badge: "完了" },
  { id: "S5", label: "推論実行",     desc: "広告データに対してSWRL推論を実行、違反を自動検出",                   icon: CheckCircle2, color: "bg-green-50 border-green-200 text-green-700", badge: "実行中" },
];

export default function M3Pipeline() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Network className="w-6 h-6 text-violet-500" />
          パイプライン構造図（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          法令取込 → 要件分解 → FIBOマッピング → SWRL自動生成 → 推論実行 パイプライン
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">M3 処理パイプライン</CardTitle>
        </CardHeader>
        <CardContent className="pt-5 pb-6">
          <div className="flex flex-col gap-3">
            {STAGES.map((s, i) => (
              <div key={s.id} className="flex items-center gap-3">
                <div className={`flex items-start gap-3 p-4 rounded-xl border flex-1 ${s.color}`}>
                  <s.icon className="w-5 h-5 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-bold text-sm">{s.id}. {s.label}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/70 border font-semibold">{s.badge}</span>
                    </div>
                    <p className="text-xs opacity-80">{s.desc}</p>
                  </div>
                </div>
                {i < STAGES.length - 1 && (
                  <ArrowRight className="w-5 h-5 text-slate-300 shrink-0 rotate-90 my-[-0.5rem]" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

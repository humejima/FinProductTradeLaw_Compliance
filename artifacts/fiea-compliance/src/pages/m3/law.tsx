import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ArrowRight, BookOpen, Zap, Network } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const ARTICLES = [
  { id: "ART-37",   no: "第37条",     title: "広告等の規制",               category: "広告規制", swrl: ["V-M3-01", "V-M3-02"], note: "金融商品取引業者等が行う広告等の表示方法・内容の基準を定める。" },
  { id: "ART-37-2", no: "第37条の2", title: "断定的判断の提供の禁止",      category: "広告規制", swrl: ["V-M3-02", "V-M3-11"], note: "将来の収益に関する断定的判断の提供を禁止する。" },
  { id: "ART-38",   no: "第38条",     title: "禁止行為",                    category: "禁止行為", swrl: ["V-M3-02", "V-M3-07", "V-M3-11"], note: "不招請勧誘・誇大広告・虚偽告知等の禁止行為を列挙する。" },
  { id: "CAB-70",   no: "内閣府令70条", title: "広告等の表示の方法",         category: "府令", swrl: ["V-M3-01", "V-M3-03", "V-M3-06"], note: "広告表示の形式・サイズ・フォント等の要件。審査記録保存義務。" },
  { id: "CAB-71",   no: "内閣府令71条", title: "リスク表示の基準",           category: "府令", swrl: ["V-M3-04", "V-M3-07"], note: "リスク区分に応じた元本割れリスク表示の要件を定める。" },
  { id: "CAB-72",   no: "内閣府令72条", title: "費用・手数料の表示",         category: "府令", swrl: ["V-M3-03", "V-M3-08"], note: "取引に要する費用の表示方法・必須項目を定める。" },
  { id: "CAB-73",   no: "内閣府令73条", title: "過去実績表示の基準",         category: "府令", swrl: ["V-M3-05", "V-M3-12"], note: "過去の運用実績を表示する場合の免責文言・対象期間の要件。" },
];

const PIPELINE = [
  { step: "1", label: "法令取込",        desc: "第37条・第38条・内閣府令70〜73条をテキスト取込",           icon: BookOpen, color: "bg-blue-50 border-blue-200 text-blue-700"   },
  { step: "2", label: "要件分解",        desc: "広告審査要件・禁止表現要件・手数料表示要件等を抽出",       icon: FileText, color: "bg-indigo-50 border-indigo-200 text-indigo-700" },
  { step: "3", label: "FIBOマッピング", desc: "fsa:Advertisement / fsa:AdvertisementRecord 等に対応付け", icon: Network,  color: "bg-violet-50 border-violet-200 text-violet-700" },
  { step: "4", label: "SWRL自動生成",    desc: "I-M3-01〜I-M3-05 / V-M3-01〜V-M3-12 を自動生成",                icon: Zap,      color: "bg-amber-50 border-amber-200 text-amber-700"    },
];

const CAT_CLS: Record<string, string> = {
  "広告規制": "bg-orange-100 text-orange-700 border-orange-200",
  "禁止行為": "bg-red-100 text-red-700 border-red-200",
  "府令":     "bg-slate-100 text-slate-600 border-slate-200",
};

export default function M3Law() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-indigo-500" />
          法令ダッシュボード（M3 広告規制）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          金商法 第37条・第38条・内閣府令70〜73条 → FIBO → SWRL自動生成パイプライン
        </p>
      </div>

      {/* パイプライン */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">法令 → SWRL 変換パイプライン</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {PIPELINE.map((step, i) => (
              <div key={step.step} className="flex items-center gap-2 shrink-0">
                <div className={cn("flex flex-col items-center gap-1 px-3 py-3 rounded-lg border min-w-[120px]", step.color)}>
                  <step.icon className="w-5 h-5" />
                  <p className="text-xs font-bold">{step.step}. {step.label}</p>
                  <p className="text-[10px] text-center leading-tight opacity-80">{step.desc}</p>
                </div>
                {i < PIPELINE.length - 1 && <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 条文一覧 */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">対象条文一覧</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {ARTICLES.map((a) => (
              <div key={a.id} className="px-5 py-3.5 hover:bg-muted/30 flex items-start gap-4">
                <div className="w-24 shrink-0">
                  <span className="font-mono text-xs font-bold text-indigo-700">{a.no}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded border font-semibold", CAT_CLS[a.category])}>
                      {a.category}
                    </span>
                    <p className="text-sm font-semibold text-foreground">{a.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{a.note}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  {a.swrl.map((r) => (
                    <span key={r} className="text-[10px] font-mono bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 text-sm">
        <Link href="/m3/rules">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            SWRLルール詳細<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
        <Link href="/m3">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            ダッシュボード<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

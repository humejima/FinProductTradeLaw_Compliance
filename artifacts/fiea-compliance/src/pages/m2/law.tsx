import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { ArrowRight, Scale, BookOpen, CheckCircle2, AlertTriangle, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ARTICLES = [
  {
    id: "art-37-3",
    code: "第37条の3",
    title: "契約締結前書面の交付義務",
    chapter: "金商法 第3章第1節",
    status: "適用中",
    statusColor: "bg-green-100 text-green-700 border-green-200",
    borderColor: "border-l-blue-500",
    requirements: 3,
    rules: 1,
    desc: "金融商品取引契約の締結前に、顧客に対して重要事項（リスク・手数料・元本割れ等）を記載した書面を交付する義務。電子交付も可。",
    violations: ["V-M2-01"],
  },
  {
    id: "art-40-2",
    code: "第40条の2",
    title: "説明義務（重要事項の説明）",
    chapter: "金商法 第3章第1節",
    status: "適用中",
    statusColor: "bg-green-100 text-green-700 border-green-200",
    borderColor: "border-l-violet-500",
    requirements: 5,
    rules: 2,
    desc: "顧客の知識・経験・財産状況・投資目的に照らして、理解されるために必要な方法及び程度による説明義務。適合性原則の特則。",
    violations: ["V-M2-01", "V-M2-02"],
  },
  {
    id: "art-cabinet-117",
    code: "内閣府令117条",
    title: "高齢顧客への追加説明・確認義務",
    chapter: "金商業等に関する内閣府令",
    status: "適用中",
    statusColor: "bg-green-100 text-green-700 border-green-200",
    borderColor: "border-l-amber-500",
    requirements: 4,
    rules: 1,
    desc: "70歳以上高齢顧客への複雑な金融商品の勧誘時、理解度確認・家族同席推奨・複数回説明等の追加措置義務。",
    violations: ["V-M2-02"],
  },
];

const PIPELINE = [
  { label: "条文取込",                icon: BookOpen,    color: "bg-blue-50 border-blue-200 text-blue-700",   href: "/m2/articles"          },
  { label: "法令要件\n抽出",          icon: Scale,       color: "bg-violet-50 border-violet-200 text-violet-700", href: "/m2/requirements"   },
  { label: "V-08/V-09\n詳細",         icon: Zap,         color: "bg-amber-50 border-amber-200 text-amber-700", href: "/m2/rules"           },
  { label: "違反検知\n（V-08/V-09）", icon: AlertTriangle, color: "bg-red-50 border-red-200 text-red-700",     href: "/m2/violations"      },
  { label: "コンプライアンス\n是正",  icon: CheckCircle2, color: "bg-green-50 border-green-200 text-green-700", href: "/m2/audit"          },
];

export default function M2Law() {
  const totalReqs  = ARTICLES.reduce((s, a) => s + a.requirements, 0);
  const totalRules = ARTICLES.reduce((s, a) => s + a.rules, 0);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">法令ダッシュボード（M2）</h1>
        <p className="text-muted-foreground text-sm">
          説明義務モジュール対象法令 — 第37条の3・第40条の2・内閣府令117条
        </p>
      </div>

      {/* Pipeline */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
            M2 法令→SWRL生成パイプライン
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center gap-2 flex-wrap">
            {PIPELINE.map((step, i) => (
              <div key={i} className="flex items-center gap-2">
                <Link href={step.href}>
                  <div className={cn(
                    "flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border-2 cursor-pointer hover:shadow-md transition-all min-w-[90px]",
                    step.color
                  )}>
                    <step.icon className="w-5 h-5" />
                    <span className="text-[11px] font-semibold text-center whitespace-pre-line leading-tight">{step.label}</span>
                  </div>
                </Link>
                {i < PIPELINE.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* KPI row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "対象法令条文",   value: ARTICLES.length, unit: "条",  color: "text-blue-700",   bg: "bg-blue-50 border-blue-200"   },
          { label: "抽出法令要件",   value: totalReqs,        unit: "件",  color: "text-violet-700", bg: "bg-violet-50 border-violet-200" },
          { label: "SWRLルール数",   value: totalRules,       unit: "本",  color: "text-amber-700",  bg: "bg-amber-50 border-amber-200"  },
        ].map((k) => (
          <div key={k.label} className={cn("rounded-xl border p-5 flex items-center gap-4", k.bg)}>
            <div className={cn("text-4xl font-bold tabular-nums", k.color)}>{k.value}</div>
            <div>
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{k.label}</div>
              <div className={cn("text-[13px] font-bold", k.color)}>{k.unit}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Article cards */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">対象条文（M2）</h2>
        {ARTICLES.map((art) => (
          <Card key={art.id} className={cn("border-l-4 border-border shadow-sm bg-white", art.borderColor)}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-slate-700">{art.code}</span>
                  <span className="text-sm font-semibold text-slate-800">{art.title}</span>
                  <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold border", art.statusColor)}>
                    {art.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {[
                    { label: "要件", val: art.requirements },
                    { label: "ルール", val: art.rules },
                  ].map((s) => (
                    <div key={s.label} className="text-center">
                      <div className="text-lg font-bold text-slate-700 tabular-nums">{s.val}</div>
                      <div className="text-[10px] text-slate-400">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[12px] text-slate-600 leading-relaxed mb-3">{art.desc}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] text-slate-400">適用ルール：</span>
                {art.violations.map((v) => (
                  <Link key={v} href="/m2/rules">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer hover:bg-slate-200 transition-colors">
                      {v}
                    </span>
                  </Link>
                ))}
                <Link href="/m2/requirements">
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-blue-600 hover:underline cursor-pointer">
                    要件マッピングへ <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

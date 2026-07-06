import { useListArticles, useListRequirements, useListSwrlRules } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { BookOpen, Scale, Code2, ArrowRight, CheckCircle2, FileSearch, GitMerge, MapPin, Wand2, Link2 } from "lucide-react";

export default function LawDashboard() {
  const { data: articles } = useListArticles();
  const { data: requirements } = useListRequirements();
  const { data: rules } = useListSwrlRules();

  const vRules = rules?.filter((r) => r.ruleType === "V-Rule") || [];
  const iRules = rules?.filter((r) => r.ruleType === "I-Rule") || [];

  const statCards = [
    {
      label: "法令条文",
      value: articles?.length ?? 0,
      sub: "M1適合性原則対象条文",
      icon: BookOpen,
      href: "/articles",
      linkLabel: "条文取込",
      color: "bg-amber-50 text-amber-600 border-amber-100",
    },
    {
      label: "法令要件",
      value: requirements?.length ?? 0,
      sub: "FIBO分類済み要件",
      icon: Scale,
      href: "/requirements",
      linkLabel: "FIBO明細",
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      label: "SWRLルール",
      value: rules?.length ?? 0,
      sub: `V-Rules: ${vRules.length} / I-Rules: ${iRules.length}`,
      icon: Code2,
      href: "/swrl-rules",
      linkLabel: "SWRL変換",
      color: "bg-purple-50 text-purple-600 border-purple-100",
    },
  ];

  const pipelineSteps = [
    { step: "1", name: "条文取込", desc: "法令PDFからテキスト抽出", href: "/articles", done: true },
    { step: "2", name: "FIBO分類", desc: "オントロジークラスへのマッピング", href: "/articles/requirements", done: true },
    { step: "3", name: "要件抽出", desc: "規制要件の形式化", href: "/requirements", done: true },
    { step: "4", name: "SWRL生成", desc: "推論ルールへの変換", href: "/swrl-rules", done: true },
    { step: "5", name: "推論検証", desc: "テストケース実行", href: "/inference", done: false },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            法令処理・SWRL生成 ダッシュボード
          </h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P8</Badge>
        </div>
        <p className="text-muted-foreground text-sm">
          金商法条文からSWRLルールへの変換パイプラインの管理・監視
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {statCards.map((s) => (
          <Link key={s.href} href={s.href}>
            <Card className="bg-white border-border shadow-sm hover:border-blue-200 transition-colors cursor-pointer h-full">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-2">
                      {s.label}
                    </p>
                    <p className="text-4xl font-bold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
                  </div>
                  <div className={`p-2 rounded-lg border ${s.color}`}>
                    <s.icon className="w-6 h-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-primary font-medium">
                  {s.linkLabel} <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Pipeline */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/50">
          <CardTitle className="text-base">法令 → SWRL 変換パイプライン（5ステージ）</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 flex-wrap">
            {pipelineSteps.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <Link href={s.href}>
                  <div
                    className={`flex flex-col items-center border rounded-lg p-4 w-32 cursor-pointer transition-colors
                      ${s.done ? "bg-white border-blue-200 hover:border-blue-400" : "bg-slate-50 border-slate-200 opacity-60"}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center mb-2
                        ${s.done ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-400"}`}
                    >
                      {s.done ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-sm font-bold">{s.step}</span>}
                    </div>
                    <p className="text-xs font-medium text-center text-slate-700">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground text-center mt-1">{s.desc}</p>
                  </div>
                </Link>
                {i < pipelineSteps.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/50">
          <CardTitle className="text-base">クイックアクション</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-5 gap-3">
            {[
              { num: "①", icon: FileSearch,  label: "条文取込",              sub: "法令PDFからテキスト抽出",        href: "/articles",             color: "border-amber-200 hover:border-amber-400 hover:bg-amber-50",  iconColor: "text-amber-600 bg-amber-100" },
              { num: "②", icon: Scale,       label: "要件抽出",              sub: "規制要件の形式化",              href: "/requirements",         color: "border-blue-200 hover:border-blue-400 hover:bg-blue-50",    iconColor: "text-blue-600 bg-blue-100" },
              { num: "③", icon: MapPin,      label: "FIBO分類",              sub: "オントロジークラスへのマッピング", href: "/articles/requirements", color: "border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50", iconColor: "text-indigo-600 bg-indigo-100" },
              { num: "④", icon: Wand2,       label: "SWRLルール生成",         sub: "推論ルールへの変換",            href: "/swrl-rules/workbench", color: "border-violet-200 hover:border-violet-400 hover:bg-violet-50", iconColor: "text-violet-600 bg-violet-100" },
              { num: "⑤", icon: Link2,       label: "法令要件×SWRLマッピング", sub: "要件とルールの対応付け",         href: "/swrl-rules/matrix",    color: "border-teal-200 hover:border-teal-400 hover:bg-teal-50",    iconColor: "text-teal-600 bg-teal-100" },
            ].map((a) => (
              <Link key={a.href} href={a.href}>
                <div className={`flex flex-col items-center gap-2 border-2 rounded-xl p-4 cursor-pointer transition-all text-center ${a.color}`}>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400">{a.num}</span>
                    <div className={`p-2 rounded-lg ${a.iconColor}`}>
                      <a.icon className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xs font-bold text-slate-800 leading-tight">{a.label}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight">{a.sub}</p>
                  <ArrowRight className="w-3 h-3 text-slate-300 mt-1" />
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent articles */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/50 flex flex-row items-center justify-between">
          <CardTitle className="text-base">最近取り込んだ条文</CardTitle>
          <Link href="/articles">
            <span className="text-xs text-primary hover:underline flex items-center gap-1">
              全件表示 <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border text-left">
              <tr>
                <th className="px-6 py-3">条文番号</th>
                <th className="px-6 py-3">タイトル</th>
                <th className="px-6 py-3">カテゴリ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {articles?.slice(0, 4).map((a) => (
                <tr key={a.id} className="hover:bg-muted/30">
                  <td className="px-6 py-3 font-mono text-xs">{a.articleNumber}</td>
                  <td className="px-6 py-3 font-medium">{a.title}</td>
                  <td className="px-6 py-3">
                    <Badge variant="secondary" className="text-xs">{a.category}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

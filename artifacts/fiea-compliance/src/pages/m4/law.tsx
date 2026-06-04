import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Scale, FileText, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { m4SwrlRules } from "@/data/m4-swrl-rules";

const ARTICLES = [
  { id: "ART-36-2", num: "第36条の2", title: "利益相反管理", reqCount: 4, rulesLinked: ["I-M4-01","I-M4-02","I-M4-03","I-M4-04","V-M4-01","V-M4-02","V-M4-03","V-M4-04","V-M4-06","V-M4-07","V-M4-09","V-M4-10","V-M4-11"] },
  { id: "ART-40",   num: "第40条",    title: "誠実義務",      reqCount: 1, rulesLinked: ["I-M4-05","V-M4-05","V-M4-08","V-M4-12"] },
  { id: "GUIDE-IV", num: "監督指針IV-3-4", title: "利益相反管理ガイドライン", reqCount: 0, rulesLinked: [] },
  { id: "CAB-70-4", num: "内閣府令70条の4", title: "管理体制の整備", reqCount: 1, rulesLinked: ["V-M4-10"] },
];

export default function M4Law() {
  const iRules = m4SwrlRules.filter((r) => r.ruleType === "I-Rule");
  const vRules = m4SwrlRules.filter((r) => r.ruleType === "V-Rule");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Scale className="w-6 h-6 text-violet-500" />
          法令ダッシュボード（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          金商法第36条の2・第40条 利益相反管理 — 条文・要件・SWRLルール変換の全体像
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "対象条文",    value: ARTICLES.length, color: "text-violet-600", bg: "bg-violet-50 border-violet-200" },
          { label: "法令要件",    value: 6,               color: "text-blue-600",   bg: "bg-blue-50 border-blue-200"   },
          { label: "I-Rules",     value: iRules.length,   color: "text-teal-600",   bg: "bg-teal-50 border-teal-200"   },
          { label: "V-Rules",     value: vRules.length,   color: "text-red-600",    bg: "bg-red-50 border-red-200"     },
        ].map((k) => (
          <Card key={k.label} className={`border shadow-sm ${k.bg}`}>
            <CardContent className="p-3 text-center">
              <div className={`text-3xl font-bold ${k.color}`}>{k.value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{k.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Articles */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4 text-violet-500" /> 対象条文と紐づきSWRLルール
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {ARTICLES.map((art) => (
              <div key={art.id} className="px-4 py-3 flex items-center gap-4">
                <div className="font-mono text-xs font-bold text-violet-700 w-36 flex-shrink-0">{art.num}</div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-700">{art.title}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">要件 {art.reqCount}件</div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {art.rulesLinked.map((r) => (
                    <span key={r} className={`font-mono text-[8px] font-bold px-1.5 py-0.5 rounded border ${
                      r.startsWith("I-") ? "bg-teal-100 text-teal-700 border-teal-200" : "bg-red-100 text-red-700 border-red-200"
                    }`}>{r}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick nav */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { label: "条文取込", href: "/m4/articles", desc: "条文テキスト・要件抽出" },
          { label: "法令要件マッピング", href: "/m4/requirements", desc: "要件 ↔ SWRLルール対応", star: true },
          { label: "パイプライン構造図", href: "/m4/pipeline", desc: "条文→要件→ルール→SWRL", star: true },
          { label: "SWRLルール詳細",    href: "/m4/rules",    desc: "I-M4-01〜I-M4-05 / V-M4-01〜V-M4-12" },
          { label: "要件×ルール マトリクス", href: "/m4/matrix", desc: "網羅性確認" },
          { label: "GraphDB",          href: "/m4/ontology/graph", desc: "オントロジービュー" },
        ].map((l) => (
          <Link key={l.href} href={l.href}>
            <div className="rounded-lg border border-slate-200 bg-white p-3 hover:border-violet-300 hover:bg-violet-50 transition-colors cursor-pointer">
              <div className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                {l.label}{l.star && <span className="text-amber-400 text-[10px]">★</span>}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                <ArrowRight className="w-2.5 h-2.5" />{l.desc}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

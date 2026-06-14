import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { ArrowRight, Scale, BookOpen, CheckCircle2, AlertTriangle, Zap, Shield, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ARTICLES = [
  { id: "art-40",   code: "第40条",       title: "不適当勧誘の禁止（適合性原則）",     chapter: "金商法 第3章第1節", status: "適用中", statusColor: "bg-green-100 text-green-700 border-green-200", borderColor: "border-l-blue-600",   requirements: 7,  rules: 5, desc: "知識・経験・財産・目的に照らして不適当な勧誘の禁止。OTCデリバ取引における法人顧客の経験・知識・財務状況の適合性判定の主根拠。",   violations: ["V-B1-16", "V-B1-OPT-03", "I-B1-08", "I-B1-09"] },
  { id: "art-40-2", code: "第40条の2",    title: "説明義務（重要事項の説明）",           chapter: "金商法 第3章第1節", status: "適用中", statusColor: "bg-green-100 text-green-700 border-green-200", borderColor: "border-l-violet-600", requirements: 5,  rules: 5, desc: "顧客の知識・経験・財産状況・目的に照らした説明義務。通貨オプション（非線形損益・バリア条件・プレミアム）の追加説明義務の根拠。",       violations: ["V-B1-14", "V-B1-OPT-01", "V-B1-OPT-02"] },
  { id: "art-37-3", code: "第37条の3",    title: "契約締結前書面の交付義務",             chapter: "金商法 第3章第1節", status: "適用中", statusColor: "bg-green-100 text-green-700 border-green-200", borderColor: "border-l-amber-600",  requirements: 4,  rules: 2, desc: "契約前に重要事項（リスク・手数料・元本割れ等）を記載した書面の交付義務。v2.0で書面有効期限管理（V-B1-08B）を新設。",                violations: ["V-M1-08", "V-B1-08B"] },
  { id: "art-38",   code: "第38条第2号",  title: "禁止行為 — 断定的判断の提供禁止",      chapter: "金商法 第3章第1節", status: "適用中", statusColor: "bg-green-100 text-green-700 border-green-200", borderColor: "border-l-red-600",    requirements: 2,  rules: 1, desc: "不確実な事項について断定的判断を提供し、又は確実と誤認させるおそれのある行為の禁止。Critical違反（V-B1-13）即時トリガー。",              violations: ["V-B1-13"] },
  { id: "art-38-2", code: "第38条の2",    title: "勧誘規制 — 不招請勧誘禁止・再勧誘禁止", chapter: "金商法 第3章第1節", status: "適用中", statusColor: "bg-green-100 text-green-700 border-green-200", borderColor: "border-l-red-500",    requirements: 3,  rules: 3, desc: "（第1号）再勧誘禁止、（第2号）不招請勧誘禁止。法人ヘッジ目的（I-B1-08）・特定投資家（I-B1-09）は除外対象。",                         violations: ["V-B1-11", "V-B1-12", "I-B1-07"] },
  { id: "art-39",   code: "第39条",       title: "損失補填等の禁止",                     chapter: "金商法 第3章第1節", status: "適用中", statusColor: "bg-green-100 text-green-700 border-green-200", borderColor: "border-l-red-700",    requirements: 2,  rules: 1, desc: "損失の全部又は一部を補填し、又は利益を追加するための財産上の利益の提供・約束の禁止。Critical違反（V-B1-15）即時トリガー。",               violations: ["V-B1-15"] },
  { id: "art-45",   code: "第45条",       title: "特定投資家への適用除外",               chapter: "金商法 第3章第1節", status: "適用中", statusColor: "bg-green-100 text-green-700 border-green-200", borderColor: "border-l-emerald-600", requirements: 2, rules: 1, desc: "適格機関投資家等の特定投資家を相手方とする場合、適合性原則・説明義務・不招請勧誘禁止等が適用除外。I-B1-09が推論するとV-Rule群がスキップ。", violations: ["I-B1-09"] },
];

const PIPELINE = [
  { label: "条文取込",           icon: BookOpen,      color: "bg-blue-50 border-blue-200 text-blue-700",   href: "/b1/articles" },
  { label: "法令要件\n抽出",     icon: Scale,         color: "bg-violet-50 border-violet-200 text-violet-700", href: "/b1/requirements" },
  { label: "SWRLルール\n生成",   icon: Zap,           color: "bg-amber-50 border-amber-200 text-amber-700", href: "/b1/swrl-workbench" },
  { label: "違反検知\n（B1）",   icon: AlertTriangle, color: "bg-red-50 border-red-200 text-red-700",     href: "/b1/violations" },
  { label: "是正・案件\n管理",   icon: CheckCircle2,  color: "bg-green-50 border-green-200 text-green-700", href: "/b1/cases" },
];

const KPI = [
  { label: "対象条文",     value: ARTICLES.length,                                               sub: "金商法 第37〜45条", color: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-100" },
  { label: "法令要件数",   value: ARTICLES.reduce((s, a) => s + a.requirements, 0),              sub: "Req-B1-01〜07",    color: "text-violet-700", bg: "bg-violet-50", border: "border-violet-100" },
  { label: "SWRLルール数", value: 16,                                                             sub: "I×3 + V×13",      color: "text-amber-700",  bg: "bg-amber-50",  border: "border-amber-100" },
  { label: "Critical違反", value: 2,                                                              sub: "V-B1-13 / V-B1-15", color: "text-red-700",  bg: "bg-red-50",    border: "border-red-100" },
];

export default function B1Law() {
  const totalReqs  = ARTICLES.reduce((s, a) => s + a.requirements, 0);
  const totalRules = ARTICLES.reduce((s, a) => s + a.rules, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* ヘッダー */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Scale className="w-5 h-5 text-blue-600" />
          <h1 className="text-xl font-bold text-slate-800">法令ダッシュボード（B1）</h1>
          <span className="text-[10px] bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full border border-violet-200">FIEA B1専用</span>
        </div>
        <p className="text-xs text-slate-500">
          金商法第40条・38条の2・39条等に基づくデリバティブ適合性原則 — 条文→法令要件→SWRLルール生成パイプライン
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {KPI.map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg, k.border)}>
            <div className={cn("text-3xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-semibold text-slate-700 mt-0.5">{k.label}</div>
            <div className="text-[10px] text-slate-400">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* パイプライン */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <Shield className="w-4 h-4 text-violet-500" />
            法令要件 → SWRLルール自動生成パイプライン（B1）
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 flex-wrap">
            {PIPELINE.map((p, i) => {
              const Icon = p.icon;
              return (
                <div key={i} className="flex items-center gap-2">
                  <Link href={p.href}>
                    <div className={cn("flex flex-col items-center gap-1.5 px-4 py-3 rounded-lg border cursor-pointer hover:shadow-md transition-all min-w-[90px] text-center", p.color)}>
                      <Icon className="w-5 h-5" />
                      <span className="text-[11px] font-semibold whitespace-pre-line leading-tight">{p.label}</span>
                    </div>
                  </Link>
                  {i < PIPELINE.length - 1 && <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 条文一覧 */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-500" />
              対象条文一覧（{ARTICLES.length}条）
            </CardTitle>
            <Link href="/b1/articles">
              <span className="text-[11px] text-violet-600 hover:underline cursor-pointer">条文取込 →</span>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-50">
            {ARTICLES.map((a) => (
              <div key={a.id} className={cn("border-l-4 px-5 py-3.5", a.borderColor)}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-[11px] font-bold font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded">{a.code}</span>
                      <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", a.statusColor)}>{a.status}</span>
                    </div>
                    <div className="text-[13px] font-bold text-slate-800 mb-0.5">{a.title}</div>
                    <div className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{a.desc}</div>
                    {a.violations.length > 0 && (
                      <div className="flex gap-1 mt-1.5 flex-wrap">
                        {a.violations.map((v) => (
                          <span key={v} className="text-[9.5px] font-mono font-bold bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded">{v}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-3 flex-shrink-0 text-center">
                    <div>
                      <div className="text-lg font-bold text-violet-700">{a.requirements}</div>
                      <div className="text-[9px] text-slate-400">要件</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-amber-600">{a.rules}</div>
                      <div className="text-[9px] text-slate-400">ルール</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* クイックリンク */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { href: "/b1/requirements", label: "法令要件とSWRLルールマッピング", icon: Scale,       color: "text-violet-600 bg-violet-50 border-violet-200" },
          { href: "/b1/pipeline",     label: "パイプライン構造図",             icon: Shield,      color: "text-blue-600 bg-blue-50 border-blue-200" },
          { href: "/b1/matrix",       label: "要件×ルール マトリクス",         icon: FileText,    color: "text-amber-600 bg-amber-50 border-amber-200" },
        ].map((l) => {
          const Icon = l.icon;
          return (
            <Link key={l.href} href={l.href}>
              <div className={cn("flex items-center gap-3 border rounded-lg px-4 py-3 cursor-pointer hover:shadow-sm transition-all", l.color)}>
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-[12px] font-semibold">{l.label}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto opacity-50" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

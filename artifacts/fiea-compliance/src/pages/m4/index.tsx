import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Scale, ShieldAlert, CheckCircle2, AlertTriangle,
  Clock, ArrowRight, Handshake, Lock, Eye, FileCheck,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { m4SwrlRules } from "@/data/m4-swrl-rules";

const iRules = m4SwrlRules.filter((r) => r.ruleType === "I-Rule");
const vRules = m4SwrlRules.filter((r) => r.ruleType === "V-Rule");

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

const PHASE_CARDS = [
  {
    phase: "① 識別", icon: <Eye className="w-4 h-4" />,
    color: "border-violet-200 bg-violet-50 text-violet-700",
    items: ["I-M4-01: COI発生判定", "V-M4-01: 未識別検出", "V-M4-07: 管理規程未整備"],
  },
  {
    phase: "② 防止・緩和", icon: <Lock className="w-4 h-4" />,
    color: "border-blue-200 bg-blue-50 text-blue-700",
    items: ["I-M4-02: 情報遮断要否", "V-M4-02: 遮断措置なし", "V-M4-06: チャイニーズウォール違反", "V-M4-09: DD分離未実施", "V-M4-11: 形式開示のみ"],
  },
  {
    phase: "③ 開示", icon: <Eye className="w-4 h-4" />,
    color: "border-emerald-200 bg-emerald-50 text-emerald-700",
    items: ["I-M4-03: 開示義務判定", "I-M4-04: 同意取得要否", "V-M4-03: 未開示", "V-M4-04: 同意未取得", "V-M4-05: 顧客不利益", "V-M4-08: 誠実義務違反", "V-M4-12: 不当配分"],
  },
];

const QUICK_LINKS = [
  { label: "取引一覧",     href: "/m4/transactions",  icon: <Handshake className="w-3.5 h-3.5" /> },
  { label: "違反一覧",     href: "/m4/violations",    icon: <ShieldAlert className="w-3.5 h-3.5" /> },
  { label: "パイプライン", href: "/m4/pipeline",      icon: <ArrowRight className="w-3.5 h-3.5" /> },
  { label: "法令要件",     href: "/m4/requirements",  icon: <Scale className="w-3.5 h-3.5" /> },
  { label: "FIBOビュー",   href: "/m4/ontology/fibo", icon: <FileCheck className="w-3.5 h-3.5" /> },
  { label: "GraphDB",      href: "/m4/ontology/graph",icon: <Lock className="w-3.5 h-3.5" /> },
];

export default function M4Dashboard() {
  const criticalRules = vRules.filter((r) => r.severity === "Critical");
  const highRules     = vRules.filter((r) => r.severity === "High");
  const mediumRules   = vRules.filter((r) => r.severity === "Medium");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
          <Scale className="w-6 h-6 text-violet-600" /> M4 利益相反管理ダッシュボード
        </h1>
        <p className="text-sm text-slate-500">
          金商法第36条の2・第40条 — 利益相反識別・情報遮断・顧客開示・同意取得・誠実義務の自動判定
        </p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "SWRLルール総数", value: m4SwrlRules.length, sub: `I-Rule: ${iRules.length} / V-Rule: ${vRules.length}`, color: "text-violet-600", border: "border-violet-200 bg-violet-50" },
          { label: "重大違反ルール", value: criticalRules.length, sub: "V-M4-01/02/04/06/07", color: "text-red-600", border: "border-red-200 bg-red-50" },
          { label: "高重篤度ルール", value: highRules.length, sub: "V-M4-03/05/08/09/12", color: "text-orange-600", border: "border-orange-200 bg-orange-50" },
          { label: "中重篤度ルール", value: mediumRules.length, sub: "V-M4-10/11", color: "text-amber-600", border: "border-amber-200 bg-amber-50" },
        ].map((k) => (
          <Card key={k.label} className={cn("border shadow-sm", k.border)}>
            <CardContent className="p-3">
              <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
              <div className="text-xs font-semibold text-slate-600 mt-0.5">{k.label}</div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-mono">{k.sub}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Three-phase architecture */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">三段階アプローチ（識別 → 防止・緩和 → 開示）</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PHASE_CARDS.map((p) => (
              <div key={p.phase} className={cn("rounded-lg border p-3", p.color)}>
                <div className="flex items-center gap-2 mb-2 font-bold text-sm">
                  {p.icon} {p.phase}
                </div>
                <ul className="space-y-1">
                  {p.items.map((item) => (
                    <li key={item} className="text-[11px] font-mono flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5 flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* SWRL rule list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
            <CardTitle className="text-xs font-semibold text-slate-600">V-Rules — 重篤度別一覧</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {vRules.map((r) => (
                <div key={r.ruleId} className="flex items-center gap-3 px-4 py-2">
                  <span className="font-mono text-[10px] text-slate-500 w-10 flex-shrink-0">{r.ruleId}</span>
                  <span className="text-[11px] text-slate-700 flex-1">{r.ruleName}</span>
                  <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", SEV_CLS[r.severity] ?? "bg-slate-100 text-slate-500 border-slate-200")}>
                    {SEV_JP[r.severity] ?? r.severity}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
              <CardTitle className="text-xs font-semibold text-slate-600">I-Rules — 中間推論ルール</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                {iRules.map((r) => (
                  <div key={r.ruleId} className="flex items-center gap-3 px-4 py-2">
                    <span className="font-mono text-[10px] text-teal-600 w-10 flex-shrink-0">{r.ruleId}</span>
                    <div className="flex-1">
                      <div className="text-[11px] text-slate-700 font-semibold">{r.ruleName}</div>
                      <div className="text-[9px] text-slate-400 font-mono mt-0.5">{r.triggerCondition}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-2 border-b border-border/60 px-4 pt-3">
              <CardTitle className="text-xs font-semibold text-slate-600">クイックリンク</CardTitle>
            </CardHeader>
            <CardContent className="p-3 grid grid-cols-2 gap-2">
              {QUICK_LINKS.map((l) => (
                <Link key={l.href} href={l.href}>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-violet-50 hover:border-violet-200 transition-colors text-[11px] font-medium text-slate-700 cursor-pointer">
                    <span className="text-violet-500">{l.icon}</span>
                    {l.label}
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Legal basis */}
      <Card className="bg-violet-50 border-violet-200 shadow-sm">
        <CardHeader className="pb-2 border-b border-violet-200 px-4 pt-3">
          <CardTitle className="text-xs font-semibold text-violet-700">根拠条文</CardTitle>
        </CardHeader>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { art: "第36条の2", title: "利益相反管理", desc: "識別・管理体制整備、情報遮断措置、顧客開示義務、記録保存（5年）" },
            { art: "第40条", title: "誠実義務", desc: "顧客の利益最優先、グループ取引における公正性、IPO配分の適正管理" },
            { art: "監督指針IV-3-4", title: "利益相反管理ガイドライン", desc: "チャイニーズウォール、ディーリングデスク分離、実効性評価要件" },
            { art: "内閣府令70条の4", title: "管理体制の整備", desc: "利益相反管理規程の策定・周知・定期的な見直し義務" },
          ].map((a) => (
            <div key={a.art} className="rounded-lg bg-white border border-violet-200 p-3">
              <div className="flex items-center gap-2 mb-1">
                <Scale className="w-3 h-3 text-violet-500 flex-shrink-0" />
                <span className="font-mono text-[10px] font-bold text-violet-700">{a.art}</span>
                <span className="text-[10px] text-slate-600 font-semibold">{a.title}</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

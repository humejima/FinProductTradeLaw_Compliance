import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import {
  BookOpen, Scale, Zap, Shield, AlertTriangle, CheckCircle2,
  ChevronRight, ArrowRight, Database, Brain, FileText, Building2,
} from "lucide-react";

const ARTICLES = [
  { id: "art-40",   code: "第40条",       title: "適合性原則",             color: "#3b82f6" },
  { id: "art-40-2", code: "第40条の2",    title: "説明義務",               color: "#7c3aed" },
  { id: "art-37-3", code: "第37条の3",    title: "書面交付義務",           color: "#d97706" },
  { id: "art-38",   code: "第38条第2号",  title: "断定的判断禁止",         color: "#dc2626" },
  { id: "art-38-2", code: "第38条の2",    title: "不招請・再勧誘禁止",     color: "#ea580c" },
  { id: "art-39",   code: "第39条",       title: "損失補填禁止",           color: "#b91c1c" },
  { id: "art-45",   code: "第45条",       title: "特定投資家除外",         color: "#059669" },
];

const REQUIREMENTS = [
  { id: "Req-B1-01", short: "法人顧客適合性評価（Iルール中間分類）",           articleIds: ["art-40"],             color: "#3b82f6" },
  { id: "Req-B1-02", short: "デリバ経験×リスクグレード整合性",               articleIds: ["art-40"],             color: "#3b82f6" },
  { id: "Req-B1-03", short: "勧誘受託意思確認・不招請・再勧誘管理",           articleIds: ["art-38-2"],           color: "#ea580c" },
  { id: "Req-B1-04", short: "断定的判断提供禁止（Critical）",                  articleIds: ["art-38"],             color: "#dc2626" },
  { id: "Req-B1-05", short: "損失補填禁止（Critical）",                        articleIds: ["art-39"],             color: "#b91c1c" },
  { id: "Req-B1-06", short: "通貨OPT追加説明義務・書面管理",                   articleIds: ["art-40-2", "art-37-3"], color: "#7c3aed" },
  { id: "Req-B1-07", short: "特定投資家適用除外管理",                          articleIds: ["art-45"],             color: "#059669" },
];

const I_RULES = [
  { id: "I-B1-07", name: "SolicitationConsentMissing",    sev: "High",   reqIds: ["Req-B1-03"], color: "#6366f1" },
  { id: "I-B1-08", name: "CorporateHedgeExemptCandidate", sev: "Low",    reqIds: ["Req-B1-01"], color: "#6366f1" },
  { id: "I-B1-09", name: "ProfessionalInvestorExempt",    sev: "Low",    reqIds: ["Req-B1-07"], color: "#6366f1" },
];

const V_RULES = [
  { id: "V-B1-11", name: "再勧誘禁止違反",               sev: "High",     reqIds: ["Req-B1-03"], iRuleIds: ["I-B1-07"], color: "#f59e0b" },
  { id: "V-B1-12", name: "不招請勧誘",                   sev: "High",     reqIds: ["Req-B1-03"], iRuleIds: ["I-B1-07"], color: "#f59e0b" },
  { id: "V-B1-13", name: "断定的判断提供",               sev: "Critical", reqIds: ["Req-B1-04"], iRuleIds: [],          color: "#ef4444" },
  { id: "V-B1-14", name: "通貨OPT非線形損益未説明",      sev: "High",     reqIds: ["Req-B1-06"], iRuleIds: [],          color: "#f59e0b" },
  { id: "V-B1-15", name: "損失補填禁止違反",             sev: "Critical", reqIds: ["Req-B1-05"], iRuleIds: [],          color: "#ef4444" },
  { id: "V-B1-16", name: "デリバ無経験×高リスクOTC",    sev: "High",     reqIds: ["Req-B1-02"], iRuleIds: ["I-B1-08"], color: "#f59e0b" },
  { id: "V-B1-08B", name: "書面有効期限切れ",            sev: "High",     reqIds: ["Req-B1-06"], iRuleIds: [],          color: "#f59e0b" },
  { id: "V-B1-OPT-01", name: "バリア条件未説明",         sev: "High",     reqIds: ["Req-B1-06"], iRuleIds: [],          color: "#f59e0b" },
  { id: "V-B1-OPT-02", name: "プレミアム未説明",         sev: "High",     reqIds: ["Req-B1-06"], iRuleIds: [],          color: "#f59e0b" },
  { id: "V-B1-OPT-03", name: "実需なし通貨OPT",         sev: "High",     reqIds: ["Req-B1-02"], iRuleIds: ["I-B1-08"], color: "#f59e0b" },
];

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  Low:      "bg-slate-100 text-slate-500 border-slate-200",
};

const STAGES = [
  { id: "articles",     label: "① 条文取込",              icon: BookOpen,      color: "bg-blue-600",    href: "/b1/articles",       count: ARTICLES.length,    unit: "条文" },
  { id: "requirements", label: "② 法令要件抽出",          icon: Scale,         color: "bg-violet-600",  href: "/b1/requirements",   count: REQUIREMENTS.length, unit: "要件" },
  { id: "irules",       label: "③ I-Rules生成",           icon: Brain,         color: "bg-indigo-600",  href: "/b1/swrl-workbench", count: I_RULES.length,     unit: "I-Rule" },
  { id: "vrules",       label: "④ V-Rules生成",           icon: Zap,           color: "bg-amber-600",   href: "/b1/swrl-workbench", count: V_RULES.length,     unit: "V-Rule" },
  { id: "detection",    label: "⑤ SWRL推論・違反検知",    icon: AlertTriangle, color: "bg-red-600",     href: "/b1/violations",     count: 14,                 unit: "件/月" },
  { id: "remediation",  label: "⑥ 是正・案件管理",        icon: CheckCircle2,  color: "bg-green-600",   href: "/b1/cases",          count: 3,                  unit: "対応中" },
];

export default function B1Pipeline() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">パイプライン構造図（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 条文取込からSWRL推論・違反検知・是正管理までの全パイプライン構造
        </p>
      </div>

      {/* ステージフロー */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-4">パイプラインステージ（クリックで詳細）</div>
        <div className="flex items-stretch gap-2 overflow-x-auto pb-2">
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const active = selected === s.id;
            return (
              <div key={s.id} className="flex items-center gap-2 flex-shrink-0">
                <Link href={s.href}>
                  <button
                    onClick={() => setSelected(active ? null : s.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 px-5 py-4 rounded-xl border-2 transition-all min-w-[110px] hover:shadow-md",
                      active ? `${s.color} border-transparent text-white` : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                    )}
                  >
                    <Icon className={cn("w-6 h-6", active ? "text-white" : "text-slate-500")} />
                    <div className={cn("text-2xl font-bold", active ? "text-white" : "text-slate-800")}>{s.count}</div>
                    <div className={cn("text-[10px] font-medium", active ? "text-white/80" : "text-slate-400")}>{s.unit}</div>
                    <div className={cn("text-[11px] font-semibold text-center leading-tight", active ? "text-white" : "text-slate-700")}>{s.label}</div>
                  </button>
                </Link>
                {i < STAGES.length - 1 && <ChevronRight className="w-5 h-5 text-slate-300 flex-shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* 条文 → 要件 マッピング */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
        <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide mb-4">条文 → 法令要件 マッピング</div>
        <div className="grid grid-cols-[1fr_16px_1fr] gap-3 items-start">
          <div className="space-y-2">
            <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">条文（{ARTICLES.length}）</div>
            {ARTICLES.map((a) => (
              <div key={a.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: a.color }} />
                <span className="text-[10px] font-bold font-mono" style={{ color: a.color }}>{a.code}</span>
                <span className="text-[11px] text-slate-700">{a.title}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col items-center justify-center pt-8 space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <ArrowRight key={i} className="w-4 h-4 text-slate-300" />
            ))}
          </div>
          <div className="space-y-2">
            <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">法令要件（{REQUIREMENTS.length}）</div>
            {REQUIREMENTS.map((r) => (
              <div key={r.id} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: r.color }} />
                <span className="text-[10px] font-mono font-bold text-violet-700">{r.id}</span>
                <span className="text-[11px] text-slate-700 leading-tight">{r.short}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* I-Rules + V-Rules */}
      <div className="grid grid-cols-2 gap-4">
        {/* I-Rules */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-4 h-4 text-indigo-500" />
            <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">I-Rules（中間推論）× {I_RULES.length}</div>
          </div>
          <div className="space-y-2">
            {I_RULES.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-indigo-100 bg-indigo-50">
                <div>
                  <div className="text-[11px] font-bold font-mono text-indigo-700">{r.id}</div>
                  <div className="text-[10.5px] text-slate-600">{r.name}</div>
                  <div className="text-[9px] text-indigo-400 mt-0.5">{r.reqIds.join(" / ")}</div>
                </div>
                <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", SEV_CLS[r.sev])}>{r.sev}</span>
              </div>
            ))}
          </div>
        </div>

        {/* V-Rules */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-amber-500" />
            <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">V-Rules（違反検知）× {V_RULES.length}</div>
          </div>
          <div className="space-y-1.5">
            {V_RULES.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-3 py-2 rounded-lg border border-amber-100 bg-amber-50">
                <div>
                  <div className="text-[11px] font-bold font-mono text-amber-700">{r.id}</div>
                  <div className="text-[10.5px] text-slate-600">{r.name}</div>
                  {r.iRuleIds.length > 0 && (
                    <div className="text-[9px] text-indigo-500 mt-0.5">via {r.iRuleIds.join(" / ")}</div>
                  )}
                </div>
                <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", SEV_CLS[r.sev])}>{r.sev}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import {
  BookOpen, Scale, Zap, Shield, AlertTriangle, CheckCircle2,
  ChevronRight, ArrowRight, Brain, Share2,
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

const B1_REQUIREMENTS = [
  { id: "Req-B1-01", short: "法人顧客適合性評価（Iルール中間分類）",           articleIds: ["art-40"],             color: "#3b82f6" },
  { id: "Req-B1-02", short: "デリバ経験×リスクグレード整合性",               articleIds: ["art-40"],             color: "#3b82f6" },
  { id: "Req-B1-03", short: "勧誘受託意思確認・不招請・再勧誘管理",           articleIds: ["art-38-2"],           color: "#ea580c" },
  { id: "Req-B1-04", short: "断定的判断提供禁止（Critical）",                  articleIds: ["art-38"],             color: "#dc2626" },
  { id: "Req-B1-05", short: "損失補填禁止（Critical）",                        articleIds: ["art-39"],             color: "#b91c1c" },
  { id: "Req-B1-06", short: "通貨OPT追加説明義務・書面管理",                   articleIds: ["art-40-2", "art-37-3"], color: "#7c3aed" },
  { id: "Req-B1-07", short: "特定投資家適用除外管理",                          articleIds: ["art-45"],             color: "#059669" },
];

// M1共通要件（B1でも適用）
const M1_REQUIREMENTS = [
  { id: "Req-M1-01", short: "基本的適合性確認（個人・法人共通）",   articleIds: ["art-40"],   color: "#1d4ed8", m1: true },
  { id: "Req-M1-08", short: "書面交付義務（共通）",                  articleIds: ["art-37-3"], color: "#b45309", m1: true },
  { id: "Req-M1-09", short: "説明義務（共通）",                      articleIds: ["art-40-2"], color: "#6d28d9", m1: true },
];

// M1共通 I-Rules（B1で継承）
const M1_I_RULES = [
  { id: "I-M1-01", name: "ElderlyAccountHolder",          sev: "High",   reqIds: ["Req-M1-01"], m1: true },
  { id: "I-M1-02", name: "LowAssetAccountHolder",         sev: "High",   reqIds: ["Req-M1-01"], m1: true },
  { id: "I-M1-03", name: "LowDerivativeExpAccountHolder", sev: "High",   reqIds: ["Req-M1-01"], m1: true },
  { id: "I-M1-05", name: "HighRiskInstrument",            sev: "High",   reqIds: ["Req-M1-01"], m1: true },
  { id: "I-M1-06", name: "UltraHighRiskInstrument",       sev: "High",   reqIds: ["Req-M1-01"], m1: true },
];

const B1_I_RULES = [
  { id: "I-B1-07", name: "SolicitationConsentMissing",    sev: "High",   reqIds: ["Req-B1-03"], m1: false },
  { id: "I-B1-08", name: "CorporateHedgeExemptCandidate", sev: "Low",    reqIds: ["Req-B1-01"], m1: false },
  { id: "I-B1-09", name: "ProfessionalInvestorExempt",    sev: "Low",    reqIds: ["Req-B1-07"], m1: false },
];

// M1共通 V-Rules（B1で継承・修正）
const M1_V_RULES = [
  { id: "V-M1-01", name: "経験不整合",              sev: "High",     reqIds: ["Req-M1-01"], iRuleIds: ["I-M1-03"], m1: true, tag: "INH" },
  { id: "V-M1-02", name: "高リスク×低資産",          sev: "High",     reqIds: ["Req-M1-01"], iRuleIds: ["I-M1-02"], m1: true, tag: "INH" },
  { id: "V-M1-05", name: "複合最重大",               sev: "Critical", reqIds: ["Req-M1-01"], iRuleIds: ["I-M1-01","I-M1-02"], m1: true, tag: "INH" },
  { id: "V-M1-08", name: "書面未交付",               sev: "High",     reqIds: ["Req-M1-08"], iRuleIds: [], m1: true, tag: "MOD" },
  { id: "V-M1-09", name: "説明不足（低知識×複雑）",  sev: "Medium",   reqIds: ["Req-M1-09"], iRuleIds: [], m1: true, tag: "MOD" },
];

const B1_V_RULES = [
  { id: "V-B1-11",    name: "再勧誘禁止違反",              sev: "High",     reqIds: ["Req-B1-03"], iRuleIds: ["I-B1-07"], m1: false },
  { id: "V-B1-12",    name: "不招請勧誘",                  sev: "High",     reqIds: ["Req-B1-03"], iRuleIds: ["I-B1-07"], m1: false },
  { id: "V-B1-13",    name: "断定的判断提供",              sev: "Critical", reqIds: ["Req-B1-04"], iRuleIds: [],          m1: false },
  { id: "V-B1-14",    name: "通貨OPT非線形損益未説明",     sev: "High",     reqIds: ["Req-B1-06"], iRuleIds: [],          m1: false },
  { id: "V-B1-15",    name: "損失補填禁止違反",            sev: "Critical", reqIds: ["Req-B1-05"], iRuleIds: [],          m1: false },
  { id: "V-B1-16",    name: "デリバ無経験×高リスクOTC",   sev: "High",     reqIds: ["Req-B1-02"], iRuleIds: ["I-B1-08"], m1: false },
  { id: "V-B1-08B",   name: "書面有効期限切れ",            sev: "High",     reqIds: ["Req-B1-06"], iRuleIds: [],          m1: false },
  { id: "V-B1-OPT-01",name: "バリア条件未説明",            sev: "High",     reqIds: ["Req-B1-06"], iRuleIds: [],          m1: false },
  { id: "V-B1-OPT-02",name: "プレミアム未説明",            sev: "High",     reqIds: ["Req-B1-06"], iRuleIds: [],          m1: false },
  { id: "V-B1-OPT-03",name: "実需なし通貨OPT",            sev: "High",     reqIds: ["Req-B1-02"], iRuleIds: ["I-B1-08"], m1: false },
];

const ALL_I_RULES = [...M1_I_RULES, ...B1_I_RULES];
const ALL_V_RULES = [...M1_V_RULES, ...B1_V_RULES];

const STAGES = [
  { id: "articles",     label: "① 条文取込",              icon: BookOpen,      color: "bg-blue-600",    href: "/b1/articles",       count: ARTICLES.length,    unit: "条文" },
  { id: "requirements", label: "② 法令要件抽出",          icon: Scale,         color: "bg-violet-600",  href: "/b1/requirements",   count: B1_REQUIREMENTS.length + M1_REQUIREMENTS.length, unit: "要件" },
  { id: "irules",       label: "③ I-Rules生成",           icon: Brain,         color: "bg-indigo-600",  href: "/b1/swrl-workbench", count: ALL_I_RULES.length, unit: "I-Rule" },
  { id: "vrules",       label: "④ V-Rules生成",           icon: Zap,           color: "bg-amber-600",   href: "/b1/swrl-workbench", count: ALL_V_RULES.length, unit: "V-Rule" },
  { id: "detection",    label: "⑤ SWRL推論・違反検知",    icon: AlertTriangle, color: "bg-red-600",     href: "/b1/violations",     count: 14,                 unit: "件/月" },
  { id: "remediation",  label: "⑥ 是正・案件管理",        icon: CheckCircle2,  color: "bg-green-600",   href: "/b1/cases",          count: 3,                  unit: "対応中" },
];

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
  Low:      "bg-slate-100 text-slate-500 border-slate-200",
};

type ScopeFilter = "all" | "b1" | "m1";

export default function B1Pipeline() {
  const [selected, setSelected] = useState<string | null>(null);
  const [iScope, setIScope] = useState<ScopeFilter>("all");
  const [vScope, setVScope] = useState<ScopeFilter>("all");
  const [reqScope, setReqScope] = useState<ScopeFilter>("all");

  const allReqs = reqScope === "all"
    ? [...M1_REQUIREMENTS, ...B1_REQUIREMENTS]
    : reqScope === "m1" ? M1_REQUIREMENTS : B1_REQUIREMENTS;
  const displayedI = iScope === "all" ? ALL_I_RULES : iScope === "m1" ? M1_I_RULES : B1_I_RULES;
  const displayedV = vScope === "all" ? ALL_V_RULES : vScope === "m1" ? M1_V_RULES : B1_V_RULES;

  const scopeBtns = (cur: ScopeFilter, set: (v: ScopeFilter) => void, m1c: number, b1c: number) => (
    <div className="flex gap-1">
      {([
        { key: "all" as const, label: `全て（${m1c + b1c}）` },
        { key: "m1"  as const, label: `M1共通（${m1c}）` },
        { key: "b1"  as const, label: `B1専用（${b1c}）` },
      ]).map((f) => (
        <button key={f.key} onClick={() => set(f.key)} className={cn(
          "text-[9.5px] font-semibold px-2 py-0.5 rounded border transition-colors flex items-center gap-0.5",
          cur === f.key
            ? f.key === "m1" ? "bg-blue-600 text-white border-blue-600"
              : f.key === "b1" ? "bg-amber-600 text-white border-amber-600"
              : "bg-slate-600 text-white border-slate-600"
            : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
        )}>
          {f.key === "m1" && <Share2 className="w-2.5 h-2.5" />}
          {f.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">パイプライン構造図（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 条文取込からSWRL推論・違反検知・是正管理まで（M1共通ルール含む全パイプライン）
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
        <div className="flex items-center justify-between mb-4">
          <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">条文 → 法令要件 マッピング</div>
          {scopeBtns(reqScope, setReqScope, M1_REQUIREMENTS.length, B1_REQUIREMENTS.length)}
        </div>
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
            <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">法令要件（{allReqs.length}）</div>
            {allReqs.map((r) => (
              <div key={r.id} className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg border",
                "m1" in r && r.m1 ? "border-blue-200 bg-blue-50" : "border-slate-200 bg-slate-50"
              )}>
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: r.color }} />
                <span className="text-[10px] font-mono font-bold text-violet-700">{r.id}</span>
                {"m1" in r && r.m1 && <Share2 className="w-3 h-3 text-blue-500 flex-shrink-0" />}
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
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-indigo-500" />
              <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">I-Rules（中間推論）× {displayedI.length}</div>
            </div>
          </div>
          {scopeBtns(iScope, setIScope, M1_I_RULES.length, B1_I_RULES.length)}
          <div className="space-y-2 mt-3">
            {displayedI.map((r) => (
              <div key={r.id} className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-lg border",
                r.m1 ? "border-blue-200 bg-blue-50" : "border-indigo-100 bg-indigo-50"
              )}>
                <div>
                  <div className="flex items-center gap-1.5">
                    <div className={cn("text-[11px] font-bold font-mono", r.m1 ? "text-blue-700" : "text-indigo-700")}>{r.id}</div>
                    {r.m1 && <Share2 className="w-3 h-3 text-blue-400" title="M1共通" />}
                  </div>
                  <div className="text-[10.5px] text-slate-600">{r.name}</div>
                  <div className={cn("text-[9px] mt-0.5", r.m1 ? "text-blue-400" : "text-indigo-400")}>{r.reqIds.join(" / ")}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", SEV_CLS[r.sev])}>{r.sev}</span>
                  {r.m1 && <span className="text-[8.5px] font-bold text-blue-600 bg-blue-100 border border-blue-200 px-1 rounded">M1</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* V-Rules */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">V-Rules（違反検知）× {displayedV.length}</div>
            </div>
          </div>
          {scopeBtns(vScope, setVScope, M1_V_RULES.length, B1_V_RULES.length)}
          <div className="space-y-1.5 mt-3">
            {displayedV.map((r) => (
              <div key={r.id} className={cn(
                "flex items-center justify-between px-3 py-2 rounded-lg border",
                r.m1 ? "border-blue-200 bg-blue-50" : "border-amber-100 bg-amber-50"
              )}>
                <div>
                  <div className="flex items-center gap-1.5">
                    <div className={cn("text-[11px] font-bold font-mono", r.m1 ? "text-blue-700" : "text-amber-700")}>{r.id}</div>
                    {r.m1 && <Share2 className="w-3 h-3 text-blue-400" title="M1共通" />}
                  </div>
                  <div className="text-[10.5px] text-slate-600">{r.name}</div>
                  {r.iRuleIds.length > 0 && (
                    <div className="text-[9px] text-indigo-500 mt-0.5">via {r.iRuleIds.join(" / ")}</div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", SEV_CLS[r.sev])}>{r.sev}</span>
                  {r.m1 && (
                    <span className="text-[8.5px] font-bold text-blue-600 bg-blue-100 border border-blue-200 px-1 rounded">
                      {"tag" in r ? r.tag : "M1"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

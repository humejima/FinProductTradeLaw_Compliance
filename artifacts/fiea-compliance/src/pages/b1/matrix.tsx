import { useState } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CheckCircle2, Circle, LayoutGrid, ArrowRight, Share2 } from "lucide-react";

// ── B1専用要件 ─────────────────────────────────────────────────────────────────
const B1_REQUIREMENTS = [
  { reqId: "Req-B1-01", short: "法人顧客適合性評価（Iルール中間分類）",       article: "第40条",       articleColor: "border-blue-300 bg-blue-50 text-blue-800",         ruleIds: ["I-B1-07", "I-B1-08", "I-B1-09", "V-B1-16", "V-B1-JUDGE-01", "V-B1-JUDGE-02", "V-B1-JUDGE-03"], scope: "b1" },
  { reqId: "Req-B1-02", short: "デリバ経験×リスクグレード整合性",             article: "第40条",       articleColor: "border-blue-300 bg-blue-50 text-blue-800",         ruleIds: ["V-B1-16", "V-B1-OPT-03"], scope: "b1" },
  { reqId: "Req-B1-03", short: "勧誘受託意思確認・不招請・再勧誘管理",         article: "第38条の2",    articleColor: "border-orange-300 bg-orange-50 text-orange-800",   ruleIds: ["I-B1-07", "V-B1-11", "V-B1-12"], scope: "b1" },
  { reqId: "Req-B1-04", short: "断定的判断提供禁止",                           article: "第38条第2号",  articleColor: "border-red-300 bg-red-50 text-red-800",           ruleIds: ["V-B1-13"], scope: "b1" },
  { reqId: "Req-B1-05", short: "損失補填禁止",                                 article: "第39条",       articleColor: "border-red-300 bg-red-50 text-red-800",           ruleIds: ["V-B1-15"], scope: "b1" },
  { reqId: "Req-B1-06", short: "通貨OPT追加説明義務・書面管理",                article: "第40条の2+37条の3", articleColor: "border-violet-300 bg-violet-50 text-violet-800", ruleIds: ["V-B1-14", "V-B1-08B", "V-B1-OPT-01", "V-B1-OPT-02"], scope: "b1" },
  { reqId: "Req-B1-07", short: "特定投資家適用除外管理",                       article: "第45条",       articleColor: "border-emerald-300 bg-emerald-50 text-emerald-800", ruleIds: ["I-B1-09", "V-B1-JUDGE-01"], scope: "b1" },
];

// ── M1共通要件（B1適用）─────────────────────────────────────────────────────────
const M1_REQUIREMENTS = [
  { reqId: "Req-M1-01", short: "基本的適合性確認（個人・法人共通）",   article: "第40条",       articleColor: "border-blue-400 bg-blue-100 text-blue-900",       ruleIds: ["I-M1-01", "I-M1-02", "I-M1-03", "I-M1-05", "I-M1-06", "V-M1-01", "V-M1-02", "V-M1-05"], scope: "m1" },
  { reqId: "Req-M1-08", short: "書面交付義務（共通）",                  article: "第37条の3",   articleColor: "border-amber-400 bg-amber-100 text-amber-900",     ruleIds: ["V-M1-08"], scope: "m1" },
  { reqId: "Req-M1-09", short: "説明義務（共通）",                      article: "第40条の2",   articleColor: "border-violet-400 bg-violet-100 text-violet-900",  ruleIds: ["V-M1-09"], scope: "m1" },
];

// ── 全ルール（I/V） ────────────────────────────────────────────────────────────
const ALL_RULES = [
  // M1共通 I-Rules（継承）
  { ruleId: "I-M1-01",      short: "ElderlyAccountHolder",          type: "I", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "m1" },
  { ruleId: "I-M1-02",      short: "LowAssetAccountHolder",         type: "I", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "m1" },
  { ruleId: "I-M1-03",      short: "LowDerivativeExpAccountHolder", type: "I", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "m1" },
  { ruleId: "I-M1-05",      short: "HighRiskInstrument",            type: "I", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "m1" },
  { ruleId: "I-M1-06",      short: "UltraHighRiskInstrument",       type: "I", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "m1" },
  // B1専用 I-Rules
  { ruleId: "I-B1-07",      short: "SolicitationConsentMissing",    type: "I", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "I-B1-08",      short: "CorporateHedgeExemptCandidate", type: "I", severity: "Low",      severityCls: "bg-slate-100 text-slate-500 border-slate-200",    scope: "b1" },
  { ruleId: "I-B1-09",      short: "ProfessionalInvestorExempt",    type: "I", severity: "Low",      severityCls: "bg-slate-100 text-slate-500 border-slate-200",    scope: "b1" },
  // M1共通 V-Rules（継承・修正）
  { ruleId: "V-M1-01",      short: "経験不整合（INH）",              type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "m1" },
  { ruleId: "V-M1-02",      short: "高リスク×低資産（INH）",         type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "m1" },
  { ruleId: "V-M1-05",      short: "複合最重大（INH）",              type: "V", severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-200",           scope: "m1" },
  { ruleId: "V-M1-08",      short: "書面未交付（MOD）",              type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "m1" },
  { ruleId: "V-M1-09",      short: "説明不足（MOD）",               type: "V", severity: "Medium",   severityCls: "bg-amber-100 text-amber-700 border-amber-200",    scope: "m1" },
  // B1専用 V-Rules
  { ruleId: "V-B1-08B",     short: "書面有効期限切れ",               type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "V-B1-11",      short: "再勧誘禁止違反",                 type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "V-B1-12",      short: "不招請勧誘",                     type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "V-B1-13",      short: "断定的判断提供",                 type: "V", severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-200",           scope: "b1" },
  { ruleId: "V-B1-14",      short: "通貨OPT非線形損益未説明",         type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "V-B1-15",      short: "損失補填禁止違反",               type: "V", severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-200",           scope: "b1" },
  { ruleId: "V-B1-16",      short: "デリバ無経験×高リスクOTC",       type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "V-B1-OPT-01",  short: "バリア条件未説明",               type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "V-B1-OPT-02",  short: "プレミアム未説明",               type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "V-B1-OPT-03",  short: "実需なし通貨OPT",               type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
  { ruleId: "V-B1-JUDGE-01", short: "最終判定：適合",                type: "V", severity: "Low",      severityCls: "bg-green-100 text-green-700 border-green-200",    scope: "b1" },
  { ruleId: "V-B1-JUDGE-02", short: "最終判定：条件付き適合",        type: "V", severity: "Medium",   severityCls: "bg-amber-100 text-amber-700 border-amber-200",    scope: "b1" },
  { ruleId: "V-B1-JUDGE-03", short: "最終判定：不適合",              type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200", scope: "b1" },
];

type ScopeFilter = "all" | "b1" | "m1";

function ScopeFilter({ cur, set, m1c, b1c }: { cur: ScopeFilter; set: (v: ScopeFilter) => void; m1c: number; b1c: number }) {
  return (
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
}

export default function B1Matrix() {
  const [reqScope, setReqScope]   = useState<ScopeFilter>("all");
  const [iScope,   setIScope]     = useState<ScopeFilter>("all");
  const [vScope,   setVScope]     = useState<ScopeFilter>("all");

  const displayedReqs  = reqScope === "all" ? [...M1_REQUIREMENTS, ...B1_REQUIREMENTS]
                       : reqScope === "m1"  ? M1_REQUIREMENTS : B1_REQUIREMENTS;
  const allIRules      = ALL_RULES.filter((r) => r.type === "I");
  const allVRules      = ALL_RULES.filter((r) => r.type === "V");
  const m1IRules       = allIRules.filter((r) => r.scope === "m1");
  const b1IRules       = allIRules.filter((r) => r.scope === "b1");
  const m1VRules       = allVRules.filter((r) => r.scope === "m1");
  const b1VRules       = allVRules.filter((r) => r.scope === "b1");

  const displayedI = iScope === "all" ? allIRules : iScope === "m1" ? m1IRules : b1IRules;
  const displayedV = vScope === "all" ? allVRules : vScope === "m1" ? m1VRules : b1VRules;

  const totalLinks = displayedReqs.reduce((s, r) => {
    const matched = [...displayedI, ...displayedV].filter((rule) => r.ruleIds.includes(rule.ruleId));
    return s + matched.length;
  }, 0);

  return (
    <div className="max-w-full mx-auto space-y-5 px-1">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <LayoutGrid className="w-5 h-5 text-amber-600" />
          <h1 className="text-lg font-bold text-slate-800">要件×ルール マトリクス（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 法令要件（Req-B1 + Req-M1共通）× SWRLルール（I/V-Rules）対応マトリクス
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "法令要件数（全）",   value: M1_REQUIREMENTS.length + B1_REQUIREMENTS.length, color: "text-violet-700", bg: "bg-violet-50 border-violet-100" },
          { label: "I-Rules（全）",      value: allIRules.length,                                 color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-100" },
          { label: "V-Rules（全）",      value: allVRules.length,                                 color: "text-amber-700",  bg: "bg-amber-50 border-amber-100"   },
          { label: "要件×ルール対応",    value: totalLinks,                                       color: "text-slate-700",  bg: "bg-slate-50 border-slate-200"   },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* M1共通バナー */}
      <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-[11px] text-blue-700">
        <Share2 className="w-3.5 h-3.5 flex-shrink-0" />
        <span><span className="font-bold">青色ヘッダー・青背景</span>の行/列はM1モジュールから継承・修正されたルールです。B1専用ルールは通常色で表示されます。</span>
      </div>

      {/* I-Rulesマトリクス */}
      <Card>
        <CardHeader className="pb-2 bg-indigo-50 border-b border-indigo-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-indigo-700 uppercase tracking-wide">法令要件 × I-Rules（中間推論）マトリクス</div>
              <div className="text-[10px] text-indigo-500 mt-0.5">● = 直接対応　○ = 間接関与</div>
            </div>
            <div className="flex gap-2">
              <div className="text-[9px] text-slate-500">要件:</div>
              <ScopeFilter cur={reqScope} set={setReqScope} m1c={M1_REQUIREMENTS.length} b1c={B1_REQUIREMENTS.length} />
              <div className="text-[9px] text-slate-500 ml-1">I-Rules:</div>
              <ScopeFilter cur={iScope} set={setIScope} m1c={m1IRules.length} b1c={b1IRules.length} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="bg-indigo-50 border-b border-indigo-100">
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600 min-w-[240px] border-r border-indigo-100">法令要件</th>
                {displayedI.map((r) => (
                  <th key={r.ruleId} className={cn("px-2 py-2.5 text-center min-w-[76px]", r.scope === "m1" && "bg-blue-50")}>
                    <div className={cn("text-[9px] font-mono font-bold", r.scope === "m1" ? "text-blue-700" : "text-indigo-700")}>
                      {r.scope === "m1" && <Share2 className="w-2.5 h-2.5 inline mr-0.5" />}{r.ruleId}
                    </div>
                    <div className={cn("text-[8px] font-semibold px-1 py-0.5 rounded border mx-auto mt-0.5 w-fit", r.severityCls)}>{r.severity}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayedReqs.map((req, ri) => (
                <tr key={req.reqId} className={cn(
                  "border-b border-slate-50 hover:bg-slate-50",
                  req.scope === "m1" ? "bg-blue-50/40" : ri % 2 === 0 ? "bg-white" : "bg-slate-50/30"
                )}>
                  <td className="px-4 py-2.5 border-r border-slate-100">
                    <div className="flex items-center gap-1.5">
                      {req.scope === "m1" && <Share2 className="w-3 h-3 text-blue-500 flex-shrink-0" />}
                      <span className={cn("text-[9px] font-bold font-mono px-1.5 py-0.5 rounded border", req.articleColor)}>{req.article}</span>
                      <span className="text-[10.5px] font-mono text-violet-700">{req.reqId}</span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{req.short}</div>
                  </td>
                  {displayedI.map((r) => {
                    const matched = req.ruleIds.includes(r.ruleId);
                    return (
                      <td key={r.ruleId} className={cn("text-center py-2.5", r.scope === "m1" && "bg-blue-50/30")}>
                        {matched
                          ? <CheckCircle2 className={cn("w-4 h-4 mx-auto", r.scope === "m1" ? "text-blue-500" : "text-indigo-500")} />
                          : <Circle className="w-3 h-3 text-slate-200 mx-auto" />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* V-Rulesマトリクス */}
      <Card>
        <CardHeader className="pb-2 bg-amber-50 border-b border-amber-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wide">法令要件 × V-Rules（違反検知）マトリクス</div>
              <div className="text-[10px] text-amber-500 mt-0.5">● = 直接対応　空白 = 非対応</div>
            </div>
            <div className="flex gap-2">
              <div className="text-[9px] text-slate-500">V-Rules:</div>
              <ScopeFilter cur={vScope} set={setVScope} m1c={m1VRules.length} b1c={b1VRules.length} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="bg-amber-50 border-b border-amber-100">
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600 min-w-[240px] border-r border-amber-100 sticky left-0 bg-amber-50">法令要件</th>
                {displayedV.map((r) => (
                  <th key={r.ruleId} className={cn("px-1.5 py-2.5 text-center min-w-[68px]", r.scope === "m1" && "bg-blue-50")}>
                    <div className={cn("text-[8.5px] font-mono font-bold", r.scope === "m1" ? "text-blue-700" : r.severity === "Critical" ? "text-red-700" : "text-amber-700")}>
                      {r.scope === "m1" && <Share2 className="w-2 h-2 inline mr-0.5" />}{r.ruleId}
                    </div>
                    <div className={cn("text-[8px] font-semibold px-1 py-0.5 rounded border mx-auto mt-0.5 w-fit", r.severityCls)}>{r.severity}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayedReqs.map((req, ri) => (
                <tr key={req.reqId} className={cn(
                  "border-b border-slate-50 hover:bg-slate-50",
                  req.scope === "m1" ? "bg-blue-50/40" : ri % 2 === 0 ? "bg-white" : "bg-slate-50/30"
                )}>
                  <td className="px-4 py-2.5 border-r border-slate-100 sticky left-0 bg-inherit">
                    <div className="flex items-center gap-1.5">
                      {req.scope === "m1" && <Share2 className="w-3 h-3 text-blue-500 flex-shrink-0" />}
                      <span className={cn("text-[9px] font-bold font-mono px-1.5 py-0.5 rounded border", req.articleColor)}>{req.article}</span>
                      <span className="text-[10px] font-mono text-violet-700">{req.reqId}</span>
                    </div>
                    <div className="text-[10.5px] text-slate-600 mt-0.5">{req.short}</div>
                  </td>
                  {displayedV.map((r) => {
                    const matched = req.ruleIds.includes(r.ruleId);
                    return (
                      <td key={r.ruleId} className={cn("text-center py-2.5", r.scope === "m1" && "bg-blue-50/20")}>
                        {matched ? (
                          <span className={cn(
                            "w-5 h-5 rounded-full flex items-center justify-center mx-auto text-white text-[9px] font-bold",
                            r.scope === "m1" ? "bg-blue-500" : r.severity === "Critical" ? "bg-red-500" : "bg-amber-400"
                          )}>●</span>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* ルール凡例 */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">SWRLルール一覧（B1+M1共通 全{ALL_RULES.length}件）</div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <Share2 className="w-3 h-3 text-blue-500" /> = M1共通
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {ALL_RULES.map((r) => (
              <div key={r.ruleId} className={cn(
                "flex items-center justify-between px-3 py-2 rounded-lg border text-[11px]",
                r.scope === "m1"
                  ? r.type === "I" ? "border-blue-200 bg-blue-50" : "border-blue-200 bg-blue-50"
                  : r.type === "I" ? "border-indigo-100 bg-indigo-50" : "border-amber-100 bg-amber-50"
              )}>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-[9px] font-semibold px-1.5 py-0.5 rounded",
                    r.scope === "m1" ? "bg-blue-200 text-blue-800" : r.type === "I" ? "bg-indigo-200 text-indigo-800" : "bg-amber-200 text-amber-800"
                  )}>{r.type}</span>
                  {r.scope === "m1" && <Share2 className="w-3 h-3 text-blue-500 flex-shrink-0" />}
                  <span className={cn("font-mono font-bold", r.scope === "m1" ? "text-blue-700" : r.type === "I" ? "text-indigo-700" : "text-amber-700")}>{r.ruleId}</span>
                  <span className="text-slate-600">{r.short}</span>
                </div>
                <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", r.severityCls)}>{r.severity}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-3">
            <Link href="/b1/rules">
              <span className="text-[11px] text-violet-600 hover:underline cursor-pointer flex items-center gap-1">
                SWRLルール（I/V）一覧 <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
            <span className="text-slate-300">|</span>
            <Link href="/b1/pipeline">
              <span className="text-[11px] text-blue-600 hover:underline cursor-pointer flex items-center gap-1">
                パイプライン構造図 <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

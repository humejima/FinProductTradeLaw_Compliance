import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CheckCircle2, Circle, LayoutGrid, ArrowRight } from "lucide-react";

const REQUIREMENTS = [
  { reqId: "Req-B1-01", short: "法人顧客適合性評価（Iルール中間分類）",       article: "第40条",       articleColor: "border-blue-300 bg-blue-50 text-blue-800",     ruleIds: ["I-B1-07", "I-B1-08", "I-B1-09", "V-B1-16", "V-B1-JUDGE-01", "V-B1-JUDGE-02", "V-B1-JUDGE-03"] },
  { reqId: "Req-B1-02", short: "デリバ経験×リスクグレード整合性",             article: "第40条",       articleColor: "border-blue-300 bg-blue-50 text-blue-800",     ruleIds: ["V-B1-16", "V-B1-OPT-03"] },
  { reqId: "Req-B1-03", short: "勧誘受託意思確認・不招請・再勧誘管理",         article: "第38条の2",    articleColor: "border-orange-300 bg-orange-50 text-orange-800", ruleIds: ["I-B1-07", "V-B1-11", "V-B1-12"] },
  { reqId: "Req-B1-04", short: "断定的判断提供禁止",                           article: "第38条第2号",  articleColor: "border-red-300 bg-red-50 text-red-800",         ruleIds: ["V-B1-13"] },
  { reqId: "Req-B1-05", short: "損失補填禁止",                                 article: "第39条",       articleColor: "border-red-300 bg-red-50 text-red-800",         ruleIds: ["V-B1-15"] },
  { reqId: "Req-B1-06", short: "通貨OPT追加説明義務・書面管理",                article: "第40条の2+37条の3", articleColor: "border-violet-300 bg-violet-50 text-violet-800", ruleIds: ["V-B1-14", "V-B1-08B", "V-B1-OPT-01", "V-B1-OPT-02"] },
  { reqId: "Req-B1-07", short: "特定投資家適用除外管理",                       article: "第45条",       articleColor: "border-emerald-300 bg-emerald-50 text-emerald-800", ruleIds: ["I-B1-09", "V-B1-JUDGE-01"] },
];

const ALL_RULES = [
  { ruleId: "I-B1-07",      short: "SolicitationConsentMissing",      type: "I", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "I-B1-08",      short: "CorporateHedgeExemptCandidate",   type: "I", severity: "Low",      severityCls: "bg-slate-100 text-slate-500 border-slate-200"   },
  { ruleId: "I-B1-09",      short: "ProfessionalInvestorExempt",      type: "I", severity: "Low",      severityCls: "bg-slate-100 text-slate-500 border-slate-200"   },
  { ruleId: "V-B1-08B",     short: "書面有効期限切れ",                 type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-B1-11",      short: "再勧誘禁止違反",                   type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-B1-12",      short: "不招請勧誘",                       type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-B1-13",      short: "断定的判断提供",                   type: "V", severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-200"          },
  { ruleId: "V-B1-14",      short: "通貨OPT非線形損益未説明",           type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-B1-15",      short: "損失補填禁止違反",                  type: "V", severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-200"          },
  { ruleId: "V-B1-16",      short: "デリバ無経験×高リスクOTC",          type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-B1-OPT-01",  short: "バリア条件未説明",                  type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-B1-OPT-02",  short: "プレミアム未説明",                  type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-B1-OPT-03",  short: "実需なし通貨OPT",                   type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-B1-JUDGE-01", short: "最終判定：適合",                   type: "V", severity: "Low",      severityCls: "bg-green-100 text-green-700 border-green-200"   },
  { ruleId: "V-B1-JUDGE-02", short: "最終判定：条件付き適合",           type: "V", severity: "Medium",   severityCls: "bg-amber-100 text-amber-700 border-amber-200"   },
  { ruleId: "V-B1-JUDGE-03", short: "最終判定：不適合",                 type: "V", severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
];

export default function B1Matrix() {
  const iRules  = ALL_RULES.filter((r) => r.type === "I");
  const vRules  = ALL_RULES.filter((r) => r.type === "V");
  const totalLinks = REQUIREMENTS.reduce((s, r) => s + r.ruleIds.length, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <LayoutGrid className="w-5 h-5 text-amber-600" />
          <h1 className="text-lg font-bold text-slate-800">要件×ルール マトリクス（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 法令要件（Req-B1）× SWRLルール（I/V-Rules）対応マトリクス
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "法令要件数",     value: REQUIREMENTS.length,  color: "text-violet-700", bg: "bg-violet-50 border-violet-100" },
          { label: "I-Rules",        value: iRules.length,         color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-100" },
          { label: "V-Rules",        value: vRules.length,         color: "text-amber-700",  bg: "bg-amber-50 border-amber-100"   },
          { label: "要件×ルール対応", value: totalLinks,           color: "text-slate-700",  bg: "bg-slate-50 border-slate-200"   },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* I-Rulesマトリクス */}
      <Card>
        <CardHeader className="pb-2 bg-indigo-50 border-b border-indigo-100">
          <div className="text-[11px] font-bold text-indigo-700 uppercase tracking-wide">法令要件 × I-Rules（中間推論）マトリクス</div>
          <div className="text-[10px] text-indigo-500 mt-0.5">● = 直接対応　○ = 間接関与</div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="bg-indigo-50 border-b border-indigo-100">
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600 min-w-[280px] border-r border-indigo-100">法令要件</th>
                {iRules.map((r) => (
                  <th key={r.ruleId} className="px-3 py-2.5 text-center min-w-[80px]">
                    <div className="text-[9px] font-mono font-bold text-indigo-700">{r.ruleId}</div>
                    <div className={cn("text-[8px] font-semibold px-1 py-0.5 rounded border mx-auto mt-0.5 w-fit", r.severityCls)}>{r.severity}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REQUIREMENTS.map((req, ri) => (
                <tr key={req.reqId} className={cn("border-b border-slate-50 hover:bg-slate-50", ri % 2 === 0 ? "bg-white" : "bg-slate-50/30")}>
                  <td className="px-4 py-2.5 border-r border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className={cn("text-[9px] font-bold font-mono px-1.5 py-0.5 rounded border", req.articleColor)}>{req.article}</span>
                      <span className="text-[10.5px] font-mono text-violet-700">{req.reqId}</span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{req.short}</div>
                  </td>
                  {iRules.map((r) => {
                    const matched = req.ruleIds.includes(r.ruleId);
                    return (
                      <td key={r.ruleId} className="text-center py-2.5">
                        {matched
                          ? <CheckCircle2 className="w-4 h-4 text-indigo-500 mx-auto" />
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
          <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wide">法令要件 × V-Rules（違反検知）マトリクス</div>
          <div className="text-[10px] text-amber-500 mt-0.5">● = 直接対応　空白 = 非対応</div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="bg-amber-50 border-b border-amber-100">
                <th className="text-left px-4 py-2.5 font-semibold text-slate-600 min-w-[280px] border-r border-amber-100 sticky left-0 bg-amber-50">法令要件</th>
                {vRules.map((r) => (
                  <th key={r.ruleId} className="px-2 py-2.5 text-center min-w-[72px]">
                    <div className={cn("text-[8.5px] font-mono font-bold", r.severity === "Critical" ? "text-red-700" : "text-amber-700")}>{r.ruleId}</div>
                    <div className={cn("text-[8px] font-semibold px-1 py-0.5 rounded border mx-auto mt-0.5 w-fit", r.severityCls)}>{r.severity}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REQUIREMENTS.map((req, ri) => (
                <tr key={req.reqId} className={cn("border-b border-slate-50 hover:bg-slate-50", ri % 2 === 0 ? "bg-white" : "bg-slate-50/30")}>
                  <td className="px-4 py-2.5 border-r border-slate-100 sticky left-0 bg-inherit">
                    <div className="flex items-center gap-2">
                      <span className={cn("text-[9px] font-bold font-mono px-1.5 py-0.5 rounded border", req.articleColor)}>{req.article}</span>
                      <span className="text-[10px] font-mono text-violet-700">{req.reqId}</span>
                    </div>
                    <div className="text-[10.5px] text-slate-600 mt-0.5">{req.short}</div>
                  </td>
                  {vRules.map((r) => {
                    const matched = req.ruleIds.includes(r.ruleId);
                    return (
                      <td key={r.ruleId} className="text-center py-2.5">
                        {matched ? (
                          <span className={cn(
                            "w-5 h-5 rounded-full flex items-center justify-center mx-auto text-white text-[9px] font-bold",
                            r.severity === "Critical" ? "bg-red-500" : "bg-amber-400"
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
          <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">SWRLルール一覧（B1 全{ALL_RULES.length}件）</div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {ALL_RULES.map((r) => (
              <div key={r.ruleId} className={cn("flex items-center justify-between px-3 py-2 rounded-lg border text-[11px]", r.type === "I" ? "border-indigo-100 bg-indigo-50" : "border-amber-100 bg-amber-50")}>
                <div className="flex items-center gap-2">
                  <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded", r.type === "I" ? "bg-indigo-200 text-indigo-800" : "bg-amber-200 text-amber-800")}>{r.type}</span>
                  <span className={cn("font-mono font-bold", r.type === "I" ? "text-indigo-700" : "text-amber-700")}>{r.ruleId}</span>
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

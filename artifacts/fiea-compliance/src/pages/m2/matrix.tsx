import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CheckCircle2, Circle, LayoutGrid, ChevronRight, AlertTriangle } from "lucide-react";

// ── Static M2 data ────────────────────────────────────────────────────────────

const REQUIREMENTS = [
  { reqId: "Req-M2-01", short: "説明記録の作成・保存",          article: "第40条の2",    articleColor: "border-violet-300 bg-violet-50 text-violet-800", ruleIds: ["V-M2-01"] },
  { reqId: "Req-M2-02", short: "契約締結前書面の交付",          article: "第37条の3",    articleColor: "border-blue-300 bg-blue-50 text-blue-800",        ruleIds: ["V-M2-01"] },
  { reqId: "Req-M2-03", short: "知識レベルに応じた適切な説明",  article: "第40条の2",    articleColor: "border-violet-300 bg-violet-50 text-violet-800", ruleIds: ["V-M2-02"] },
  { reqId: "Req-M2-04", short: "高齢顧客理解度確認",            article: "内閣府令117条", articleColor: "border-amber-300 bg-amber-50 text-amber-800",    ruleIds: ["V-M2-04"] },
  { reqId: "Req-M2-05", short: "家族同席推奨",                  article: "内閣府令117条", articleColor: "border-amber-300 bg-amber-50 text-amber-800",    ruleIds: ["V-M2-03"] },
];

const V_RULES = [
  { ruleId: "V-M2-01", short: "説明記録なし→ExplanationDeficiency",       severity: "High",   status: "確定済",   severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-M2-02", short: "低知識×複雑商品→Enhanced説明必要",           severity: "Medium", status: "確定済",   severityCls: "bg-amber-100 text-amber-700 border-amber-200" },
  { ruleId: "V-M2-03", short: "高齢者×家族同席なし→FamilyPresence",        severity: "Low",    status: "ドラフト", severityCls: "bg-slate-100 text-slate-600 border-slate-200" },
  { ruleId: "V-M2-04", short: "高齢顧客×複雑商品×理解度確認未実施→Check", severity: "High",   status: "確定済",   severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
];

// ── Coverage stats ─────────────────────────────────────────────────────────────

function computeStats() {
  const cells = REQUIREMENTS.length * V_RULES.length;
  let filled = 0;
  let reqCoverage = 0;
  const usedRules = new Set<string>();
  for (const req of REQUIREMENTS) {
    const linked = req.ruleIds.filter((r) => V_RULES.some((v) => v.ruleId === r));
    filled += linked.length;
    if (linked.length > 0) reqCoverage++;
    linked.forEach((r) => usedRules.add(r));
  }
  return { cells, filled, reqCoverage, ruleCoverage: usedRules.size };
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function M2Matrix() {
  const stats = computeStats();

  return (
    <div className="space-y-5 max-w-[1200px]">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-2">
            <Link href="/m2/requirements"><span className="hover:text-blue-600 cursor-pointer">要件マッピング</span></Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/m2/pipeline"><span className="hover:text-blue-600 cursor-pointer">パイプライン構造図</span></Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-600 font-semibold">マトリクス</span>
          </div>
          <div className="flex items-center gap-2.5">
            <LayoutGrid className="w-5 h-5 text-slate-600" />
            <h1 className="text-xl font-bold text-foreground">法令要件 × SWRLルール 対応マトリクス（M2）</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Req-M2-01〜05（縦軸）× V-M2-01/V-M2-02/V-M2-03/V-M2-04（横軸）の対応関係を可視化
          </p>
        </div>
        <Link href="/m2/pipeline" className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 border border-indigo-200 bg-indigo-50 rounded-full px-3 py-1.5 whitespace-nowrap flex-shrink-0">
          <ChevronRight className="w-3 h-3" /> パイプライン構造図
        </Link>
      </div>

      {/* Coverage stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "対応関係セル数",   value: stats.filled,      sub: `/ ${stats.cells} セル`,              color: "text-blue-700",   bg: "bg-blue-50 border-blue-200" },
          { label: "カバー率",         value: `${Math.round((stats.filled / Math.max(stats.cells, 1)) * 100)}%`, sub: "マトリクス全体", color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-200" },
          { label: "ルール対応要件数", value: stats.reqCoverage, sub: `/ ${REQUIREMENTS.length} 要件`,       color: "text-violet-700", bg: "bg-violet-50 border-violet-200" },
          { label: "使用ルール数",     value: stats.ruleCoverage,sub: `/ ${V_RULES.length} ルール`,          color: "text-amber-700",  bg: "bg-amber-50 border-amber-200" },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.bg)}>
            <CardContent className="p-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">{s.label}</span>
              <div className="text-right">
                <div className={cn("text-2xl font-bold", s.color)}>{s.value}</div>
                <div className="text-[10px] text-slate-400">{s.sub}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded bg-red-100 border border-red-300 flex items-center justify-center">
            <CheckCircle2 className="w-3 h-3 text-red-500" />
          </div>
          <span>V-Rule（違反検知）対応あり</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded bg-slate-100 border border-slate-200 flex items-center justify-center">
            <Circle className="w-3 h-3 text-slate-300" />
          </div>
          <span>対応なし</span>
        </div>
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <span>V-M2-03はドラフト（未確定）</span>
        </div>
      </div>

      {/* Matrix table */}
      <Card className="bg-white border-border shadow-sm overflow-hidden">
        <CardHeader className="px-4 py-2.5 border-b border-border bg-slate-50 flex-row items-center gap-2">
          <LayoutGrid className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-xs font-semibold text-slate-700">
            法令要件（{REQUIREMENTS.length}件）× V-Rules（{V_RULES.length}件）
          </span>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full border-collapse text-xs" style={{ minWidth: "620px" }}>
            <thead>
              {/* Group header */}
              <tr className="bg-slate-800">
                <th className="sticky left-0 z-10 bg-slate-800 border-r border-slate-600 px-3 py-2 text-left text-[10px] text-slate-400 font-semibold min-w-[240px]" rowSpan={2}>
                  法令要件
                </th>
                <th colSpan={V_RULES.length} className="px-3 py-1.5 text-center text-[10px] font-bold tracking-wider text-red-300 bg-red-950">
                  V-Rules — 違反検知ルール（{V_RULES.length}件）
                </th>
              </tr>
              {/* Rule column headers */}
              <tr className="bg-slate-700">
                {V_RULES.map((rule) => (
                  <th
                    key={rule.ruleId}
                    className="px-2 py-2 text-center font-semibold border-r border-slate-600/50 text-red-200 bg-red-950/60"
                    style={{ minWidth: "120px" }}
                  >
                    <div className="font-mono text-[11px] font-bold">{rule.ruleId}</div>
                    <div className="text-[8px] font-normal mt-0.5 opacity-70 leading-tight max-w-[110px] mx-auto">
                      {rule.short}
                    </div>
                    <div className="mt-1">
                      <span className={cn("text-[8px] font-semibold px-1.5 py-0.5 rounded-full border", rule.severityCls)}>
                        {rule.status}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REQUIREMENTS.map((req, reqIdx) => {
                const isEven = reqIdx % 2 === 0;
                const linkedCount = req.ruleIds.filter((r) => V_RULES.some((v) => v.ruleId === r)).length;

                return (
                  <tr key={req.reqId} className={cn("group border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors", isEven ? "bg-white" : "bg-slate-50/50")}>
                    {/* Row label */}
                    <td className="sticky left-0 z-10 border-r border-slate-200 px-3 py-2.5 bg-inherit">
                      <Link href="/m2/requirements">
                        <div className="flex items-start gap-2 cursor-pointer group/link">
                          <div className="flex-shrink-0">
                            <Badge className={cn("text-[9px] font-mono font-bold px-1.5 py-0.5 border", req.articleColor)}>
                              {req.reqId}
                            </Badge>
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-700 group-hover/link:text-blue-600 leading-tight">
                              {req.short}
                            </div>
                            <div className="text-[9px] text-slate-400 mt-0.5 flex items-center gap-1">
                              <span>{req.article}</span>
                              <span className="text-slate-300">·</span>
                              <span className="text-red-500 font-medium">{linkedCount} V-Rule</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </td>

                    {/* Cells */}
                    {V_RULES.map((rule) => {
                      const linked = req.ruleIds.includes(rule.ruleId);
                      const isDraft = rule.status === "ドラフト";
                      return (
                        <td
                          key={rule.ruleId}
                          className={cn(
                            "px-2 py-2 text-center align-middle border-r border-slate-100",
                            linked ? (isDraft ? "bg-amber-50" : "bg-red-50") : "",
                          )}
                        >
                          {linked ? (
                            <Link href="/m2/rules">
                              <div className="inline-flex flex-col items-center gap-0.5 cursor-pointer group/cell">
                                {isDraft
                                  ? <AlertTriangle className="w-4 h-4 text-amber-400 group-hover/cell:scale-125 transition-transform" />
                                  : <CheckCircle2 className="w-4 h-4 text-red-400 group-hover/cell:scale-125 transition-transform" />
                                }
                                <span className={cn("text-[8px] font-mono font-bold", isDraft ? "text-amber-600" : "text-red-500")}>
                                  {rule.ruleId}
                                </span>
                              </div>
                            </Link>
                          ) : (
                            <Circle className="w-3 h-3 text-slate-200 mx-auto" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}

              {/* Column totals */}
              <tr className="bg-slate-100 border-t-2 border-slate-200">
                <td className="sticky left-0 z-10 bg-slate-100 border-r border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  関連要件数
                </td>
                {V_RULES.map((rule) => {
                  const count = REQUIREMENTS.filter((r) => r.ruleIds.includes(rule.ruleId)).length;
                  return (
                    <td key={rule.ruleId} className="px-2 py-2 text-center border-r border-slate-200">
                      {count > 0 ? (
                        <span className="inline-flex items-center justify-center text-[10px] font-bold rounded-full w-5 h-5 mx-auto bg-red-100 text-red-600">
                          {count}
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[10px]">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Per-requirement detail strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {REQUIREMENTS.map((req) => (
          <Card key={req.reqId} className="bg-white border-border shadow-sm">
            <CardContent className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <Link href="/m2/requirements">
                  <Badge className={cn("text-[9px] font-mono font-bold px-2 py-0.5 border cursor-pointer", req.articleColor)}>
                    {req.reqId}
                  </Badge>
                </Link>
                <span className="text-[10px] text-slate-400">{req.article}</span>
              </div>
              <p className="text-xs font-medium text-slate-700">{req.short}</p>
              <div className="flex flex-wrap gap-1">
                {req.ruleIds.map((ruleId) => {
                  const rule = V_RULES.find((v) => v.ruleId === ruleId);
                  const isDraft = rule?.status === "ドラフト";
                  return (
                    <Link key={ruleId} href="/m2/rules">
                      <span className={cn(
                        "inline-flex items-center gap-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border cursor-pointer hover:opacity-80 transition-opacity",
                        isDraft
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-red-50 text-red-600 border-red-200",
                      )}>
                        {isDraft && <AlertTriangle className="w-2.5 h-2.5" />}
                        {ruleId}
                      </span>
                    </Link>
                  );
                })}
                {req.ruleIds.length === 0 && (
                  <span className="text-[10px] text-slate-400">対応ルールなし</span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

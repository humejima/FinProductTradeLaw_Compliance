import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CheckCircle2, Circle, LayoutGrid, ChevronRight } from "lucide-react";

// ── 静的データ（seed-data.ts と同期） ─────────────────────────────────────────

const REQUIREMENTS = [
  {
    reqId: "Req-M2-01",
    short: "書面交付義務（取引開始前・契約前・契約締結時）",
    article: "第37条の3",
    articleColor: "border-blue-300 bg-blue-50 text-blue-800",
    ruleIds: ["V-M2-01", "V-M2-02", "V-M2-03", "V-M2-04", "V-M2-09", "V-M2-10", "V-M2-12"],
  },
  {
    reqId: "Req-M2-02",
    short: "実質的説明義務（説明水準の充足）",
    article: "第37条の3第2項",
    articleColor: "border-indigo-300 bg-indigo-50 text-indigo-800",
    ruleIds: ["V-M2-05", "V-M2-06", "V-M2-07", "V-M2-08"],
  },
  {
    reqId: "Req-M2-03",
    short: "特定投資家の説明義務適用除外管理",
    article: "第45条",
    articleColor: "border-emerald-300 bg-emerald-50 text-emerald-800",
    ruleIds: ["V-M2-11"],
  },
  {
    reqId: "Req-M2-04",
    short: "高齢顧客・低知識顧客の強化説明プロセス管理",
    article: "内閣府令117条",
    articleColor: "border-amber-300 bg-amber-50 text-amber-800",
    ruleIds: ["V-M2-06", "V-M2-07", "V-M2-08"],
  },
  {
    reqId: "Req-M2-05",
    short: "特定投資家の照会回答体制整備確認",
    article: "第45条ただし書",
    articleColor: "border-teal-300 bg-teal-50 text-teal-800",
    ruleIds: ["V-M2-11"],
  },
];

const V_RULES = [
  { ruleId: "V-M2-01", short: "取引開始前書面の未交付",           severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-M2-02", short: "契約前書面の未提供・期限切れ",      severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-300" },
  { ruleId: "V-M2-03", short: "契約前書面の必須記載項目欠如",      severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-300" },
  { ruleId: "V-M2-04", short: "電子交付の手続要件違反",            severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-M2-05", short: "実質的説明義務違反",                severity: "Critical", severityCls: "bg-red-100 text-red-700 border-red-300" },
  { ruleId: "V-M2-06", short: "強化説明不足（低知識×複雑商品）",   severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-M2-07", short: "高齢者向け強化説明の未実施・不足",  severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-M2-08", short: "確認書の未取得",                    severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-M2-09", short: "契約締結時書面の未交付",            severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-M2-10", short: "契約締結時書面の遅延交付",          severity: "Medium",   severityCls: "bg-amber-100 text-amber-700 border-amber-200" },
  { ruleId: "V-M2-11", short: "特定投資家除外要件の未充足",        severity: "High",     severityCls: "bg-orange-100 text-orange-700 border-orange-200" },
  { ruleId: "V-M2-12", short: "電子交付の形式要件違反",            severity: "Medium",   severityCls: "bg-amber-100 text-amber-700 border-amber-200" },
];

const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

// ── カバレッジ計算 ─────────────────────────────────────────────────────────────

function computeStats() {
  const cells = REQUIREMENTS.length * V_RULES.length;
  const usedRules = new Set<string>();
  let filled = 0, reqCoverage = 0;
  for (const req of REQUIREMENTS) {
    const linked = req.ruleIds.filter((r) => V_RULES.some((v) => v.ruleId === r));
    filled += linked.length;
    if (linked.length > 0) reqCoverage++;
    linked.forEach((r) => usedRules.add(r));
  }
  return { cells, filled, reqCoverage, ruleCoverage: usedRules.size };
}

// ── コンポーネント ─────────────────────────────────────────────────────────────

export default function M2Matrix() {
  const stats = computeStats();

  return (
    <div className="space-y-5 max-w-[1400px]">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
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
            Req-M2-01〜05（縦軸）× V-M2-01〜12（横軸）の対応関係を可視化
          </p>
        </div>
        <Link href="/m2/pipeline" className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 border border-indigo-200 bg-indigo-50 rounded-full px-3 py-1.5 whitespace-nowrap flex-shrink-0">
          <ChevronRight className="w-3 h-3" /> パイプライン構造図
        </Link>
      </div>

      {/* Coverage stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "対応関係セル数",   value: stats.filled,      sub: `/ ${stats.cells} セル`,            color: "text-blue-700",   bg: "bg-blue-50 border-blue-200" },
          { label: "カバー率",         value: `${Math.round((stats.filled / Math.max(stats.cells, 1)) * 100)}%`, sub: "マトリクス全体", color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-200" },
          { label: "ルール対応要件数", value: stats.reqCoverage, sub: `/ ${REQUIREMENTS.length} 要件`,     color: "text-violet-700", bg: "bg-violet-50 border-violet-200" },
          { label: "使用ルール数",     value: stats.ruleCoverage,sub: `/ ${V_RULES.length} ルール`,        color: "text-amber-700",  bg: "bg-amber-50 border-amber-200" },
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
        {[
          { cls: "bg-red-100 border-red-300", icon: <CheckCircle2 className="w-3 h-3 text-red-500" />, label: "V-Rule（重大/Critical）対応あり" },
          { cls: "bg-orange-50 border-orange-200", icon: <CheckCircle2 className="w-3 h-3 text-orange-400" />, label: "V-Rule（高/Medium以下）対応あり" },
          { cls: "bg-slate-100 border-slate-200", icon: <Circle className="w-3 h-3 text-slate-300" />, label: "対応なし" },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className={cn("w-5 h-5 rounded border flex items-center justify-center", l.cls)}>
              {l.icon}
            </div>
            <span>{l.label}</span>
          </div>
        ))}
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
          <table className="w-full border-collapse text-xs" style={{ minWidth: "1100px" }}>
            <thead>
              <tr className="bg-slate-800">
                <th className="sticky left-0 z-10 bg-slate-800 border-r border-slate-600 px-3 py-2 text-left text-[10px] text-slate-400 font-semibold min-w-[220px]" rowSpan={2}>
                  法令要件
                </th>
                <th colSpan={V_RULES.length} className="px-3 py-1.5 text-center text-[10px] font-bold tracking-wider text-red-300 bg-red-950">
                  V-Rules — 違反検出ルール（{V_RULES.length}件）
                </th>
              </tr>
              <tr className="bg-slate-700">
                {V_RULES.map((rule) => (
                  <th
                    key={rule.ruleId}
                    className="px-1.5 py-2 text-center font-semibold border-r border-slate-600/50 text-red-200 bg-red-950/60"
                    style={{ minWidth: "80px" }}
                  >
                    <Link href={`/swrl-rules/${rule.ruleId}`}>
                      <div className="font-mono text-[10px] font-bold cursor-pointer hover:text-white">{rule.ruleId}</div>
                    </Link>
                    <div className="mt-0.5">
                      <span className={cn("text-[7px] font-semibold px-1 py-0.5 rounded-full border", rule.severityCls)}>
                        {SEV_JP[rule.severity] ?? rule.severity}
                      </span>
                    </div>
                    <div className="text-[7px] font-normal mt-0.5 opacity-60 leading-tight max-w-[76px] mx-auto">
                      {rule.short}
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
                    {V_RULES.map((rule) => {
                      const linked = req.ruleIds.includes(rule.ruleId);
                      const isCritical = rule.severity === "Critical";
                      return (
                        <td
                          key={rule.ruleId}
                          className={cn(
                            "px-1 py-2 text-center align-middle border-r border-slate-100",
                            linked ? (isCritical ? "bg-red-50" : "bg-orange-50/60") : "",
                          )}
                        >
                          {linked ? (
                            <Link href={`/swrl-rules/${rule.ruleId}`}>
                              <div className="inline-flex flex-col items-center gap-0.5 cursor-pointer group/cell">
                                <CheckCircle2 className={cn("w-4 h-4 group-hover/cell:scale-125 transition-transform", isCritical ? "text-red-400" : "text-orange-400")} />
                                <span className={cn("text-[7px] font-mono font-bold", isCritical ? "text-red-500" : "text-orange-500")}>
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
                    <td key={rule.ruleId} className="px-1 py-2 text-center border-r border-slate-200">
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
              <p className="text-xs font-medium text-slate-700 leading-tight">{req.short}</p>
              <div className="flex flex-wrap gap-1">
                {req.ruleIds.map((ruleId) => {
                  const rule = V_RULES.find((v) => v.ruleId === ruleId);
                  const isCritical = rule?.severity === "Critical";
                  return (
                    <Link key={ruleId} href={`/swrl-rules/${ruleId}`}>
                      <span className={cn(
                        "inline-flex items-center gap-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border cursor-pointer hover:opacity-80 transition-opacity",
                        isCritical
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-orange-50 text-orange-700 border-orange-200",
                      )}>
                        {ruleId}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

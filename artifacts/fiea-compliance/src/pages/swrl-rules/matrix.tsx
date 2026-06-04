import { useMemo } from "react";
import { Link } from "wouter";
import {
  useListRequirements,
  useListSwrlRules,
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ArrowRight,
  LayoutGrid,
  ChevronRight,
} from "lucide-react";

// ── Static requirement metadata ────────────────────────────────────────────────

const REQ_META: Record<string, { short: string; article: string; color: string }> = {
  "Req-M1-01": { short: "属性バンド記録",     article: "第40条",      color: "border-blue-300 bg-blue-50 text-blue-800" },
  "Req-M1-02": { short: "商品リスクグレード", article: "第40条",      color: "border-blue-300 bg-blue-50 text-blue-800" },
  "Req-M1-03": { short: "高齢者保護",         article: "府令117条",   color: "border-amber-300 bg-amber-50 text-amber-800" },
  "Req-M1-04": { short: "流動性・複雑性",     article: "第40条",      color: "border-blue-300 bg-blue-50 text-blue-800" },
  "Req-M1-05": { short: "元本確保目的",       article: "第40条",      color: "border-blue-300 bg-blue-50 text-blue-800" },
  "Req-M1-06": { short: "適合性違反検知",     article: "第40条1号",   color: "border-red-300 bg-red-50 text-red-800" },
};

// ── Static rule metadata (short descriptions) ──────────────────────────────────

const RULE_SHORT: Record<string, string> = {
  "I-M1-01": "高齢者判定",     "I-M1-02": "低資産判定",
  "I-M1-03": "未経験判定",     "I-M1-04": "元本保全判定",
  "I-M1-05": "高リスク判定",   "I-M1-06": "複雑性判定",
  "V-M1-01": "未経験×最高リスク", "V-M1-02": "未経験×仕組み商品",
  "V-M1-03": "元本保全×高リスク","V-M1-04": "高齢者×高リスク",
  "V-M1-05": "高齢者×複雑商品", "V-M1-06": "低資産×高リスク",
  "V-M1-07": "低資産×複雑商品", "V-M2-01": "流動性不一致",
  "V-M2-02": "複雑性不適合",   "V-M1-10": "総合違反",
};

const I_RULE_IDS = ["I-M1-01", "I-M1-02", "I-M1-03", "I-M1-04", "I-M1-05", "I-M1-06"] as const;
const V_RULE_IDS = ["V-M1-01","V-M1-02","V-M1-03","V-M1-04","V-M1-05","V-M1-06","V-M1-07","V-M2-01","V-M2-02","V-M1-10"] as const;
const ALL_RULE_IDS = [...I_RULE_IDS, ...V_RULE_IDS] as string[];

// ── Component ──────────────────────────────────────────────────────────────────

export default function SwrlMatrix() {
  const { data: requirements, isLoading: reqLoading } = useListRequirements();
  const { data: swrlRules,    isLoading: ruleLoading } = useListSwrlRules();

  // Build ruleId → rule object map
  const ruleMap = useMemo(() => {
    const m: Record<string, { id: string; ruleId: string; ruleName: string; ruleType: string }> = {};
    (swrlRules ?? []).forEach((r) => { m[r.ruleId] = r; });
    return m;
  }, [swrlRules]);

  // Build requirementId → ruleIds Set
  const reqRuleMap = useMemo(() => {
    const m: Record<string, Set<string>> = {};
    (requirements ?? []).forEach((req) => {
      m[req.requirementId] = new Set(req.ruleIds ?? []);
    });
    return m;
  }, [requirements]);

  // Sorted requirements
  const sortedReqs = useMemo(
    () => [...(requirements ?? [])].sort((a, b) => a.requirementId.localeCompare(b.requirementId)),
    [requirements],
  );

  // Coverage stats
  const stats = useMemo(() => {
    const cells = sortedReqs.length * ALL_RULE_IDS.length;
    const filled = sortedReqs.reduce((acc, req) => {
      const s = reqRuleMap[req.requirementId] ?? new Set();
      return acc + ALL_RULE_IDS.filter((rid) => s.has(rid)).length;
    }, 0);
    const reqCoverage = sortedReqs.filter(
      (req) => (reqRuleMap[req.requirementId]?.size ?? 0) > 0,
    ).length;
    const ruleCoverage = ALL_RULE_IDS.filter((rid) =>
      sortedReqs.some((req) => reqRuleMap[req.requirementId]?.has(rid)),
    ).length;
    return { cells, filled, reqCoverage, ruleCoverage };
  }, [sortedReqs, reqRuleMap]);

  const isLoading = reqLoading || ruleLoading;

  return (
    <div className="p-6 space-y-5 max-w-[1400px] mx-auto">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/swrl-rules" className="inline-flex items-center text-xs text-muted-foreground hover:text-primary gap-1 mb-2">
            ← SWRLルール一覧に戻る
          </Link>
          <div className="flex items-center gap-2.5">
            <LayoutGrid className="w-5 h-5 text-slate-600" />
            <h1 className="text-xl font-bold text-foreground">法令要件 × SWRL ルール 対応マトリクス</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            パイプライン構造図のデータをもとに生成。縦軸＝法令要件、横軸＝I-Rules / V-Rules
          </p>
        </div>
        <Link
          href="/swrl-rules/pipeline"
          className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 border border-indigo-200 bg-indigo-50 rounded-full px-3 py-1.5 whitespace-nowrap flex-shrink-0"
        >
          <ChevronRight className="w-3 h-3" /> パイプライン構造図
        </Link>
      </div>

      {/* ── Coverage stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "対応関係セル数",   value: stats.filled,       sub: `/ ${stats.cells} セル`, color: "text-blue-700",  bg: "bg-blue-50 border-blue-200" },
          { label: "カバー率",         value: `${Math.round((stats.filled / Math.max(stats.cells, 1)) * 100)}%`, sub: "マトリクス全体", color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-200" },
          { label: "ルール対応要件数", value: stats.reqCoverage,  sub: `/ ${sortedReqs.length} 要件`, color: "text-teal-700",  bg: "bg-teal-50 border-teal-200" },
          { label: "使用ルール数",     value: stats.ruleCoverage, sub: `/ ${ALL_RULE_IDS.length} ルール`, color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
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

      {/* ── Legend ── */}
      <div className="flex items-center gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded bg-teal-100 border border-teal-300 flex items-center justify-center">
            <CheckCircle2 className="w-3 h-3 text-teal-600" />
          </div>
          <span>I-Rule（クラス推論）</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded bg-red-100 border border-red-300 flex items-center justify-center">
            <CheckCircle2 className="w-3 h-3 text-red-500" />
          </div>
          <span>V-Rule（違反検知）</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded bg-slate-100 border border-slate-200 flex items-center justify-center">
            <Circle className="w-3 h-3 text-slate-300" />
          </div>
          <span>対応なし</span>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-slate-300 mx-1" />
        <span className="text-slate-400">セルをクリック → ルール詳細 ／ 要件IDをクリック → 要件詳細</span>
      </div>

      {/* ── Matrix Table ── */}
      <Card className="bg-white border-border shadow-sm overflow-hidden">
        <CardHeader className="px-4 py-2.5 border-b border-border bg-slate-50 flex-row items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-xs font-semibold text-slate-700">
            法令要件（6件）× SWRLルール（I×6 + V×10 = 16列）
          </span>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-10 text-center text-sm text-slate-400 animate-pulse">データ読込中…</div>
          ) : (
            <table className="w-full border-collapse text-xs" style={{ minWidth: "900px" }}>
              <thead>
                {/* Rule type group header */}
                <tr className="bg-slate-800">
                  <th className="sticky left-0 z-10 bg-slate-800 border-r border-slate-600 px-3 py-2 text-left text-[10px] text-slate-400 font-semibold min-w-[220px]" rowSpan={2}>
                    法令要件
                  </th>
                  <th
                    colSpan={I_RULE_IDS.length}
                    className="border-r border-slate-600 px-3 py-1.5 text-center text-[10px] font-bold tracking-wider text-teal-300 bg-teal-950"
                  >
                    I-Rules — クラス推論ルール（6件）
                  </th>
                  <th
                    colSpan={V_RULE_IDS.length}
                    className="px-3 py-1.5 text-center text-[10px] font-bold tracking-wider text-red-300 bg-red-950"
                  >
                    V-Rules — 違反検知ルール（10件）
                  </th>
                </tr>
                {/* Individual rule column headers */}
                <tr className="bg-slate-700">
                  {ALL_RULE_IDS.map((ruleId, idx) => {
                    const isI = ruleId.startsWith("I-");
                    const isLastI = ruleId === "I-M1-06";
                    return (
                      <th
                        key={ruleId}
                        className={cn(
                          "px-1 py-2 text-center font-semibold border-b border-slate-600",
                          isLastI ? "border-r border-slate-500" : "border-r border-slate-600/50",
                          isI ? "text-teal-200 bg-teal-950/60" : "text-red-200 bg-red-950/60",
                        )}
                        style={{ minWidth: "54px" }}
                        title={RULE_SHORT[ruleId]}
                      >
                        <div className="font-mono text-[10px] font-bold">{ruleId}</div>
                        <div className="text-[8px] font-normal mt-0.5 opacity-75 leading-tight max-w-[50px] mx-auto truncate">
                          {RULE_SHORT[ruleId]}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {sortedReqs.map((req, reqIdx) => {
                  const linkedRules = reqRuleMap[req.requirementId] ?? new Set<string>();
                  const meta = REQ_META[req.requirementId];
                  const isEven = reqIdx % 2 === 0;
                  const linkedCount = ALL_RULE_IDS.filter((rid) => linkedRules.has(rid)).length;

                  return (
                    <tr
                      key={req.id}
                      className={cn(
                        "group border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50",
                        isEven ? "bg-white" : "bg-slate-50/50",
                      )}
                    >
                      {/* Row label */}
                      <td className="sticky left-0 z-10 border-r border-slate-200 px-3 py-2.5 bg-inherit">
                        <Link href={`/requirements/${req.id}`} className="flex items-start gap-2 group/link">
                          <div className="flex-shrink-0">
                            <Badge
                              className={cn(
                                "text-[9px] font-mono font-bold px-1.5 py-0.5 border",
                                meta?.color ?? "bg-slate-100 text-slate-700 border-slate-200",
                              )}
                            >
                              {req.requirementId}
                            </Badge>
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-700 group-hover/link:text-blue-600 truncate max-w-[140px]">
                              {meta?.short ?? req.title}
                            </div>
                            <div className="text-[9px] text-slate-400 mt-0.5 flex items-center gap-1">
                              <span>{meta?.article}</span>
                              <span className="text-slate-300">·</span>
                              <span className="text-blue-500 font-medium">{linkedCount} ルール</span>
                            </div>
                          </div>
                        </Link>
                      </td>

                      {/* Cells */}
                      {ALL_RULE_IDS.map((ruleId) => {
                        const isI    = ruleId.startsWith("I-");
                        const isLastI = ruleId === "I-M1-06";
                        const linked = linkedRules.has(ruleId);
                        const rule   = ruleMap[ruleId];

                        return (
                          <td
                            key={ruleId}
                            className={cn(
                              "px-1 py-2 text-center align-middle",
                              isLastI ? "border-r border-slate-300" : "border-r border-slate-100",
                              linked
                                ? isI ? "bg-teal-50" : "bg-red-50"
                                : "",
                            )}
                          >
                            {linked ? (
                              <Link
                                href={`/swrl-rules/${rule?.id ?? ruleId.toLowerCase().replace("-", "-")}?from=matrix`}
                                title={`${ruleId}: ${RULE_SHORT[ruleId]}`}
                                className="inline-flex flex-col items-center gap-0.5 group/cell"
                              >
                                <CheckCircle2
                                  className={cn(
                                    "w-4 h-4 transition-transform group-hover/cell:scale-125",
                                    isI ? "text-teal-500" : "text-red-400",
                                  )}
                                />
                                <span
                                  className={cn(
                                    "text-[8px] font-mono font-bold",
                                    isI ? "text-teal-600" : "text-red-500",
                                  )}
                                >
                                  {ruleId}
                                </span>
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

                {/* Column totals row */}
                <tr className="bg-slate-100 border-t-2 border-slate-200">
                  <td className="sticky left-0 z-10 bg-slate-100 border-r border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    関連要件数
                  </td>
                  {ALL_RULE_IDS.map((ruleId) => {
                    const isI = ruleId.startsWith("I-");
                    const isLastI = ruleId === "I-M1-06";
                    const count = sortedReqs.filter(
                      (req) => reqRuleMap[req.requirementId]?.has(ruleId),
                    ).length;
                    return (
                      <td
                        key={ruleId}
                        className={cn(
                          "px-1 py-2 text-center",
                          isLastI ? "border-r border-slate-300" : "border-r border-slate-200",
                        )}
                      >
                        {count > 0 ? (
                          <span
                            className={cn(
                              "inline-block text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center mx-auto",
                              isI
                                ? "bg-teal-100 text-teal-700"
                                : "bg-red-100 text-red-600",
                            )}
                          >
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
          )}
        </CardContent>
      </Card>

      {/* ── Per-requirement detail strip ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {sortedReqs.map((req) => {
          const linked = reqRuleMap[req.requirementId] ?? new Set<string>();
          const meta   = REQ_META[req.requirementId];
          const iRules = I_RULE_IDS.filter((id) => linked.has(id));
          const vRules = V_RULE_IDS.filter((id) => linked.has(id));

          return (
            <Card key={req.id} className="bg-white border-border shadow-sm">
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <Link href={`/requirements/${req.id}`}>
                    <Badge className={cn("text-[9px] font-mono font-bold px-2 py-0.5 border", meta?.color)}>
                      {req.requirementId}
                    </Badge>
                  </Link>
                  <span className="text-[10px] text-slate-400">{meta?.article}</span>
                </div>
                <p className="text-xs font-medium text-slate-700">{meta?.short ?? req.title}</p>
                <div className="flex flex-wrap gap-1">
                  {iRules.map((id) => {
                    const rule = ruleMap[id];
                    return (
                      <Link key={id} href={`/swrl-rules/${rule?.id ?? id}?from=matrix`}>
                        <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100 transition-colors cursor-pointer">
                          {id}
                        </span>
                      </Link>
                    );
                  })}
                  {vRules.map((id) => {
                    const rule = ruleMap[id];
                    return (
                      <Link key={id} href={`/swrl-rules/${rule?.id ?? id}?from=matrix`}>
                        <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border bg-red-50 text-red-600 border-red-200 hover:bg-red-100 transition-colors cursor-pointer">
                          {id}
                        </span>
                      </Link>
                    );
                  })}
                  {iRules.length + vRules.length === 0 && (
                    <span className="text-[10px] text-slate-400">対応ルールなし</span>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

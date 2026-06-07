import { useState, useMemo } from "react";
import { useListViolations } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search, AlertOctagon, ShieldAlert, ArrowRight, X, SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SEVERITY_CLS: Record<string, string> = {
  Critical: "bg-destructive/20 text-destructive border-destructive/30",
  High:     "bg-warning/20 text-warning border-warning/30",
  Medium:   "bg-chart-5/20 text-chart-5 border-chart-5/30",
  Low:      "bg-slate-100 text-slate-500 border-slate-300",
};
const SEVERITY_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};
const STATUS_CLS: Record<string, string> = {
  Open:      "bg-destructive text-destructive-foreground",
  InReview:  "bg-warning text-warning-foreground",
  Escalated: "bg-chart-5 text-white",
  Resolved:  "bg-chart-4/20 text-chart-4 border-chart-4/30 border",
};
const STATUS_JP: Record<string, string> = {
  Open: "未対応", InReview: "審査中", Escalated: "エスカレ済", Resolved: "対応済",
};

const SEVERITIES = ["Critical", "High", "Medium", "Low"] as const;
const STATUSES   = ["Open", "InReview", "Escalated", "Resolved"] as const;
const MODULES    = ["M1", "M2", "M3", "M4"] as const;

const MODULE_COLORS: Record<string, string> = {
  M1: "bg-blue-100 text-blue-700 border-blue-300",
  M2: "bg-sky-100 text-sky-700 border-sky-300",
  M3: "bg-orange-100 text-orange-700 border-orange-300",
  M4: "bg-violet-100 text-violet-700 border-violet-300",
};
const MODULE_ACTIVE: Record<string, string> = {
  M1: "bg-blue-600 text-white border-blue-600",
  M2: "bg-sky-500 text-white border-sky-500",
  M3: "bg-orange-500 text-white border-orange-500",
  M4: "bg-violet-600 text-white border-violet-600",
};

function extractModule(ruleId: string): string | null {
  const m = ruleId.match(/^V-M(\d)/);
  return m ? `M${m[1]}` : null;
}

export default function Violations() {
  const { data: violations, isLoading } = useListViolations();

  const [query,        setQuery]        = useState("");
  const [severities,   setSeverities]   = useState<Set<string>>(new Set());
  const [statuses,     setStatuses]     = useState<Set<string>>(new Set());
  const [modules,      setModules]      = useState<Set<string>>(new Set());
  const [dateFrom,     setDateFrom]     = useState("");
  const [dateTo,       setDateTo]       = useState("");

  function toggleSet<T extends string>(set: Set<T>, val: T): Set<T> {
    const next = new Set(set);
    next.has(val) ? next.delete(val) : next.add(val);
    return next;
  }

  const filtered = useMemo(() => {
    if (!violations) return [];
    const q = query.trim().toLowerCase();
    return violations.filter((v) => {
      if (q && ![v.violationCode, v.customerName, v.instrumentName, v.legalBasis, v.ruleId, v.ruleName]
            .some((s) => s?.toLowerCase().includes(q))) return false;
      if (severities.size && !severities.has(v.severity)) return false;
      if (statuses.size  && !statuses.has(v.status))      return false;
      if (modules.size) {
        const mod = extractModule(v.ruleId);
        if (!mod || !modules.has(mod)) return false;
      }
      if (dateFrom) {
        if (new Date(v.detectedAt) < new Date(dateFrom)) return false;
      }
      if (dateTo) {
        const end = new Date(dateTo);
        end.setDate(end.getDate() + 1);
        if (new Date(v.detectedAt) >= end) return false;
      }
      return true;
    });
  }, [violations, query, severities, statuses, modules, dateFrom, dateTo]);

  const hasFilter = query || severities.size || statuses.size || modules.size || dateFrom || dateTo;

  function resetAll() {
    setQuery(""); setSeverities(new Set()); setStatuses(new Set());
    setModules(new Set()); setDateFrom(""); setDateTo("");
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-[1400px] mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <AlertOctagon className="w-7 h-7 text-destructive" /> 適合性違反一覧
        </h1>
        <p className="text-muted-foreground text-sm">
          SWRLエンジンが検出した金商法第40条違反の確認・対応
        </p>
      </div>

      {/* Filter panel */}
      <div className="border border-border rounded-xl bg-card shadow-sm">
        <div className="p-4 border-b border-border bg-muted/20 flex flex-wrap items-start gap-4">

          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="違反コード・顧客名・商品名で検索..."
              className="w-full bg-background border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-2.5 top-2.5">
                <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {/* Severity */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-muted-foreground font-semibold tracking-wide uppercase">重要度</span>
            <div className="flex gap-1">
              {SEVERITIES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSeverities(toggleSet(severities, s))}
                  className={cn(
                    "px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-all",
                    severities.has(s) ? SEVERITY_CLS[s] + " ring-1 ring-current" : "bg-background border-border text-muted-foreground hover:bg-muted"
                  )}
                >
                  {SEVERITY_JP[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-muted-foreground font-semibold tracking-wide uppercase">ステータス</span>
            <div className="flex gap-1">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatuses(toggleSet(statuses, s))}
                  className={cn(
                    "px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-all",
                    statuses.has(s)
                      ? STATUS_CLS[s] + " ring-1 ring-offset-1 ring-current"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  )}
                >
                  {STATUS_JP[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Module */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-muted-foreground font-semibold tracking-wide uppercase">M番号</span>
            <div className="flex gap-1">
              {MODULES.map((m) => (
                <button
                  key={m}
                  onClick={() => setModules(toggleSet(modules, m))}
                  className={cn(
                    "px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-all",
                    modules.has(m) ? MODULE_ACTIVE[m] : MODULE_COLORS[m] + " opacity-60 hover:opacity-100"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Date range */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-muted-foreground font-semibold tracking-wide uppercase">検出日</span>
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="border border-border rounded-md px-2 py-1 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary w-[130px]"
              />
              <span className="text-muted-foreground text-xs">〜</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="border border-border rounded-md px-2 py-1 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-primary w-[130px]"
              />
            </div>
          </div>
        </div>

        {/* Result count + reset bar */}
        <div className="px-4 py-2 flex items-center gap-3 border-b border-border bg-muted/10">
          <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{filtered.length}</span> 件
            {violations && filtered.length !== violations.length && (
              <span> / 全{violations.length}件</span>
            )}
          </span>
          {hasFilter && (
            <button
              onClick={resetAll}
              className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground border border-border rounded-md px-2 py-0.5 bg-background hover:bg-muted transition-colors"
            >
              <X className="w-3 h-3" /> フィルタをリセット
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
              <tr>
                <th className="px-6 py-4">ステータス / 重要度</th>
                <th className="px-6 py-4">違反コード</th>
                <th className="px-6 py-4">顧客 / 金融商品</th>
                <th className="px-6 py-4">適用SWRLルール</th>
                <th className="px-6 py-4">検出日時</th>
                <th className="px-6 py-4">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((v) => {
                const mod = extractModule(v.ruleId);
                return (
                  <tr
                    key={v.id}
                    className={`hover:bg-muted/30 transition-colors ${v.status === "Open" ? "bg-destructive/5" : ""}`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2 items-start">
                        <Badge className={`font-semibold tracking-wider text-[10px] ${STATUS_CLS[v.status] ?? ""}`}>
                          {STATUS_JP[v.status] ?? v.status}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`font-semibold uppercase tracking-wider text-[10px] ${SEVERITY_CLS[v.severity] ?? ""}`}
                        >
                          {SEVERITY_JP[v.severity] ?? v.severity}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-foreground">{v.violationCode}</span>
                        {mod && (
                          <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", MODULE_COLORS[mod])}>
                            {mod}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 max-w-[220px] truncate" title={v.legalBasis}>
                        {v.legalBasis}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium">{v.customerName}</div>
                      <div className="text-xs text-muted-foreground mt-1">{v.instrumentName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/swrl-rules/${v.ruleId}`}>
                        <Badge
                          variant="outline"
                          className="font-mono hover:bg-primary/10 hover:text-primary cursor-pointer bg-card"
                        >
                          {v.ruleId}
                        </Badge>
                      </Link>
                      <div className="text-xs text-muted-foreground mt-1 max-w-[200px] truncate">
                        {v.ruleName}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground text-xs">
                      {new Date(v.detectedAt).toLocaleString("ja-JP")}
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/violations/${v.id}`}>
                        <div className="text-sm font-medium text-primary hover:underline flex items-center cursor-pointer">
                          {v.status === "Resolved" ? "レポート表示" : "対応"}{" "}
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </div>
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    <ShieldAlert className="w-8 h-8 mx-auto mb-2 text-chart-4 opacity-50" />
                    {hasFilter ? "条件に一致する違反はありません。" : "違反は検出されていません。システムは適合状態です。"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

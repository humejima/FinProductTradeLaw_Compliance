import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  ShieldCheck, AlertTriangle, Save, ChevronDown, ChevronUp,
  Layers, X, Upload, Download, Loader2,
} from "lucide-react";
import { Fragment } from "react";

// ── Types ────────────────────────────────────────────────────────────────────
type Instrument = {
  id: string;
  instrumentId: string;
  instrumentName: string;
  instrumentCategory: string;
  riskGrade: number;
};

type ProductRiskProfile = {
  instrumentId: string;
  listingType: "Listed" | "OTC";
  marketType: "Domestic" | "Foreign" | "Both";
  jurisdiction: "JP" | "US" | "EU" | "GLOBAL";
  marketVolatilityScore: number;
  capitalLossScore: number;
  liquidityScore: number;
  creditScore: number;
  fxScore: number;
  complexityScore: number;
  rawRiskScore: number;
  manufacturerTargetInvestorCategory: string;
  principalLossRisk: boolean;
  marginCallRisk: boolean;
  explanationRequiredLevel: "Standard" | "Detailed" | "Advanced";
  lockupDays: number | null;
  minRiskTolerance: "RiskTolNone" | "RiskTolLow" | "RiskTolMedium" | "RiskTolHigh";
  minExperienceLevel: 0 | 1 | 2 | 3;
  suitabilityCriteria: string;
  warningRequired: boolean;
  warningText: string | null;
  updatedAt: string;
};

type Row = { instrument: Instrument; profile: ProductRiskProfile | null };

// ── Score cell ────────────────────────────────────────────────────────────────
const SCORE_BG: Record<number, string> = {
  0: "bg-muted text-muted-foreground",
  1: "bg-chart-4/20 text-chart-4",
  2: "bg-blue-500/20 text-blue-400",
  3: "bg-amber-400/20 text-amber-500",
  4: "bg-orange-500/20 text-orange-500",
  5: "bg-destructive/20 text-destructive",
};

function scoreColor(v: number): string {
  if (v >= 5) return "hsl(var(--destructive))";
  if (v >= 4) return "#f97316";
  if (v >= 3) return "#f59e0b";
  if (v >= 2) return "#3b82f6";
  if (v >= 1) return "hsl(var(--chart-4))";
  return "hsl(var(--muted-foreground))";
}

function ScoreBadge({ v }: { v: number }) {
  return (
    <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-bold tabular-nums ${SCORE_BG[v] ?? SCORE_BG[0]}`}>
      {v}
    </span>
  );
}

function RawBar({ v }: { v: number }) {
  const color = v >= 70 ? "bg-destructive" : v >= 40 ? "bg-amber-500" : "bg-chart-4";
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-14 h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${v}%` }} />
      </div>
      <span className={`text-xs font-bold tabular-nums ${v >= 70 ? "text-destructive" : v >= 40 ? "text-amber-500" : "text-chart-4"}`}>{v}</span>
    </div>
  );
}

// ── Small form helpers ────────────────────────────────────────────────────────
function Label({ children }: { children: React.ReactNode }) {
  return <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1">{children}</div>;
}

function Seg({
  options, value, onChange,
}: { options: { v: string; l: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          className={`px-2 py-0.5 rounded text-xs border transition-colors ${
            value === o.v
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-muted/40 text-muted-foreground border-border hover:border-primary/50"
          }`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

function ScoreSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[10px] text-muted-foreground">{label}</span>
        <ScoreBadge v={value} />
      </div>
      <input
        type="range" min={0} max={5} step={1} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 accent-primary"
      />
    </div>
  );
}

// ── CSV helpers ───────────────────────────────────────────────────────────────
const CSV_HEADERS = [
  "instrumentId",
  "instrumentName",
  "listingType",
  "marketType",
  "jurisdiction",
  "marketVolatilityScore",
  "creditScore",
  "liquidityScore",
  "fxScore",
  "complexityScore",
  "capitalLossScore",
  "rawRiskScore",
  "manufacturerTargetInvestorCategory",
  "minRiskTolerance",
  "minExperienceLevel",
  "principalLossRisk",
  "marginCallRisk",
  "warningRequired",
  "warningText",
  "explanationRequiredLevel",
  "lockupDays",
  "suitabilityCriteria",
] as const;

function escCsv(v: unknown): string {
  const s = v == null ? "" : String(v);
  return s.includes(",") || s.includes('"') || s.includes("\n")
    ? `"${s.replace(/"/g, '""')}"` : s;
}

function rowsToCsv(rows: Row[]): string {
  const lines: string[] = [CSV_HEADERS.join(",")];
  for (const { instrument: ins, profile: p } of rows) {
    lines.push([
      escCsv(ins.instrumentId),
      escCsv(ins.instrumentName),
      escCsv(p?.listingType ?? "Listed"),
      escCsv(p?.marketType ?? "Domestic"),
      escCsv(p?.jurisdiction ?? "JP"),
      escCsv(p?.marketVolatilityScore ?? 0),
      escCsv(p?.creditScore ?? 0),
      escCsv(p?.liquidityScore ?? 0),
      escCsv(p?.fxScore ?? 0),
      escCsv(p?.complexityScore ?? 0),
      escCsv(p?.capitalLossScore ?? 0),
      escCsv(p?.rawRiskScore ?? 0),
      escCsv(p?.manufacturerTargetInvestorCategory ?? ""),
      escCsv(p?.minRiskTolerance ?? "RiskTolNone"),
      escCsv(p?.minExperienceLevel ?? 0),
      escCsv(p?.principalLossRisk ?? false),
      escCsv(p?.marginCallRisk ?? false),
      escCsv(p?.warningRequired ?? false),
      escCsv(p?.warningText ?? ""),
      escCsv(p?.explanationRequiredLevel ?? "Standard"),
      escCsv(p?.lockupDays ?? ""),
      escCsv(p?.suitabilityCriteria ?? ""),
    ].join(","));
  }
  return lines.join("\n");
}

function parseCsvToPayload(text: string): Array<Partial<ProductRiskProfile> & { instrumentId: string }> {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) throw new Error("データ行がありません");
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));

  const idx = (col: string) => headers.indexOf(col);

  function cell(cols: string[], col: string): string {
    const i = idx(col);
    if (i < 0 || i >= cols.length) return "";
    return cols[i].trim().replace(/^"|"$/g, "").replace(/""/g, '"');
  }

  return lines.slice(1).filter((l) => l.trim()).map((line) => {
    // naive CSV split (handles quoted fields)
    const cols: string[] = [];
    let cur = "";
    let inQ = false;
    for (let ci = 0; ci < line.length; ci++) {
      const ch = line[ci];
      if (ch === '"') {
        if (inQ && line[ci + 1] === '"') { cur += '"'; ci++; }
        else inQ = !inQ;
      } else if (ch === "," && !inQ) {
        cols.push(cur); cur = "";
      } else cur += ch;
    }
    cols.push(cur);

    const c = (col: string) => cell(cols, col);
    const num = (col: string, fallback = 0) => { const n = Number(c(col)); return isNaN(n) ? fallback : n; };
    const bool = (col: string) => c(col).toLowerCase() === "true";

    const instrumentId = c("instrumentId");
    if (!instrumentId) throw new Error("instrumentId が空の行があります");

    return {
      instrumentId,
      listingType: (c("listingType") || "Listed") as ProductRiskProfile["listingType"],
      marketType: (c("marketType") || "Domestic") as ProductRiskProfile["marketType"],
      jurisdiction: (c("jurisdiction") || "JP") as ProductRiskProfile["jurisdiction"],
      marketVolatilityScore: num("marketVolatilityScore"),
      creditScore: num("creditScore"),
      liquidityScore: num("liquidityScore"),
      fxScore: num("fxScore"),
      complexityScore: num("complexityScore"),
      capitalLossScore: num("capitalLossScore"),
      manufacturerTargetInvestorCategory: c("manufacturerTargetInvestorCategory"),
      minRiskTolerance: (c("minRiskTolerance") || "RiskTolNone") as ProductRiskProfile["minRiskTolerance"],
      minExperienceLevel: num("minExperienceLevel", 0) as 0 | 1 | 2 | 3,
      principalLossRisk: bool("principalLossRisk"),
      marginCallRisk: bool("marginCallRisk"),
      warningRequired: bool("warningRequired"),
      warningText: c("warningText") || null,
      explanationRequiredLevel: (c("explanationRequiredLevel") || "Standard") as ProductRiskProfile["explanationRequiredLevel"],
      lockupDays: c("lockupDays") ? num("lockupDays") : null,
      suitabilityCriteria: c("suitabilityCriteria"),
    };
  });
}

// ── API ───────────────────────────────────────────────────────────────────────
async function fetchAll(): Promise<Row[]> {
  const r = await fetch("/api/m1/instruments-risk-profiles");
  if (!r.ok) throw new Error("fetch failed");
  return r.json();
}

async function saveProfile(instrumentId: string, profile: Partial<ProductRiskProfile>): Promise<ProductRiskProfile> {
  const r = await fetch(`/api/m1/instruments/${instrumentId}/risk-profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  if (!r.ok) throw new Error("save failed");
  return r.json();
}

async function bulkUpdate(
  payload: Array<Partial<ProductRiskProfile> & { instrumentId: string }>
): Promise<{ total: number; ok: number; results: { instrumentId: string; status: string }[] }> {
  const r = await fetch("/api/m1/instruments-risk-profiles/bulk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!r.ok) throw new Error("bulk update failed");
  return r.json();
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function ProductRiskSettings() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<ProductRiskProfile>>({});
  const [dirty, setDirty] = useState(false);
  const [csvUploading, setCsvUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery<Row[]>({
    queryKey: ["instruments-risk-profiles"],
    queryFn: fetchAll,
  });

  const mutation = useMutation({
    mutationFn: ({ id, p }: { id: string; p: Partial<ProductRiskProfile> }) => saveProfile(id, p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["instruments-risk-profiles"] });
      setDirty(false);
      toast({ title: "保存しました" });
    },
    onError: () => toast({ title: "保存エラー", variant: "destructive" }),
  });

  // ── CSV download ────────────────────────────────────────────────────────────
  function handleDownload() {
    if (!data) return;
    const csv = rowsToCsv(data);
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `product-risk-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ── CSV upload ──────────────────────────────────────────────────────────────
  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setCsvUploading(true);
    try {
      const text = await file.text();
      const payload = parseCsvToPayload(text);
      const result = await bulkUpdate(payload);
      qc.invalidateQueries({ queryKey: ["instruments-risk-profiles"] });
      const ng = result.results.filter((r) => r.status !== "ok");
      if (ng.length === 0) {
        toast({ title: `CSV一括更新完了 — ${result.ok}件すべて更新しました` });
      } else {
        toast({
          title: `CSV一括更新 — ${result.ok}/${result.total}件成功`,
          description: `不一致: ${ng.map((r) => r.instrumentId).join(", ")}`,
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "CSVアップロードエラー",
        description: err instanceof Error ? err.message : "不明なエラー",
        variant: "destructive",
      });
    } finally {
      setCsvUploading(false);
    }
  }

  function toggle(row: Row) {
    if (openId === row.instrument.id) {
      setOpenId(null);
    } else {
      setOpenId(row.instrument.id);
      setDraft({ ...(row.profile ?? defaultProfile(row.instrument.id)) });
      setDirty(false);
    }
  }

  function patch<K extends keyof ProductRiskProfile>(key: K, val: ProductRiskProfile[K]) {
    setDraft((prev) => ({ ...prev, [key]: val }));
    setDirty(true);
  }

  function handleSave() {
    if (!openId) return;
    mutation.mutate({ id: openId, p: draft });
  }

  const LISTING  = [{ v: "Listed", l: "上場" }, { v: "OTC", l: "OTC" }];
  const MARKET   = [{ v: "Domestic", l: "国内" }, { v: "Foreign", l: "海外" }, { v: "Both", l: "両方" }];
  const JURIS    = [{ v: "JP", l: "JP" }, { v: "US", l: "US" }, { v: "EU", l: "EU" }, { v: "GLOBAL", l: "GLOBAL" }];
  const EXPLAIN  = [{ v: "Standard", l: "標準" }, { v: "Detailed", l: "詳細" }, { v: "Advanced", l: "上級" }];
  const RISKTOL  = [{ v: "RiskTolNone", l: "制限なし" }, { v: "RiskTolLow", l: "Low以上" }, { v: "RiskTolMedium", l: "Medium以上" }, { v: "RiskTolHigh", l: "High" }];
  const EXPLV    = [{ v: "0", l: "不要" }, { v: "1", l: "Lv1" }, { v: "2", l: "Lv2" }, { v: "3", l: "Lv3" }];

  return (
    <div className="space-y-3">
      {/* hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">商品リスクレベル設定</h1>
          <span className="text-xs text-muted-foreground ml-1">金商法第40条・内閣府令117条</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs gap-1.5"
            disabled={!data || isLoading}
            onClick={handleDownload}
          >
            <Download className="w-3.5 h-3.5" />
            CSVダウンロード
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs gap-1.5 border-primary/40 text-primary hover:bg-primary/5"
            disabled={csvUploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {csvUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {csvUploading ? "更新中..." : "CSV一括更新"}
          </Button>
        </div>
      </div>

      {/* CSV format hint */}
      <div className="flex items-start gap-2 bg-muted/30 border border-border/50 rounded-lg px-3 py-2 text-[10px] text-muted-foreground">
        <span className="font-semibold text-foreground whitespace-nowrap mt-0.5">CSV形式：</span>
        <span className="leading-relaxed">
          ダウンロードしたCSVをExcel等で編集し「CSV一括更新」でアップロード。全14件が一括更新されます。
          列：<code className="font-mono bg-background rounded px-0.5">instrumentId</code>（キー）・
          <code className="font-mono bg-background rounded px-0.5">6軸スコア</code>（M/C/L/FX/Comp/Lev）・
          <code className="font-mono bg-background rounded px-0.5">manufacturerTargetInvestorCategory</code>・
          <code className="font-mono bg-background rounded px-0.5">制約フラグ</code>（principalLossRisk等 true/false）・他。
          <code className="font-mono bg-background rounded px-0.5">rawRiskScore</code>は自動計算のため編集不要。
        </span>
      </div>

      {/* ── Table ── */}
      <div className="rounded-lg border border-border overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/50 border-b border-border text-muted-foreground uppercase tracking-wide">
                <th className="text-left px-3 py-2 font-semibold w-44">商品カテゴリ</th>
                <th className="px-2 py-2 font-semibold text-center w-12">上場</th>
                <th className="px-2 py-2 font-semibold text-center w-12">市場</th>
                <th className="px-2 py-2 font-semibold text-center w-14">管轄</th>
                <th className="px-2 py-2 font-semibold text-center" title="価格変動感応度（Market volatility）">価格変動<br/><span className="normal-case font-normal text-[9px]">(M)</span></th>
                <th className="px-2 py-2 font-semibold text-center" title="信用リスク（Credit）">信用<br/><span className="normal-case font-normal text-[9px]">(C)</span></th>
                <th className="px-2 py-2 font-semibold text-center" title="流動性リスク（Liquidity）">流動性<br/><span className="normal-case font-normal text-[9px]">(L)</span></th>
                <th className="px-2 py-2 font-semibold text-center" title="通貨リスク（FX）">通貨<br/><span className="normal-case font-normal text-[9px]">(FX)</span></th>
                <th className="px-2 py-2 font-semibold text-center" title="構造の複雑性（Complexity）">複雑性<br/><span className="normal-case font-normal text-[9px]">(Comp)</span></th>
                <th className="px-2 py-2 font-semibold text-center" title="元本毀損・元本超過損（Leverage/Capital loss）">レバレッジ<br/><span className="normal-case font-normal text-[9px]">(Lev)</span></th>
                <th className="px-2 py-2 font-semibold w-24" title="合成スコア 0〜100">合成スコア</th>
                <th className="px-2 py-2 font-semibold text-left w-48">ターゲット投資家</th>
                <th className="px-2 py-2 font-semibold text-center w-16">制約</th>
                <th className="px-2 py-2 w-8" />
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="border-b border-border/50">
                      {Array.from({ length: 14 }).map((_, j) => (
                        <td key={j} className="px-2 py-2">
                          <div className="h-4 bg-muted/50 rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                : data?.map((row) => {
                    const { instrument: ins, profile: p } = row;
                    const isOpen = openId === ins.id;
                    return (
                      <Fragment key={ins.id}>
                        <tr
                          onClick={() => toggle(row)}
                          className={`border-b border-border/50 cursor-pointer transition-colors ${
                            isOpen ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-muted/20"
                          }`}
                        >
                          {/* 商品名 */}
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold border ${
                                  ins.riskGrade >= 5 ? "bg-destructive/20 text-destructive border-destructive/30" :
                                  ins.riskGrade >= 4 ? "bg-orange-500/20 text-orange-500 border-orange-500/30" :
                                  ins.riskGrade >= 3 ? "bg-amber-400/20 text-amber-500 border-amber-400/30" :
                                  ins.riskGrade >= 2 ? "bg-blue-500/20 text-blue-500 border-blue-500/30" :
                                  "bg-chart-4/20 text-chart-4 border-chart-4/30"
                                }`}
                              >
                                {ins.riskGrade}
                              </span>
                              <div>
                                <div className="font-medium text-foreground leading-tight">{ins.instrumentName}</div>
                                <div className="text-[10px] text-muted-foreground font-mono">{ins.instrumentId}</div>
                              </div>
                            </div>
                          </td>
                          {/* 上場区分 */}
                          <td className="px-2 py-2 text-center">
                            {p ? (
                              <Badge variant="outline" className={`text-[10px] px-1 py-0 h-4 ${p.listingType === "OTC" ? "border-amber-500/40 text-amber-500" : "border-chart-4/40 text-chart-4"}`}>
                                {p.listingType === "OTC" ? "OTC" : "上場"}
                              </Badge>
                            ) : <span className="text-muted-foreground">—</span>}
                          </td>
                          {/* 市場区分 */}
                          <td className="px-2 py-2 text-center">
                            {p ? (
                              <Badge variant="outline" className={`text-[10px] px-1 py-0 h-4 ${p.marketType === "Foreign" ? "border-blue-500/40 text-blue-400" : p.marketType === "Both" ? "border-purple-500/40 text-purple-400" : "border-border text-muted-foreground"}`}>
                                {p.marketType === "Domestic" ? "国内" : p.marketType === "Foreign" ? "海外" : "両方"}
                              </Badge>
                            ) : <span className="text-muted-foreground">—</span>}
                          </td>
                          {/* 管轄 */}
                          <td className="px-2 py-2 text-center">
                            {p ? (
                              <span className="text-[10px] font-mono font-semibold text-muted-foreground">{p.jurisdiction}</span>
                            ) : <span className="text-muted-foreground">—</span>}
                          </td>
                          {/* 6軸スコア — 列順: 価格変動(M) | 信用(C) | 流動性(L) | 通貨(FX) | 複雑性(Comp) | レバレッジ(Lev) */}
                          {p ? (
                            <>
                              <td className="px-2 py-2 text-center font-bold tabular-nums" style={{ color: scoreColor(p.marketVolatilityScore) }}>{p.marketVolatilityScore}</td>
                              <td className="px-2 py-2 text-center font-bold tabular-nums" style={{ color: scoreColor(p.creditScore) }}>{p.creditScore}</td>
                              <td className="px-2 py-2 text-center font-bold tabular-nums" style={{ color: scoreColor(p.liquidityScore) }}>{p.liquidityScore}</td>
                              <td className="px-2 py-2 text-center font-bold tabular-nums" style={{ color: scoreColor(p.fxScore) }}>{p.fxScore}</td>
                              <td className="px-2 py-2 text-center font-bold tabular-nums" style={{ color: scoreColor(p.complexityScore) }}>{p.complexityScore}</td>
                              <td className="px-2 py-2 text-center font-bold tabular-nums" style={{ color: scoreColor(p.capitalLossScore) }}>{p.capitalLossScore}</td>
                              <td className="px-2 py-2"><RawBar v={p.rawRiskScore} /></td>
                            </>
                          ) : (
                            <>
                              {Array.from({ length: 7 }).map((_, i) => (
                                <td key={i} className="px-2 py-2 text-center text-muted-foreground">—</td>
                              ))}
                            </>
                          )}
                          {/* ターゲット投資家 */}
                          <td className="px-2 py-2">
                            <span className="text-[10px] text-muted-foreground line-clamp-1">
                              {p?.manufacturerTargetInvestorCategory ?? "—"}
                            </span>
                          </td>
                          {/* 制約フラグ */}
                          <td className="px-2 py-2">
                            <div className="flex items-center justify-center gap-1">
                              {p ? (
                                <>
                                  {p.principalLossRisk && (
                                    <span title="元本毀損リスクあり" className="text-[9px] font-bold px-0.5 rounded bg-destructive/15 text-destructive">元</span>
                                  )}
                                  {p.marginCallRisk && (
                                    <span title="追証リスクあり" className="text-[9px] font-bold px-0.5 rounded bg-destructive/15 text-destructive">追</span>
                                  )}
                                  {p.warningRequired && (
                                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                                  )}
                                  {!p.principalLossRisk && !p.marginCallRisk && !p.warningRequired && (
                                    <ShieldCheck className="w-3 h-3 text-chart-4" />
                                  )}
                                </>
                              ) : <span className="text-muted-foreground">—</span>}
                            </div>
                          </td>
                          {/* 展開アイコン */}
                          <td className="px-2 py-2 text-center">
                            {isOpen
                              ? <ChevronUp className="w-3.5 h-3.5 text-primary mx-auto" />
                              : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground mx-auto" />}
                          </td>
                        </tr>

                        {/* ── Inline edit panel ── */}
                        {isOpen && (
                          <tr className="bg-muted/10 border-b border-primary/20">
                            <td colSpan={14} className="p-0">
                              <div className="px-4 py-3 border-t border-primary/10 space-y-3">
                                {/* Edit header */}
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-semibold text-primary">
                                    編集: {ins.instrumentName}
                                    <span className="ml-2 font-mono font-normal text-muted-foreground">{ins.instrumentId}</span>
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <Button
                                      size="sm"
                                      onClick={handleSave}
                                      disabled={!dirty || mutation.isPending}
                                      className="h-6 text-xs px-3"
                                    >
                                      <Save className="w-3 h-3 mr-1" />
                                      {mutation.isPending ? "保存中..." : "保存"}
                                    </Button>
                                    <button onClick={() => setOpenId(null)} className="text-muted-foreground hover:text-foreground">
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-4 gap-4">
                                  {/* ① 商品識別情報 */}
                                  <div className="col-span-1 space-y-2 bg-background rounded-lg p-3 border border-border/60">
                                    <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-2">① 商品識別情報</div>
                                    <div>
                                      <Label>上場区分</Label>
                                      <Seg options={LISTING} value={draft.listingType ?? "Listed"} onChange={(v) => patch("listingType", v as "Listed" | "OTC")} />
                                    </div>
                                    <div>
                                      <Label>市場区分</Label>
                                      <Seg options={MARKET} value={draft.marketType ?? "Domestic"} onChange={(v) => patch("marketType", v as "Domestic" | "Foreign" | "Both")} />
                                    </div>
                                    <div>
                                      <Label>管轄（jurisdiction）</Label>
                                      <Seg options={JURIS} value={draft.jurisdiction ?? "JP"} onChange={(v) => patch("jurisdiction", v as "JP" | "US" | "EU" | "GLOBAL")} />
                                    </div>
                                  </div>

                                  {/* ② 6軸スコア */}
                                  <div className="col-span-1 space-y-1.5 bg-background rounded-lg p-3 border border-border/60">
                                    <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-2">② リスクスコア（6軸 0〜5）</div>
                                    <ScoreSlider label="価格変動感応度" value={draft.marketVolatilityScore ?? 0} onChange={(v) => patch("marketVolatilityScore", v)} />
                                    <ScoreSlider label="元本毀損・超過損" value={draft.capitalLossScore ?? 0} onChange={(v) => patch("capitalLossScore", v)} />
                                    <ScoreSlider label="流動性リスク" value={draft.liquidityScore ?? 0} onChange={(v) => patch("liquidityScore", v)} />
                                    <ScoreSlider label="信用リスク" value={draft.creditScore ?? 0} onChange={(v) => patch("creditScore", v)} />
                                    <ScoreSlider label="通貨リスク（為替）" value={draft.fxScore ?? 0} onChange={(v) => patch("fxScore", v)} />
                                    <ScoreSlider label="構造の複雑性" value={draft.complexityScore ?? 0} onChange={(v) => patch("complexityScore", v)} />
                                    <div className="pt-1 border-t border-border/50">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[10px] text-muted-foreground">合成スコア（自動計算）</span>
                                        <RawBar v={Math.round((
                                          (draft.marketVolatilityScore ?? 0) +
                                          (draft.capitalLossScore ?? 0) +
                                          (draft.liquidityScore ?? 0) +
                                          (draft.creditScore ?? 0) +
                                          (draft.fxScore ?? 0) +
                                          (draft.complexityScore ?? 0)
                                        ) / 30 * 100)} />
                                      </div>
                                    </div>
                                  </div>

                                  {/* ③ ProductSuitabilityTag */}
                                  <div className="col-span-1 space-y-2 bg-background rounded-lg p-3 border border-border/60">
                                    <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-2">③ ターゲット市場（MiFID互換）</div>
                                    <div>
                                      <Label>製造者想定投資家類型</Label>
                                      <textarea
                                        rows={3}
                                        value={draft.manufacturerTargetInvestorCategory ?? ""}
                                        onChange={(e) => patch("manufacturerTargetInvestorCategory", e.target.value)}
                                        className="w-full bg-background border border-border rounded px-2 py-1 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                                      />
                                    </div>
                                    <div>
                                      <Label>説明レベル</Label>
                                      <Seg options={EXPLAIN} value={draft.explanationRequiredLevel ?? "Standard"} onChange={(v) => patch("explanationRequiredLevel", v as "Standard" | "Detailed" | "Advanced")} />
                                    </div>
                                    <div>
                                      <Label>ロックアップ日数</Label>
                                      <input
                                        type="number" min={0} placeholder="日数（空欄=なし）"
                                        value={draft.lockupDays ?? ""}
                                        onChange={(e) => patch("lockupDays", e.target.value ? Number(e.target.value) : null)}
                                        className="w-full bg-background border border-border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                                      />
                                    </div>
                                  </div>

                                  {/* ④ 適合性制約 */}
                                  <div className="col-span-1 space-y-2 bg-background rounded-lg p-3 border border-border/60">
                                    <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-2">④ 適合性制約情報</div>
                                    <div>
                                      <Label>最低リスク許容度</Label>
                                      <Seg options={RISKTOL} value={draft.minRiskTolerance ?? "RiskTolNone"} onChange={(v) => patch("minRiskTolerance", v as ProductRiskProfile["minRiskTolerance"])} />
                                    </div>
                                    <div>
                                      <Label>最低経験レベル</Label>
                                      <Seg options={EXPLV} value={String(draft.minExperienceLevel ?? 0)} onChange={(v) => patch("minExperienceLevel", Number(v) as 0 | 1 | 2 | 3)} />
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={draft.principalLossRisk ?? false}
                                          onChange={(e) => patch("principalLossRisk", e.target.checked)}
                                          className="w-3 h-3 accent-destructive"
                                        />
                                        <span className="text-[10px] text-muted-foreground">元本毀損</span>
                                      </label>
                                      <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={draft.marginCallRisk ?? false}
                                          onChange={(e) => patch("marginCallRisk", e.target.checked)}
                                          className="w-3 h-3 accent-destructive"
                                        />
                                        <span className="text-[10px] text-muted-foreground">追証</span>
                                      </label>
                                      <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={draft.warningRequired ?? false}
                                          onChange={(e) => patch("warningRequired", e.target.checked)}
                                          className="w-3 h-3 accent-amber-500"
                                        />
                                        <span className="text-[10px] text-muted-foreground">注意喚起</span>
                                      </label>
                                    </div>
                                    <div>
                                      <Label>適合性基準テキスト</Label>
                                      <textarea
                                        rows={2}
                                        value={draft.suitabilityCriteria ?? ""}
                                        onChange={(e) => patch("suitabilityCriteria", e.target.value)}
                                        className="w-full bg-background border border-border rounded px-2 py-1 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                                      />
                                    </div>
                                    {draft.warningRequired && (
                                      <div>
                                        <Label>注意喚起文</Label>
                                        <textarea
                                          rows={2}
                                          value={draft.warningText ?? ""}
                                          onChange={(e) => patch("warningText", e.target.value || null)}
                                          className="w-full bg-background border border-border rounded px-2 py-1 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-primary"
                                        />
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 凡例 */}
      <div className="flex items-center gap-4 text-[10px] text-muted-foreground px-1">
        <span className="font-semibold">スコア凡例（0〜5）：</span>
        {[0,1,2,3,4,5].map((v) => (
          <span key={v} className="flex items-center gap-1">
            <ScoreBadge v={v} />
            <span>{["なし","低","中低","中","高","最高"][v]}</span>
          </span>
        ))}
        <span className="ml-4">制約：<span className="font-bold text-destructive">元</span>=元本毀損 <span className="font-bold text-destructive">追</span>=追証 <AlertTriangle className="inline w-3 h-3 text-amber-500" />=注意喚起</span>
      </div>
    </div>
  );
}

function defaultProfile(instrumentId: string): Partial<ProductRiskProfile> {
  return {
    instrumentId,
    listingType: "Listed", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 0, capitalLossScore: 0, liquidityScore: 0,
    creditScore: 0, fxScore: 0, complexityScore: 0, rawRiskScore: 0,
    manufacturerTargetInvestorCategory: "",
    principalLossRisk: false, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolNone", minExperienceLevel: 0,
    suitabilityCriteria: "", warningRequired: false, warningText: null,
  };
}

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GitCompare, Plus, Minus, ArrowRight, RefreshCcw, Download, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type DiffKind = "added" | "modified" | "deleted";

interface DiffEntry {
  kind: DiffKind;
  localName: string;
  japaneseLabel: string;
  fiboModule: string;
  changes?: Array<{ field: string; before: string; after: string }>;
  note?: string;
}

const DIFF_DATA: DiffEntry[] = [
  {
    kind: "added",
    localName: "fsa:HighFrequencyTrader",
    japaneseLabel: "高頻度取引者",
    fiboModule: "fsa",
    note: "M2スキャルピング規制対応のため新規追加",
  },
  {
    kind: "added",
    localName: "fsa:ComplexDerivativeProduct",
    japaneseLabel: "複合デリバティブ商品",
    fiboModule: "fsa",
    note: "REQ-M1-005 対応のため fibo-fbc-fi-fi:Security から派生",
  },
  {
    kind: "modified",
    localName: "fsa:SuitabilityAssessment",
    japaneseLabel: "適合性評価",
    fiboModule: "fsa",
    changes: [
      {
        field: "m1Usage",
        before: "顧客リスクプロファイルと商品リスクグレードの手動照合",
        after: "SWRL推論エンジンによる自動適合性判定（I-Rule × V-Rule）",
      },
      {
        field: "definition",
        before: "Assessment of suitability for a financial instrument",
        after: "Automated SWRL-based assessment of suitability compliance per FIEA Article 40",
      },
    ],
  },
  {
    kind: "modified",
    localName: "fsa:SolicitationRecord",
    japaneseLabel: "勧誘記録",
    fiboModule: "fsa",
    changes: [
      {
        field: "japaneseLabel",
        before: "勧誘活動記録",
        after: "勧誘記録",
      },
      {
        field: "m1Usage",
        before: "Records of solicitation activities",
        after: "Records of solicitation activities; includes explanation records per Article 40-2",
      },
    ],
  },
  {
    kind: "modified",
    localName: "fibo-fbc-pas-caa:CustomerAccountHolder",
    japaneseLabel: "顧客口座保有者",
    fiboModule: "fibo-fbc-pas",
    changes: [
      {
        field: "japaneseLabel",
        before: "顧客",
        after: "顧客口座保有者",
      },
    ],
  },
  {
    kind: "deleted",
    localName: "fsa:ManualSuitabilityCheck",
    japaneseLabel: "手動適合性チェック",
    fiboModule: "fsa",
    note: "非推奨: SWRL自動推論に置き換え済み (fsa:SuitabilityAssessment を使用)",
  },
];

const KIND_META = {
  added: { label: "追加", icon: Plus, color: "bg-green-50 text-green-700 border-green-200", row: "border-l-4 border-green-400 bg-green-50/20" },
  modified: { label: "変更", icon: ArrowRight, color: "bg-amber-50 text-amber-700 border-amber-200", row: "border-l-4 border-amber-400 bg-amber-50/20" },
  deleted: { label: "削除", icon: Minus, color: "bg-red-50 text-red-700 border-red-200", row: "border-l-4 border-red-400 bg-red-50/20" },
};

export default function OwlDiff() {
  const [fromVersion, setFromVersion] = useState("v2.1.0");
  const [toVersion] = useState("v2.2.0（現在）");
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["fsa:SuitabilityAssessment"]));
  const [filterKind, setFilterKind] = useState<DiffKind | null>(null);

  const toggle = (name: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  };

  const filtered = filterKind ? DIFF_DATA.filter((d) => d.kind === filterKind) : DIFF_DATA;
  const counts = {
    added: DIFF_DATA.filter((d) => d.kind === "added").length,
    modified: DIFF_DATA.filter((d) => d.kind === "modified").length,
    deleted: DIFF_DATA.filter((d) => d.kind === "deleted").length,
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <GitCompare className="w-7 h-7 text-primary" />
              OWL差分ビュー
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P27</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            OWLオントロジーのバージョン間差分・変更影響分析
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs">
            <RefreshCcw className="w-3.5 h-3.5 mr-1.5" />再比較
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            <Download className="w-3.5 h-3.5 mr-1.5" />差分エクスポート
          </Button>
        </div>
      </div>

      {/* Version selector */}
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="p-4 flex items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div>
              <div className="text-[10px] text-muted-foreground mb-1 font-medium">比較元バージョン</div>
              <select
                value={fromVersion}
                onChange={(e) => setFromVersion(e.target.value)}
                className="h-8 rounded-md border border-input bg-background px-3 text-xs font-mono"
              >
                {["v2.0.0", "v2.0.5", "v2.1.0"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-300 mt-4" />
            <div>
              <div className="text-[10px] text-muted-foreground mb-1 font-medium">比較先バージョン</div>
              <div className="h-8 rounded-md border border-blue-200 bg-blue-50 px-3 text-xs font-mono font-bold text-blue-700 flex items-center">
                {toVersion}
              </div>
            </div>
            <div className="text-[10px] text-muted-foreground ml-4">
              最終更新: 2026-06-02 01:30 JST
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {(["added", "modified", "deleted"] as DiffKind[]).map((kind) => {
          const meta = KIND_META[kind];
          return (
            <Card
              key={kind}
              onClick={() => setFilterKind(filterKind === kind ? null : kind)}
              className={cn(
                "bg-white border-border shadow-sm cursor-pointer transition-all",
                filterKind === kind ? "ring-2 ring-blue-400" : "hover:border-slate-300"
              )}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <Badge variant="outline" className={cn("text-xs px-2.5 py-1", meta.color)}>
                  <meta.icon className="w-3 h-3 mr-1" />
                  {meta.label}
                </Badge>
                <span className="text-2xl font-bold text-foreground">{counts[kind]}</span>
                <span className="text-xs text-muted-foreground">クラス</span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filter bar */}
      {filterKind && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>フィルタ中:</span>
          <Badge variant="outline" className={cn("text-[10px]", KIND_META[filterKind].color)}>
            {KIND_META[filterKind].label}のみ
          </Badge>
          <button
            onClick={() => setFilterKind(null)}
            className="text-blue-600 hover:underline"
          >
            解除
          </button>
        </div>
      )}

      {/* Diff list */}
      <div className="space-y-2">
        {filtered.map((entry) => {
          const meta = KIND_META[entry.kind];
          const isOpen = expanded.has(entry.localName);
          const hasDetails = (entry.changes && entry.changes.length > 0) || entry.note;

          return (
            <div key={entry.localName} className={cn("rounded-lg border bg-white shadow-sm overflow-hidden", meta.row)}>
              <button
                onClick={() => hasDetails && toggle(entry.localName)}
                className={cn(
                  "w-full px-5 py-3 flex items-center gap-3 text-left",
                  hasDetails ? "cursor-pointer hover:bg-white/70" : "cursor-default"
                )}
              >
                <Badge variant="outline" className={cn("text-[9px] flex-shrink-0", meta.color)}>
                  <meta.icon className="w-2.5 h-2.5 mr-0.5" />
                  {meta.label}
                </Badge>
                <span className="font-mono text-[12px] font-bold text-slate-800">{entry.localName}</span>
                <span className="text-xs text-slate-500">{entry.japaneseLabel}</span>
                <Badge variant="outline" className="text-[9px] font-mono bg-slate-50 text-slate-500 ml-1">
                  {entry.fiboModule}
                </Badge>
                <span className="flex-1" />
                {hasDetails && (
                  isOpen
                    ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {/* Details */}
              {isOpen && (
                <div className="px-5 pb-4 pt-1 border-t border-slate-100 bg-white/80">
                  {entry.note && (
                    <p className="text-xs text-slate-600 mb-3 flex items-start gap-1.5">
                      <span className="text-slate-400 mt-0.5">📝</span>
                      {entry.note}
                    </p>
                  )}
                  {entry.changes && (
                    <div className="space-y-3">
                      {entry.changes.map((ch, i) => (
                        <div key={i} className="rounded-md overflow-hidden border border-slate-200">
                          <div className="px-3 py-1 bg-slate-50 text-[10px] font-mono font-semibold text-slate-500 border-b border-slate-200">
                            {ch.field}
                          </div>
                          <div className="px-3 py-2 text-[11px] font-mono bg-red-50 text-red-700 line-through">
                            - {ch.before}
                          </div>
                          <div className="px-3 py-2 text-[11px] font-mono bg-green-50 text-green-700">
                            + {ch.after}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

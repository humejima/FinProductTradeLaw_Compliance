import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  useListFiboClasses,
  useListRequirements,
  useListArticles,
  useListSwrlRules,
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import ForceGraph2D from "react-force-graph-2d";
import {
  Search,
  Map,
  BookOpen,
  Scale,
  Code2,
  Layers,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  ExternalLink,
  Network,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

const USAGE_STYLE: Record<string, string> = {
  "FIBO直接使用": "bg-blue-50 text-blue-700 border-blue-200",
  "FSA拡張": "bg-purple-50 text-purple-700 border-purple-200",
  "FSA独自定義": "bg-amber-50 text-amber-700 border-amber-200",
};

const RULE_STYLE: Record<string, string> = {
  "V-Rule": "bg-red-50 text-red-700 border-red-200",
  "I-Rule": "bg-teal-50 text-teal-700 border-teal-200",
};

// ── Graph node/edge colors ──────────────────────────────────────────────────

function fiboNodeColor(usageType: string): string {
  if (usageType.includes("直接使用")) return "#3b82f6"; // blue
  if (usageType.includes("拡張"))    return "#8b5cf6"; // purple
  return "#f59e0b";                                      // amber (独自)
}

function ruleNodeColor(ruleType: string): string {
  return ruleType === "V-Rule" ? "#ef4444" : "#14b8a6";
}

// ── Graph legend items ──────────────────────────────────────────────────────
const LEGEND = [
  { color: "#3b82f6", label: "FIBO直接使用クラス" },
  { color: "#8b5cf6", label: "FSA拡張クラス" },
  { color: "#f59e0b", label: "FSA独自定義クラス" },
  { color: "#14b8a6", label: "I-Rule（中間推論）" },
  { color: "#ef4444", label: "V-Rule（違反検出）" },
  { color: "#64748b", label: "法令条文" },
];

type HierarchyEntry = { child: string; parent: string; childLabel: string; parentLabel: string };

function useGraphData(
  classes: ReturnType<typeof useListFiboClasses>["data"],
  swrlRules: ReturnType<typeof useListSwrlRules>["data"],
  articles: ReturnType<typeof useListArticles>["data"],
  hierarchy: HierarchyEntry[]
) {
  return useMemo(() => {
    const nodes: { id: string; name: string; val: number; color: string; nodeType: string; label: string }[] = [];
    const links: { source: string; target: string; label: string; color: string }[] = [];
    const seenNodes = new Set<string>();

    const addNode = (id: string, name: string, val: number, color: string, nodeType: string, label: string) => {
      if (!seenNodes.has(id)) {
        seenNodes.add(id);
        nodes.push({ id, name, val, color, nodeType, label });
      }
    };

    // FiboClass nodes
    (classes ?? []).forEach((fc) => {
      addNode(
        `fc:${fc.localName}`,
        fc.localName,
        fc.usageType.includes("直接使用") ? 7 : 5,
        fiboNodeColor(fc.usageType),
        "fiboClass",
        fc.japaneseLabel
      );
    });

    // SwrlRule nodes
    (swrlRules ?? []).forEach((r) => {
      addNode(
        `rule:${r.ruleId}`,
        r.ruleId,
        r.ruleType === "V-Rule" ? 5 : 4,
        ruleNodeColor(r.ruleType),
        "swrlRule",
        r.ruleName
      );

      // Rule → FiboClass edges (REFERENCES_FIBO)
      (r.fiboReferences ?? []).forEach((ref) => {
        const localName = ref.includes(":") ? ref.split(":")[1] : ref;
        const fcId = `fc:${localName}`;
        if (seenNodes.has(fcId) || (classes ?? []).some((c) => c.localName === localName)) {
          if (!seenNodes.has(fcId)) {
            addNode(fcId, localName ?? "", 4, "#94a3b8", "fiboClass", "");
          }
          links.push({ source: `rule:${r.ruleId}`, target: fcId, label: "参照", color: "rgba(148,163,184,0.45)" });
        }
      });
    });

    // Article nodes
    (articles ?? []).forEach((a) => {
      addNode(`art:${a.id}`, a.articleNumber, 9, "#64748b", "article", a.title);
    });

    // SUB_CLASS_OF hierarchy edges
    hierarchy.forEach((h) => {
      const childId = `fc:${h.child}`;
      const parentId = `fc:${h.parent}`;
      if (seenNodes.has(childId) && seenNodes.has(parentId)) {
        links.push({ source: childId, target: parentId, label: "subClassOf", color: "rgba(99,102,241,0.4)" });
      }
    });

    // Article → linked SWRL rules edges (I-Rule and V-Rule have legalBasis referencing articles)
    const articleKeywords: Record<string, string[]> = {
      "art-40":          ["第40条", "V-M1-01", "V-M1-02", "V-M1-03", "V-M1-06", "V-M1-07", "V-M1-10", "I-M1-02", "I-M1-03", "I-M1-04", "I-M1-05", "I-M1-06"],
      "art-40-2":        ["第40条の2", "V-M2-01", "V-M2-02"],
      "art-37-3":        ["第37条の3", "V-M2-01"],
      "art-cabinet-117": ["内閣府令", "I-M1-01", "V-M1-04", "V-M1-05"],
    };
    (articles ?? []).forEach((a) => {
      const ruleIds = articleKeywords[a.id] ?? [];
      (swrlRules ?? []).forEach((r) => {
        if (ruleIds.some((k) => r.ruleId === k || (r.legalBasis ?? "").includes(k))) {
          links.push({ source: `art:${a.id}`, target: `rule:${r.ruleId}`, label: "根拠", color: "rgba(100,116,139,0.3)" });
        }
      });
    });

    return { nodes, links };
  }, [classes, swrlRules, articles, hierarchy]);
}

// ── Main component ────────────────────────────────────────────────────────────

export default function FiboMap() {
  const { data: classes, isLoading: loadingClasses } = useListFiboClasses();
  const { data: requirements, isLoading: loadingReqs } = useListRequirements();
  const { data: articles } = useListArticles();
  const { data: swrlRules } = useListSwrlRules();

  const [search, setSearch] = useState("");
  const [expandedArticles, setExpandedArticles] = useState<Set<string>>(new Set(["art-40"]));
  const [activeTab, setActiveTab] = useState("table");

  // Fetch hierarchy from Neo4j endpoint
  const [hierarchy, setHierarchy] = useState<HierarchyEntry[]>([]);
  const [hierarchyLoading, setHierarchyLoading] = useState(false);

  const fetchHierarchy = useCallback(async () => {
    setHierarchyLoading(true);
    try {
      const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
      const r = await fetch(`${BASE}/api/m1/fibo/hierarchy`);
      if (r.ok) {
        const data = await r.json();
        setHierarchy(data.hierarchy ?? []);
      }
    } catch (_) {
      // silent — static fallback still works
    } finally {
      setHierarchyLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "graph") fetchHierarchy();
  }, [activeTab, fetchHierarchy]);

  const toggleArticle = (id: string) => {
    setExpandedArticles((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  /* ── Derived data for table/article views ── */
  const mappingRows = useMemo(() => {
    return (requirements ?? []).flatMap((req) => {
      const article = articles?.find((a) => a.id === req.articleId);
      const rules = (swrlRules ?? []).filter((r) => (req.ruleIds ?? []).includes(r.ruleId));
      return (req.fiboClasses ?? []).map((fc) => {
        const fiboClass = (classes ?? []).find((c) => c.localName === fc);
        return {
          reqId: req.requirementId,
          reqTitle: req.title,
          articleId: req.articleId,
          articleNumber: article?.articleNumber ?? req.articleNumber ?? "",
          articleTitle: article?.title ?? "",
          fiboClass: fc,
          fiboLabel: fiboClass?.japaneseLabel ?? "",
          fiboUsageType: fiboClass?.usageType ?? "",
          rules: rules.map((r) => ({ id: r.ruleId, type: r.ruleType })),
        };
      });
    });
  }, [requirements, articles, swrlRules, classes]);

  const byArticle = useMemo(() => {
    const map: Record<string, { articleId: string; articleNumber: string; articleTitle: string; requirements: typeof requirements }> = {};
    (requirements ?? []).forEach((req) => {
      const art = articles?.find((a) => a.id === req.articleId);
      if (!map[req.articleId]) {
        map[req.articleId] = {
          articleId: req.articleId,
          articleNumber: art?.articleNumber ?? req.articleNumber ?? "",
          articleTitle: art?.title ?? "",
          requirements: [],
        };
      }
      map[req.articleId].requirements!.push(req);
    });
    return Object.values(map);
  }, [requirements, articles]);

  const byFibo = useMemo(() => {
    const map: Record<string, { fc: string; label: string; usageType: string; reqs: string[]; rules: string[] }> = {};
    (requirements ?? []).forEach((req) => {
      (req.fiboClasses ?? []).forEach((fc) => {
        if (!map[fc]) {
          const fiboClass = (classes ?? []).find((c) => c.localName === fc);
          map[fc] = { fc, label: fiboClass?.japaneseLabel ?? "", usageType: fiboClass?.usageType ?? "", reqs: [], rules: [] };
        }
        map[fc].reqs.push(req.requirementId);
        (req.ruleIds ?? []).forEach((r) => {
          if (!map[fc].rules.includes(r)) map[fc].rules.push(r);
        });
      });
    });
    return Object.values(map).sort((a, b) => b.reqs.length - a.reqs.length);
  }, [requirements, classes]);

  const filteredRows = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return mappingRows;
    return mappingRows.filter(
      (r) =>
        r.fiboClass.toLowerCase().includes(q) ||
        r.fiboLabel.includes(search) ||
        r.reqId.toLowerCase().includes(q) ||
        r.articleNumber.includes(search)
    );
  }, [mappingRows, search]);

  const isLoading = loadingClasses || loadingReqs;

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Map className="w-7 h-7 text-primary" />
              オントロジー マップ一覧
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P21</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            法令条文 → 法令要件 → FIBOクラス → SWRLルール の全マッピング一覧
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 border-blue-200 text-blue-700 hover:bg-blue-50 whitespace-nowrap"
          onClick={() => setActiveTab("graph")}
        >
          <Network className="w-4 h-4" />
          グラフ図で表示
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: "法令条文", value: articles?.length ?? 0, icon: BookOpen, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "法令要件", value: requirements?.length ?? 0, icon: Scale, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "FIBOクラス数", value: byFibo.length, icon: Layers, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "マッピング数", value: mappingRows.length, icon: Map, color: "text-teal-600", bg: "bg-teal-50" },
          { label: "SWRLルール", value: swrlRules?.length ?? 0, icon: Code2, color: "text-rose-600", bg: "bg-rose-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pipeline diagram */}
      <Card className="bg-white border-border shadow-sm px-6 py-4">
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { label: "法令条文", sub: `${articles?.length ?? 0}件`, color: "border-amber-200 bg-amber-50 text-amber-700" },
            { label: "法令要件", sub: `${requirements?.length ?? 0}件`, color: "border-blue-200 bg-blue-50 text-blue-700" },
            { label: "FIBOクラス", sub: `${byFibo.length}クラス`, color: "border-purple-200 bg-purple-50 text-purple-700" },
            { label: "SWRLルール", sub: `${swrlRules?.length ?? 0}ルール`, color: "border-rose-200 bg-rose-50 text-rose-700" },
          ].map((node, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`border-2 rounded-lg px-4 py-2 text-center min-w-[100px] ${node.color}`}>
                <div className="text-xs font-semibold">{node.label}</div>
                <div className="text-[10px] opacity-70">{node.sub}</div>
              </div>
              {i < 3 && <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />}
            </div>
          ))}
          <div className="ml-auto text-[11px] text-slate-400">
            マッピング総数: <span className="font-bold text-slate-600">{mappingRows.length}</span>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white border border-border shadow-sm h-9">
          <TabsTrigger value="table" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            マッピングテーブル ({filteredRows.length})
          </TabsTrigger>
          <TabsTrigger value="byarticle" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            条文別ビュー ({byArticle.length})
          </TabsTrigger>
          <TabsTrigger value="byfibo" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            FIBOクラス別 ({byFibo.length})
          </TabsTrigger>
          <TabsTrigger value="graph" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 flex items-center gap-1">
            <Network className="w-3 h-3" />
            グラフ図
          </TabsTrigger>
        </TabsList>

        {/* ── Tab 1: Full table ── */}
        <TabsContent value="table" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <div className="p-4 border-b border-border flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="クラス名・要件ID・条文番号で検索..."
                  className="pl-8 h-8 text-xs"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-muted-foreground font-medium border-b border-border text-left">
                  <tr>
                    <th className="px-4 py-3 text-xs">条文</th>
                    <th className="px-4 py-3 text-xs">要件ID</th>
                    <th className="px-4 py-3 text-xs">要件タイトル</th>
                    <th className="px-4 py-3 text-xs">FIBOクラス</th>
                    <th className="px-4 py-3 text-xs">種別</th>
                    <th className="px-4 py-3 text-xs">SWRLルール</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredRows.map((row, i) => (
                    <tr key={i} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-2.5">
                        <Badge variant="outline" className="text-[10px] font-mono bg-amber-50 text-amber-700 border-amber-200 whitespace-nowrap">
                          {row.articleNumber}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="font-mono text-xs font-bold text-primary">{row.reqId}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs text-slate-700">{row.reqTitle}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="font-mono text-[11px] font-semibold text-slate-800">{row.fiboClass}</div>
                        {row.fiboLabel && <div className="text-[10px] text-slate-400">{row.fiboLabel}</div>}
                      </td>
                      <td className="px-4 py-2.5">
                        {row.fiboUsageType && (
                          <Badge variant="outline" className={cn("text-[9px]", USAGE_STYLE[row.fiboUsageType])}>
                            {row.fiboUsageType}
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {row.rules.map((r) => (
                            <Badge key={r.id} variant="outline" className={cn("text-[9px] font-mono", RULE_STYLE[r.type])}>
                              {r.id}
                            </Badge>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* ── Tab 2: 条文別ビュー ── */}
        <TabsContent value="byarticle" className="mt-3 space-y-3">
          {byArticle.map((group) => {
            const isOpen = expandedArticles.has(group.articleId);
            return (
              <Card key={group.articleId} className="bg-white border-border shadow-sm overflow-hidden">
                <button
                  onClick={() => toggleArticle(group.articleId)}
                  className="w-full px-5 py-3.5 flex items-center gap-3 hover:bg-muted/30 transition-colors border-b border-border/50"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="font-mono text-xs font-bold text-amber-700">{group.articleNumber}</span>
                    <span className="ml-2 text-sm font-semibold text-slate-700">{group.articleTitle}</span>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">{group.requirements?.length ?? 0} 要件</Badge>
                  {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                </button>
                {isOpen && (
                  <div className="divide-y divide-slate-50">
                    {(group.requirements ?? []).map((req) => {
                      const rules = (swrlRules ?? []).filter((r) => (req.ruleIds ?? []).includes(r.ruleId));
                      return (
                        <div key={req.id} className="px-5 py-3 bg-white">
                          <div className="flex items-start gap-3 mb-2">
                            <Scale className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <span className="font-mono text-xs font-bold text-primary">{req.requirementId}</span>
                              <span className="ml-2 text-xs font-semibold text-slate-700">{req.title}</span>
                            </div>
                          </div>
                          <div className="ml-6 space-y-1.5">
                            <div className="flex flex-wrap gap-1.5 items-center">
                              <span className="text-[10px] text-slate-400 font-medium">FIBOクラス:</span>
                              {(req.fiboClasses ?? []).map((fc) => {
                                const fiboClass = (classes ?? []).find((c) => c.localName === fc);
                                return (
                                  <div key={fc} className="flex items-center gap-1">
                                    <Badge variant="outline" className={cn("text-[9px] font-mono", fiboClass ? USAGE_STYLE[fiboClass.usageType] : "")}>
                                      {fc}
                                    </Badge>
                                  </div>
                                );
                              })}
                            </div>
                            <div className="flex flex-wrap gap-1.5 items-center">
                              <span className="text-[10px] text-slate-400 font-medium">SWRLルール:</span>
                              {rules.map((r) => (
                                <Badge key={r.id} variant="outline" className={cn("text-[9px] font-mono", RULE_STYLE[r.ruleType])}>
                                  {r.ruleId}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })}
        </TabsContent>

        {/* ── Tab 3: FIBOクラス別 ── */}
        <TabsContent value="byfibo" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-muted-foreground font-medium border-b border-border text-left">
                  <tr>
                    <th className="px-5 py-3 text-xs">FIBOクラス</th>
                    <th className="px-5 py-3 text-xs">日本語ラベル</th>
                    <th className="px-5 py-3 text-xs">種別</th>
                    <th className="px-5 py-3 text-xs">対応要件</th>
                    <th className="px-5 py-3 text-xs">関連SWRLルール</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {byFibo.map((item) => (
                    <tr key={item.fc} className="hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-3">
                        <div className="font-mono text-[12px] font-bold text-slate-800">{item.fc}</div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-0.5">
                          <ExternalLink className="w-2.5 h-2.5" />URI
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-700">{item.label || "—"}</td>
                      <td className="px-5 py-3">
                        {item.usageType && (
                          <Badge variant="outline" className={cn("text-[9px]", USAGE_STYLE[item.usageType])}>
                            {item.usageType}
                          </Badge>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1">
                          {item.reqs.map((r) => (
                            <Badge key={r} variant="outline" className="text-[9px] font-mono bg-blue-50 text-blue-700 border-blue-200">
                              {r}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1">
                          {item.rules.map((r) => {
                            const rule = (swrlRules ?? []).find((s) => s.ruleId === r);
                            return (
                              <Badge key={r} variant="outline" className={cn("text-[9px] font-mono", rule ? RULE_STYLE[rule.ruleType] : "")}>
                                {r}
                              </Badge>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* ── Tab 4: グラフ図 ── */}
        <TabsContent value="graph" className="mt-3">
          <OntologyGraph
            classes={classes}
            swrlRules={swrlRules}
            articles={articles}
            hierarchy={hierarchy}
            hierarchyLoading={hierarchyLoading}
            onRefresh={fetchHierarchy}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ── OntologyGraph sub-component ───────────────────────────────────────────────

function OntologyGraph({
  classes,
  swrlRules,
  articles,
  hierarchy,
  hierarchyLoading,
  onRefresh,
}: {
  classes: ReturnType<typeof useListFiboClasses>["data"];
  swrlRules: ReturnType<typeof useListSwrlRules>["data"];
  articles: ReturnType<typeof useListArticles>["data"];
  hierarchy: HierarchyEntry[];
  hierarchyLoading: boolean;
  onRefresh: () => void;
}) {
  const fgRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 900, height: 580 });
  const [hoveredNode, setHoveredNode] = useState<{ id: string; name: string; label: string; nodeType: string } | null>(null);
  const [filter, setFilter] = useState<"all" | "fibo" | "rules" | "hierarchy">("all");

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const rawGraphData = useGraphData(classes, swrlRules, articles, hierarchy);

  const graphData = useMemo(() => {
    if (filter === "all") return rawGraphData;
    if (filter === "fibo") {
      const nodes = rawGraphData.nodes.filter((n) => n.nodeType === "fiboClass");
      const nodeIds = new Set(nodes.map((n) => n.id));
      const links = rawGraphData.links.filter(
        (l) => nodeIds.has(String(l.source)) && nodeIds.has(String(l.target)) && l.label === "subClassOf"
      );
      return { nodes, links };
    }
    if (filter === "rules") {
      const nodes = rawGraphData.nodes.filter((n) => n.nodeType === "swrlRule" || n.nodeType === "fiboClass");
      const nodeIds = new Set(nodes.map((n) => n.id));
      const links = rawGraphData.links.filter(
        (l) => nodeIds.has(String(l.source)) && nodeIds.has(String(l.target)) && l.label === "参照"
      );
      return { nodes, links };
    }
    // hierarchy filter
    const nodes = rawGraphData.nodes.filter((n) => n.nodeType === "article" || n.nodeType === "swrlRule");
    const nodeIds = new Set(nodes.map((n) => n.id));
    const links = rawGraphData.links.filter(
      (l) => nodeIds.has(String(l.source)) && nodeIds.has(String(l.target)) && l.label === "根拠"
    );
    return { nodes, links };
  }, [rawGraphData, filter]);

  // ノード反発力・リンク距離設定（graphData変更ごとに再適用）
  useEffect(() => {
    if (!fgRef.current || graphData.nodes.length === 0) return;
    fgRef.current.d3Force("charge")?.strength(-320).distanceMax(500);
    fgRef.current.d3Force("link")?.distance(110).strength(0.4);
    fgRef.current.d3Force("center")?.strength(0.04);
    fgRef.current.d3ReheatSimulation?.();
  }, [graphData]);

  const nodeTypeLabel = (t: string) => {
    if (t === "fiboClass") return "FIBOクラス";
    if (t === "swrlRule") return "SWRLルール";
    if (t === "article") return "法令条文";
    return t;
  };

  const FILTERS = [
    { value: "all",       label: "全体表示" },
    { value: "fibo",      label: "FIBO階層のみ" },
    { value: "rules",     label: "ルール参照のみ" },
    { value: "hierarchy", label: "条文→ルールのみ" },
  ] as const;

  return (
    <Card className="bg-white border-border shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-2.5 border-b border-border flex items-center gap-3 flex-wrap">
        <Network className="w-4 h-4 text-blue-600 flex-shrink-0" />
        <span className="text-xs font-semibold text-slate-700">FIBOオントロジー グラフ図</span>
        <div className="flex items-center gap-1 ml-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "px-2.5 py-1 rounded text-[11px] font-medium transition-colors border",
                filter === f.value
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={onRefresh}
            disabled={hierarchyLoading}
            className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 text-slate-500 disabled:opacity-50"
            title="Neo4j階層データを再取得"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", hierarchyLoading && "animate-spin")} />
          </button>
          <button
            onClick={() => fgRef.current?.zoom(fgRef.current.zoom() * 1.25, 300)}
            className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 text-slate-500"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => fgRef.current?.zoom(fgRef.current.zoom() / 1.25, 300)}
            className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 text-slate-500"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => fgRef.current?.zoomToFit(400, 40)}
            className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 text-slate-500"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Graph canvas */}
      <div className="relative" style={{ height: 580 }} ref={containerRef}>
        {/* Legend */}
        <div className="absolute top-3 left-3 z-10 bg-white/95 backdrop-blur border border-slate-200 rounded-lg p-3 shadow-sm space-y-1.5">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-100">凡例</p>
          {LEGEND.map((l) => (
            <div key={l.label} className="flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: l.color }}
              />
              <span className="text-[10px] text-slate-600 whitespace-nowrap">{l.label}</span>
            </div>
          ))}
          <div className="border-t border-slate-100 pt-1.5 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-px border-t border-dashed border-indigo-400" />
              <span className="text-[10px] text-slate-500">subClassOf</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-px border-t border-slate-300" />
              <span className="text-[10px] text-slate-500">参照・根拠</span>
            </div>
          </div>
        </div>

        {/* Node hover info */}
        {hoveredNode && (
          <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur border border-slate-200 rounded-lg p-3 shadow-sm max-w-[220px]">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{nodeTypeLabel(hoveredNode.nodeType)}</p>
            <p className="text-xs font-bold text-slate-800 font-mono break-all">{hoveredNode.name}</p>
            {hoveredNode.label && (
              <p className="text-[11px] text-slate-500 mt-0.5">{hoveredNode.label}</p>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="absolute bottom-3 left-3 z-10 bg-white/90 border border-slate-200 rounded-lg px-3 py-2 font-mono text-[10px] text-slate-500">
          ノード: <span className="font-bold text-slate-700">{graphData.nodes.length}</span>
          {" / "}
          エッジ: <span className="font-bold text-slate-700">{graphData.links.length}</span>
        </div>

        <ForceGraph2D
          ref={fgRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          nodeId="id"
          nodeLabel={(node: any) => `${node.name}${node.label ? ` — ${node.label}` : ""}`}
          nodeColor={(node: any) => node.color}
          nodeVal={(node: any) => node.val}
          nodeRelSize={5}
          linkColor={(link: any) => link.color ?? "rgba(148,163,184,0.4)"}
          linkWidth={1.2}
          linkDirectionalArrowLength={4}
          linkDirectionalArrowRelPos={1}
          linkDirectionalParticles={1}
          linkDirectionalParticleSpeed={0.004}
          linkDirectionalParticleWidth={2}
          linkCurvature={0.12}
          backgroundColor="#ffffff"
          onNodeHover={(node: any) =>
            setHoveredNode(node ? { id: node.id, name: node.name, label: node.label ?? "", nodeType: node.nodeType } : null)
          }
          onNodeClick={(node: any) => {
            fgRef.current?.centerAt(node.x, node.y, 600);
            fgRef.current?.zoom(3, 800);
          }}
          nodeCanvasObjectMode={() => "after"}
          nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
            if (globalScale < 1.2) return;
            const label = node.name as string;
            const fontSize = Math.max(8, 12 / globalScale);
            ctx.font = `${fontSize}px Inter, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillStyle = "#1e293b";
            ctx.fillText(label, node.x as number, (node.y as number) + 7);
          }}
          cooldownTicks={200}
          d3AlphaDecay={0.015}
          d3VelocityDecay={0.25}
          onEngineStop={() => fgRef.current?.zoomToFit(400, 40)}
        />
      </div>
    </Card>
  );
}

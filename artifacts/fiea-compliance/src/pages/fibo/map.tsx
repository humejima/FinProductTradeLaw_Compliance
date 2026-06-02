import { useState, useMemo } from "react";
import {
  useListFiboClasses,
  useListRequirements,
  useListArticles,
  useListSwrlRules,
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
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

export default function FiboMap() {
  const { data: classes, isLoading: loadingClasses } = useListFiboClasses();
  const { data: requirements, isLoading: loadingReqs } = useListRequirements();
  const { data: articles } = useListArticles();
  const { data: swrlRules } = useListSwrlRules();

  const [search, setSearch] = useState("");
  const [expandedArticles, setExpandedArticles] = useState<Set<string>>(new Set(["art-40"]));

  const toggleArticle = (id: string) => {
    setExpandedArticles((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  /* ── Derived data ── */
  const mappingRows = useMemo(() => {
    return (requirements ?? []).flatMap((req) => {
      const article = articles?.find((a) => a.id === req.articleId);
      const rules = (swrlRules ?? []).filter((r) =>
        (req.ruleIds ?? []).includes(r.ruleId)
      );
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
      <Tabs defaultValue="table">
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
      </Tabs>
    </div>
  );
}

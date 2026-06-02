import { useState, useMemo } from "react";
import {
  useListFiboClasses,
  useListRequirements,
} from "@workspace/api-client-react";
import type { FiboClass } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import {
  Database,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Download,
  Upload,
  RefreshCcw,
  Layers,
  X,
  GitBranch,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const USAGE_STYLE: Record<string, string> = {
  "FIBO直接使用": "bg-blue-50 text-blue-700 border-blue-200",
  "FSA拡張": "bg-purple-50 text-purple-700 border-purple-200",
  "FSA独自定義": "bg-amber-50 text-amber-700 border-amber-200",
};

const MODULE_COLOR: Record<string, string> = {
  "fibo-fbc-pas": "bg-sky-50 text-sky-700",
  "fibo-fbc-fi": "bg-indigo-50 text-indigo-700",
  "fibo-fnd": "bg-teal-50 text-teal-700",
  "fsa": "bg-rose-50 text-rose-700",
};

function moduleColor(module: string) {
  for (const [prefix, cls] of Object.entries(MODULE_COLOR)) {
    if (module.startsWith(prefix)) return cls;
  }
  return "bg-slate-100 text-slate-600";
}

interface EditDialogProps {
  target: FiboClass | null;
  open: boolean;
  onClose: () => void;
}

function EditDialog({ target, open, onClose }: EditDialogProps) {
  const isNew = !target;
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl bg-white">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            {isNew ? "FIBOクラス 新規登録" : `FIBOクラス 編集 — ${target?.localName}`}
          </DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="col-span-2">
            <Label className="text-xs font-medium text-slate-600 mb-1 block">FIBO URI</Label>
            <Input
              defaultValue={target?.fiboUri ?? ""}
              placeholder="https://spec.edmcouncil.org/fibo/..."
              className="font-mono text-xs"
            />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">ローカル名 (prefix:ClassName)</Label>
            <Input defaultValue={target?.localName ?? ""} placeholder="fibo-fbc-pas-caa:Example" className="font-mono text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">FIBOモジュール</Label>
            <Input defaultValue={target?.fiboModule ?? ""} placeholder="fibo-fbc-pas" className="text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">日本語ラベル</Label>
            <Input defaultValue={target?.japaneseLabel ?? ""} placeholder="顧客口座保有者" className="text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">英語ラベル</Label>
            <Input defaultValue={target?.englishLabel ?? ""} placeholder="CustomerAccountHolder" className="text-xs" />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">使用種別</Label>
            <select
              defaultValue={target?.usageType ?? "FIBO直接使用"}
              className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs"
            >
              <option>FIBO直接使用</option>
              <option>FSA拡張</option>
              <option>FSA独自定義</option>
            </select>
          </div>
          <div className="col-span-2">
            <Label className="text-xs font-medium text-slate-600 mb-1 block">定義</Label>
            <textarea
              defaultValue={target?.definition ?? ""}
              rows={2}
              className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="クラスの定義..."
            />
          </div>
          <div className="col-span-2">
            <Label className="text-xs font-medium text-slate-600 mb-1 block">M1適合性での使用コンテキスト</Label>
            <textarea
              defaultValue={target?.m1Usage ?? ""}
              rows={2}
              className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="このクラスがM1適合性原則でどのように使用されるか..."
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            <X className="w-3 h-3 mr-1" />キャンセル
          </Button>
          <Button
            size="sm"
            onClick={onClose}
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white"
          >
            <CheckCircle2 className="w-3 h-3 mr-1" />
            {isNew ? "登録" : "更新"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function OntoManagement() {
  const { data: classes, isLoading } = useListFiboClasses();
  const { data: requirements } = useListRequirements();

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<FiboClass | null | "new">(null);
  const [deleteTarget, setDeleteTarget] = useState<FiboClass | null>(null);

  const reqCountByClass = useMemo(() => {
    const counts: Record<string, number> = {};
    requirements?.forEach((req) => {
      (req.fiboClasses ?? []).forEach((fc) => {
        const local = fc.includes(":") ? fc.split(":")[1] : fc;
        counts[local] = (counts[local] ?? 0) + 1;
      });
    });
    return counts;
  }, [requirements]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return (classes ?? []).filter((c) => {
      const matchSearch =
        !q ||
        c.localName.toLowerCase().includes(q) ||
        c.japaneseLabel.includes(search) ||
        c.fiboUri.toLowerCase().includes(q);
      const matchType = !filterType || c.usageType === filterType;
      return matchSearch && matchType;
    });
  }, [classes, search, filterType]);

  const typeCounts = useMemo(
    () => ({
      "FIBO直接使用": (classes ?? []).filter((c) => c.usageType === "FIBO直接使用").length,
      "FSA拡張": (classes ?? []).filter((c) => c.usageType === "FSA拡張").length,
      "FSA独自定義": (classes ?? []).filter((c) => c.usageType === "FSA独自定義").length,
    }),
    [classes]
  );

  const mappedClasses = useMemo(() => {
    return (classes ?? [])
      .map((c) => {
        const local = c.localName.includes(":") ? c.localName.split(":")[1] : c.localName;
        return { ...c, reqCount: reqCountByClass[local] ?? 0 };
      })
      .filter((c) => c.reqCount > 0)
      .sort((a, b) => b.reqCount - a.reqCount);
  }, [classes, reqCountByClass]);

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-7xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              オントロジー管理
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P23</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            FIBOオントロジークラスの追加・編集・バージョン管理 — Neo4j スキーマ同期
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs">
            <Upload className="w-3.5 h-3.5 mr-1.5" />OWL インポート
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            <Download className="w-3.5 h-3.5 mr-1.5" />エクスポート
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            <RefreshCcw className="w-3.5 h-3.5 mr-1.5" />Neo4j 同期
          </Button>
          <Button
            size="sm"
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => setEditTarget("new")}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />クラス追加
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総クラス数", value: classes?.length ?? 0, icon: Database, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "FIBO直接使用", value: typeCounts["FIBO直接使用"], icon: Layers, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "FSA拡張", value: typeCounts["FSA拡張"], icon: GitBranch, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "FSA独自定義", value: typeCounts["FSA独自定義"], icon: AlertCircle, color: "text-amber-600", bg: "bg-amber-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="classes">
        <TabsList className="bg-white border border-border shadow-sm h-9">
          <TabsTrigger value="classes" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            クラス一覧 ({classes?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="mapping" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            要件マッピング ({mappedClasses.length})
          </TabsTrigger>
          <TabsTrigger value="modules" className="text-xs data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
            モジュール別
          </TabsTrigger>
        </TabsList>

        {/* ── Tab 1: クラス一覧 ── */}
        <TabsContent value="classes" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            {/* Filter bar */}
            <div className="p-4 border-b border-border flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="クラス名・URI・日本語ラベルで検索..."
                  className="pl-8 h-8 text-xs"
                />
              </div>
              <div className="flex items-center gap-1">
                {[null, "FIBO直接使用", "FSA拡張", "FSA独自定義"].map((t) => (
                  <button
                    key={t ?? "all"}
                    onClick={() => setFilterType(t)}
                    className={cn(
                      "px-2.5 py-1 rounded text-[11px] font-medium border transition-colors",
                      filterType === t
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                    )}
                  >
                    {t ?? "全種別"}
                  </button>
                ))}
              </div>
              <span className="text-xs text-muted-foreground ml-auto">
                {filtered.length} / {classes?.length ?? 0} 件
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-muted-foreground font-medium border-b border-border text-left">
                  <tr>
                    <th className="px-5 py-3 text-xs">クラス / URI</th>
                    <th className="px-5 py-3 text-xs">日本語ラベル</th>
                    <th className="px-5 py-3 text-xs">モジュール</th>
                    <th className="px-5 py-3 text-xs">種別</th>
                    <th className="px-5 py-3 text-xs">要件数</th>
                    <th className="px-5 py-3 text-xs">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((c) => {
                    const local = c.localName.includes(":")
                      ? c.localName.split(":")[1]
                      : c.localName;
                    const reqCount = reqCountByClass[local] ?? 0;
                    return (
                      <tr key={c.id} className="hover:bg-muted/30 transition-colors group">
                        <td className="px-5 py-3">
                          <div className="font-mono text-[12px] font-bold text-slate-800">
                            {c.localName}
                          </div>
                          <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-400 font-mono">
                            <span className="truncate max-w-[260px]">{c.fiboUri}</span>
                            <ExternalLink className="w-2.5 h-2.5 flex-shrink-0" />
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="text-xs font-medium text-slate-700">{c.japaneseLabel}</div>
                          <div className="text-[10px] text-slate-400 italic">{c.englishLabel}</div>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={cn(
                              "text-[10px] font-mono px-1.5 py-0.5 rounded font-medium",
                              moduleColor(c.fiboModule)
                            )}
                          >
                            {c.fiboModule}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <Badge
                            variant="outline"
                            className={cn("text-[10px]", USAGE_STYLE[c.usageType])}
                          >
                            {c.usageType}
                          </Badge>
                        </td>
                        <td className="px-5 py-3">
                          {reqCount > 0 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
                              {reqCount}
                            </span>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-slate-400 hover:text-blue-600"
                              onClick={() => setEditTarget(c)}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-slate-400 hover:text-red-600"
                              onClick={() => setDeleteTarget(c)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* ── Tab 2: 要件マッピング ── */}
        <TabsContent value="mapping" className="mt-3">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="pb-3 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">FIBOクラス × 法令要件 マッピング</CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-muted-foreground font-medium border-b border-border text-left">
                  <tr>
                    <th className="px-5 py-3 text-xs">FIBOクラス</th>
                    <th className="px-5 py-3 text-xs">日本語ラベル</th>
                    <th className="px-5 py-3 text-xs">種別</th>
                    <th className="px-5 py-3 text-xs">要件件数</th>
                    <th className="px-5 py-3 text-xs">マッピング要件</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {mappedClasses.map((c) => {
                    const local = c.localName.includes(":") ? c.localName.split(":")[1] : c.localName;
                    const mappedReqs = (requirements ?? []).filter((r) =>
                      (r.fiboClasses ?? []).some((fc) =>
                        (fc.includes(":") ? fc.split(":")[1] : fc) === local
                      )
                    );
                    return (
                      <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-5 py-3 font-mono text-[12px] font-bold text-slate-800">
                          {c.localName}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-700">{c.japaneseLabel}</td>
                        <td className="px-5 py-3">
                          <Badge variant="outline" className={cn("text-[10px]", USAGE_STYLE[c.usageType])}>
                            {c.usageType}
                          </Badge>
                        </td>
                        <td className="px-5 py-3">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
                            {c.reqCount}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap gap-1">
                            {mappedReqs.map((r) => (
                              <Badge
                                key={r.id}
                                variant="outline"
                                className="text-[10px] bg-slate-50 text-slate-600 border-slate-200 font-mono"
                              >
                                {r.requirementId}
                              </Badge>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* ── Tab 3: モジュール別 ── */}
        <TabsContent value="modules" className="mt-3">
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(
              (classes ?? []).reduce<Record<string, FiboClass[]>>((acc, c) => {
                (acc[c.fiboModule] = acc[c.fiboModule] ?? []).push(c);
                return acc;
              }, {})
            )
              .sort((a, b) => b[1].length - a[1].length)
              .map(([mod, items]) => (
                <Card key={mod} className="bg-white border-border shadow-sm">
                  <CardHeader className="pb-2 border-b border-border/50">
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "text-[11px] font-mono font-bold px-2 py-0.5 rounded",
                          moduleColor(mod)
                        )}
                      >
                        {mod}
                      </span>
                      <Badge variant="secondary" className="text-[10px]">
                        {items.length} クラス
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3">
                    <div className="space-y-1.5">
                      {items.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-2 py-1 border-b border-slate-50 last:border-0"
                        >
                          <div>
                            <div className="text-[12px] font-mono font-semibold text-slate-700">
                              {c.localName}
                            </div>
                            <div className="text-[10px] text-slate-400">{c.japaneseLabel}</div>
                          </div>
                          <Badge
                            variant="outline"
                            className={cn("text-[9px] flex-shrink-0", USAGE_STYLE[c.usageType])}
                          >
                            {c.usageType}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit / Add Dialog */}
      <EditDialog
        target={editTarget === "new" ? null : editTarget}
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteTarget !== null} onOpenChange={(v) => !v && setDeleteTarget(null)}>
        <DialogContent className="max-w-sm bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center gap-2 text-red-600">
              <Trash2 className="w-4 h-4" />クラス削除の確認
            </DialogTitle>
          </DialogHeader>
          <div className="py-3">
            <p className="text-sm text-slate-700 mb-3">
              以下のFIBOクラスを削除します。この操作はリバート可能です（バックアップから復元）。
            </p>
            {deleteTarget && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="font-mono text-sm font-bold text-red-700">{deleteTarget.localName}</div>
                <div className="text-xs text-red-500 mt-0.5">{deleteTarget.japaneseLabel}</div>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setDeleteTarget(null)}>
              キャンセル
            </Button>
            <Button
              size="sm"
              className="text-xs bg-red-600 hover:bg-red-700 text-white"
              onClick={() => setDeleteTarget(null)}
            >
              <Trash2 className="w-3 h-3 mr-1" />削除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

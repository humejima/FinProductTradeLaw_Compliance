import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers } from "lucide-react";

const ONTO_CLASSES = [
  { cls: "ConflictOfInterestSituation", status: "Active", version: "1.0", updated: "2026-05-01" },
  { cls: "InformationBarrier",          status: "Active", version: "1.0", updated: "2026-05-01" },
  { cls: "RelatedPartyTransaction",     status: "Active", version: "1.0", updated: "2026-05-01" },
  { cls: "SelfDealingTransaction",      status: "Active", version: "1.0", updated: "2026-05-01" },
  { cls: "ConflictMitigationMeasure",   status: "Active", version: "1.0", updated: "2026-05-01" },
  { cls: "ConflictDisclosureRecord",    status: "Active", version: "1.0", updated: "2026-05-01" },
  { cls: "ConflictOfInterestViolation", status: "Active", version: "1.0", updated: "2026-05-01" },
  { cls: "InformationBarrierViolation", status: "Active", version: "1.0", updated: "2026-05-01" },
];

export default function M4OntologyManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Layers className="w-6 h-6 text-violet-500" />
          オントロジー管理（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M4固有クラスの管理・バージョン管理・更新履歴
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">M4固有クラス一覧</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {ONTO_CLASSES.map((c) => (
              <div key={c.cls} className="px-4 py-3 flex items-center gap-4 text-xs">
                <span className="font-mono font-bold text-violet-700 flex-1">{c.cls}</span>
                <span className="bg-green-100 text-green-700 border border-green-200 text-[9px] font-bold px-1.5 py-0.5 rounded">{c.status}</span>
                <span className="text-slate-400 font-mono">v{c.version}</span>
                <span className="text-slate-400">{c.updated}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

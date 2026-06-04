import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, CheckCircle2 } from "lucide-react";

const ONTOLOGY_STATUS = [
  { label: "fsa:Advertisement クラス定義",              status: "active" },
  { label: "fsa:AdvertisementRecord クラス定義",        status: "active" },
  { label: "fsa:AdvertisingViolation クラス定義",       status: "active" },
  { label: "fsa:ProhibitedExpression クラス定義",       status: "active" },
  { label: "fsa:FeeDisclosureRecord クラス定義",        status: "active" },
  { label: "fsa:RiskDisclosureStatement クラス定義",    status: "active" },
  { label: "ADVERTISES リレーション（Ad→Instrument）", status: "active" },
  { label: "HAS_RECORD リレーション（Ad→Record）",     status: "active" },
  { label: "Neo4j スキーマ制約（:Advertisement）",      status: "active" },
  { label: "M3 SWRLルール登録（17規則）",               status: "active" },
];

export default function M3OntologyManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6 text-slate-500" />
          オント管理（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M3 広告規制オントロジーの管理・状態確認
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">オントロジー状態</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {ONTOLOGY_STATUS.map((s) => (
            <div key={s.label} className="px-5 py-3 border-b border-border/60 last:border-0 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
              <span className="text-sm text-foreground">{s.label}</span>
              <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-green-50 text-green-700 border border-green-200">active</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

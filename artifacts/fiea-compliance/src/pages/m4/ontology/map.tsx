import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers } from "lucide-react";
import { Link } from "wouter";

const ONTO_MAPS = [
  { title: "FIBO-FBC-PAS-CAA", label: "CustomerAccountHolder", color: "bg-blue-100 text-blue-700 border-blue-200", shared: true },
  { title: "FIBO-FBC-FI-FI",   label: "FinancialInstrument",   color: "bg-blue-100 text-blue-700 border-blue-200", shared: true },
  { title: "FIBO-FND-AGR-CTR", label: "WrittenContract",        color: "bg-blue-100 text-blue-700 border-blue-200", shared: true },
  { title: "FSA-M4-COI",       label: "ConflictOfInterestSituation", color: "bg-violet-100 text-violet-700 border-violet-200", shared: false },
  { title: "FSA-M4-IB",        label: "InformationBarrier",     color: "bg-violet-100 text-violet-700 border-violet-200", shared: false },
  { title: "FSA-M4-DISC",      label: "ConflictDisclosureRecord", color: "bg-violet-100 text-violet-700 border-violet-200", shared: false },
  { title: "FSA-M4-VIO",       label: "ConflictOfInterestViolation", color: "bg-red-100 text-red-700 border-red-200", shared: false },
];

export default function M4OntologyMap() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Layers className="w-6 h-6 text-violet-500" />
          オントロジーマップ（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M4 利益相反管理で使用するFIBOモジュールとFSA拡張クラスの全体マップ
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {ONTO_MAPS.map((m) => (
          <Card key={m.title} className={`border shadow-sm ${m.color}`}>
            <CardContent className="p-3">
              <div className="font-mono text-[10px] font-bold mb-1">{m.title}</div>
              <div className="text-[11px]">{m.label}</div>
              <div className="text-[9px] mt-1 opacity-70">{m.shared ? "M1共有クラス" : "M4固有クラス"}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Link href="/m4/ontology/fibo">
          <div className="rounded-lg border border-violet-200 bg-violet-50 p-4 hover:bg-violet-100 transition-colors cursor-pointer">
            <div className="font-semibold text-sm text-violet-700">FIBOビュー</div>
            <div className="text-xs text-violet-500 mt-0.5">FIBOモジュール・URI詳細</div>
          </div>
        </Link>
        <Link href="/m4/ontology/graph">
          <div className="rounded-lg border border-violet-200 bg-violet-50 p-4 hover:bg-violet-100 transition-colors cursor-pointer">
            <div className="font-semibold text-sm text-violet-700">GraphDB</div>
            <div className="text-xs text-violet-500 mt-0.5">クラス関係グラフ・SPARQL</div>
          </div>
        </Link>
      </div>
    </div>
  );
}

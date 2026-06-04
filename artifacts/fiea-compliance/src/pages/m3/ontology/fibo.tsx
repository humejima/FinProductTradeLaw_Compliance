import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Layers } from "lucide-react";

const FIBO_MODULES = [
  { module: "FIBO-FBC-FI-FI",  label: "Financial Instruments",       classes: ["FinancialInstrument"], shared: true  },
  { module: "FIBO-FBC-PAS-CAA", label: "Customer Accounts",          classes: ["CustomerAccountHolder"], shared: true },
  { module: "FIBO-FND-AGR-CTR", label: "Contracts",                  classes: ["WrittenContract"],       shared: true },
  { module: "FSA-M3-ADV",       label: "Advertisement (M3 固有)",    classes: ["Advertisement", "DigitalAdvertisement", "AdvertisementRecord"], shared: false },
  { module: "FSA-M3-VIO",       label: "Advertising Violation (M3)", classes: ["AdvertisingViolation", "PerformanceMisrepresentation", "FeeOmission"], shared: false },
  { module: "FSA-M3-DISC",      label: "Disclosure (M3 固有)",       classes: ["FeeDisclosureRecord", "RiskDisclosureStatement", "ProhibitedExpression"], shared: false },
];

export default function M3FiboView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-indigo-500" />
          FIBOビュー（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M3 広告規制で使用するFIBOモジュールと拡張クラス一覧
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {FIBO_MODULES.map((m) => (
          <Card key={m.module} className={m.shared ? "border-blue-200 bg-blue-50" : "border-violet-200 bg-violet-50"}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono font-bold text-slate-600">{m.module}</CardTitle>
              <p className={m.shared ? "text-xs text-blue-700" : "text-xs text-violet-700"}>{m.label}</p>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-1">
                {m.classes.map((c) => (
                  <span key={c} className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${m.shared ? "bg-blue-100 text-blue-800 border-blue-200" : "bg-violet-100 text-violet-800 border-violet-200"}`}>
                    {c}
                  </span>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-2">{m.shared ? "M1/M2/M3 共用" : "M3 固有拡張"}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

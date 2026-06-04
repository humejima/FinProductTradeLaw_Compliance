import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Layers } from "lucide-react";

const FIBO_MODULES = [
  { module: "FIBO-FBC-PAS-CAA", label: "Customer Accounts（M1共有）",          classes: ["CustomerAccountHolder"],                                                  shared: true  },
  { module: "FIBO-FBC-FI-FI",   label: "Financial Instruments（M1共有）",       classes: ["FinancialInstrument"],                                                     shared: true  },
  { module: "FIBO-FND-AGR-CTR", label: "Contracts（M1共有）",                   classes: ["WrittenContract"],                                                         shared: true  },
  { module: "FSA-M4-COI",       label: "Conflict of Interest（M4固有）",        classes: ["ConflictOfInterestSituation", "RelatedPartyTransaction", "SelfDealingTransaction", "ConflictMitigationMeasure"], shared: false },
  { module: "FSA-M4-IB",        label: "Information Barrier（M4固有）",         classes: ["InformationBarrier"],                                                      shared: false },
  { module: "FSA-M4-DISC",      label: "Conflict Disclosure（M4固有）",         classes: ["ConflictDisclosureRecord"],                                                shared: false },
  { module: "FSA-M4-VIO",       label: "COI Violation（M4固有）",               classes: ["ConflictOfInterestViolation", "InformationBarrierViolation"],              shared: false },
];

const FIBO_URIS = [
  { cls: "fibo-fbc-pas-caa:CustomerAccountHolder", uri: "FBC/ProductsAndServices/ClientsAndAccounts/", note: "利益相反の影響を受ける顧客。開示・同意取得の対象主体", star: true },
  { cls: "fibo-fnd-agr-ctr:WrittenContract",       uri: "FND/Agreements/Contracts/",                  note: "利益相反開示記録（ConflictDisclosureRecord）の親クラス", star: true },
  { cls: "fibo-fbc-fi-fi:FinancialInstrument",     uri: "FBC/FinancialInstruments/FinancialInstruments/", note: "IPO配分・自己勘定取引等の対象となる金融商品", star: true },
];

export default function M4FiboView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-violet-500" />
          FIBOビュー（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M4 利益相反管理で使用するFIBOモジュールと拡張クラス一覧 — M1共有クラスを最大限再利用
        </p>
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-2 gap-4">
        {FIBO_MODULES.map((m) => (
          <Card key={m.module} className={m.shared ? "border-blue-200 bg-blue-50" : "border-violet-200 bg-violet-50"}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono font-bold text-slate-600">{m.module}</CardTitle>
              <p className={m.shared ? "text-xs text-blue-700" : "text-xs text-violet-700"}>
                {m.label}
              </p>
            </CardHeader>
            <CardContent className="pt-0 space-y-1">
              {m.classes.map((cls) => (
                <div key={cls} className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                  m.shared ? "bg-blue-100 text-blue-800" : "bg-violet-100 text-violet-800"
                }`}>
                  {cls}
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FIBO URI table */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Layers className="w-4 h-4 text-violet-500" />
            FIBO URI テーブル — M1共有クラス（★そのまま使用）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {FIBO_URIS.map((u) => (
              <div key={u.cls} className="px-4 py-3 flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  {u.star && <span className="text-amber-500 text-xs font-bold">★</span>}
                  <span className="font-mono text-[11px] font-bold text-violet-700">{u.cls}</span>
                </div>
                <div className="font-mono text-[9px] text-slate-400 ml-4">
                  https://spec.edmcouncil.org/fibo/ontology/{u.uri}
                </div>
                <div className="text-[10px] text-slate-500 ml-4">{u.note}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* FIBO alignment policy */}
      <Card className="bg-slate-900 border-slate-700 shadow-sm">
        <CardHeader className="pb-2 border-b border-slate-700">
          <CardTitle className="text-xs font-semibold text-slate-200">FIBO整合方針（M4利益相反管理）</CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-2 text-[10px] font-mono text-slate-400">
          <div><span className="text-violet-400">★ そのまま使用：</span> fibo-fbc-pas-caa:CustomerAccountHolder / fibo-fbc-fi-fi:FinancialInstrument / fibo-fnd-agr-ctr:WrittenContract</div>
          <div><span className="text-violet-400">○ 独自定義：</span> fsa:ConflictOfInterestSituation / fsa:InformationBarrier / fsa:RelatedPartyTransaction / fsa:ConflictDisclosureRecord</div>
          <div><span className="text-slate-500">// 利益相反状況はFIBOに直接対応クラスがないためfsa独自クラスで定義</span></div>
          <div><span className="text-slate-500">// ConflictDisclosureRecord は fibo-fnd-agr-ctr:WrittenContract のサブクラスとして定義</span></div>
        </CardContent>
      </Card>
    </div>
  );
}

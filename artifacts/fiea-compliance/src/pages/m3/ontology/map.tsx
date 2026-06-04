import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers, ArrowRight, Network } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const FIBO_NODES = [
  { uri: "fibo-fbc-fi-fi:FinancialInstrument", label: "FinancialInstrument", source: "FIBO-FBC", shared: true, note: "M1/M2と共有。広告対象商品の基底クラス。" },
  { uri: "fibo-fbc-pas-caa:CustomerAccountHolder", label: "CustomerAccountHolder", source: "FIBO-FBC", shared: true, note: "M1/M2と共有。広告対象顧客クラス。" },
  { uri: "fibo-fnd-agr-ctr:WrittenContract", label: "WrittenContract", source: "FIBO-FND", shared: true, note: "M1/M2と共有。審査記録の上位概念として間接参照。" },
  { uri: "fsa:Advertisement", label: "Advertisement", source: "fsa-M3", shared: false, note: "広告・勧誘資料の基底クラス。全広告種別の親クラス。" },
  { uri: "fsa:DigitalAdvertisement", label: "DigitalAdvertisement", source: "fsa-M3", shared: false, note: "subClassOf fsa:Advertisement。Web/SNS等の電子広告。" },
  { uri: "fsa:AdvertisementRecord", label: "AdvertisementRecord", source: "fsa-M3", shared: false, note: "広告審査記録。承認ステータス・審査日・承認者を保持。" },
  { uri: "fsa:ProhibitedExpression", label: "ProhibitedExpression", source: "fsa-M3", shared: false, note: "禁止表現インスタンス（断定的判断・誇大表示等）。" },
  { uri: "fsa:FeeDisclosureRecord", label: "FeeDisclosureRecord", source: "fsa-M3", shared: false, note: "手数料表示記録。表示完全性・実費との一致フラグ。" },
  { uri: "fsa:RiskDisclosureStatement", label: "RiskDisclosureStatement", source: "fsa-M3", shared: false, note: "リスク表示記録。リスク区分別の表示充足状況。" },
  { uri: "fsa:AdvertisingViolation", label: "AdvertisingViolation", source: "fsa-M3", shared: false, note: "subClassOf fsa:ComplianceViolation。広告規制違反の基底クラス。" },
  { uri: "fsa:PerformanceMisrepresentation", label: "PerformanceMisrepresentation", source: "fsa-M3", shared: false, note: "subClassOf fsa:AdvertisingViolation。過去実績の誇大表示違反。" },
  { uri: "fsa:FeeOmission", label: "FeeOmission", source: "fsa-M3", shared: false, note: "subClassOf fsa:AdvertisingViolation。手数料表示欠如違反（内閣府令72条）。" },
];

const RELATIONS = [
  { from: "fsa:Advertisement",       rel: "ADVERTISES",               to: "fibo-fbc-fi-fi:FinancialInstrument" },
  { from: "fsa:Advertisement",       rel: "HAS_RECORD",               to: "fsa:AdvertisementRecord" },
  { from: "fsa:Advertisement",       rel: "CONTAINS_PROHIBITED",      to: "fsa:ProhibitedExpression" },
  { from: "fsa:Advertisement",       rel: "HAS_FEE_DISCLOSURE",       to: "fsa:FeeDisclosureRecord" },
  { from: "fsa:Advertisement",       rel: "HAS_RISK_DISCLOSURE",      to: "fsa:RiskDisclosureStatement" },
  { from: "fsa:AdvertisingViolation","rel": "RELATED_TO",             to: "fsa:Advertisement" },
  { from: "fsa:DigitalAdvertisement", rel: "subClassOf",              to: "fsa:Advertisement" },
  { from: "fsa:PerformanceMisrepresentation", rel: "subClassOf",      to: "fsa:AdvertisingViolation" },
  { from: "fsa:FeeOmission",         rel: "subClassOf",               to: "fsa:AdvertisingViolation" },
];

export default function M3OntologyMap() {
  const shared = FIBO_NODES.filter((n) => n.shared);
  const m3own  = FIBO_NODES.filter((n) => !n.shared);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Layers className="w-6 h-6 text-violet-500" />
          オントロジー マップ一覧（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          FIBO × FSA オントロジー ／ M1/M2 共用ノード + M3 固有ノード（fsa:Advertisement 系）
        </p>
      </div>

      {/* 共用ノード */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <Network className="w-4 h-4 text-blue-500" />
            M1/M2/M3 共用 FIBO クラス（{shared.length} クラス）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {shared.map((n) => (
            <div key={n.uri} className="px-5 py-3.5 border-b border-border/60 last:border-0 flex items-start gap-3">
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold shrink-0 mt-0.5">共有</span>
              <div>
                <p className="font-mono text-xs font-bold text-blue-700">{n.uri}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{n.note}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* M3固有ノード */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center gap-2">
            <Layers className="w-4 h-4 text-violet-500" />
            M3 固有クラス（fsa:Advertisement 系 / {m3own.length} クラス）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {m3own.map((n) => (
            <div key={n.uri} className={cn(
              "px-5 py-3.5 border-b border-border/60 last:border-0 flex items-start gap-3",
            )}>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200 font-semibold shrink-0 mt-0.5">M3</span>
              <div>
                <p className="font-mono text-xs font-bold text-violet-700">{n.uri}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{n.note}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* リレーション */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">主要リレーション</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {RELATIONS.map((r, i) => (
            <div key={i} className="px-5 py-3 border-b border-border/60 last:border-0 flex items-center gap-2 text-xs">
              <span className="font-mono text-violet-700">{r.from}</span>
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">{r.rel}</span>
              <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="font-mono text-slate-600">{r.to}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

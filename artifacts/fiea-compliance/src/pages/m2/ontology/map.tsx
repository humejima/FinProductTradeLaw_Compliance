import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Map, ExternalLink, ChevronDown, ChevronRight, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// ── M2 FIBO クラスカタログ ─────────────────────────────────────────────────────

const M2_CLASSES = [
  // ── M2固有クラス ──
  {
    id: "fc-m2-01", localName: "ExplanationRecord",
    jp: "説明記録", en: "Explanation Record",
    module: "FSA独自定義", shared: false,
    uri: "https://fsa.go.jp/ontology/fsa#ExplanationRecord",
    desc: "金商法第40条の2に基づく説明義務の履行記録。説明日時・方法・担当者・説明内容を格納。",
    m2Usage: "V-08：SolicitationRecord に対応する ExplanationRecord が存在するかチェック。",
    relations: ["SolicitationRecord", "ExplanationDeficiency"],
  },
  {
    id: "fc-m2-02", localName: "ExplanationDeficiency",
    jp: "説明義務違反", en: "Explanation Deficiency",
    module: "FSA独自定義", shared: false,
    uri: "https://fsa.go.jp/ontology/fsa#ExplanationDeficiency",
    desc: "説明記録が存在しない場合に推論エンジンが生成する違反オブジェクト（SuitabilityViolation のサブクラス）。",
    m2Usage: "V-08 発火時に生成。severity = High。条文: 第40条の2 / 第37条の3。",
    relations: ["SuitabilityViolation", "ExplanationRecord"],
  },
  {
    id: "fc-m2-03", localName: "EnhancedExplanationRequired",
    jp: "拡充説明必要", en: "Enhanced Explanation Required",
    module: "FSA独自定義", shared: false,
    uri: "https://fsa.go.jp/ontology/fsa#EnhancedExplanationRequired",
    desc: "低知識顧客×複雑商品×標準説明の場合に生成される違反。拡充説明の実施を要求。",
    m2Usage: "V-09 発火時に生成。severity = Medium。I-M2-01 / I-M2-02 の前提推論が必要。",
    relations: ["SuitabilityViolation", "LowKnowledgeCustomer", "ComplexFinancialInstrument"],
  },
  // ── M1共有クラス ──
  {
    id: "fc-01", localName: "Party",
    jp: "当事者", en: "Party",
    module: "fibo-fnd-pty-pty", shared: true,
    uri: "https://spec.edmcouncil.org/fibo/ontology/FND/Parties/Parties/Party",
    desc: "契約・取引に関与する全ての主体の最上位クラス。",
    m2Usage: "M1/M2共通の基底クラス。直接参照なし。",
    relations: ["Person"],
  },
  {
    id: "fc-02", localName: "Person",
    jp: "個人", en: "Person",
    module: "fibo-fnd-aap-ppl", shared: true,
    uri: "https://spec.edmcouncil.org/fibo/ontology/FND/AgentsAndPeople/People/Person",
    desc: "自然人を表すクラス。CustomerAccountHolder の親クラス。",
    m2Usage: "M1/M2共通。顧客属性（年齢・知識レベル）の主体として参照。",
    relations: ["CustomerAccountHolder"],
  },
  {
    id: "fc-03", localName: "CustomerAccountHolder",
    jp: "口座保有顧客", en: "Customer Account Holder",
    module: "fibo-fbc-fct-fse", shared: true,
    uri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FunctionalEntities/FinancialServicesEntities/CustomerAccountHolder",
    desc: "金融機関に口座を保有する顧客。M1/M2 両モジュールのコア主体クラス。",
    m2Usage: "M2: I-M2-01（低知識判定）・I-M2-03（高齢判定）の対象クラス。",
    relations: ["Person", "ExplanationRecord", "SolicitationRecord"],
  },
  {
    id: "fc-04", localName: "SolicitationRecord",
    jp: "勧誘記録", en: "Solicitation Record",
    module: "FSA独自定義", shared: true,
    uri: "https://fsa.go.jp/ontology/fsa#SolicitationRecord",
    desc: "M1/M2共通。勧誘の事実とその状態を記録するクラス。",
    m2Usage: "M2: V-08 の前提として hasSolicitationStatus=Solicited かつ ExplanationRecord 欠如をチェック。",
    relations: ["CustomerAccountHolder", "ExplanationRecord", "ExplanationDeficiency"],
  },
  {
    id: "fc-05", localName: "FinancialInstrument",
    jp: "金融商品", en: "Financial Instrument",
    module: "fibo-fbc-fi-fi", shared: true,
    uri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FinancialInstruments/FinancialInstruments/FinancialInstrument",
    desc: "全ての金融商品の基底クラス。",
    m2Usage: "M2: I-M2-02 でサブクラスの ComplexFinancialInstrument を判定する起点。",
    relations: ["ComplexFinancialInstrument"],
  },
  {
    id: "fc-m2-04", localName: "ComplexFinancialInstrument",
    jp: "複雑性高金融商品", en: "Complex Financial Instrument",
    module: "fibo-fbc-fi-fi", shared: true,
    uri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FinancialInstruments/FinancialInstruments/ComplexFinancialInstrument",
    desc: "FIBO本体のクラスを直接使用。複雑性の高い仕組商品・デリバティブ等。",
    m2Usage: "M2: I-M2-02 が直接参照。V-09 の前提条件。M1でも高リスク判定に使用。",
    relations: ["FinancialInstrument", "EnhancedExplanationRequired"],
  },
  {
    id: "fc-06", localName: "SuitabilityViolation",
    jp: "適合性違反", en: "Suitability Violation",
    module: "FSA独自定義", shared: true,
    uri: "https://fsa.go.jp/ontology/fsa#SuitabilityViolation",
    desc: "M1/M2共通の違反基底クラス。ExplanationDeficiency / EnhancedExplanationRequired のスーパークラス。",
    m2Usage: "M2: ExplanationDeficiency・EnhancedExplanationRequired が subClassOf。",
    relations: ["ExplanationDeficiency", "EnhancedExplanationRequired"],
  },
];

const MODULE_STYLE: Record<string, string> = {
  "FSA独自定義":   "bg-violet-50 text-violet-700 border-violet-200",
  "FSA拡張":       "bg-purple-50 text-purple-700 border-purple-200",
  "fibo-fbc-fi-fi":"bg-blue-50 text-blue-700 border-blue-200",
  "fibo-fbc-fct-fse":"bg-blue-50 text-blue-700 border-blue-200",
  "fibo-fnd-pty-pty":"bg-sky-50 text-sky-700 border-sky-200",
  "fibo-fnd-aap-ppl":"bg-sky-50 text-sky-700 border-sky-200",
};

export default function M2OntologyMap() {
  const [search, setSearch] = useState("");
  const [filterShared, setFilterShared] = useState<"all" | "m2" | "shared">("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["fc-m2-01", "fc-m2-02", "fc-m2-03"]));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return M2_CLASSES.filter((c) => {
      const mQ = !q || c.localName.toLowerCase().includes(q) || c.jp.includes(q) || c.desc.includes(q);
      const mF = filterShared === "all" || (filterShared === "m2" && !c.shared) || (filterShared === "shared" && c.shared);
      return mQ && mF;
    });
  }, [search, filterShared]);

  const toggle = (id: string) => setExpanded((p) => {
    const n = new Set(p);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
          <Map className="w-6 h-6 text-blue-600" /> M2 オントロジー マップ一覧
        </h1>
        <p className="text-sm text-slate-500">
          M2説明義務モジュールで使用するFIBOクラスのマッピング — M2固有クラスとM1共有クラスを区別して表示
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "M2固有クラス",  value: M2_CLASSES.filter(c => !c.shared).length,  color: "text-violet-600", bg: "bg-violet-50" },
          { label: "M1/M2 共有",   value: M2_CLASSES.filter(c => c.shared).length,   color: "text-blue-600",   bg: "bg-blue-50" },
          { label: "合計クラス数",  value: M2_CLASSES.length,                          color: "text-slate-700",  bg: "bg-slate-100" },
        ].map((s) => (
          <Card key={s.label} className="bg-white shadow-sm border-border">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`px-3 py-2 rounded-lg ${s.bg}`}>
                <span className={`text-2xl font-bold ${s.color}`}>{s.value}</span>
              </div>
              <span className="text-sm text-slate-500">{s.label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
        <span className="font-semibold text-slate-600">凡例:</span>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-violet-400" /><span className="text-slate-500">FSA独自定義（M2固有）</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-blue-400" /><span className="text-slate-500">FIBO直接使用（M1/M2共有）</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-emerald-400" /><span className="text-slate-500">FSA独自定義（M1/M2共有）</span></div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="クラス名・日本語・説明で検索..." className="pl-8 h-8 text-xs" />
        </div>
        <div className="flex gap-1">
          {([["all", "全クラス"], ["m2", "M2固有のみ"], ["shared", "M1/M2共有"]] as const).map(([v, l]) => (
            <button key={v} onClick={() => setFilterShared(v)}
              className={cn("px-3 py-1.5 rounded text-[11px] font-medium border transition-colors",
                filterShared === v ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
              {l}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400 ml-auto">{filtered.length} / {M2_CLASSES.length} クラス</span>
      </div>

      {/* Class cards */}
      <div className="space-y-2">
        {filtered.map((cls) => {
          const isOpen = expanded.has(cls.id);
          const moduleStyle = MODULE_STYLE[cls.module] ?? "bg-slate-50 text-slate-600 border-slate-200";
          const sharedStyle = cls.shared
            ? (cls.module.startsWith("FSA") ? "border-l-4 border-l-emerald-400" : "border-l-4 border-l-blue-400")
            : "border-l-4 border-l-violet-500";

          return (
            <div key={cls.id} className={cn("bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm", sharedStyle)}>
              <div className="px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-slate-50/60"
                onClick={() => toggle(cls.id)}>
                {isOpen
                  ? <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  : <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />}
                <span className="font-mono text-sm font-bold text-slate-800">{cls.localName}</span>
                <span className="text-xs text-slate-500">{cls.jp}</span>
                <Badge variant="outline" className={cn("text-[9px] ml-1", moduleStyle)}>{cls.module}</Badge>
                {!cls.shared
                  ? <Badge variant="outline" className="text-[9px] bg-violet-50 text-violet-700 border-violet-200 ml-1">M2固有</Badge>
                  : <Badge variant="outline" className="text-[9px] bg-emerald-50 text-emerald-700 border-emerald-200 ml-1">M1/M2共有</Badge>}
                <a href={cls.uri} target="_blank" rel="noopener noreferrer"
                  className="ml-auto text-slate-300 hover:text-blue-500 transition-colors flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {isOpen && (
                <div className="px-4 pb-4 border-t border-slate-100 pt-3 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1">クラス定義</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{cls.desc}</p>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1">M2での使用コンテキスト</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{cls.m2Usage}</p>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">関連クラス</div>
                    <div className="flex flex-wrap gap-1.5">
                      {cls.relations.map((r) => (
                        <div key={r} className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded px-2 py-0.5">
                          <ArrowRight className="w-2.5 h-2.5 text-slate-400" />
                          <span className="font-mono text-[10px] text-slate-600">{r}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="font-mono text-[9px] text-slate-400 bg-slate-50 border border-slate-100 rounded px-2 py-1 truncate">
                    {cls.uri}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

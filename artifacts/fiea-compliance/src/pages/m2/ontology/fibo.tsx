import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ChevronDown, ChevronRight, ExternalLink, GitBranch, Layers, Box } from "lucide-react";
import { cn } from "@/lib/utils";

// ── M2 クラス階層（subClassOf） ───────────────────────────────────────────────

interface TreeClass {
  localName: string;
  jp: string;
  module: string;
  usageType: "FIBO直接使用" | "FSA拡張" | "FSA独自定義";
  scope: "M1/M2共有" | "M2固有" | "M1のみ";
  uri: string;
  desc: string;
  children?: TreeClass[];
}

const FIBO_TREE: TreeClass[] = [
  {
    localName: "Party", jp: "当事者", module: "fibo-fnd-pty-pty",
    usageType: "FIBO直接使用", scope: "M1/M2共有",
    uri: "https://spec.edmcouncil.org/fibo/ontology/FND/Parties/Parties/Party",
    desc: "全当事者の基底クラス。",
    children: [
      {
        localName: "Person", jp: "個人", module: "fibo-fnd-aap-ppl",
        usageType: "FIBO直接使用", scope: "M1/M2共有",
        uri: "https://spec.edmcouncil.org/fibo/ontology/FND/AgentsAndPeople/People/Person",
        desc: "自然人クラス。",
        children: [
          {
            localName: "CustomerAccountHolder", jp: "口座保有顧客", module: "fibo-fbc-fct-fse",
            usageType: "FIBO直接使用", scope: "M1/M2共有",
            uri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FunctionalEntities/FinancialServicesEntities/CustomerAccountHolder",
            desc: "M1/M2両モジュールのコア顧客クラス。M2では I-M2-01（低知識）・I-M2-03（高齢）の主体。",
          },
        ],
      },
    ],
  },
  {
    localName: "FinancialInstrument", jp: "金融商品", module: "fibo-fbc-fi-fi",
    usageType: "FIBO直接使用", scope: "M1/M2共有",
    uri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FinancialInstruments/FinancialInstruments/FinancialInstrument",
    desc: "全金融商品の基底クラス。",
    children: [
      {
        localName: "ComplexFinancialInstrument", jp: "複雑性高金融商品", module: "fibo-fbc-fi-fi",
        usageType: "FIBO直接使用", scope: "M1/M2共有",
        uri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FinancialInstruments/FinancialInstruments/ComplexFinancialInstrument",
        desc: "M2: I-M2-02 が直接参照。V-09 の前提条件クラス。仕組債・デリバティブ等が該当。",
      },
      {
        localName: "HighRiskInstrument", jp: "高リスク商品", module: "FSA拡張",
        usageType: "FSA拡張", scope: "M1のみ",
        uri: "https://fsa.go.jp/ontology/fsa#HighRiskInstrument",
        desc: "M1のみ使用。M2では ComplexFinancialInstrument を直接利用。",
      },
    ],
  },
  {
    localName: "SolicitationRecord", jp: "勧誘記録", module: "FSA独自定義",
    usageType: "FSA独自定義", scope: "M1/M2共有",
    uri: "https://fsa.go.jp/ontology/fsa#SolicitationRecord",
    desc: "M1/M2共通。M2: V-08 で hasSolicitationStatus=Solicited かつ ExplanationRecord 欠如をチェック。",
    children: [
      {
        localName: "ExplanationRecord", jp: "説明記録", module: "FSA独自定義",
        usageType: "FSA独自定義", scope: "M2固有",
        uri: "https://fsa.go.jp/ontology/fsa#ExplanationRecord",
        desc: "M2固有。第40条の2に基づく説明義務履行記録。SolicitationRecord に対応して作成される。",
      },
    ],
  },
  {
    localName: "SuitabilityViolation", jp: "適合性違反（基底）", module: "FSA独自定義",
    usageType: "FSA独自定義", scope: "M1/M2共有",
    uri: "https://fsa.go.jp/ontology/fsa#SuitabilityViolation",
    desc: "M1/M2共通の違反基底クラス。M2専用サブクラスが2つ存在。",
    children: [
      {
        localName: "ExplanationDeficiency", jp: "説明義務違反", module: "FSA独自定義",
        usageType: "FSA独自定義", scope: "M2固有",
        uri: "https://fsa.go.jp/ontology/fsa#ExplanationDeficiency",
        desc: "M2固有。V-08 発火時に生成。説明記録が存在しない場合の違反クラス。severity = High。",
      },
      {
        localName: "EnhancedExplanationRequired", jp: "拡充説明必要", module: "FSA独自定義",
        usageType: "FSA独自定義", scope: "M2固有",
        uri: "https://fsa.go.jp/ontology/fsa#EnhancedExplanationRequired",
        desc: "M2固有。V-09 発火時に生成。低知識×複雑商品×標準説明の場合。severity = Medium。",
      },
    ],
  },
];

// ── スタイルヘルパー ──────────────────────────────────────────────────────────

const USAGE_BADGE: Record<string, string> = {
  "FIBO直接使用": "bg-blue-50 text-blue-700 border-blue-200",
  "FSA拡張":      "bg-purple-50 text-purple-700 border-purple-200",
  "FSA独自定義":  "bg-violet-50 text-violet-700 border-violet-200",
};
const SCOPE_BADGE: Record<string, string> = {
  "M1/M2共有": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "M2固有":    "bg-amber-50 text-amber-700 border-amber-200",
  "M1のみ":    "bg-slate-50 text-slate-500 border-slate-200",
};
const SCOPE_BORDER: Record<string, string> = {
  "M1/M2共有": "border-l-emerald-400",
  "M2固有":    "border-l-violet-500",
  "M1のみ":    "border-l-slate-300",
};
const SCOPE_DOT: Record<string, string> = {
  "M1/M2共有": "bg-emerald-400",
  "M2固有":    "bg-violet-500",
  "M1のみ":    "bg-slate-300",
};

// ── Tree node component ───────────────────────────────────────────────────────

function ClassNode({ cls, depth }: { cls: TreeClass; depth: number }) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = (cls.children?.length ?? 0) > 0;

  return (
    <div>
      <div
        className={cn(
          "flex items-start gap-0 group",
          hasChildren && "cursor-pointer",
        )}
        onClick={() => hasChildren && setOpen((v) => !v)}
      >
        {/* Indent */}
        <div style={{ width: depth * 24 }} className="flex-shrink-0" />

        {/* Node card */}
        <div className={cn(
          "flex-1 my-1 mr-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 flex items-start gap-2.5 hover:border-slate-300 hover:shadow-sm transition-all border-l-4",
          SCOPE_BORDER[cls.scope],
          cls.scope === "M1のみ" && "opacity-60",
        )}>
          <div className="flex-shrink-0 mt-0.5 w-4">
            {hasChildren
              ? (open
                  ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />)
              : <div className={cn("w-2 h-2 rounded-full mt-1", SCOPE_DOT[cls.scope])} />}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-bold text-slate-800">{cls.localName}</span>
              <span className="text-xs text-slate-500">{cls.jp}</span>
              <Badge variant="outline" className={cn("text-[9px]", USAGE_BADGE[cls.usageType])}>{cls.usageType}</Badge>
              <Badge variant="outline" className={cn("text-[9px]", SCOPE_BADGE[cls.scope])}>{cls.scope}</Badge>
              {hasChildren && (
                <span className="text-[9px] text-slate-400 ml-auto">{cls.children!.length} サブクラス</span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-3">
              <span className="text-[10px] text-slate-400 font-mono">{cls.module}</span>
              <span className="text-[10px] text-slate-500 truncate max-w-[400px]">{cls.desc}</span>
            </div>
          </div>

          <a href={cls.uri} target="_blank" rel="noopener noreferrer"
            className="flex-shrink-0 mt-0.5 text-slate-300 hover:text-blue-500 transition-colors"
            onClick={(e) => e.stopPropagation()}>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {hasChildren && open && (
        <div>
          {cls.children!.map((child) => (
            <ClassNode key={child.localName} cls={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Legend & main page ────────────────────────────────────────────────────────

const LEGEND = [
  { color: "bg-emerald-400",  badge: "bg-emerald-50 text-emerald-700 border-emerald-200",  label: "M1/M2 共有クラス" },
  { color: "bg-violet-500",   badge: "bg-violet-50 text-violet-700 border-violet-200",    label: "M2 固有クラス（新設）" },
  { color: "bg-slate-300",    badge: "bg-slate-50 text-slate-500 border-slate-200",        label: "M1 のみ（参照用）" },
];

export default function M2FiboView() {
  return (
    <div className="max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
          <BookOpen className="w-6 h-6 text-blue-600" /> M2 FIBOオントロジービュー
        </h1>
        <p className="text-sm text-slate-500">
          M2説明義務モジュールのFIBO階層構造 — M1共有クラスと M2固有クラスを色分けで明示
        </p>
      </div>

      {/* M1/M2 共有スキーマ説明 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 flex items-start gap-3">
        <Box className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-blue-700 leading-relaxed">
          <span className="font-semibold">M1/M2 スキーマ共用方針：</span>
          {" "}fibo-fbc-fi-fi:ComplexFinancialInstrument 等の FIBO クラスはM1と共用。
          <span className="font-semibold"> fsa:ExplanationRecord / fsa:ExplanationDeficiency / fsa:EnhancedExplanationRequired</span>
          {" "}はM2固有クラスとして FSA独自定義。SuitabilityViolation のサブクラスとして継承。
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 flex-wrap text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
        <span className="font-semibold text-slate-600 flex items-center gap-1.5"><GitBranch className="w-3.5 h-3.5" />凡例:</span>
        {LEGEND.map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className={cn("w-3 h-3 rounded-full", l.color)} />
            <span className="text-slate-500">{l.label}</span>
          </div>
        ))}
        <span className="text-slate-400 ml-auto">クリックで展開・折り畳み</span>
      </div>

      {/* Tree */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="px-4 py-3 border-b border-border/60 bg-slate-50 flex-row items-center gap-2">
          <GitBranch className="w-4 h-4 text-blue-600" />
          <CardTitle className="text-sm font-semibold">FIBOクラス継承階層（subClassOf）— M2モジュール</CardTitle>
          <Badge variant="secondary" className="text-[10px] ml-2">{(() => {
            const count = (nodes: TreeClass[]): number => nodes.reduce((a, c) => a + 1 + count(c.children ?? []), 0);
            return count(FIBO_TREE);
          })()} クラス</Badge>
        </CardHeader>
        <CardContent className="p-4 space-y-1">
          {FIBO_TREE.map((root) => (
            <ClassNode key={root.localName} cls={root} depth={0} />
          ))}
        </CardContent>
      </Card>

      {/* クラス一覧テーブル */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="px-4 py-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" /> M2固有クラス 詳細一覧
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-400 text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-4 py-2.5">FIBOクラス</th>
                <th className="px-4 py-2.5">種別</th>
                <th className="px-4 py-2.5">日本語ラベル</th>
                <th className="px-4 py-2.5">M2 説明義務での使用コンテキスト</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { cls: "ExplanationRecord",           module: "FSA独自定義", jp: "説明記録",        ctx: "V-08：SolicitationRecord に対応する説明記録の有無をチェック" },
                { cls: "ExplanationDeficiency",        module: "FSA独自定義", jp: "説明義務違反",    ctx: "V-08 発火時に生成。説明記録なし → ExplanationDeficiency（High）" },
                { cls: "EnhancedExplanationRequired",  module: "FSA独自定義", jp: "拡充説明必要",    ctx: "V-09 発火時に生成。低知識×複雑商品×標準説明 → 拡充要求（Medium）" },
                { cls: "ComplexFinancialInstrument",   module: "FIBO直接使用",jp: "複雑性高金融商品", ctx: "I-M2-02 が直接参照。M1と共用のFIBOクラスをM2でもそのまま利用" },
              ].map((r) => (
                <tr key={r.cls} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-2.5 font-mono text-xs font-bold text-blue-700">{r.cls}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant="outline" className={cn("text-[9px]", USAGE_BADGE[r.module] ?? USAGE_BADGE["FSA独自定義"])}>
                      {r.module}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">{r.jp}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{r.ctx}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

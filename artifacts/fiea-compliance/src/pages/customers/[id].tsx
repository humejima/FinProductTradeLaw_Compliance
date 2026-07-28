import { useGetCustomer, useGetCustomerGraph } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, BrainCircuit, Clock, Plus, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// ── 対訳マップ ────────────────────────────────────────────────────────────────

const AGE_JP: Record<string, string> = {
  AgeUnder30: "30歳未満",
  Age30to49:  "30〜49歳",
  Age50to74:  "50〜74歳",
  Age75Plus:  "75歳以上（高齢者）",
};
const ASSET_JP: Record<string, string> = {
  AssetLt3M:   "300万円未満",
  Asset3to10M: "300万円超〜1,000万円",
  Asset10to30M:"1,000万円超〜3,000万円",
  AssetGe30M:  "3,000万円以上",
};
const KNOWLEDGE_JP: Record<string, string> = {
  KnowledgeNone:  "知識なし",
  KnowledgeLow:   "初級",
  KnowledgeMedium:"中級",
  KnowledgeHigh:  "上級",
};
const RISK_JP: Record<string, string> = {
  RiskTolNone:  "リスク許容度ゼロ（保守的）",
  RiskTolLow:   "低（安定重視）",
  RiskTolMedium:"中（バランス型）",
  RiskTolHigh:  "高（積極的）",
};
const OBJ_JP: Record<string, string> = {
  ObjPreserve:    "元本確保を最優先",
  ObjStable:      "安定した収益を優先",
  ObjGrowth:      "投資資産の価値増大を優先",
  ObjSpeculative: "高リターンを積極的に追求",
};
const LIQ_JP: Record<string, string> = {
  LiqNeedLow:  "流動性ニーズ低（長期運用可）",
  LiqNeedMedium:"流動性ニーズ中",
  LiqNeedHigh: "流動性ニーズ高（換金性重視）",
};
const HORIZON_JP: Record<string, string> = {
  HorizonLt1Y:  "1年未満（短期）",
  Horizon1to5Y: "1〜5年（中期）",
  HorizonGe5Y:  "5年以上（長期）",
};
const EXP_JP: Record<string, string> = {
  ExpNone: "投資経験なし",
  ExpLow:  "経験少（1年未満）",
  ExpLt3Y: "3年未満",
  ExpGe3Y: "3年以上",
};
const CAT_JP: Record<string, string> = {
  CatEquity:     "株式",
  CatDerivative: "外貨・デリバティブ",
  CatStructured: "仕組み商品",
  CatCrypto:     "暗号資産",
  CatBond:       "公社債・預金",
  CatFund:       "投資信託・ETF",
};

const CAT_COLOR: Record<string, string> = {
  CatBond:       "bg-blue-50 text-blue-700",
  CatFund:       "bg-sky-50 text-sky-700",
  CatEquity:     "bg-emerald-50 text-emerald-700",
  CatDerivative: "bg-orange-50 text-orange-700",
  CatStructured: "bg-red-50 text-red-700",
  CatCrypto:     "bg-purple-50 text-purple-700",
};

// 14商品定義（商品リスクレベル設定と対応）
const PRODUCTS = [
  { id: "P-00001", label: "円普通・定期預金",            apiCat: "CatBond"       },
  { id: "P-00002", label: "国内公募国債・地方債",         apiCat: "CatBond"       },
  { id: "P-00003", label: "国内公募社債（投資適格）",     apiCat: "CatBond"       },
  { id: "P-00004", label: "外貨預金（主要通貨）",         apiCat: "CatDerivative" },
  { id: "P-00005", label: "公社債投信（国内債中心）",     apiCat: "CatFund"       },
  { id: "P-00006", label: "バランス型投信",               apiCat: "CatFund"       },
  { id: "P-00007", label: "国内株式投信",                 apiCat: "CatFund"       },
  { id: "P-00008", label: "海外株式投信（為替ヘッジ無）", apiCat: "CatFund"       },
  { id: "P-00009", label: "上場株式（国内）",             apiCat: "CatEquity"     },
  { id: "P-00010", label: "ETF（インデックス型）",        apiCat: "CatFund"       },
  { id: "P-00011", label: "仕組預金（ノックイン型など）", apiCat: "CatStructured" },
  { id: "P-00012", label: "仕組債（株価連動等）",         apiCat: "CatStructured" },
  { id: "P-00013", label: "外貨建て仕組債",               apiCat: "CatStructured" },
  { id: "P-00014", label: "店頭為替デリバティブ",         apiCat: "CatDerivative" },
];

// ── Inferred Class 日本語マップ ────────────────────────────────────────────────

interface InferredClassInfo {
  jp: string;
  desc: string;
  rule: string;
  color: string;
}
const CLASS_JP: Record<string, InferredClassInfo> = {
  ElderlyCustomerAccountHolder: {
    jp: "高齢口座保有者",
    desc: "75歳以上の顧客。勧誘には高齢者プロトコルの適用が必要。",
    rule: "I-M1-01",
    color: "bg-orange-50 border-orange-200 text-orange-800",
  },
  LowAssetAccountHolder: {
    jp: "低資産口座保有者",
    desc: "金融資産300万円未満。高リスク商品の勧誘に制限が加わる。",
    rule: "I-M1-02",
    color: "bg-red-50 border-red-200 text-red-800",
  },
  LowDerivativeExperienceAccountHolder: {
    jp: "デリバティブ系未経験者",
    desc: "デリバティブ系商品の投資経験なし。最高リスク商品の勧誘は原則禁止。",
    rule: "I-M1-03",
    color: "bg-rose-50 border-rose-200 text-rose-800",
  },
  LowStructuredExpAccountHolder: {
    jp: "仕組み商品未経験者",
    desc: "仕組み商品（EB債・ノックイン等）の経験なし。複雑商品の勧誘に注意義務。",
    rule: "I-M1-03",
    color: "bg-pink-50 border-pink-200 text-pink-800",
  },
  CapitalPreservationAccountHolder: {
    jp: "元本保全重視者",
    desc: "リスク許容度ゼロ〜低かつ投資目的が元本確保。元本毀損リスクのある商品は不適合。",
    rule: "I-M1-04",
    color: "bg-amber-50 border-amber-200 text-amber-800",
  },
  HighRiskInstrument: {
    jp: "高リスク商品保有",
    desc: "リスクグレードG4以上の商品を保有。適合性確認が強化される。",
    rule: "I-M1-05",
    color: "bg-yellow-50 border-yellow-200 text-yellow-800",
  },
  UltraHighRiskInstrument: {
    jp: "最高リスク商品保有",
    desc: "リスクグレードG5（最高リスク）の商品を保有。厳格な適合性審査が必要。",
    rule: "I-M1-05",
    color: "bg-red-50 border-red-300 text-red-900",
  },
  ComplexFinancialInstrument: {
    jp: "高複雑性商品保有",
    desc: "複雑性水準がComplexの金融商品を保有。低知識顧客への勧誘では説明義務強化。",
    rule: "I-M1-06",
    color: "bg-purple-50 border-purple-200 text-purple-800",
  },
};

// ── サブコンポーネント ─────────────────────────────────────────────────────────

function FormRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="grid grid-cols-[180px_1fr] border-b border-slate-200 last:border-b-0 min-h-[28px]">
      <div className="bg-slate-50 px-4 py-1 text-[12.5px] font-medium text-slate-600 flex items-center border-r border-slate-200">
        {label}
      </div>
      <div className={cn(
        "px-4 py-1 text-[13px] text-slate-800 flex items-center",
        mono && "font-mono font-semibold tracking-wider text-blue-700"
      )}>
        {value || "—"}
      </div>
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="bg-slate-700 text-white text-[12.5px] font-semibold px-4 py-1 tracking-wide">
      {title}
    </div>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: customer, isLoading } = useGetCustomer(id, { query: { enabled: !!id } });
  const { data: graphData, isLoading: isLoadingGraph } = useGetCustomerGraph(id, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-96 w-full rounded" />
        <Skeleton className="h-64 w-full rounded" />
      </div>
    );
  }
  if (!customer) return <div className="text-destructive p-6">顧客が見つかりません</div>;

  const solicitationNodes = graphData?.nodes.filter((n) => n.type === "SolicitationRecord") ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-3">
      {/* 戻るリンク */}
      <div className="flex items-center justify-between">
        <Link href="/customers" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> 顧客マスターに戻る
        </Link>
        <Link href={`/solicitations/new?customerId=${customer.id}`}>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> 新規勧誘記録
          </div>
        </Link>
      </div>

      {/* ═══ メインフォーム ═══ */}
      <div className="border border-slate-300 rounded shadow-sm overflow-hidden">
        {/* タイトルバー */}
        <div className="bg-white border-b border-slate-300 px-6 py-2 flex items-center justify-between">
          <h1 className="text-base font-bold text-slate-800 tracking-wide">顧客情報登録</h1>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-[11px] bg-blue-50 text-blue-700 border-blue-200">
              {customer.customerId}
            </Badge>
            {customer.isProfessional && (
              <Badge className="bg-purple-100 text-purple-800 border-purple-300 text-[10px] border">
                特定投資家（プロ）
              </Badge>
            )}
          </div>
        </div>

        {/* ─── 基本情報 ─── */}
        <SectionHeader title="■ 基本情報" />
        <div className="bg-white">
          <FormRow label="口座番号"     value={customer.customerId} mono />
          <FormRow label="顧客名"       value={customer.name} />
          <FormRow label="年齢帯"       value={AGE_JP[customer.ageBand] ?? customer.ageBand} />
          <FormRow label="知識水準"     value={KNOWLEDGE_JP[customer.knowledgeLevel] ?? customer.knowledgeLevel} />
          <FormRow label="登録日"       value={new Date(customer.createdAt).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })} />
        </div>

        {/* ─── 財務・リスク情報 ─── */}
        <SectionHeader title="■ 財務・リスク情報" />
        <div className="bg-white">
          <FormRow label="資産状況"         value={ASSET_JP[customer.financialAssetBand] ?? customer.financialAssetBand} />
          <FormRow label="リスク許容度"     value={RISK_JP[customer.riskToleranceBand] ?? customer.riskToleranceBand} />
          <FormRow label="投資目的"         value={OBJ_JP[customer.investmentObjective] ?? customer.investmentObjective} />
          <FormRow label="流動性ニーズ"     value={LIQ_JP[customer.liquidityNeed] ?? customer.liquidityNeed} />
          <FormRow label="投資ホライズン"   value={HORIZON_JP[customer.investmentHorizon] ?? customer.investmentHorizon} />
        </div>

        {/* ─── 商品別投資経験 ─── */}
        <SectionHeader title="■ 商品別投資経験" />
        {/* 列ヘッダー */}
        <div className="grid grid-cols-[32px_160px_200px_1fr] bg-slate-100 border-b border-slate-200 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
          <div className="px-2 py-2 border-r border-slate-200 text-center">ID</div>
          <div className="px-3 py-2 border-r border-slate-200">商品名</div>
          <div className="px-3 py-2 border-r border-slate-200">カテゴリ</div>
          <div className="px-3 py-2">投資経験</div>
        </div>
        <div className="bg-white">
          {(() => {
            const catMap: Record<string, string> = {};
            (customer.experienceBands ?? []).forEach((e) => { catMap[e.category] = e.band; });
            return PRODUCTS.map((product) => {
              const band = catMap[product.apiCat];
              const expLabel = band ? (EXP_JP[band] ?? band) : "投資経験なし";
              const isNone = !band || band === "ExpNone";
              return (
                <div key={product.id} className="grid grid-cols-[32px_160px_200px_1fr] border-b border-slate-100 last:border-b-0 min-h-[28px] items-center">
                  <div className="flex items-center justify-center border-r border-slate-100 h-full bg-slate-50/60">
                    <span className="text-[9px] font-mono text-slate-400">{product.id}</span>
                  </div>
                  <div className="px-3 py-0.5 text-[12px] font-medium text-slate-700 border-r border-slate-100">{product.label}</div>
                  <div className="px-3 py-0.5 border-r border-slate-100 flex items-center">
                    <span className={cn("text-[9px] font-semibold px-2 py-0.5 rounded", CAT_COLOR[product.apiCat])}>
                      {CAT_JP[product.apiCat]}
                    </span>
                  </div>
                  <div className="px-3 py-0.5 flex items-center">
                    <span className={cn(
                      "text-[12px]",
                      isNone ? "text-slate-400" : "text-slate-800 font-medium"
                    )}>
                      {expLabel}
                    </span>
                    {!isNone && (
                      <span className={cn(
                        "ml-2 text-[9px] font-semibold px-1.5 py-0.5 rounded",
                        band === "ExpGe3Y" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                      )}>
                        {band === "ExpGe3Y" ? "★★★" : "★★"}
                      </span>
                    )}
                  </div>
                </div>
              );
            });
          })()}
        </div>
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2">
          <p className="text-[10px] text-slate-400">
            ※ 同一カテゴリ内の複数商品は最上位値をSWRL推論エンジンに使用。★★=3年未満 ★★★=3年以上
          </p>
        </div>
      </div>

      {/* ═══ 推論済み中間クラス ═══ */}
      <div className="border border-slate-300 rounded shadow-sm overflow-hidden">
        <div className="bg-slate-700 text-white px-4 py-2 flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-blue-300" />
          <span className="text-[12.5px] font-semibold tracking-wide">■ SWRLエンジン 推論済み中間クラス（Inferred Intermediate Classes）</span>
          <span className="ml-auto text-[10px] text-slate-300 font-mono">I-Rules 自動適用結果</span>
        </div>

        {customer.intermediateClasses && customer.intermediateClasses.length > 0 ? (
          <div className="bg-white divide-y divide-slate-100">
            {customer.intermediateClasses.map((cls) => {
              const info = CLASS_JP[cls];
              return (
                <div key={cls} className="grid grid-cols-[180px_1fr_auto] min-h-[40px]">
                  <div className="bg-slate-50 px-4 py-1.5 flex items-center border-r border-slate-200">
                    <div className="text-[10px] font-mono font-semibold text-blue-600 bg-blue-50 border border-blue-200 rounded px-2 py-0.5">
                      {info?.rule ?? "I-Rule"}
                    </div>
                  </div>
                  <div className="px-4 py-1.5">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={cn("text-[11px] font-bold px-2 py-0.5 rounded border", info?.color ?? "bg-slate-100 text-slate-700 border-slate-200")}>
                        {info?.jp ?? cls}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{cls}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                      {info?.desc ?? "オントロジー推論により自動分類されたクラス"}
                    </p>
                  </div>
                  <div className="px-4 py-1.5 flex items-center">
                    <Link href={`/swrl-rules/${info?.rule?.toLowerCase().replace(/-/g, "-") ?? ""}`}>
                      <div className="text-[10px] text-primary hover:underline flex items-center gap-0.5 cursor-pointer whitespace-nowrap">
                        ルール詳細 <ChevronRight className="w-3 h-3" />
                      </div>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white px-6 py-8 text-center">
            <BrainCircuit className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-sm text-slate-400">推論済み中間クラスなし</p>
            <p className="text-xs text-slate-300 mt-1">現在の属性値ではI-Rulesが発火しませんでした</p>
          </div>
        )}
      </div>

      {/* ═══ 勧誘履歴 ═══ */}
      <div className="border border-slate-300 rounded shadow-sm overflow-hidden">
        <div className="bg-slate-700 text-white px-4 py-2 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-300" />
          <span className="text-[12.5px] font-semibold tracking-wide">■ 勧誘履歴</span>
          {!isLoadingGraph && (
            <span className="ml-auto text-[10px] text-slate-300 font-mono">
              {solicitationNodes.length} 件
            </span>
          )}
        </div>

        <div className="bg-white">
          {isLoadingGraph ? (
            <div className="p-6 space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : solicitationNodes.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {solicitationNodes.map((sol) => {
                const status = sol.properties?.status as string;
                return (
                  <div key={sol.id} className="grid grid-cols-[180px_1fr_auto] min-h-[32px]">
                    <div className="bg-slate-50 px-4 py-1 flex items-center border-r border-slate-200">
                      <span className="text-[11px] text-slate-500">
                        {new Date((sol.properties?.solicitationDate as string) || Date.now()).toLocaleDateString("ja-JP")}
                      </span>
                    </div>
                    <div className="px-4 py-1 flex items-center">
                      <Link href={`/solicitations/${sol.id}`} className="text-[12.5px] font-mono text-blue-600 hover:underline">
                        {(sol.properties?.solicitationId as string) || sol.id}
                      </Link>
                    </div>
                    <div className="px-4 py-1 flex items-center">
                      <Badge className={cn(
                        "text-[10px] border",
                        status === "Compliant"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : status === "Violation"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-slate-100 text-slate-500 border-slate-200"
                      )}>
                        {status === "Compliant" ? "適合" : status === "Violation" ? "違反" : status ?? "—"}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-8 text-center text-sm text-slate-400">
              勧誘履歴がありません
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useCreateCustomer } from "@workspace/api-client-react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  CustomerInputAgeBand,
  CustomerInputFinancialAssetBand,
  CustomerInputKnowledgeLevel,
  CustomerInputRiskToleranceBand,
  CustomerInputInvestmentObjective,
  CustomerInputLiquidityNeed,
  CustomerInputInvestmentHorizon,
  ExperienceBandCategory,
  ExperienceBandBand,
} from "@workspace/api-client-react";

// ── 商品定義（商品リスクレベル設定の14品目） ───────────────────────────────────

const EXP_ITEMS = [
  { value: ExperienceBandBand.ExpNone,  label: "投資経験なし" },
  { value: ExperienceBandBand.ExpLt3Y,  label: "3年未満" },
  { value: ExperienceBandBand.ExpGe3Y,  label: "3年以上" },
] as const;

// APIカテゴリへのマッピング
type ProductKey =
  | "deposit" | "govBond" | "corpBond" | "fxDeposit"
  | "bondFund" | "balanceFund" | "equityFund" | "foreignEquityFund"
  | "listedEquity" | "etf"
  | "structuredDeposit" | "structuredBond" | "fxStructured"
  | "otcDerivative";

const PRODUCTS: { key: ProductKey; label: string; id: string; apiCat: ExperienceBandCategory }[] = [
  { key: "deposit",            label: "円普通・定期預金",            id: "P-00001", apiCat: ExperienceBandCategory.CatBond       },
  { key: "govBond",            label: "国内公募国債・地方債",         id: "P-00002", apiCat: ExperienceBandCategory.CatBond       },
  { key: "corpBond",           label: "国内公募社債（投資適格）",     id: "P-00003", apiCat: ExperienceBandCategory.CatBond       },
  { key: "fxDeposit",          label: "外貨預金（主要通貨）",         id: "P-00004", apiCat: ExperienceBandCategory.CatDerivative },
  { key: "bondFund",           label: "公社債投信（国内債中心）",     id: "P-00005", apiCat: ExperienceBandCategory.CatFund       },
  { key: "balanceFund",        label: "バランス型投信",               id: "P-00006", apiCat: ExperienceBandCategory.CatFund       },
  { key: "equityFund",         label: "国内株式投信",                 id: "P-00007", apiCat: ExperienceBandCategory.CatFund       },
  { key: "foreignEquityFund",  label: "海外株式投信（為替ヘッジ無）", id: "P-00008", apiCat: ExperienceBandCategory.CatFund       },
  { key: "listedEquity",       label: "上場株式（国内）",             id: "P-00009", apiCat: ExperienceBandCategory.CatEquity     },
  { key: "etf",                label: "ETF（インデックス型）",        id: "P-00010", apiCat: ExperienceBandCategory.CatFund       },
  { key: "structuredDeposit",  label: "仕組預金（ノックイン型など）", id: "P-00011", apiCat: ExperienceBandCategory.CatStructured },
  { key: "structuredBond",     label: "仕組債（株価連動等）",         id: "P-00012", apiCat: ExperienceBandCategory.CatStructured },
  { key: "fxStructured",       label: "外貨建て仕組債",               id: "P-00013", apiCat: ExperienceBandCategory.CatStructured },
  { key: "otcDerivative",      label: "店頭為替デリバティブ",         id: "P-00014", apiCat: ExperienceBandCategory.CatDerivative },
];

// カテゴリ名
const CAT_JP: Record<string, string> = {
  [ExperienceBandCategory.CatBond]:       "公社債・預金",
  [ExperienceBandCategory.CatFund]:       "投資信託・ETF",
  [ExperienceBandCategory.CatEquity]:     "株式",
  [ExperienceBandCategory.CatDerivative]: "外貨・デリバティブ",
  [ExperienceBandCategory.CatStructured]: "仕組み商品",
  [ExperienceBandCategory.CatCrypto]:     "暗号資産",
};

const CAT_COLOR: Record<string, string> = {
  [ExperienceBandCategory.CatBond]:       "bg-blue-50 text-blue-700",
  [ExperienceBandCategory.CatFund]:       "bg-sky-50 text-sky-700",
  [ExperienceBandCategory.CatEquity]:     "bg-emerald-50 text-emerald-700",
  [ExperienceBandCategory.CatDerivative]: "bg-orange-50 text-orange-700",
  [ExperienceBandCategory.CatStructured]: "bg-red-50 text-red-700",
  [ExperienceBandCategory.CatCrypto]:     "bg-purple-50 text-purple-700",
};

// 経験レベル順序（max取得用）
const EXP_ORDER: Record<string, number> = {
  ExpNone: 0, ExpLt3Y: 1, ExpGe3Y: 2,
};

// ── フォームスキーマ ──────────────────────────────────────────────────────────

const expFields = Object.fromEntries(
  PRODUCTS.map((p) => [p.key, z.nativeEnum(ExperienceBandBand)])
) as Record<ProductKey, z.ZodNativeEnum<typeof ExperienceBandBand>>;

const formSchema = z.object({
  name:                z.string().min(2, "2文字以上入力してください"),
  ageBand:             z.nativeEnum(CustomerInputAgeBand),
  financialAssetBand:  z.nativeEnum(CustomerInputFinancialAssetBand),
  knowledgeLevel:      z.nativeEnum(CustomerInputKnowledgeLevel),
  riskToleranceBand:   z.nativeEnum(CustomerInputRiskToleranceBand),
  investmentObjective: z.nativeEnum(CustomerInputInvestmentObjective),
  liquidityNeed:       z.nativeEnum(CustomerInputLiquidityNeed),
  investmentHorizon:   z.nativeEnum(CustomerInputInvestmentHorizon),
  isProfessional:      z.boolean().default(false),
  ...expFields,
});

type FormValues = z.infer<typeof formSchema>;

// ── サブコンポーネント ─────────────────────────────────────────────────────────

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="bg-slate-700 text-white text-[12.5px] font-semibold px-4 py-1 tracking-wide">
      {title}
    </div>
  );
}

function FormRow({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[220px_1fr] border-b border-slate-200 last:border-b-0 min-h-[28px]">
      <div className="bg-slate-50 px-4 py-1 text-[12.5px] font-medium text-slate-600 flex items-center border-r border-slate-200 gap-1">
        {label}
        {required && <span className="text-red-500 text-[10px] ml-0.5">※</span>}
      </div>
      <div className="px-4 py-0.5 flex items-center">{children}</div>
    </div>
  );
}

function ExpRow({ label, productId, apiCat, field }: {
  label: string; productId: string; apiCat: string; field: any;
}) {
  return (
    <div className="grid grid-cols-[32px_160px_200px_1fr] border-b border-slate-100 last:border-b-0 min-h-[28px] items-center">
      <div className="flex items-center justify-center border-r border-slate-100 h-full bg-slate-50/60">
        <span className="text-[9px] font-mono text-slate-400">{productId}</span>
      </div>
      <div className="px-3 py-0.5 text-[12px] font-medium text-slate-700 border-r border-slate-100">{label}</div>
      <div className="px-3 py-0.5 border-r border-slate-100 flex items-center">
        <span className={cn("text-[9px] font-semibold px-2 py-0.5 rounded", CAT_COLOR[apiCat])}>
          {CAT_JP[apiCat]}
        </span>
      </div>
      <div className="px-3 py-1.5">
        <Select onValueChange={field.onChange} defaultValue={field.value}>
          <SelectTrigger className="h-7 text-[12px] bg-white border-slate-300 w-full max-w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EXP_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value} className="text-[12px]">
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function SelectField({ field, items }: { field: any; items: { value: string; label: string }[] }) {
  return (
    <Select onValueChange={field.onChange} defaultValue={field.value}>
      <SelectTrigger className="h-8 text-[12.5px] bg-white border-slate-300 w-full max-w-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value} className="text-[12.5px]">
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function CustomerNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createCustomer = useCreateCustomer();

  const defaultExpValues = Object.fromEntries(
    PRODUCTS.map((p) => [p.key, ExperienceBandBand.ExpNone])
  ) as Record<ProductKey, ExperienceBandBand>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name:                "",
      ageBand:             CustomerInputAgeBand.Age30to49,
      financialAssetBand:  CustomerInputFinancialAssetBand.Asset3to10M,
      knowledgeLevel:      CustomerInputKnowledgeLevel.KnowledgeMedium,
      riskToleranceBand:   CustomerInputRiskToleranceBand.RiskTolMedium,
      investmentObjective: CustomerInputInvestmentObjective.ObjGrowth,
      liquidityNeed:       CustomerInputLiquidityNeed.LiqNeedMedium,
      investmentHorizon:   CustomerInputInvestmentHorizon.Horizon1to5Y,
      isProfessional:      false,
      ...defaultExpValues,
    },
  });

  function onSubmit(values: FormValues) {
    // 各APIカテゴリの最大経験値を算出
    const catMax: Record<string, ExperienceBandBand> = {};
    for (const product of PRODUCTS) {
      const band = values[product.key] as ExperienceBandBand;
      const cat = product.apiCat;
      const current = catMax[cat];
      if (!current || EXP_ORDER[band] > EXP_ORDER[current]) {
        catMax[cat] = band;
      }
    }
    // CatCryptoはUIにないのでExpNone
    if (!catMax[ExperienceBandCategory.CatCrypto]) {
      catMax[ExperienceBandCategory.CatCrypto] = ExperienceBandBand.ExpNone;
    }

    const experienceBands = Object.entries(catMax).map(([category, band]) => ({
      category: category as ExperienceBandCategory,
      band,
    }));

    createCustomer.mutate(
      {
        data: {
          name:                values.name,
          ageBand:             values.ageBand,
          financialAssetBand:  values.financialAssetBand,
          knowledgeLevel:      values.knowledgeLevel,
          riskToleranceBand:   values.riskToleranceBand,
          investmentObjective: values.investmentObjective,
          liquidityNeed:       values.liquidityNeed,
          investmentHorizon:   values.investmentHorizon,
          isProfessional:      values.isProfessional,
          experienceBands,
        },
      },
      {
        onSuccess: (result) => {
          toast({ title: "登録完了", description: `${result.name} を登録しました。` });
          setLocation(`/customers/${result.id}`);
        },
        onError: () => {
          toast({ title: "エラー", description: "登録に失敗しました。", variant: "destructive" });
        },
      },
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-3">
      <div className="flex items-center justify-between">
        <Link href="/customers" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> 顧客マスターに戻る
        </Link>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">

          <div className="border border-slate-300 rounded shadow-sm overflow-hidden">
            {/* タイトルバー */}
            <div className="bg-white border-b border-slate-300 px-6 py-3 flex items-center justify-between">
              <h1 className="text-base font-bold text-slate-800 tracking-wide">顧客情報登録</h1>
              <span className="text-[10px] text-slate-400">※ は必須項目</span>
            </div>

            {/* ─── 基本情報 ─── */}
            <SectionHeader title="■ 基本情報" />
            <div className="bg-white">
              <FormRow label="顧客名" required>
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="w-full max-w-xs">
                    <FormControl>
                      <Input {...field} placeholder="例：投信 太郎" className="h-8 text-[12.5px] border-slate-300 bg-white" />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )} />
              </FormRow>

              <FormRow label="年齢帯" required>
                <FormField control={form.control} name="ageBand" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: CustomerInputAgeBand.AgeUnder30, label: "30歳未満" },
                      { value: CustomerInputAgeBand.Age30to49,  label: "30〜49歳" },
                      { value: CustomerInputAgeBand.Age50to74,  label: "50〜74歳" },
                      { value: CustomerInputAgeBand.Age75Plus,  label: "75歳以上（高齢者）" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="知識水準" required>
                <FormField control={form.control} name="knowledgeLevel" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: CustomerInputKnowledgeLevel.KnowledgeNone,   label: "知識なし" },
                      { value: CustomerInputKnowledgeLevel.KnowledgeLow,    label: "初級" },
                      { value: CustomerInputKnowledgeLevel.KnowledgeMedium, label: "中級" },
                      { value: CustomerInputKnowledgeLevel.KnowledgeHigh,   label: "上級" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="特定投資家（プロ）">
                <FormField control={form.control} name="isProfessional" render={({ field }) => (
                  <FormItem><FormControl>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={field.value} onChange={field.onChange} className="w-4 h-4 rounded border-slate-300" />
                      <span className="text-[12.5px] text-slate-600">該当する（金商法上の特定投資家）</span>
                    </label>
                  </FormControl></FormItem>
                )} />
              </FormRow>
            </div>

            {/* ─── 財務・リスク情報 ─── */}
            <SectionHeader title="■ 財務・リスク情報" />
            <div className="bg-white">
              <FormRow label="資産状況" required>
                <FormField control={form.control} name="financialAssetBand" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: CustomerInputFinancialAssetBand.AssetLt3M,    label: "300万円未満" },
                      { value: CustomerInputFinancialAssetBand.Asset3to10M,  label: "300万円超〜1,000万円" },
                      { value: CustomerInputFinancialAssetBand.Asset10to30M, label: "1,000万円超〜3,000万円" },
                      { value: CustomerInputFinancialAssetBand.AssetGe30M,   label: "3,000万円以上" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="リスク許容度" required>
                <FormField control={form.control} name="riskToleranceBand" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: CustomerInputRiskToleranceBand.RiskTolNone,   label: "リスク許容度ゼロ（保守的）" },
                      { value: CustomerInputRiskToleranceBand.RiskTolLow,    label: "低（安定重視）" },
                      { value: CustomerInputRiskToleranceBand.RiskTolMedium, label: "中（バランス型）" },
                      { value: CustomerInputRiskToleranceBand.RiskTolHigh,   label: "高（積極的）" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="投資目的" required>
                <FormField control={form.control} name="investmentObjective" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: CustomerInputInvestmentObjective.ObjPreserve,    label: "元本確保を最優先" },
                      { value: CustomerInputInvestmentObjective.ObjStable,      label: "安定した収益を優先" },
                      { value: CustomerInputInvestmentObjective.ObjGrowth,      label: "投資資産の価値増大を優先" },
                      { value: CustomerInputInvestmentObjective.ObjSpeculative, label: "高リターンを積極的に追求" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="流動性ニーズ（資金の性格）" required>
                <FormField control={form.control} name="liquidityNeed" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: CustomerInputLiquidityNeed.LiqNeedLow,    label: "流動性ニーズ低（長期運用可）" },
                      { value: CustomerInputLiquidityNeed.LiqNeedMedium, label: "流動性ニーズ中" },
                      { value: CustomerInputLiquidityNeed.LiqNeedHigh,   label: "流動性ニーズ高（換金性重視）" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="投資ホライズン" required>
                <FormField control={form.control} name="investmentHorizon" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: CustomerInputInvestmentHorizon.HorizonLt1Y,  label: "1年未満（短期）" },
                      { value: CustomerInputInvestmentHorizon.Horizon1to5Y, label: "1〜5年（中期）" },
                      { value: CustomerInputInvestmentHorizon.HorizonGe5Y,  label: "5年以上（長期）" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>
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
              {PRODUCTS.map((product) => (
                <FormField
                  key={product.key}
                  control={form.control}
                  name={product.key}
                  render={({ field }) => (
                    <ExpRow
                      label={product.label}
                      productId={product.id}
                      apiCat={product.apiCat}
                      field={field}
                    />
                  )}
                />
              ))}
            </div>
            <div className="bg-slate-50 border-t border-slate-200 px-4 py-2">
              <p className="text-[10px] text-slate-400">
                ※ 同一カテゴリ内の複数商品の経験は最上位値をSWRL推論エンジンに使用します。
              </p>
            </div>
          </div>

          {/* ボタン */}
          <div className="flex justify-end gap-3">
            <Link href="/customers">
              <div className="px-4 py-2 rounded border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 cursor-pointer">
                キャンセル
              </div>
            </Link>
            <button
              type="submit"
              disabled={createCustomer.isPending}
              className={cn(
                "flex items-center gap-2 px-5 py-2 rounded bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors",
                createCustomer.isPending && "opacity-60 cursor-not-allowed",
              )}
            >
              {createCustomer.isPending
                ? <><Loader2 className="w-4 h-4 animate-spin" /> 登録中...</>
                : <><Save className="w-4 h-4" /> 顧客情報を登録する</>}
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
}

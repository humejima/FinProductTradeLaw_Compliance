import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form, FormControl, FormField, FormItem, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  ArrowLeft, Save, Building2, Shield, BookOpen,
  Landmark, BarChart3, FileCheck, Users, CheckCircle2,
  AlertTriangle, Info, BadgeCheck,
} from "lucide-react";

// ── 定数定義 ─────────────────────────────────────────────────────────────────

const DERIV_EXP_ITEMS = [
  { value: "ExpNone",   label: "経験なし（OTCデリバティブ取引実績なし）" },
  { value: "ExpLow",    label: "低（同種または類似取引：1〜3件）" },
  { value: "ExpMedium", label: "中（4〜9件 / 1〜5年）" },
  { value: "ExpHigh",   label: "高（10件以上 / 5年超）" },
] as const;

const FX_EXP_ITEMS = [
  { value: "FXExpNone", label: "外貨取引経験なし" },
  { value: "FXExpLow",  label: "低（外貨預金・債券等）" },
  { value: "FXExpHigh", label: "高（為替デリバティブ含む）" },
] as const;

const KNOWLEDGE_ITEMS = [
  { value: "KnowledgeNone",   label: "知識なし（デリバティブ商品の理解なし）" },
  { value: "KnowledgeLow",    label: "初級（基本的な仕組みを理解）" },
  { value: "KnowledgeMedium", label: "中級（価格変動・リスクを理解）" },
  { value: "KnowledgeHigh",   label: "上級（ヘッジ戦略・グリークスを理解）" },
] as const;

const CAPITAL_BAND_ITEMS = [
  { value: "CapLt100M",    label: "1億円未満" },
  { value: "Cap100to500M", label: "1億円以上〜5億円未満" },
  { value: "Cap500to3B",   label: "5億円以上〜30億円未満" },
  { value: "CapGe3B",      label: "30億円以上" },
] as const;

const NET_ASSET_ITEMS = [
  { value: "NALt100M",  label: "1億円未満" },
  { value: "NA100to1B", label: "1億円以上〜10億円未満" },
  { value: "NAGe1B",    label: "10億円以上" },
] as const;

const RISK_TOL_ITEMS = [
  { value: "RiskTolNone",   label: "許容度ゼロ（保守的）" },
  { value: "RiskTolLow",    label: "低（安定重視）" },
  { value: "RiskTolMedium", label: "中（バランス型）" },
  { value: "RiskTolHigh",   label: "高（積極的）" },
] as const;

const TRADE_PURPOSE_ITEMS = [
  { value: "ObjHedge",       label: "ヘッジ目的（為替・金利リスク低減）" },
  { value: "ObjIncome",      label: "収益追求目的（インカム・キャピタルゲイン）" },
  { value: "ObjSpeculative",  label: "投機目的（高リターン積極追求）" },
] as const;

const HORIZON_ITEMS = [
  { value: "HorizonLt1Y",  label: "1年未満（短期）" },
  { value: "Horizon1to5Y", label: "1〜5年（中期）" },
  { value: "HorizonGe5Y",  label: "5年以上（長期）" },
] as const;

const AUTHORITY_ITEMS = [
  { value: "auth_ceo",     label: "代表取締役（本人）" },
  { value: "auth_agent",   label: "代理人（授権状あり）" },
  { value: "auth_officer", label: "取締役（個別決議）" },
] as const;

const OTC_PRODUCTS = [
  { key: "irSwap",    label: "金利スワップ（固定/変動交換）",         grade: "Grade4", note: "fibo-der-drc-swp:InterestRateSwap" },
  { key: "fxSwap",    label: "通貨スワップ（異通貨元本交換）",         grade: "Grade4", note: "fibo-der-drc-fx:ForeignExchangeSwap" },
  { key: "fxOption",  label: "通貨オプション（コール/プット）",         grade: "Grade5", note: "fsa:CurrencyOption" },
  { key: "barrier",   label: "バリア付き通貨オプション（ノックイン等）", grade: "Grade5", note: "fsa:BarrierOptionInstrument" },
  { key: "irCap",     label: "金利キャップ/フロア",                   grade: "Grade4", note: "fsa:OTCDerivativeInstrument" },
  { key: "structured",label: "仕組みデリバティブ",                    grade: "Grade5", note: "fsa:StructuredOTCInstrument" },
] as const;

type OtcProductKey = typeof OTC_PRODUCTS[number]["key"];

// ── フォームスキーマ ──────────────────────────────────────────────────────────

const formSchema = z.object({
  // 項番1: 法人基本情報
  corporateName:      z.string().min(2, "2文字以上入力してください"),
  corporateType:      z.string().min(1, "選択してください"),
  industry:           z.string().min(1, "選択してください"),
  registrationNumber: z.string().optional(),
  mainAddress:        z.string().optional(),
  representativeName: z.string().min(1, "代表者名を入力してください"),

  // 項番3: 法人属性・権限確認
  corporateRegistryConfirmed: z.boolean().default(false),
  authorityType:              z.string().min(1, "取引権限者を選択してください"),
  boardResolution:            z.boolean().default(false),
  isProfessionalInvestor:     z.boolean().default(false),
  isQualifiedInstitutional:   z.boolean().default(false),

  // 項番2: デリバティブ知識・経験
  derivativeKnowledge:       z.string().min(1, "選択してください"),
  derivativeExperience:      z.string().min(1, "選択してください"),
  foreignExchangeExperience: z.string().min(1, "選択してください"),
  irSwapExp:    z.boolean().default(false),
  fxSwapExp:    z.boolean().default(false),
  fxOptionExp:  z.boolean().default(false),
  barrierExp:   z.boolean().default(false),

  // 項番4: 財務情報
  capitalBand:            z.string().min(1, "選択してください"),
  netAssetBand:           z.string().min(1, "選択してください"),
  hasForeignCurrencyDebt: z.boolean().default(false),
  isHedgePurpose:         z.boolean().default(false),
  hasActualHedgeNeed:     z.boolean().default(false),
  hasCreditLineApproved:  z.boolean().default(false),

  // 項番1-7: リスク区分・取引方針
  riskToleranceBand:  z.string().min(1, "選択してください"),
  tradePurpose:       z.string().min(1, "選択してください"),
  investmentHorizon:  z.string().min(1, "選択してください"),

  // 希望取引商品（複数選択）
  irSwapTarget:    z.boolean().default(false),
  fxSwapTarget:    z.boolean().default(false),
  fxOptionTarget:  z.boolean().default(false),
  barrierTarget:   z.boolean().default(false),
  irCapTarget:     z.boolean().default(false),
  structuredTarget: z.boolean().default(false),

  // 項番6-1: 勧誘受託意思確認
  hasSolicitationConsent: z.boolean().default(false),

  // 項番7: 総合判定関連
  customerRank:   z.string().min(1, "選択してください"),
  remarks:        z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

// ── サブコンポーネント ────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title, sub, color = "bg-slate-700" }: {
  icon: React.ElementType;
  title: string;
  sub?: string;
  color?: string;
}) {
  return (
    <div className={cn("text-white px-3 py-1.5 flex items-center gap-2", color)}>
      <Icon className="w-3.5 h-3.5 opacity-80" />
      <span className="text-[12px] font-semibold tracking-wide">{title}</span>
      {sub && <span className="text-[10px] opacity-60 ml-1">— {sub}</span>}
    </div>
  );
}

function FormRow({
  label, sub, required, tag, children,
}: {
  label: string; sub?: string; required?: boolean; tag?: string; children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[180px_1fr_1fr] border-b border-slate-200 last:border-b-0 min-h-[26px] items-center">
      <div className="bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 flex items-center gap-1 border-r border-slate-200 self-stretch">
        {required && <span className="text-red-500 text-[9px] flex-shrink-0">※</span>}
        <span className="leading-tight">{label}</span>
        {tag && (
          <span className="text-[8px] bg-amber-100 text-amber-700 font-semibold px-1 rounded border border-amber-200 flex-shrink-0">
            {tag}
          </span>
        )}
      </div>
      <div className="px-2 py-0.5 text-[10px] text-slate-400 leading-snug border-r border-slate-100 self-stretch flex items-center">
        {sub ?? ""}
      </div>
      <div className="px-2 py-0.5 flex items-center">{children}</div>
    </div>
  );
}

function ColHeader() {
  return (
    <div className="grid grid-cols-[180px_1fr_1fr] bg-slate-100 border-b border-slate-200 text-[9px] font-semibold text-slate-500 uppercase tracking-wide">
      <div className="px-2 py-0.5">項目</div>
      <div className="px-2 py-0.5 border-l border-slate-200">確認内容・根拠</div>
      <div className="px-2 py-0.5 border-l border-slate-200">入力</div>
    </div>
  );
}

function SelectField({ field, items, placeholder }: {
  field: any;
  items: readonly { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <Select onValueChange={field.onChange} defaultValue={field.value}>
      <SelectTrigger className="h-7 text-[12px] bg-white border-slate-300 w-full max-w-sm">
        <SelectValue placeholder={placeholder ?? "選択してください"} />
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

function CheckboxField({ field, label }: { field: any; label: string }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={field.value}
        onChange={field.onChange}
        className="w-4 h-4 rounded border-slate-300 accent-violet-600"
      />
      <span className="text-[12.5px] text-slate-700">{label}</span>
    </label>
  );
}

// ── SWRL推論プレビュー ────────────────────────────────────────────────────────

function SWRLInferencePreview({ values }: { values: Partial<FormValues> }) {
  const alerts: { rule: string; severity: "Critical" | "High" | "Medium"; msg: string }[] = [];

  if (!values.hasSolicitationConsent) {
    alerts.push({ rule: "I-B1-07", severity: "High", msg: "勧誘受託意思未確認 — 不招請勧誘リスク（第38条の2）" });
  }
  if (values.derivativeExperience === "ExpNone" &&
      (values.fxOptionTarget || values.barrierTarget || values.fxSwapTarget || values.irSwapTarget)) {
    alerts.push({ rule: "V-B1-16", severity: "High", msg: "デリバティブ無経験 × OTCデリバティブGrade4+ — 経験不整合（第40条）" });
  }
  if (values.fxOptionTarget && !values.isHedgePurpose && !values.isProfessionalInvestor) {
    alerts.push({ rule: "V-B1-OPT-03", severity: "High", msg: "通貨オプション勧誘 × 実需確認なし — 投機目的確認必要（第40条）" });
  }
  if (!values.hasCreditLineApproved && (values.fxOptionTarget || values.barrierTarget)) {
    alerts.push({ rule: "I-B1-08", severity: "Medium", msg: "与信枠未承認 — 通貨オプション取引開始前に与信枠承認が必要" });
  }
  if (values.derivativeKnowledge === "KnowledgeNone" || values.derivativeKnowledge === "KnowledgeLow") {
    if (values.barrierTarget || values.structuredTarget) {
      alerts.push({ rule: "V-M1-04", severity: "High", msg: "低知識水準 × 複雑商品（バリア付き/仕組み） — 説明義務強化必要（第40条の2）" });
    }
  }
  if (values.isProfessionalInvestor) {
    alerts.push({ rule: "I-B1-09", severity: "Medium", msg: "特定投資家 — 金商法第45条適用除外候補（一部規定の適用なし）" });
  }
  if (values.isHedgePurpose) {
    alerts.push({ rule: "I-B1-08", severity: "Medium", msg: "ヘッジ目的法人 — 不招請勧誘禁止の適用除外候補（施行令16条の4）" });
  }

  const sevColor = {
    Critical: "border-red-300 bg-red-50 text-red-700",
    High: "border-amber-300 bg-amber-50 text-amber-700",
    Medium: "border-blue-300 bg-blue-50 text-blue-600",
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-violet-700 text-white">
        <Info className="w-4 h-4 opacity-80" />
        <span className="text-[12.5px] font-semibold">SWRL推論プレビュー（リアルタイム）</span>
        <span className="text-[10px] opacity-60 ml-auto">入力内容に基づくルール適用予測</span>
      </div>
      <div className="p-3 space-y-1.5">
        {alerts.length === 0 ? (
          <div className="flex items-center gap-2 text-emerald-700 text-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>現在の入力では違反・注意なし。引き続き確認してください。</span>
          </div>
        ) : (
          alerts.map((a, i) => (
            <div key={i} className={cn("flex items-start gap-2 px-3 py-2 rounded border text-[11.5px]", sevColor[a.severity])}>
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold mr-1.5">{a.rule}</span>
                <span>{a.msg}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function B1CorporateCustomerNew() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      corporateName:      "",
      corporateType:      "",
      industry:           "",
      registrationNumber: "",
      mainAddress:        "",
      representativeName: "",
      corporateRegistryConfirmed: false,
      authorityType:              "",
      boardResolution:            false,
      isProfessionalInvestor:     false,
      isQualifiedInstitutional:   false,
      derivativeKnowledge:        "",
      derivativeExperience:       "",
      foreignExchangeExperience:  "",
      irSwapExp: false, fxSwapExp: false, fxOptionExp: false, barrierExp: false,
      capitalBand: "", netAssetBand: "",
      hasForeignCurrencyDebt: false,
      isHedgePurpose: false,
      hasActualHedgeNeed: false,
      hasCreditLineApproved: false,
      riskToleranceBand: "",
      tradePurpose: "",
      investmentHorizon: "",
      irSwapTarget: false, fxSwapTarget: false, fxOptionTarget: false,
      barrierTarget: false, irCapTarget: false, structuredTarget: false,
      hasSolicitationConsent: false,
      customerRank: "",
      remarks: "",
    },
    mode: "onChange",
  });

  const watchedValues = form.watch();

  function onSubmit(values: FormValues) {
    toast({
      title: "法人顧客登録完了",
      description: `${values.corporateName} を適合性管理台帳に登録しました。`,
    });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white border border-emerald-200 rounded-lg shadow-sm p-8 text-center space-y-4">
          <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">法人顧客登録完了</h2>
          <p className="text-sm text-slate-600">
            {watchedValues.corporateName} を適合性管理台帳（B1）に登録しました。<br />
            SWRL推論エンジンによる適合性チェックが次回バッチ処理で実行されます。
          </p>
          <div className="flex gap-3 justify-center mt-4">
            <Link href="/b1/customers">
              <button className="px-5 py-2 rounded-lg border border-violet-300 text-violet-700 text-sm font-medium hover:bg-violet-50">
                法人顧客一覧へ
              </button>
            </Link>
            <button
              onClick={() => { setSubmitted(false); form.reset(); }}
              className="px-5 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-700"
            >
              続けて登録する
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-3">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <Link href="/b1/customers" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> 法人顧客一覧に戻る
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full border border-violet-200">
            金商法 第40条・第38条の2 対応
          </span>
          <span className="text-[10px] text-slate-400">※ は必須項目</span>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* ■ 1. 法人基本情報                                          */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="border border-slate-300 rounded-lg shadow-sm overflow-hidden">
            <SectionHeader icon={Building2} title="■ 1. 法人基本情報" sub="金商法上の「顧客」特定・法人格確認" color="bg-slate-700" />
            <div className="bg-white">
              <ColHeader />
              <FormRow label="法人名（商号）" required>
                <FormField control={form.control} name="corporateName" render={({ field }) => (
                  <FormItem className="w-full max-w-sm">
                    <FormControl>
                      <Input {...field} placeholder="例：株式会社東洋貿易" className="h-7 text-[12px] border-slate-300" />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )} />
              </FormRow>

              <FormRow label="法人種別" required>
                <FormField control={form.control} name="corporateType" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: "kabushiki",  label: "株式会社" },
                      { value: "godo",       label: "合同会社" },
                      { value: "goshi",      label: "合資・合名会社" },
                      { value: "koeki",      label: "公益法人・財団" },
                      { value: "kyodo",      label: "協同組合・組合" },
                      { value: "other",      label: "その他法人" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="業種" required>
                <FormField control={form.control} name="industry" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: "trading",    label: "商社・卸売業" },
                      { value: "mfg",        label: "製造業" },
                      { value: "finance",    label: "金融・保険業" },
                      { value: "realestate", label: "不動産業" },
                      { value: "logistics",  label: "物流・運輸業" },
                      { value: "it",         label: "情報通信・IT" },
                      { value: "energy",     label: "エネルギー・資源" },
                      { value: "agri",       label: "農林水産業" },
                      { value: "other",      label: "その他" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="金商業者登録番号" sub="任意（内部管理用）">
                <FormField control={form.control} name="registrationNumber" render={({ field }) => (
                  <FormItem className="w-full max-w-xs">
                    <FormControl>
                      <Input {...field} placeholder="例：関東財務局長（金商）第○○○○号" className="h-7 text-[12px] border-slate-300" />
                    </FormControl>
                  </FormItem>
                )} />
              </FormRow>

              <FormRow label="代表者氏名" required>
                <FormField control={form.control} name="representativeName" render={({ field }) => (
                  <FormItem className="w-full max-w-xs">
                    <FormControl>
                      <Input {...field} placeholder="例：山田 太郎" className="h-7 text-[12px] border-slate-300" />
                    </FormControl>
                    <FormMessage className="text-[10px]" />
                  </FormItem>
                )} />
              </FormRow>

              <FormRow label="本店所在地">
                <FormField control={form.control} name="mainAddress" render={({ field }) => (
                  <FormItem className="w-full max-w-md">
                    <FormControl>
                      <Input {...field} placeholder="例：東京都千代田区○○ 1-2-3" className="h-7 text-[12px] border-slate-300" />
                    </FormControl>
                  </FormItem>
                )} />
              </FormRow>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* ■ 2. 法人属性・権限確認（項番3）                           */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="border border-slate-300 rounded-lg shadow-sm overflow-hidden">
            <SectionHeader icon={Shield} title="■ 2. 法人属性・権限確認" sub="チェックシート 項番3-1〜3-5 / 金商法第38条の2" color="bg-indigo-700" />
            <div className="bg-white">
              <ColHeader />
              <FormRow
                label="法人格確認（商業登記）"
                required
                tag="3-1"
                sub="商業登記簿謄本等で法人格・代表権を確認"
              >
                <FormField control={form.control} name="corporateRegistryConfirmed" render={({ field }) => (
                  <FormItem><FormControl>
                    <CheckboxField field={field} label="商業登記簿謄本等による法人格確認済み" />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="取引権限者区分"
                required
                tag="3-2"
                sub="デリバ取引の意思決定権限者を確認"
              >
                <FormField control={form.control} name="authorityType" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={AUTHORITY_ITEMS} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="取締役会決議の有無"
                tag="3-3"
                sub="デリバ取引開始にかかる機関決定の確認"
              >
                <FormField control={form.control} name="boardResolution" render={({ field }) => (
                  <FormItem><FormControl>
                    <CheckboxField field={field} label="取締役会決議（または同等の機関決定）が存在する" />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="特定投資家該当性（金商法45条）"
                tag="3-5"
                sub="一部規定（適合性原則・説明義務等）の適用除外"
              >
                <FormField control={form.control} name="isProfessionalInvestor" render={({ field }) => (
                  <FormItem><FormControl>
                    <div className="space-y-1">
                      <CheckboxField field={field} label="特定投資家に該当する（I-B1-09 適用除外候補）" />
                      {field.value && (
                        <div className="flex items-center gap-1 text-[10px] text-violet-600 bg-violet-50 px-2 py-1 rounded">
                          <BadgeCheck className="w-3 h-3" />
                          <span>I-B1-09 ProfessionalInvestorExempt が推論されます</span>
                        </div>
                      )}
                    </div>
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="適格機関投資家該当性"
                tag="3-5"
                sub="最広範な適用除外（fsa:QualifiedInstitutionalInvestor）"
              >
                <FormField control={form.control} name="isQualifiedInstitutional" render={({ field }) => (
                  <FormItem><FormControl>
                    <CheckboxField field={field} label="適格機関投資家に該当する" />
                  </FormControl></FormItem>
                )} />
              </FormRow>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* ■ 3. デリバティブ知識・経験（項番2）                       */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="border border-slate-300 rounded-lg shadow-sm overflow-hidden">
            <SectionHeader icon={BookOpen} title="■ 3. デリバティブ知識・経験" sub="チェックシート 項番2-1〜2-4 / 金商法第40条" color="bg-blue-700" />
            <div className="bg-white">
              <ColHeader />
              <FormRow
                label="デリバティブ知識水準"
                required
                tag="2-1"
                sub="fsa:knowledgeLevel — 商品の仕組み・リスクへの理解度"
              >
                <FormField control={form.control} name="derivativeKnowledge" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={KNOWLEDGE_ITEMS} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="OTCデリバティブ取引経験"
                required
                tag="2-2"
                sub="fsa:derivativeExperience — 同種または類似取引の実績"
              >
                <FormField control={form.control} name="derivativeExperience" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <div className="space-y-1.5">
                      <SelectField field={field} items={DERIV_EXP_ITEMS} />
                      {field.value === "ExpNone" && (
                        <div className="flex items-center gap-1 text-[10px] text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          <span>V-B1-16: Grade4+商品を選択した場合、経験不整合違反が発生します</span>
                        </div>
                      )}
                    </div>
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="経験商品（複数選択可）" tag="2-2" sub="過去に取引経験のある店頭デリバティブ商品">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: "irSwapExp" as const, label: "金利スワップ" },
                    { name: "fxSwapExp" as const, label: "通貨スワップ" },
                    { name: "fxOptionExp" as const, label: "通貨オプション" },
                    { name: "barrierExp" as const, label: "バリア付き通貨オプション" },
                  ].map((item) => (
                    <FormField key={item.name} control={form.control} name={item.name} render={({ field }) => (
                      <FormItem><FormControl>
                        <CheckboxField field={field} label={item.label} />
                      </FormControl></FormItem>
                    )} />
                  ))}
                </div>
              </FormRow>

              <FormRow
                label="外貨取引経験"
                required
                tag="2-3"
                sub="fsa:foreignExchangeExperience — 外貨建て取引の経験"
              >
                <FormField control={form.control} name="foreignExchangeExperience" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={FX_EXP_ITEMS} />
                  </FormControl></FormItem>
                )} />
              </FormRow>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* ■ 4. 財務情報（項番4）                                     */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="border border-slate-300 rounded-lg shadow-sm overflow-hidden">
            <SectionHeader icon={Landmark} title="■ 4. 財務情報" sub="チェックシート 項番4-1〜4-7 / fsa:CorporateAccountHolder" color="bg-emerald-700" />
            <div className="bg-white">
              <ColHeader />
              <FormRow
                label="資本金帯"
                required
                tag="4-1"
                sub="fsa:assetBand（法人版） — 最新の登記または決算書ベース"
              >
                <FormField control={form.control} name="capitalBand" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={CAPITAL_BAND_ITEMS} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="純資産帯"
                required
                tag="4-2"
                sub="最新決算書ベース（純資産の部合計）"
              >
                <FormField control={form.control} name="netAssetBand" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={NET_ASSET_ITEMS} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="外貨建債務の有無"
                tag="4-3"
                sub="輸入債務・外貨借入等 — ヘッジ必要性の根拠となる事実"
              >
                <FormField control={form.control} name="hasForeignCurrencyDebt" render={({ field }) => (
                  <FormItem><FormControl>
                    <CheckboxField field={field} label="外貨建債務・外貨建売上等が存在する" />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="ヘッジ目的確認"
                tag="4-5"
                sub="fsa:isHedgePurpose — I-B1-08 CorporateHedgeExemptCandidate 適用根拠"
              >
                <FormField control={form.control} name="isHedgePurpose" render={({ field }) => (
                  <FormItem><FormControl>
                    <div className="space-y-1">
                      <CheckboxField field={field} label="為替・金利リスクのヘッジ目的で取引する（実需あり）" />
                      {field.value && (
                        <div className="flex items-center gap-1 text-[10px] text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-200">
                          <Shield className="w-3 h-3" />
                          <span>I-B1-08: 不招請勧誘禁止の適用除外候補として推論されます（施行令16条の4）</span>
                        </div>
                      )}
                    </div>
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="実需確認"
                tag="4-6"
                sub="fsa:hasActualHedgeNeed — V-B1-OPT-03 通貨オプション実需確認"
              >
                <FormField control={form.control} name="hasActualHedgeNeed" render={({ field }) => (
                  <FormItem><FormControl>
                    <CheckboxField field={field} label="実際の輸出入・外貨建て決済等に基づく実需が確認された" />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow
                label="与信枠承認"
                tag="4-7"
                sub="fsa:hasCreditLineApproved — 店頭デリバ取引開始前に必要"
              >
                <FormField control={form.control} name="hasCreditLineApproved" render={({ field }) => (
                  <FormItem><FormControl>
                    <CheckboxField field={field} label="社内与信審査を経て取引与信枠が承認済み" />
                  </FormControl></FormItem>
                )} />
              </FormRow>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* ■ 5. リスク区分・取引方針（項番1-7）                       */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="border border-slate-300 rounded-lg shadow-sm overflow-hidden">
            <SectionHeader icon={BarChart3} title="■ 5. リスク区分・取引方針" sub="チェックシート 項番1-7 / fsa:riskToleranceBand" color="bg-amber-700" />
            <div className="bg-white">
              <ColHeader />
              <FormRow label="リスク許容度区分" required tag="1-7" sub="fsa:riskToleranceBand — SWRL推論エンジンの主要入力変数">
                <FormField control={form.control} name="riskToleranceBand" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={RISK_TOL_ITEMS} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="デリバティブ取引目的" required tag="2-4" sub="fsa:investmentObjective — 契約締結目的の確認">
                <FormField control={form.control} name="tradePurpose" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={TRADE_PURPOSE_ITEMS} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="取引期間ホライズン" required sub="fsa:investmentHorizon — 契約期間の長短">
                <FormField control={form.control} name="investmentHorizon" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={HORIZON_ITEMS} />
                  </FormControl></FormItem>
                )} />
              </FormRow>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* ■ 6. 希望取引商品（商品適格性確認）                         */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="border border-slate-300 rounded-lg shadow-sm overflow-hidden">
            <SectionHeader icon={FileCheck} title="■ 6. 希望取引商品（商品適格性確認）" sub="チェックシート 項番1-5 / OTCデリバティブ4類型" color="bg-rose-700" />
            <div className="bg-white">
              {/* 列ヘッダー */}
              <div className="grid grid-cols-[1fr_80px_80px_100px] bg-slate-100 border-b border-slate-200 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                <div className="px-4 py-2">商品種別（OTCデリバティブ）</div>
                <div className="px-3 py-2 text-center">リスクグレード</div>
                <div className="px-3 py-2 text-center">複雑度</div>
                <div className="px-3 py-2 text-center">取引希望</div>
              </div>
              {OTC_PRODUCTS.map((prod) => {
                const isGrade5 = prod.grade === "Grade5";
                const fieldName = `${prod.key}Target` as keyof FormValues;
                return (
                  <div key={prod.key} className="grid grid-cols-[1fr_80px_80px_100px] border-b border-slate-100 last:border-b-0 min-h-[32px] items-center">
                    <div className="px-3 py-1.5">
                      <div className="text-[12px] font-medium text-slate-700">{prod.label}</div>
                      <div className="text-[9px] text-slate-400 font-mono">{prod.note}</div>
                    </div>
                    <div className="px-3 py-2 flex items-center justify-center">
                      <span className={cn(
                        "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                        isGrade5
                          ? "bg-red-50 text-red-600 border-red-200"
                          : "bg-amber-50 text-amber-600 border-amber-200"
                      )}>
                        {prod.grade}
                      </span>
                    </div>
                    <div className="px-3 py-2 flex items-center justify-center">
                      <span className={cn(
                        "text-[10px] font-semibold px-2 py-0.5 rounded",
                        isGrade5 ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-700"
                      )}>
                        {isGrade5 ? "Complex" : "Moderate"}
                      </span>
                    </div>
                    <div className="px-3 py-2 flex items-center justify-center">
                      <FormField
                        control={form.control}
                        name={fieldName as any}
                        render={({ field }) => (
                          <FormItem><FormControl>
                            <input
                              type="checkbox"
                              checked={field.value as boolean}
                              onChange={field.onChange}
                              className="w-4 h-4 rounded border-slate-300 accent-violet-600"
                            />
                          </FormControl></FormItem>
                        )}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="bg-slate-50 border-t border-slate-200 px-4 py-2">
                <p className="text-[10px] text-slate-400">
                  ※ Grade5商品（通貨オプション・バリア付き・仕組み）は説明義務強化対象。V-B1-OPT-01〜03の追加確認が必要です。
                </p>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* ■ 7. 勧誘規制確認（項番6）                                 */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="border border-slate-300 rounded-lg shadow-sm overflow-hidden">
            <SectionHeader icon={Users} title="■ 7. 勧誘規制確認" sub="チェックシート 項番6-1〜6-6 / 金商法第38条の2" color="bg-purple-700" />
            <div className="bg-white">
              <FormRow
                label="勧誘受託意思確認"
                required
                tag="6-1"
                sub="fsa:hasSolicitationConsent — 勧誘に先立つ顧客意思確認（I-B1-07）"
              >
                <FormField control={form.control} name="hasSolicitationConsent" render={({ field }) => (
                  <FormItem><FormControl>
                    <div className="space-y-1">
                      <CheckboxField
                        field={field}
                        label="顧客が勧誘を受けることを事前に承諾している（書面または録音記録あり）"
                      />
                      {!field.value && (
                        <div className="flex items-center gap-1 text-[10px] text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          <span>I-B1-07: 勧誘受託意思未確認 — 不招請勧誘（第38条の2第1号）に該当するリスクがあります</span>
                        </div>
                      )}
                    </div>
                  </FormControl></FormItem>
                )} />
              </FormRow>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* ■ 8. 顧客ランク・備考（項番7-1）                           */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <div className="border border-slate-300 rounded-lg shadow-sm overflow-hidden">
            <SectionHeader icon={BarChart3} title="■ 8. 顧客ランク・備考" sub="チェックシート 項番7-1〜7-7 / fsa:SuitabilityDecision" color="bg-slate-600" />
            <div className="bg-white">
              <FormRow
                label="顧客ランク"
                required
                tag="7-1"
                sub="fsa:customerRank — RankA/B/C（総合的リスクプロファイル）"
              >
                <FormField control={form.control} name="customerRank" render={({ field }) => (
                  <FormItem className="w-full"><FormControl>
                    <SelectField field={field} items={[
                      { value: "RankA", label: "Rank A（高経験・高知識・与信枠大 — Grade5まで適合候補）" },
                      { value: "RankB", label: "Rank B（中程度 — Grade4中心、Grade5は条件付き）" },
                      { value: "RankC", label: "Rank C（低経験・低知識 — Grade3以下推奨）" },
                    ]} />
                  </FormControl></FormItem>
                )} />
              </FormRow>

              <FormRow label="備考・特記事項">
                <FormField control={form.control} name="remarks" render={({ field }) => (
                  <FormItem className="w-full">
                    <FormControl>
                      <textarea
                        {...field}
                        rows={3}
                        placeholder="例：財務部長が取引権限者。ヘッジ方針書（2026年5月策定）を受領済み。"
                        className="w-full text-[12.5px] border border-slate-300 rounded px-3 py-2 outline-none focus:border-violet-400 resize-none"
                      />
                    </FormControl>
                  </FormItem>
                )} />
              </FormRow>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════ */}
          {/* SWRL推論プレビュー                                         */}
          {/* ═══════════════════════════════════════════════════════════ */}
          <SWRLInferencePreview values={watchedValues} />

          {/* ボタン */}
          <div className="flex justify-end gap-3 pb-4">
            <Link href="/b1/customers">
              <div className="px-5 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50 cursor-pointer">
                キャンセル
              </div>
            </Link>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors shadow-sm"
            >
              <Save className="w-4 h-4" /> 法人顧客情報を登録する
            </button>
          </div>

        </form>
      </Form>
    </div>
  );
}

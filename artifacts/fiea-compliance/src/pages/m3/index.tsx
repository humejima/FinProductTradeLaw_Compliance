import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetM3Dashboard, useListM3Advertisements, useListM3Violations } from "@workspace/api-client-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import {
  Megaphone, FileSearch, ShieldAlert, CheckCircle2, AlertTriangle,
  Clock, ArrowRight, FileX, Eye, TrendingUp, Zap,
} from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

type NodeColor = "blue" | "indigo" | "orange" | "red" | "green" | "amber" | "rose" | "violet" | "slate";

const COLOR_MAP: Record<NodeColor, { border: string; bg: string; icon: string; count: string }> = {
  blue:   { border: "border-blue-200",   bg: "bg-blue-50",   icon: "text-blue-600",   count: "text-blue-700"   },
  indigo: { border: "border-indigo-200", bg: "bg-indigo-50", icon: "text-indigo-600", count: "text-indigo-700" },
  orange: { border: "border-orange-200", bg: "bg-orange-50", icon: "text-orange-600", count: "text-orange-700" },
  red:    { border: "border-red-200",    bg: "bg-red-50",    icon: "text-red-600",    count: "text-red-700"    },
  green:  { border: "border-green-200",  bg: "bg-green-50",  icon: "text-green-600",  count: "text-green-700"  },
  amber:  { border: "border-amber-200",  bg: "bg-amber-50",  icon: "text-amber-600",  count: "text-amber-700"  },
  rose:   { border: "border-rose-200",   bg: "bg-rose-50",   icon: "text-rose-600",   count: "text-rose-700"   },
  violet: { border: "border-violet-200", bg: "bg-violet-50", icon: "text-violet-600", count: "text-violet-700" },
  slate:  { border: "border-slate-200",  bg: "bg-slate-50",  icon: "text-slate-500",  count: "text-slate-600"  },
};

function FlowNode({ icon, label, sub, count, color, href, dim }: {
  icon: React.ReactNode; label: string; sub?: string; count?: number;
  color: NodeColor; href?: string; dim?: boolean;
}) {
  const c = COLOR_MAP[color];
  const inner = (
    <div className={cn(
      "flex flex-col items-center gap-1 px-2 py-2 rounded-lg border shadow-sm min-w-[68px] w-[68px] transition-all",
      c.border, c.bg,
      href && "cursor-pointer hover:shadow-md hover:scale-105",
      dim && "opacity-40",
    )}>
      <div className={cn("w-6 h-6 flex items-center justify-center rounded-md", c.icon)}>{icon}</div>
      {count !== undefined && <div className={cn("text-xl font-bold leading-none", c.count)}>{count}</div>}
      <div className="text-center">
        <div className="text-[10px] font-semibold text-slate-700 leading-tight">{label}</div>
        {sub && <div className="text-[9px] text-slate-400 leading-tight">{sub}</div>}
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function Arrow() {
  return (
    <div className="flex items-center text-slate-300 self-center">
      <div className="w-3 h-px bg-slate-300" />
      <ArrowRight className="w-3 h-3 text-slate-400" />
    </div>
  );
}

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

const BAR_COLOR: Record<string, string> = { Critical: "#ef4444", High: "#f97316", Medium: "#f59e0b" };

export default function M3Dashboard() {
  const { data: d, isLoading } = useGetM3Dashboard();
  const { data: ads } = useListM3Advertisements();
  const { data: viols } = useListM3Violations();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72 rounded-lg" />
        <Skeleton className="h-56 w-full rounded-2xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    );
  }

  // 広告媒体別集計
  const byType: Record<string, { total: number; violations: number }> = {};
  for (const ad of (ads ?? [])) {
    if (!byType[ad.advertisementType]) byType[ad.advertisementType] = { total: 0, violations: 0 };
    byType[ad.advertisementType].total++;
    if (ad.violations.length > 0) byType[ad.advertisementType].violations++;
  }
  const typeChartData = Object.entries(byType).map(([type, v]) => ({ type, ...v }));

  // 違反重篤度分布
  const sevData = ["Critical", "High", "Medium"].map((sev) => ({
    sev, count: (viols ?? []).filter((v) => v.severity === sev).length,
  })).filter((s) => s.count > 0);

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Megaphone className="w-7 h-7 text-orange-500" />
          広告規制ダッシュボード（M3）
        </h1>
        <p className="text-muted-foreground text-sm">
          金商法 第37条・第38条・内閣府令70〜73条 ／ SWRL 17ルール（I-M3-01〜I-M3-05・V-M3-01〜V-M3-12）
        </p>
      </div>

      {/* ── 処理フロー ─────────────────────────────────────────── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider">
            広告規制チェックフロー（FIBO × SWRL）
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 pb-5 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {/* 広告入力 */}
            <FlowNode icon={<Megaphone className="w-4 h-4" />} label="広告取込" sub="媒体別" count={d?.totalAdvertisements} color="blue" href="/m3/advertisements" />
            <Arrow />
            {/* 審査記録 */}
            <FlowNode icon={<FileSearch className="w-4 h-4" />} label="審査承認" sub="第37条" count={d?.approvedAds} color="indigo" href="/m3/advertisements" />
            <Arrow />
            {/* FIBO正規化 */}
            <FlowNode icon={<Eye className="w-4 h-4" />} label="FIBO正規化" sub="共有オント" color="violet" href="/m3/ontology/map" />
            <Arrow />
            {/* SWRL推論 */}
            <FlowNode icon={<Zap className="w-4 h-4" />} label="SWRL推論" sub="17ルール" color="amber" href="/m3/inference" />
            <Arrow />
            {/* 違反検知 */}
            <div className="flex flex-col gap-1.5 self-center">
              <FlowNode icon={<ShieldAlert className="w-4 h-4" />} label="違反検知" sub="V-M3-01〜12" count={d?.violationCount} color="red" href="/m3/violations" />
              <div className="flex gap-1 justify-center">
                <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full border font-semibold", SEV_CLS["Critical"])}>
                  重大 {d?.criticalCount}
                </span>
                <span className={cn("text-[9px] px-1.5 py-0.5 rounded-full border font-semibold", SEV_CLS["High"])}>
                  高 {d?.highCount}
                </span>
              </div>
            </div>
            <Arrow />
            {/* 対応是正 */}
            <div className="flex flex-col gap-1.5 self-center">
              <FlowNode icon={<CheckCircle2 className="w-4 h-4" />} label="適合" sub="コンプライアンス" color="green" dim />
              <FlowNode icon={<AlertTriangle className="w-4 h-4" />} label="是正措置" sub="掲載停止等" color="orange" href="/m3/corrections" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── KPI カード ────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "広告総数",       count: d?.totalAdvertisements, color: "text-slate-700",  bg: "bg-slate-50",  border: "border-slate-200",  icon: Megaphone,     href: "/m3/advertisements" },
          { label: "審査承認済",     count: d?.approvedAds,         color: "text-green-700",  bg: "bg-green-50",  border: "border-green-200",  icon: CheckCircle2,  href: "/m3/advertisements" },
          { label: "違反件数（総）", count: d?.violationCount,       color: "text-red-700",    bg: "bg-red-50",    border: "border-red-200",    icon: ShieldAlert,   href: "/m3/violations" },
          { label: "適合率",         count: `${d?.complianceRate ?? 0}%`, color: "text-indigo-700", bg: "bg-indigo-50", border: "border-indigo-200", icon: TrendingUp, href: "/m3/violations" },
        ].map((s) => (
          <Link key={s.label} href={s.href ?? "#"}>
            <Card className={cn("border shadow-sm cursor-pointer hover:shadow-md transition-shadow", s.border, s.bg)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className={cn("text-2xl font-bold", s.color)}>{s.count ?? "—"}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
                </div>
                <s.icon className={cn("w-6 h-6 opacity-50", s.color)} />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* ── チャートと違反一覧 ────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-6">
        {/* 媒体別広告・違反状況 */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold text-slate-600">媒体別広告・違反状況</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {typeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={typeChartData} barCategoryGap="30%">
                  <XAxis dataKey="type" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="total" name="広告総数" fill="#93c5fd" radius={[3,3,0,0]} />
                  <Bar dataKey="violations" name="違反あり" fill="#f87171" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-muted-foreground py-8 text-center">データなし</p>}
          </CardContent>
        </Card>

        {/* 重篤度分布 */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-sm font-semibold text-slate-600">違反 重篤度分布</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {sevData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={sevData} barCategoryGap="40%">
                  <XAxis dataKey="sev" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="件数" radius={[4,4,0,0]}>
                    {sevData.map((s) => (
                      <Cell key={s.sev} fill={BAR_COLOR[s.sev] ?? "#94a3b8"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-sm text-muted-foreground py-8 text-center">データなし</p>}
          </CardContent>
        </Card>
      </div>

      {/* ── 直近違反リスト ────────────────────────────────────────── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              直近違反（V-A ルール）
            </span>
            <Link href="/m3/violations">
              <span className="text-xs font-normal text-primary hover:underline cursor-pointer">
                全件 →
              </span>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {(d?.recentViolations ?? []).slice(0, 5).map((v) => (
              <div key={v.violationId} className="flex items-start gap-3 px-5 py-3.5 hover:bg-muted/30">
                <ShieldAlert className={cn("w-4 h-4 mt-0.5 shrink-0",
                  v.severity === "Critical" ? "text-red-500" :
                  v.severity === "High" ? "text-orange-500" : "text-amber-500")} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border",
                      SEV_CLS[v.severity] ?? "bg-slate-100 text-slate-600 border-slate-200")}>
                      {SEV_JP[v.severity] ?? v.severity}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{v.violationCode}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded border",
                      v.status === "Open" ? "bg-red-50 text-red-600 border-red-200" :
                      v.status === "InReview" ? "bg-amber-50 text-amber-600 border-amber-200" :
                      "bg-green-50 text-green-600 border-green-200")}>
                      {v.status === "Open" ? "未対応" : v.status === "InReview" ? "審査中" : "解決済"}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">{v.description}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                    <span>{v.advertisementType}</span>
                    <span>{v.productName}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />{v.detectedAt.slice(0, 10)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {(d?.recentViolations ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">違反なし</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ── SWRL規則サマリー ─────────────────────────────────────── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              SWRLルール体系（M3 広告規制）— 17規則
            </span>
            <Link href="/m3/rules">
              <span className="text-xs font-normal text-primary hover:underline cursor-pointer">詳細 →</span>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">中間推論（I-Rules）× 5</p>
              <div className="space-y-1.5">
                {["I-M3-01: 広告審査要求判定", "I-M3-02: パフォーマンス表示審査強化", "I-M3-03: SNS規制強化対象", "I-M3-04: リスク表示義務レベル決定", "I-M3-05: 特定投資家向け簡略化適格"].map((r) => (
                  <div key={r} className="flex items-center gap-2 text-xs text-slate-600 bg-violet-50 border border-violet-100 rounded px-2.5 py-1.5">
                    <Zap className="w-3 h-3 text-violet-400 shrink-0" />
                    <span className="font-mono font-semibold text-violet-700">{r.split(":")[0]}</span>
                    <span className="text-slate-500">{r.split(":")[1]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">違反検出（V-Rules）× 12</p>
              <div className="space-y-1.5">
                {[
                  ["V-M3-01", "Critical", "審査未承認公開"],
                  ["V-M3-02", "Critical", "禁止表現使用"],
                  ["V-M3-03", "Critical", "手数料表示欠如"],
                  ["V-M3-04", "Critical", "リスク表示欠如"],
                  ["V-M3-05", "High", "過去実績免責文言なし"],
                  ["V-M3-06", "High", "SNS審査証跡なし"],
                  ["V-M3-07", "Critical", "高リスク一般向け推奨"],
                  ["V-M3-08", "High", "手数料不一致"],
                  ["V-M3-09", "High", "審査後無断修正"],
                  ["V-M3-10", "Medium", "電子広告表示形式違反"],
                  ["V-M3-11", "Critical", "収益率保証的表現"],
                  ["V-M3-12", "High", "チェリーピッキング"],
                ].map(([id, sev, name]) => (
                  <div key={id} className="flex items-center gap-2 text-xs bg-slate-50 border border-slate-100 rounded px-2.5 py-1">
                    <span className={cn("font-mono font-semibold w-12 shrink-0",
                      sev === "Critical" ? "text-red-600" : sev === "High" ? "text-orange-600" : "text-amber-600")}>{id}</span>
                    <span className={cn("px-1 py-0.5 rounded text-[9px] border shrink-0",
                      sev === "Critical" ? "bg-red-50 text-red-600 border-red-200" :
                      sev === "High" ? "bg-orange-50 text-orange-600 border-orange-200" :
                      "bg-amber-50 text-amber-600 border-amber-200")}>{sev === "Critical" ? "重大" : sev === "High" ? "高" : "中"}</span>
                    <span className="text-slate-600">{name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── FIBO共有ノート ─────────────────────────────────────────── */}
      <Card className="bg-violet-50 border-violet-200 shadow-sm">
        <CardContent className="p-4 flex items-start gap-3">
          <div className="p-1.5 rounded-md bg-violet-100">
            <Eye className="w-4 h-4 text-violet-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-violet-800 mb-1">FIBO共有オントロジー（M1/M2/M3共用）</p>
            <p className="text-xs text-violet-700 leading-relaxed">
              <span className="font-mono">fibo-fbc-fi-fi:FinancialInstrument</span> および
              <span className="font-mono"> fibo-fbc-pas-caa:CustomerAccountHolder</span> はM1・M2と同一ノードを共有。
              M3固有クラス（<span className="font-mono">fsa:Advertisement</span>・<span className="font-mono">fsa:AdvertisementRecord</span>等）を追加定義し、
              <span className="font-mono"> ADVERTISES</span> リレーションで金融商品と紐付ける。
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

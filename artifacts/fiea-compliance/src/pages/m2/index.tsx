import { useGetM2Dashboard } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import {
  FileCheck, FileX, AlertTriangle, CheckCircle2,
  TrendingUp, BookOpen, ArrowRight, Clock,
} from "lucide-react";

function KpiCard({
  label, value, sub, color, icon: Icon,
}: {
  label: string; value: string | number; sub?: string;
  color: "blue" | "red" | "amber" | "green" | "violet";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const p = {
    blue:   { bg: "bg-blue-50",   border: "border-blue-200",   text: "text-blue-700",   icon: "text-blue-500",   val: "text-blue-800"   },
    red:    { bg: "bg-red-50",    border: "border-red-200",    text: "text-red-700",    icon: "text-red-500",    val: "text-red-800"    },
    amber:  { bg: "bg-amber-50",  border: "border-amber-200",  text: "text-amber-700",  icon: "text-amber-500",  val: "text-amber-800"  },
    green:  { bg: "bg-green-50",  border: "border-green-200",  text: "text-green-700",  icon: "text-green-500",  val: "text-green-800"  },
    violet: { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", icon: "text-violet-500", val: "text-violet-800" },
  }[color];
  return (
    <div className={cn("rounded-xl border p-4 flex flex-col gap-2", p.bg, p.border)}>
      <div className="flex items-center justify-between">
        <span className={cn("text-[11px] font-semibold uppercase tracking-wide", p.text)}>{label}</span>
        <Icon className={cn("w-4 h-4", p.icon)} />
      </div>
      <div className={cn("text-3xl font-bold tabular-nums", p.val)}>{value}</div>
      {sub && <div className={cn("text-[11px]", p.text)}>{sub}</div>}
    </div>
  );
}

const SEV: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};

const RULE_LABEL: Record<string, string> = {
  "V-08": "V-08 説明記録なし",
  "V-09": "V-09 説明不十分",
};

const ARTICLES = [
  { label: "第37条の3",  title: "契約締結前書面の交付義務",          desc: "書面交付（リスク説明・手数料・元本割れリスク等）",          border: "border-l-blue-500"   },
  { label: "第40条の2",  title: "説明義務（適合性の特則）",            desc: "知識・経験・財産・目的に応じた適切な説明義務",              border: "border-l-violet-500" },
  { label: "内閣府令117条", title: "高齢顧客保護・理解度確認",        desc: "70歳以上高齢顧客への複雑商品勧誘時の追加確認義務",          border: "border-l-amber-500"  },
];

export default function M2Dashboard() {
  const { data, isLoading } = useGetM2Dashboard();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">M2 説明義務ダッシュボード</h1>
        <p className="text-sm text-slate-500 mt-1">金商法 第37条の3・第40条の2・内閣府令117条 ／ SWRL V-08・V-09</p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-5 gap-4">
        <KpiCard label="説明カバレッジ率" value={isLoading ? "—" : `${data?.explanationCoverageRate ?? 0}%`}
          sub={`${data?.withExplanationRecord ?? 0} / ${data?.totalSolicitations ?? 0} 件`} color="blue" icon={TrendingUp} />
        <KpiCard label="書面交付率" value={isLoading ? "—" : `${data?.documentDeliveryRate ?? 0}%`}
          sub="第37条の3" color="green" icon={FileCheck} />
        <KpiCard label="理解度確認率" value={isLoading ? "—" : `${data?.comprehensionRate ?? 0}%`}
          sub="内閣府令117条" color="violet" icon={CheckCircle2} />
        <KpiCard label="V-08 未是正" value={isLoading ? "—" : data?.v08Count ?? 0}
          sub="説明記録なし" color="red" icon={FileX} />
        <KpiCard label="V-09 未是正" value={isLoading ? "—" : data?.v09Count ?? 0}
          sub="説明不十分" color="amber" icon={AlertTriangle} />
      </div>

      {/* 2-col */}
      <div className="grid grid-cols-2 gap-6">
        {/* Recent deficiencies */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />直近の説明義務違反
            </h2>
            <Link href="/m2/violations">
              <span className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 cursor-pointer">
                全件 <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          </div>
          {isLoading ? (
            <div className="p-6 text-center text-slate-400 text-sm">読込中…</div>
          ) : !data?.recentDeficiencies?.length ? (
            <div className="p-6 text-center text-slate-400 text-sm">違反なし</div>
          ) : (
            <div className="divide-y divide-slate-50">
              {data.recentDeficiencies.map((v) => (
                <div key={v.id} className="px-5 py-3 flex items-start gap-3">
                  <span className={cn("mt-0.5 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0",
                    SEV[v.severity] ?? "bg-slate-100 text-slate-600 border-slate-200")}>
                    {v.severity}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-medium text-slate-700 truncate">{v.customerName}</div>
                    <div className="text-[11px] text-slate-500 truncate">{v.instrumentName}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {RULE_LABEL[v.ruleId] ?? v.ruleId} ／ {v.detectedAt.slice(0, 10)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Articles */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-700">適用条文（M2）</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {ARTICLES.map((art) => (
              <div key={art.label} className={cn("px-5 py-4 border-l-4", art.border)}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-mono font-bold text-slate-600">{art.label}</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold bg-green-100 text-green-700">適用中</span>
                </div>
                <div className="text-[12px] font-semibold text-slate-700">{art.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{art.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Process flow */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">M2 説明義務フロー（第40条の2）</h2>
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { label: "勧誘開始",              c: "bg-blue-100 text-blue-700 border-blue-200"     },
            { label: "説明実施",              c: "bg-blue-100 text-blue-700 border-blue-200"     },
            { label: "書面交付\n（第37条の3）", c: "bg-violet-100 text-violet-700 border-violet-200" },
            { label: "理解度確認\n（府令117条）", c: "bg-amber-100 text-amber-700 border-amber-200"  },
            { label: "説明記録\n保存",          c: "bg-green-100 text-green-700 border-green-200"  },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={cn("px-3 py-2 rounded-lg border text-[11px] font-semibold text-center whitespace-pre-line leading-tight", s.c)}>
                {s.label}
              </div>
              {i < 4 && <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />}
            </div>
          ))}
          <div className="flex items-center gap-2 ml-4">
            <div className="w-px h-8 bg-slate-200" />
            <div className="flex flex-col gap-1.5">
              <div className="px-3 py-1.5 rounded-lg border text-[10px] font-semibold bg-red-100 text-red-700 border-red-200">
                記録なし → V-08（High）
              </div>
              <div className="px-3 py-1.5 rounded-lg border text-[10px] font-semibold bg-amber-100 text-amber-700 border-amber-200">
                不十分な説明 → V-09（Medium）
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

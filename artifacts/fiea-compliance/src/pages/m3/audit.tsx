import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScanSearch, CheckCircle2, XCircle, AlertTriangle, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useListM3Advertisements, useListM3Violations } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

export default function M3Audit() {
  const { data: ads }  = useListM3Advertisements();
  const { data: viols } = useListM3Violations();

  const total    = ads?.length ?? 0;
  const approved = ads?.filter((a) => a.reviewApprovalStatus === "Approved").length ?? 0;
  const notOk    = total - approved;
  const openV    = viols?.filter((v) => v.status !== "Resolved").length ?? 0;
  const critical = viols?.filter((v) => v.severity === "Critical" && v.status !== "Resolved").length ?? 0;

  const CHECKS = [
    { label: "広告審査承認率",      ok: notOk === 0,    detail: `${approved} / ${total} 件承認済` },
    { label: "Critical 違反 未対応", ok: critical === 0, detail: `${critical} 件 未解決` },
    { label: "未対応違反ゼロ",       ok: openV === 0,    detail: `${openV} 件 未解決` },
    { label: "禁止表現ゼロ",         ok: !(ads ?? []).some((a) => a.prohibitedExpressionDetected), detail: `${(ads ?? []).filter((a) => a.prohibitedExpressionDetected).length} 件検出` },
    { label: "手数料表示完全性 100%", ok: !(ads ?? []).some((a) => a.feeDisplayCompleteness !== "Complete" && a.reviewApprovalStatus === "Approved"),
      detail: `${(ads ?? []).filter((a) => a.feeDisplayCompleteness !== "Complete").length} 件不完全` },
    { label: "リスク表示完全性 100%", ok: !(ads ?? []).some((a) => a.riskDisplayCompleteness !== "Complete" && a.reviewApprovalStatus === "Approved"),
      detail: `${(ads ?? []).filter((a) => a.riskDisplayCompleteness !== "Complete").length} 件不完全` },
  ];
  const passCount = CHECKS.filter((c) => c.ok).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ScanSearch className="w-6 h-6 text-indigo-500" />
          第37条 監査レポート（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          金商法 第37条・第38条・内閣府令70〜73条 ／ 広告規制コンプライアンス監査
        </p>
      </div>

      {/* スコア */}
      <Card className={cn("border shadow-sm", passCount === CHECKS.length ? "border-green-300 bg-green-50" : "border-orange-300 bg-orange-50")}>
        <CardContent className="p-5 flex items-center gap-4">
          {passCount === CHECKS.length
            ? <CheckCircle2 className="w-10 h-10 text-green-600" />
            : <AlertTriangle className="w-10 h-10 text-orange-600" />}
          <div>
            <p className={cn("text-3xl font-bold", passCount === CHECKS.length ? "text-green-700" : "text-orange-700")}>
              {passCount} / {CHECKS.length} 項目適合
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">
              {passCount === CHECKS.length ? "全チェック項目が適合しています。" : "是正が必要な項目があります。"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* チェック項目 */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">監査チェックリスト（第37条）</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {CHECKS.map((c) => (
              <div key={c.label} className="px-5 py-3.5 flex items-center gap-3">
                {c.ok
                  ? <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                  : <XCircle className="w-5 h-5 text-red-500 shrink-0" />}
                <span className="text-sm font-medium flex-1">{c.label}</span>
                <span className={cn("text-xs font-semibold", c.ok ? "text-green-600" : "text-red-600")}>
                  {c.ok ? "適合" : c.detail}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 text-sm">
        <Link href="/m3/violations">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            違反一覧<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
        <Link href="/m3/corrections">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            是正措置<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

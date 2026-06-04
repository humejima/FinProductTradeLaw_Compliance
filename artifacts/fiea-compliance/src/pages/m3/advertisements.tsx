import { useListM3Advertisements } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Megaphone, CheckCircle2, Clock, XCircle, AlertTriangle, FileSearch,
} from "lucide-react";

const TYPE_COLOR: Record<string, string> = {
  Web:   "bg-blue-100 text-blue-700 border-blue-200",
  SNS:   "bg-violet-100 text-violet-700 border-violet-200",
  Print: "bg-slate-100 text-slate-700 border-slate-200",
  DM:    "bg-amber-100 text-amber-700 border-amber-200",
  TV:    "bg-rose-100 text-rose-700 border-rose-200",
};

const AUD_COLOR: Record<string, string> = {
  General:      "bg-slate-100 text-slate-600 border-slate-200",
  Qualified:    "bg-indigo-100 text-indigo-700 border-indigo-200",
  Professional: "bg-purple-100 text-purple-700 border-purple-200",
};

const AUD_JP: Record<string, string> = {
  General: "一般", Qualified: "適格", Professional: "プロ",
};

const STATUS_INFO: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
  Approved:     { label: "承認済",    icon: <CheckCircle2 className="w-3 h-3" />,  cls: "bg-green-100 text-green-700 border-green-200"  },
  Pending:      { label: "審査中",    icon: <Clock className="w-3 h-3" />,          cls: "bg-amber-100 text-amber-700 border-amber-200"  },
  Rejected:     { label: "不承認",    icon: <XCircle className="w-3 h-3" />,        cls: "bg-red-100 text-red-700 border-red-200"        },
  NotSubmitted: { label: "未提出",    icon: <AlertTriangle className="w-3 h-3" />,  cls: "bg-orange-100 text-orange-700 border-orange-200" },
};

const DISP_CLS: Record<string, string> = {
  Complete: "text-green-600", Partial: "text-amber-600", Missing: "text-red-600",
};
const DISP_JP: Record<string, string> = { Complete: "完全", Partial: "部分", Missing: "欠如" };
const BOOL_CLS = (v: boolean) => v ? "text-green-600" : "text-slate-400";

export default function M3Advertisements() {
  const { data: ads, isLoading } = useListM3Advertisements();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72 rounded-lg" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-orange-500" />
            広告一覧
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            fsa:Advertisement — 金商法 第37条・内閣府令70〜73条 適合チェック
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          総数: <span className="font-bold text-foreground">{ads?.length ?? 0}</span> 件
        </div>
      </div>

      {/* 広告一覧 */}
      <div className="space-y-3">
        {(ads ?? []).map((ad) => {
          const statusInfo = STATUS_INFO[ad.reviewApprovalStatus];
          const hasViolations = ad.violations.length > 0;
          return (
            <Card key={ad.advertisementId} className={cn(
              "border shadow-sm transition-shadow hover:shadow-md",
              hasViolations ? "border-red-200 bg-red-50/30" : "border-border bg-white",
            )}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* 左：広告ID & 商品名 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-slate-400">{ad.advertisementId}</span>
                      <span className={cn("text-[10px] px-1.5 py-0.5 rounded border font-semibold", TYPE_COLOR[ad.advertisementType])}>
                        {ad.advertisementType}
                      </span>
                      <span className={cn("text-[10px] px-1.5 py-0.5 rounded border", AUD_COLOR[ad.targetAudienceFlag])}>
                        {AUD_JP[ad.targetAudienceFlag]} 向け
                      </span>
                      <span className={cn("flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border font-semibold", statusInfo.cls)}>
                        {statusInfo.icon} {statusInfo.label}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">{ad.productName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      リスク区分: <span className="font-semibold">{ad.productRiskGrade}</span>
                      &nbsp;／ 公開日: {ad.publicationDate}
                      {ad.reviewDate && <>&nbsp;／ 審査日: {ad.reviewDate}</>}
                      {ad.reviewedBy && <>&nbsp;（{ad.reviewedBy}）</>}
                    </p>
                  </div>

                  {/* 右：コンプライアンスチェック項目 */}
                  <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-xs shrink-0">
                    <div className="flex items-center gap-1">
                      <FileSearch className="w-3 h-3 text-slate-400" />
                      <span className="text-slate-500">手数料:</span>
                      <span className={cn("font-semibold", DISP_CLS[ad.feeDisplayCompleteness])}>
                        {DISP_JP[ad.feeDisplayCompleteness]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileSearch className="w-3 h-3 text-slate-400" />
                      <span className="text-slate-500">リスク:</span>
                      <span className={cn("font-semibold", DISP_CLS[ad.riskDisplayCompleteness])}>
                        {DISP_JP[ad.riskDisplayCompleteness]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500">禁止表現:</span>
                      <span className={cn("font-semibold", ad.prohibitedExpressionDetected ? "text-red-600" : "text-green-600")}>
                        {ad.prohibitedExpressionDetected ? "検出" : "なし"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500">実績表示:</span>
                      <span className={cn("font-semibold", BOOL_CLS(ad.performanceClaimPresent))}>
                        {ad.performanceClaimPresent ? "あり" : "なし"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500">免責文言:</span>
                      <span className={cn("font-semibold", BOOL_CLS(ad.pastPerformanceDisclaimer))}>
                        {ad.pastPerformanceDisclaimer ? "あり" : "なし"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500">表示形式:</span>
                      <span className={cn("font-semibold", BOOL_CLS(ad.displayFormatCompliant))}>
                        {ad.displayFormatCompliant ? "適合" : "違反"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 違反バッジ */}
                {hasViolations && (
                  <div className="mt-3 pt-3 border-t border-red-200 flex items-center gap-2 flex-wrap">
                    <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                    <span className="text-xs font-semibold text-red-600">
                      違反 {ad.violations.length} 件検出:
                    </span>
                    {ad.violations.map((vid) => (
                      <span key={vid} className="text-[10px] font-mono bg-red-100 text-red-700 border border-red-200 px-1.5 py-0.5 rounded">
                        {vid}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

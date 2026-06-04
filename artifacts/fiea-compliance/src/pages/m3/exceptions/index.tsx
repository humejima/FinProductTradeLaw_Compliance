import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, ArrowRight, Info } from "lucide-react";
import { Link } from "wouter";

const MOCK_EXCEPTIONS = [
  { id: "EX-A-001", violationCode: "VA10-DIGITAL-DISPLAY-FORMAT-VIOLATION", productName: "仕組債D（グレード5）",
    reason: "システム移行期間中の経過措置。2026年6月末までに修正予定。", status: "承認済", approver: "山田 CLO", approvedAt: "2026-06-02" },
];

export default function M3Exceptions() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-indigo-500" />
          例外承認（M3 広告規制）
        </h1>
        <p className="text-muted-foreground text-sm">
          広告規制違反の一時的例外申請・承認管理 ／ 金商法 第37条・第38条・内閣府令70〜73条
        </p>
      </div>

      <Card className="bg-blue-50 border-blue-200 shadow-sm">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-blue-800">例外承認について</p>
            <p className="text-xs text-blue-700 mt-0.5 leading-relaxed">
              広告規制違反のうち、システム移行・軽微な表示形式問題等で一時的な例外が認められる場合に申請・承認フローを実施します。
              Critical 違反（禁止表現使用・審査未承認公開等）は例外承認対象外です。
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 flex items-center justify-between">
            例外承認一覧
            <span className="text-xs font-normal text-muted-foreground">{MOCK_EXCEPTIONS.length} 件</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {MOCK_EXCEPTIONS.map((ex) => (
              <div key={ex.id} className="px-5 py-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-slate-400">{ex.id}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded border bg-green-50 text-green-700 border-green-200 font-semibold">
                    {ex.status}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-500 mb-1">{ex.violationCode}</p>
                <p className="text-sm font-medium text-foreground">{ex.productName}</p>
                <p className="text-xs text-muted-foreground mt-1">{ex.reason}</p>
                <p className="text-xs text-slate-400 mt-1">
                  承認者: {ex.approver} ／ 承認日: {ex.approvedAt}
                </p>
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
      </div>
    </div>
  );
}

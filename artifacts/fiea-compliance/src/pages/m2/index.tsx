import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  FileText, BookOpen, ClipboardCheck, AlertTriangle,
  ChevronRight, Construction,
} from "lucide-react";

const M2_OVERVIEW = [
  {
    article: "第37条の3",
    title: "契約締結前書面の交付義務",
    desc: "金融商品取引契約の締結前に、重要事項を記載した書面を顧客に交付する義務。",
    status: "準備中",
    icon: FileText,
  },
  {
    article: "第40条の2",
    title: "説明義務（重要事項の説明）",
    desc: "顧客の知識・経験・財産状況・目的に照らして理解されるために必要な方法・程度による説明義務。",
    status: "準備中",
    icon: BookOpen,
  },
  {
    article: "内閣府令117条",
    title: "高齢顧客への追加説明・確認義務",
    desc: "75歳以上の高齢顧客への勧誘時の追加説明・理解度確認・家族同席推奨等の措置義務。",
    status: "準備中",
    icon: ClipboardCheck,
  },
];

export default function M2Dashboard() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              M2 説明義務
            </h1>
            <Badge variant="outline" className="font-mono text-xs bg-amber-50 text-amber-700 border-amber-200">
              準備中
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            金商法 第37条の3・第40条の2・内閣府令117条に基づく説明義務コンプライアンス管理
          </p>
        </div>
        <Link href="/">
          <div className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 cursor-pointer mt-1">
            <ChevronRight className="w-3.5 h-3.5 rotate-180" />
            M1 適合性原則へ
          </div>
        </Link>
      </div>

      {/* Under construction banner */}
      <div className="rounded-xl border-2 border-dashed border-amber-300 bg-amber-50 p-6 flex items-center gap-4">
        <Construction className="w-10 h-10 text-amber-500 flex-shrink-0" />
        <div>
          <div className="font-bold text-amber-800 mb-1">M2モジュール 開発中</div>
          <p className="text-sm text-amber-700">
            M2（説明義務）の各機能ページは現在開発中です。
            M1の適合性原則モジュールと同等の機能セット（SWRL推論・GraphDB・監査ログ・証跡管理）を順次実装予定です。
          </p>
        </div>
      </div>

      {/* Regulation overview */}
      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
          対象条文
        </h2>
        <div className="grid gap-3">
          {M2_OVERVIEW.map((item) => (
            <Card key={item.article} className="border-border shadow-sm opacity-75">
              <CardContent className="p-4 flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-4.5 h-4.5 text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-amber-700">{item.article}</span>
                    <span className="font-semibold text-sm text-slate-700">{item.title}</span>
                    <Badge variant="outline" className="text-[9px] ml-auto bg-slate-50 text-slate-400 border-slate-200">
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Planned features */}
      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
          実装予定機能
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {[
            "説明義務 SWRLルール（V-08・V-09）",
            "説明記録 GraphDB ビュー",
            "ExplanationRecord オントロジー管理",
            "説明義務違反 検知・是正フロー",
            "FIEA 第40条の2 監査レポート",
            "拡充説明義務 推論エンジン",
          ].map((f) => (
            <div key={f} className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
              <AlertTriangle className="w-3 h-3 text-slate-300 flex-shrink-0" />
              <span className="text-xs text-slate-400">{f}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

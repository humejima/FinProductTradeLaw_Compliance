import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const ARTICLES = [
  { no: "第37条",      title: "広告等の規制",                     content: "金融商品取引業者等が行う広告等の表示に関し、誇大広告の禁止・表示事項の基準・審査義務等を定める。",    swrl: ["V-M3-01", "V-M3-02"] },
  { no: "第37条の2",  title: "断定的判断の提供の禁止",            content: "将来の収益・損失等の発生につき不確実なものを断定的に判断して提供することを禁止する。",              swrl: ["V-M3-02", "V-M3-11"] },
  { no: "第38条",      title: "禁止行為",                          content: "不招請勧誘・誇大広告・虚偽告知・著しく誤解を生じさせる表示等の禁止行為を列挙する。",               swrl: ["V-M3-02", "V-M3-07", "V-M3-11"] },
  { no: "内閣府令70条", title: "広告等の表示の方法",               content: "金融商品取引業者等が行う広告等の表示方法に関する要件（文字サイズ・強調・審査義務等）を定める。",   swrl: ["V-M3-01", "V-M3-03", "V-M3-06"] },
  { no: "内閣府令71条", title: "リスク表示の基準",                 content: "広告においてリスクを表示する場合の基準（元本割れリスク・リスク区分別要件等）を定める。",           swrl: ["V-M3-04", "V-M3-07"] },
  { no: "内閣府令72条", title: "費用・手数料の表示",               content: "取引に要する費用（手数料・信託報酬等）の表示に関する必須項目・表示方法の基準を定める。",           swrl: ["V-M3-03", "V-M3-08"] },
  { no: "内閣府令73条", title: "過去実績表示の基準",               content: "過去の運用実績を広告に表示する場合の免責文言・対象期間・代表性等の要件を定める。",               swrl: ["V-M3-05", "V-M3-12"] },
];

export default function M3Articles() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-indigo-500" />
          条文取込（M3 広告規制）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          金商法 第37条・第38条・内閣府令70〜73条 ／ 取込済み条文一覧
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="p-0">
          {ARTICLES.map((a) => (
            <div key={a.no} className="px-5 py-4 border-b border-border/60 last:border-0">
              <div className="flex items-start gap-4">
                <span className="font-mono text-xs font-bold text-indigo-700 w-28 shrink-0 pt-0.5">{a.no}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground mb-1">{a.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{a.content}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  {a.swrl.map((r) => (
                    <span key={r} className="text-[10px] font-mono bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded">{r}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <div className="flex gap-3 text-sm">
        <Link href="/m3/requirements">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">法令要件マッピング<ArrowRight className="w-3 h-3" /></span>
        </Link>
        <Link href="/m3/rules">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">SWRLルール詳細<ArrowRight className="w-3 h-3" /></span>
        </Link>
      </div>
    </div>
  );
}

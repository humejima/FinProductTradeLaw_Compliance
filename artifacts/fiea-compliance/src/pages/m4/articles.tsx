import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

const ARTICLES = [
  {
    id: "ART-36-2",
    num: "第36条の2",
    title: "利益相反管理",
    body: `金融商品取引業者等は、金融商品取引業又はこれに付随する業務において顧客の利益と相反する行為（利益相反取引）を行う際に、顧客の利益を不当に害することがないよう、利益相反の管理に関する体制の整備その他の必要な措置を講じなければならない。\n\n２ 金融商品取引業者等は、前項の措置の一環として、利益相反取引についての情報遮断その他の利益相反を管理するための措置（利益相反管理措置）を講じなければならない。\n\n３ 金融商品取引業者等は、利益相反管理措置を講じてもなお顧客の利益を保護することができないと認められる場合には、当該顧客に対して利益相反の状況を開示し、同意を得なければならない。`,
    reqs: ["Req-M4-01（識別・管理）", "Req-M4-02（情報遮断）", "Req-M4-03（開示）", "Req-M4-04（同意取得）"],
  },
  {
    id: "ART-40",
    num: "第40条",
    title: "誠実義務",
    body: `金融商品取引業者等は、顧客に対して誠実かつ公正に、その業務を遂行しなければならない。\n\n（省令委任）顧客の利益を優先し、自己又は第三者の利益のために顧客の利益を犠牲にしてはならない。`,
    reqs: ["Req-M4-05（誠実義務・顧客利益最優先）"],
  },
  {
    id: "GUIDE-IV",
    num: "監督指針IV-3-4",
    title: "利益相反管理に関する監督上の着眼点",
    body: `（1）利益相反管理体制の整備\n金融商品取引業者等が講じるべき利益相反管理体制として、以下の事項が求められる。\n・利益相反の識別・類型化\n・チャイニーズウォール（情報遮断措置）の構築\n・プロプリエタリー取引部門との組織分離\n・利益相反管理規程の策定・周知・定期見直し\n\n（2）グループ横断的な利益相反管理\n企業グループ全体を対象とした利益相反の識別・管理体制を整備すること。`,
    reqs: ["（法令要件への反映）"],
  },
  {
    id: "CAB-70-4",
    num: "内閣府令70条の4",
    title: "利益相反管理体制の整備",
    body: `金融商品取引業者等は、法第36条の2の規定による利益相反の管理に関する体制の整備として、以下を行わなければならない。\n\n一 利益相反の恐れのある取引の類型を定め、これを管理するための規程を整備すること。\n二 利益相反管理に関する記録を作成し、５年間保存すること。\n三 利益相反管理の有効性を定期的に評価し、必要に応じ見直しを行うこと。`,
    reqs: ["Req-M4-06（記録保存義務）"],
  },
];

export default function M4Articles() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-violet-500" />
          条文取込（M4）— 利益相反管理
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          金商法第36条の2・第40条・監督指針・内閣府令 — M4対象条文テキストと法令要件の紐づき
        </p>
      </div>

      {ARTICLES.map((art) => (
        <Card key={art.id} className="bg-white border-border shadow-sm">
          <CardHeader className="pb-2 border-b border-border/60">
            <div className="flex items-center gap-3">
              <div className="px-2 py-1 bg-violet-100 text-violet-700 rounded font-mono text-xs font-bold border border-violet-200">
                {art.num}
              </div>
              <CardTitle className="text-sm font-bold">{art.title}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <pre className="text-xs text-slate-600 whitespace-pre-wrap leading-relaxed font-sans bg-slate-50 rounded-lg p-4 border border-slate-200">
                {art.body}
              </pre>
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">紐づく法令要件</div>
              {art.reqs.map((r) => (
                <div key={r} className="rounded-md border border-violet-200 bg-violet-50 px-3 py-2 text-[11px] text-violet-700 font-mono">
                  {r}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ARTICLES = [
  {
    code: "第37条の3",
    law: "金融商品取引法",
    chapter: "第3章第1節",
    title: "契約締結前書面の交付義務",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-blue-500",
    badgeColor: "bg-blue-100 text-blue-700 border-blue-200",
    fullText: `金融商品取引業者等は、金融商品取引契約を締結しようとするときは、あらかじめ、顧客に対し、内閣府令で定めるところにより、次に掲げる事項を記載した書面を交付しなければならない。
一　当該金融商品取引業者等の商号、名称又は氏名及び住所
二　当該金融商品取引業者等が行う金融商品取引業の内容に関する事項であって内閣府令で定めるもの
三　当該金融商品取引契約の概要
四　手数料、報酬その他の当該金融商品取引契約に関して顧客が支払うべき対価に関する事項
五　顧客が行う金融商品取引行為について金銭又は有価証券の預託を要するときは、その旨及びその額又はその計算方法
六　顧客が預託した金銭又は有価証券の返還に関する事項
七　顧客が行う金融商品取引行為のうち、その損失が生ずるおそれがある場合には、当該損失が生ずるおそれのある旨及び当該損失の額
八　その他内閣府令で定める事項`,
    requirements: ["書面交付（電子交付可）", "重要事項の記載（リスク・手数料等）", "顧客への事前交付"],
    relatedRules: ["V-M2-01"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
  {
    code: "第40条の2",
    law: "金融商品取引法",
    chapter: "第3章第2節",
    title: "説明義務（重要事項の説明）",
    enactment: "2006-06-14",
    lastAmended: "2023-04-01",
    borderColor: "border-l-violet-500",
    badgeColor: "bg-violet-100 text-violet-700 border-violet-200",
    fullText: `金融商品取引業者等は、金融商品取引契約を締結しようとするときは、顧客の知識、経験、財産の状況及び当該金融商品取引契約を締結する目的に照らして、当該顧客に理解されるために必要な方法及び程度による説明をしなければならない。

２　前項の規定による説明は、説明書面の交付その他の内閣府令で定める方法により行わなければならない。

３　金融商品取引業者等は、第一項の説明をするに際し、顧客の理解度の状況に応じて、必要な追加の説明をしなければならない。`,
    requirements: [
      "顧客の知識・経験・財産状況・目的への適合性確認",
      "理解されるために必要な方法・程度による説明",
      "説明書面の交付（第37条の3と連動）",
      "理解度に応じた追加説明",
      "説明記録の作成・保存",
    ],
    relatedRules: ["V-M2-01", "V-M2-02"],
    importStatus: "取込済",
    importDate: "2026-04-01",
  },
  {
    code: "内閣府令117条",
    law: "金融商品取引業等に関する内閣府令",
    chapter: "第117条",
    title: "高齢顧客への追加説明・確認義務",
    enactment: "2007-08-06",
    lastAmended: "2024-01-01",
    borderColor: "border-l-amber-500",
    badgeColor: "bg-amber-100 text-amber-700 border-amber-200",
    fullText: `金融商品取引業者等は、顧客が高齢者（七十歳以上の者をいう。）である場合において、複雑な仕組みの金融商品に係る金融商品取引契約を締結しようとするときは、当該顧客の理解度の状況を確認し、必要に応じて家族等の同席を勧める等、当該顧客が当該金融商品の重要な特性等を十分に理解した上で申込みを行うことができるよう、適切な措置を講じなければならない。

２　前項の措置には、次に掲げる事項を含むものとする。
一　当該顧客の理解度の確認
二　当該顧客が理解していない事項についての追加の説明
三　必要に応じた家族等の同席の勧め
四　当該顧客の判断能力について確認を要すると認められる場合における適切な対応`,
    requirements: [
      "高齢者（70歳以上）の識別",
      "複雑な金融商品の判定（fibo:ComplexFinancialInstrument）",
      "理解度確認の実施",
      "家族同席推奨（必要に応じ）",
    ],
    relatedRules: ["V-M2-02"],
    importStatus: "取込済",
    importDate: "2026-04-15",
  },
];

export default function M2Articles() {
  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground">条文取込（M2）</h1>
        <p className="text-muted-foreground text-sm">
          説明義務モジュール対象条文 — 第37条の3・第40条の2・内閣府令117条
        </p>
      </div>

      {/* Summary */}
      <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-xl">
        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
        <span className="text-[12px] text-green-800 font-medium">
          M2対象条文 全{ARTICLES.length}件 取込済 — 法令要件抽出・SWRLマッピング完了
        </span>
        <Link href="/m2/requirements" className="ml-auto">
          <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:underline cursor-pointer flex-shrink-0">
            要件マッピングへ <ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>

      {/* Article cards */}
      <div className="space-y-5">
        {ARTICLES.map((art) => (
          <Card key={art.code} className={cn("border-l-4 shadow-sm bg-white", art.borderColor)}>
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <BookOpen className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="font-mono text-sm font-bold text-slate-700">{art.code}</span>
                  <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold border", art.badgeColor)}>
                    {art.law}
                  </span>
                  <span className="text-[11px] text-slate-400">{art.chapter}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 text-[10px] text-slate-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  <span>{art.importStatus} {art.importDate}</span>
                </div>
              </div>
              <CardTitle className="text-base font-semibold text-slate-800 mt-1">{art.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              {/* Full text */}
              <div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">条文テキスト</div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-[11px] text-slate-700 leading-relaxed whitespace-pre-wrap font-mono">
                  {art.fullText}
                </div>
              </div>

              {/* Requirements */}
              <div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">抽出法令要件</div>
                <ul className="space-y-1">
                  {art.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-[12px] text-slate-700">
                      <span className="mt-0.5 w-4 h-4 rounded-full bg-blue-100 text-blue-700 text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                        {i + 1}
                      </span>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Related rules */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">関連SWRLルール：</span>
                {art.relatedRules.map((r) => (
                  <Link key={r} href="/m2/rules">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-slate-800 text-white cursor-pointer hover:bg-slate-700 transition-colors">
                      {r}
                    </span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

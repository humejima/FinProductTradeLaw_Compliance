import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Handshake } from "lucide-react";
import { cn } from "@/lib/utils";

const TRANSACTIONS = [
  { id: "TX-001", type: "SelfDealing",    customer: "法人A", instrument: "社債",     benefit: "FirmFavorable",   disclosed: false, consent: false, barrierInPlace: true, date: "2026-05-12" },
  { id: "TX-002", type: "GroupAffiliate", customer: "個人B", instrument: "IPO株式",  benefit: "FirmFavorable",   disclosed: true,  consent: true,  barrierInPlace: true, date: "2026-05-15" },
  { id: "TX-003", type: "GroupAffiliate", customer: "法人C", instrument: "投資信託", benefit: "NeutralAligned",  disclosed: true,  consent: false, barrierInPlace: true, date: "2026-05-20" },
  { id: "TX-004", type: "SelfDealing",    customer: "個人D", instrument: "FX",        benefit: "FirmFavorable",   disclosed: false, consent: false, barrierInPlace: false, date: "2026-05-22" },
  { id: "TX-005", type: "GroupAffiliate", customer: "機関E", instrument: "デリバティブ", benefit: "CustomerFavorable", disclosed: true, consent: false, barrierInPlace: true, date: "2026-05-28" },
  { id: "TX-006", type: "ThirdParty",     customer: "法人F", instrument: "外債",     benefit: "NeutralAligned",  disclosed: false, consent: false, barrierInPlace: false, date: "2026-06-01" },
];

const TYPE_JP: Record<string, string>  = { SelfDealing: "自己取引", GroupAffiliate: "グループ", ThirdParty: "第三者" };
const TYPE_CLS: Record<string, string> = {
  SelfDealing:    "bg-red-100 text-red-700",
  GroupAffiliate: "bg-violet-100 text-violet-700",
  ThirdParty:     "bg-slate-100 text-slate-600",
};
const BEN_JP: Record<string, string>  = { FirmFavorable: "会社有利", NeutralAligned: "中立", CustomerFavorable: "顧客有利" };
const BEN_CLS: Record<string, string> = {
  FirmFavorable:     "bg-red-50 text-red-600",
  NeutralAligned:    "bg-slate-50 text-slate-600",
  CustomerFavorable: "bg-green-50 text-green-600",
};

export default function M4Transactions() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Handshake className="w-6 h-6 text-violet-500" />
          関連当事者取引一覧（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          fsa:RelatedPartyTransaction — 自己取引・グループ取引の利益相反管理対象レコード
        </p>
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">取引一覧</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="px-4 py-2 text-left font-semibold text-slate-500">取引ID</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-500">取引種別</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-500">顧客</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-500">金融商品</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-500">利益配分</th>
                  <th className="px-4 py-2 text-center font-semibold text-slate-500">開示</th>
                  <th className="px-4 py-2 text-center font-semibold text-slate-500">同意</th>
                  <th className="px-4 py-2 text-center font-semibold text-slate-500">情報遮断</th>
                  <th className="px-4 py-2 text-left font-semibold text-slate-500">取引日</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TRANSACTIONS.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-600">{tx.id}</td>
                    <td className="px-4 py-2.5">
                      <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold", TYPE_CLS[tx.type])}>
                        {TYPE_JP[tx.type] ?? tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">{tx.customer}</td>
                    <td className="px-4 py-2.5 text-slate-700">{tx.instrument}</td>
                    <td className="px-4 py-2.5">
                      <span className={cn("px-2 py-0.5 rounded text-[10px]", BEN_CLS[tx.benefit])}>
                        {BEN_JP[tx.benefit] ?? tx.benefit}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={tx.disclosed ? "text-green-600 font-bold" : "text-red-500"}>
                        {tx.disclosed ? "✓" : "✗"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={tx.consent ? "text-green-600 font-bold" : "text-slate-300"}>
                        {tx.consent ? "✓" : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={tx.barrierInPlace ? "text-green-600 font-bold" : "text-red-500"}>
                        {tx.barrierInPlace ? "✓" : "✗"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-400 text-[10px]">{tx.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Database, Plus, Search, PlayCircle, Upload, RefreshCw,
  CheckCircle2, AlertTriangle, Clock, XCircle,
  ChevronRight, FileSpreadsheet, Building2,
} from "lucide-react";

type IngestStatus = "Pending" | "Assessed" | "Compliant" | "Violation";

type DerivTransaction = {
  id: string;
  txnId: string;
  txnDate: string;
  customerId: string;
  customerName: string;
  productType: string;
  productName: string;
  notional: string;
  currency: string;
  hedgePurpose: boolean;
  consentRecordExists: boolean;
  consentDate: string | null;
  riskBand: string;
  channel: string;
  salesRepId: string;
  status: IngestStatus;
  violationIds: string[];
  importedAt: string;
};

const STATUS_MAP: Record<IngestStatus, { label: string; cls: string; icon: React.ElementType }> = {
  Pending:   { label: "審査待",  cls: "bg-slate-100 text-slate-600 border-slate-200",     icon: Clock },
  Assessed:  { label: "審査済",  cls: "bg-blue-50 text-blue-700 border-blue-200",          icon: CheckCircle2 },
  Compliant: { label: "適合",    cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
  Violation: { label: "違反",    cls: "bg-red-50 text-red-700 border-red-200",             icon: XCircle },
};

const PRODUCT_TYPES: Record<string, string> = {
  IRS:     "金利スワップ（IRS）",
  CCS:     "通貨スワップ（CCS）",
  FX_OPT:  "為替オプション",
  CR_DS:   "クレジット・デフォルト・スワップ",
  EQ_OPT:  "株式オプション",
  COMM_FW: "コモディティ先物",
};

const MOCK_TRANSACTIONS: DerivTransaction[] = [
  {
    id: "1", txnId: "TXN-B1-2024-0312", txnDate: "2024-03-12",
    customerId: "CORP-001", customerName: "三菱電機エンジニアリング㈱",
    productType: "IRS", productName: "5Y JPY IRS Fixed-Float",
    notional: "¥5,000,000,000", currency: "JPY",
    hedgePurpose: true, consentRecordExists: false, consentDate: null,
    riskBand: "Medium", channel: "対面", salesRepId: "SALES-024",
    status: "Violation", violationIds: ["V-B1-11"],
    importedAt: "2024-03-12T09:15:00",
  },
  {
    id: "2", txnId: "TXN-B1-2024-0311", txnDate: "2024-03-11",
    customerId: "CORP-002", customerName: "㈱東芝テック",
    productType: "CCS", productName: "3Y USD/JPY CCS",
    notional: "$20,000,000", currency: "USD",
    hedgePurpose: true, consentRecordExists: true, consentDate: "2024-03-10",
    riskBand: "High", channel: "電話", salesRepId: "SALES-017",
    status: "Compliant", violationIds: [],
    importedAt: "2024-03-11T14:32:00",
  },
  {
    id: "3", txnId: "TXN-B1-2024-0310", txnDate: "2024-03-10",
    customerId: "CORP-003", customerName: "住友化学㈱",
    productType: "FX_OPT", productName: "EUR Put / JPY Call 3M",
    notional: "€8,000,000", currency: "EUR",
    hedgePurpose: false, consentRecordExists: true, consentDate: "2024-03-08",
    riskBand: "Low", channel: "オンライン", salesRepId: "SALES-009",
    status: "Assessed", violationIds: [],
    importedAt: "2024-03-10T10:05:00",
  },
  {
    id: "4", txnId: "TXN-B1-2024-0308", txnDate: "2024-03-08",
    customerId: "CORP-004", customerName: "旭化成㈱",
    productType: "CR_DS", productName: "5Y CDS Single-Name",
    notional: "¥1,000,000,000", currency: "JPY",
    hedgePurpose: false, consentRecordExists: false, consentDate: null,
    riskBand: "High", channel: "対面", salesRepId: "SALES-031",
    status: "Violation", violationIds: ["V-B1-11", "V-B1-15"],
    importedAt: "2024-03-08T16:48:00",
  },
  {
    id: "5", txnId: "TXN-B1-2024-0307", txnDate: "2024-03-07",
    customerId: "CORP-005", customerName: "トヨタ自動車㈱",
    productType: "FX_OPT", productName: "USD Call / JPY Put 6M",
    notional: "$50,000,000", currency: "USD",
    hedgePurpose: true, consentRecordExists: true, consentDate: "2024-03-06",
    riskBand: "Medium", channel: "電話", salesRepId: "SALES-017",
    status: "Compliant", violationIds: [],
    importedAt: "2024-03-07T11:20:00",
  },
  {
    id: "6", txnId: "TXN-B1-2024-0306", txnDate: "2024-03-06",
    customerId: "CORP-006", customerName: "㈱ソニーグループ",
    productType: "IRS", productName: "10Y JPY IRS Fixed-Float",
    notional: "¥10,000,000,000", currency: "JPY",
    hedgePurpose: true, consentRecordExists: true, consentDate: "2024-03-05",
    riskBand: "Medium", channel: "対面", salesRepId: "SALES-024",
    status: "Pending", violationIds: [],
    importedAt: "2024-03-06T09:00:00",
  },
  {
    id: "7", txnId: "TXN-B1-2024-0305", txnDate: "2024-03-05",
    customerId: "CORP-007", customerName: "日本製鉄㈱",
    productType: "COMM_FW", productName: "Steel Futures 1Y",
    notional: "¥3,200,000,000", currency: "JPY",
    hedgePurpose: true, consentRecordExists: true, consentDate: "2024-03-03",
    riskBand: "Low", channel: "オンライン", salesRepId: "SALES-042",
    status: "Compliant", violationIds: [],
    importedAt: "2024-03-05T13:15:00",
  },
];

const SUMMARY = {
  total: MOCK_TRANSACTIONS.length,
  violation: MOCK_TRANSACTIONS.filter(t => t.status === "Violation").length,
  pending: MOCK_TRANSACTIONS.filter(t => t.status === "Pending").length,
  compliant: MOCK_TRANSACTIONS.filter(t => t.status === "Compliant").length,
};

export default function B1IngestIndex() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<IngestStatus | "ALL">("ALL");

  const filtered = MOCK_TRANSACTIONS.filter(t => {
    const matchSearch =
      t.txnId.toLowerCase().includes(search.toLowerCase()) ||
      t.customerName.includes(search) ||
      t.productName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Database className="w-6 h-6 text-purple-600" />
            OTCデリバ取引データ取込
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            金商法第38条の2・第40条に基づく適合性チェック対象のOTCデリバ取引一覧
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/b1/ingest/settings">
            <Button variant="outline" size="sm" className="text-slate-600 border-slate-300">
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> 取込設定
            </Button>
          </Link>
          <Link href="/b1/ingest/transform">
            <Button variant="outline" size="sm" className="text-slate-600 border-slate-300">
              <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" /> データ変換
            </Button>
          </Link>
          <Button variant="outline" size="sm" className="text-purple-700 border-purple-300 hover:bg-purple-50">
            <Upload className="w-3.5 h-3.5 mr-1.5" /> CSVインポート
          </Button>
          <Link href="/b1/violations">
            <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
              <PlayCircle className="w-3.5 h-3.5 mr-1.5" /> 違反チェック実行
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "取引件数（合計）", value: SUMMARY.total, cls: "text-slate-700", bg: "bg-slate-50 border-slate-200" },
          { label: "審査待", value: SUMMARY.pending, cls: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
          { label: "適合", value: SUMMARY.compliant, cls: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
          { label: "違反検知", value: SUMMARY.violation, cls: "text-red-700", bg: "bg-red-50 border-red-200" },
        ].map(c => (
          <div key={c.label} className={`rounded-lg border p-4 ${c.bg}`}>
            <p className="text-xs text-slate-500 mb-1">{c.label}</p>
            <p className={`text-3xl font-bold ${c.cls}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="取引ID・顧客名・商品名で検索..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full border border-slate-300 rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-purple-400"
          />
        </div>
        <div className="flex gap-1.5">
          {(["ALL", "Pending", "Assessed", "Compliant", "Violation"] as const).map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                statusFilter === s
                  ? "bg-purple-600 text-white border-purple-600"
                  : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {s === "ALL" ? "すべて" : STATUS_MAP[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">取引ID / 取引日</th>
                <th className="px-5 py-3.5">法人顧客</th>
                <th className="px-5 py-3.5">OTCデリバ商品</th>
                <th className="px-5 py-3.5">想定元本</th>
                <th className="px-5 py-3.5">ヘッジ目的</th>
                <th className="px-5 py-3.5">意思確認書</th>
                <th className="px-5 py-3.5">チャネル / 担当</th>
                <th className="px-5 py-3.5">ステータス</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(t => {
                const st = STATUS_MAP[t.status];
                const StatusIcon = st.icon;
                return (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-mono text-xs font-semibold text-purple-700">{t.txnId}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{t.txnDate}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <Link href={`/b1/customers/${t.customerId}`}>
                          <span className="font-medium text-slate-800 hover:text-purple-700 cursor-pointer">
                            {t.customerName}
                          </span>
                        </Link>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 font-mono">{t.customerId}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800">{t.productName}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {PRODUCT_TYPES[t.productType] ?? t.productType}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800">{t.notional}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{t.currency}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      {t.hedgePurpose ? (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                          ヘッジ目的
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">
                          非ヘッジ
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {t.consentRecordExists ? (
                        <>
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                            取得済
                          </Badge>
                          <div className="text-xs text-slate-400 mt-0.5">{t.consentDate}</div>
                        </>
                      ) : (
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[10px]">
                          未取得
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-700">{t.channel}</div>
                      <div className="text-xs text-slate-400 mt-0.5">担当: {t.salesRepId}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <StatusIcon className={`w-3.5 h-3.5 ${
                          t.status === "Violation" ? "text-red-500" :
                          t.status === "Compliant" ? "text-emerald-500" :
                          t.status === "Assessed" ? "text-blue-500" : "text-slate-400"
                        }`} />
                        <Badge variant="outline" className={`font-semibold text-[10px] ${st.cls}`}>
                          {st.label}
                        </Badge>
                      </div>
                      {t.violationIds.length > 0 && (
                        <div className="text-[10px] text-red-600 mt-0.5 font-mono">
                          {t.violationIds.join(", ")}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link href={`/b1/violations`}>
                        <button className="text-slate-400 hover:text-purple-600 transition-colors">
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-slate-400">
                    該当する取引データがありません。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-400">
          <span>{filtered.length} 件表示 / 合計 {MOCK_TRANSACTIONS.length} 件</span>
          <span>最終取込: 2024-03-12 09:15 JST</span>
        </div>
      </div>
    </div>
  );
}

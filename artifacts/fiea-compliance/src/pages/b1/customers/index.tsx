import { Link } from "wouter";
import {
  Building2, Plus, Search, Shield, AlertTriangle, CheckCircle2,
  ChevronRight, BadgeCheck, Star, Database, RefreshCw, Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

type CorporateCustomer = {
  id: string;
  corporateId: string;
  companyName: string;
  industry: string;
  capital: string;
  employees: number;
  hq: string;
  rank: "A" | "B" | "C";
  isProfessional: boolean;
  isHedgePurpose: boolean;
  derivativeExp: "ExpNone" | "ExpLow" | "ExpMedium" | "ExpHigh";
  riskTolBand: string;
  creditLineApproved: boolean;
  latestProduct: string;
  fiboClass: string;
  intermediateClasses: string[];
  suitabilityProfile: {
    hedgePurposeVerified: boolean;
    solicitationConsentDate: string | null;
    consentStatus: "confirmed" | "pending" | "refused";
  };
  violations: number;
  status: "ok" | "warning" | "alert";
  registeredDate: string;
  createdAt: string;
};

const DERIV_EXP_LABELS: Record<string, string> = {
  ExpNone: "経験なし",
  ExpLow: "低（1〜3件）",
  ExpMedium: "中（4〜9件）",
  ExpHigh: "高（10件以上）",
};

const RISK_TOL_LABELS: Record<string, string> = {
  RiskTolNone: "許容度ゼロ",
  RiskTolLow: "低",
  RiskTolMedium: "中",
  RiskTolHigh: "高",
};

const RANK_COLORS: Record<string, string> = {
  A: "bg-emerald-100 text-emerald-700 border-emerald-200",
  B: "bg-blue-100 text-blue-700 border-blue-200",
  C: "bg-amber-100 text-amber-700 border-amber-200",
};

const STATUS_CONFIG = {
  alert:   { label: "違反あり",   cls: "text-red-600 bg-red-50 border-red-200",    icon: AlertTriangle },
  warning: { label: "要確認",     cls: "text-amber-600 bg-amber-50 border-amber-200", icon: AlertTriangle },
  ok:      { label: "適合",       cls: "text-emerald-600 bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
};

export default function B1CorporateCustomers() {
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState<CorporateCustomer[]>([]);
  const [source, setSource] = useState<"neo4j" | "memory" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/b1/customers");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json() as { data: CorporateCustomer[]; source: "neo4j" | "memory"; total: number };
      setCustomers(json.data);
      setSource(json.source);
    } catch (e) {
      setError(e instanceof Error ? e.message : "取得エラー");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchCustomers(); }, []);

  const filtered = customers.filter(
    (c) =>
      c.companyName.includes(search) ||
      c.industry.includes(search) ||
      c.corporateId.includes(search) ||
      c.hq.includes(search)
  );

  const total      = customers.length;
  const withViol   = customers.filter((c) => c.violations > 0).length;
  const proCount   = customers.filter((c) => c.isProfessional).length;
  const hedgeCount = customers.filter((c) => c.isHedgePurpose).length;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* ヘッダー */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-5 h-5 text-violet-600" />
            <h1 className="text-lg font-bold text-slate-800">法人顧客マスタ（B1）</h1>
            <span className="text-[10px] bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full border border-violet-200">
              v2.0
            </span>
            {source && (
              <span className={cn(
                "flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                source === "neo4j"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              )}>
                <Database className="w-3 h-3" />
                {source === "neo4j" ? "Neo4j" : "In-Memory"}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            デリバティブ取引対象法人顧客 — 金商法第40条・第38条の2適合性管理
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => void fetchCustomers()}
            className="flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-slate-500 text-sm hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <Link href="/b1/customers/new">
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors shadow-sm">
              <Plus className="w-4 h-4" /> 新規法人登録
            </button>
          </Link>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "法人顧客数", value: total, sub: "登録済み", color: "text-violet-600" },
          { label: "違反検知顧客", value: withViol, sub: "B1ルール", color: "text-red-500" },
          { label: "特定投資家", value: proCount, sub: "金商法45条", color: "text-emerald-600" },
          { label: "ヘッジ目的", value: hedgeCount, sub: "実需確認済", color: "text-blue-600" },
        ].map((k) => (
          <div key={k.label} className="bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm">
            {loading ? (
              <div className="h-7 w-8 bg-slate-100 rounded animate-pulse mb-1" />
            ) : (
              <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            )}
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
            <div className="text-[10px] text-slate-400">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* エラー表示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          APIエラー: {error}
        </div>
      )}

      {/* 検索バー */}
      <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center gap-2 shadow-sm">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          className="flex-1 text-sm outline-none placeholder:text-slate-400"
          placeholder="法人名・業種・顧客ID・所在地で検索…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-[10px] text-slate-400">{filtered.length} 件</span>
      </div>

      {/* 顧客テーブル */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="grid grid-cols-[100px_1fr_80px_90px_90px_90px_80px_80px_36px] bg-slate-100 border-b border-slate-200 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
          <div className="px-3 py-2.5 border-r border-slate-200">顧客ID</div>
          <div className="px-3 py-2.5 border-r border-slate-200">法人名 / 業種</div>
          <div className="px-3 py-2.5 border-r border-slate-200 text-center">ランク</div>
          <div className="px-3 py-2.5 border-r border-slate-200 text-center">デリバ経験</div>
          <div className="px-3 py-2.5 border-r border-slate-200 text-center">リスク許容</div>
          <div className="px-3 py-2.5 border-r border-slate-200 text-center">属性フラグ</div>
          <div className="px-3 py-2.5 border-r border-slate-200 text-center">違反数</div>
          <div className="px-3 py-2.5 border-r border-slate-200 text-center">ステータス</div>
          <div className="px-3 py-2.5" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            <span className="text-sm">データ取得中…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">顧客が見つかりません</div>
        ) : (
          filtered.map((c) => {
            const status = STATUS_CONFIG[c.status];
            const StatusIcon = status.icon;
            return (
              <Link key={c.id} href={`/b1/customers/${c.corporateId}`}>
                <div className="grid grid-cols-[100px_1fr_80px_90px_90px_90px_80px_80px_36px] border-b border-slate-100 last:border-b-0 hover:bg-violet-50/40 transition-colors cursor-pointer">
                  <div className="px-3 py-3 border-r border-slate-100 flex items-center">
                    <span className="text-[10px] font-mono text-slate-500">{c.corporateId}</span>
                  </div>
                  <div className="px-3 py-3 border-r border-slate-100">
                    <div className="text-[12.5px] font-semibold text-slate-800">{c.companyName}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{c.industry} | 登録：{c.registeredDate}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5 truncate">{c.latestProduct}</div>
                  </div>
                  <div className="px-3 py-3 border-r border-slate-100 flex items-center justify-center">
                    <span className={cn("w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold", RANK_COLORS[c.rank])}>
                      {c.rank}
                    </span>
                  </div>
                  <div className="px-3 py-3 border-r border-slate-100 flex items-center justify-center">
                    <span className={cn(
                      "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                      c.derivativeExp === "ExpNone" ? "bg-red-50 text-red-600"
                      : c.derivativeExp === "ExpLow" ? "bg-amber-50 text-amber-600"
                      : c.derivativeExp === "ExpMedium" ? "bg-blue-50 text-blue-600"
                      : "bg-emerald-50 text-emerald-600"
                    )}>
                      {DERIV_EXP_LABELS[c.derivativeExp]}
                    </span>
                  </div>
                  <div className="px-3 py-3 border-r border-slate-100 flex items-center justify-center">
                    <span className="text-[11px] text-slate-600">{RISK_TOL_LABELS[c.riskTolBand] ?? c.riskTolBand}</span>
                  </div>
                  <div className="px-3 py-3 border-r border-slate-100 flex items-center justify-center gap-1 flex-wrap">
                    {c.isProfessional && (
                      <span className="flex items-center gap-0.5 text-[9px] bg-violet-100 text-violet-700 font-semibold px-1.5 py-0.5 rounded-full">
                        <BadgeCheck className="w-2.5 h-2.5" /> 特定投資家
                      </span>
                    )}
                    {c.isHedgePurpose && (
                      <span className="flex items-center gap-0.5 text-[9px] bg-blue-100 text-blue-700 font-semibold px-1.5 py-0.5 rounded-full">
                        <Shield className="w-2.5 h-2.5" /> ヘッジ
                      </span>
                    )}
                    {c.creditLineApproved && (
                      <span className="flex items-center gap-0.5 text-[9px] bg-slate-100 text-slate-600 font-semibold px-1.5 py-0.5 rounded-full">
                        <Star className="w-2.5 h-2.5" /> 与信済
                      </span>
                    )}
                  </div>
                  <div className="px-3 py-3 border-r border-slate-100 flex items-center justify-center">
                    {c.violations > 0 ? (
                      <span className="text-[13px] font-bold text-red-600">{c.violations}</span>
                    ) : (
                      <span className="text-[13px] font-bold text-emerald-600">0</span>
                    )}
                  </div>
                  <div className="px-3 py-3 border-r border-slate-100 flex items-center justify-center">
                    <span className={cn("flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border", status.cls)}>
                      <StatusIcon className="w-3 h-3" />
                      {status.label}
                    </span>
                  </div>
                  <div className="px-2 py-3 flex items-center justify-center">
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>

      <p className="text-[10px] text-slate-400 text-right">
        データソース: {source === "neo4j" ? "Neo4j GraphDB（実データ）" : source === "memory" ? "In-Memory（フォールバック）" : "—"}
      </p>
    </div>
  );
}

import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useGetDashboard } from "@workspace/api-client-react";
import {
  TrendingUp,
  Database,
  BrainCircuit,
  ClipboardList,
  Shield,
  Scale,
  Layers,
  ScanSearch,
  Briefcase,
  ChevronRight,
  Database as DbIcon,
} from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

const M_CATEGORIES = ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"];

const PAGE_NAMES: Record<string, string> = {
  "/": "取引処理ダッシュボード",
  "/solicitations": "データ取込",
  "/solicitations/new": "勧誘記録 新規登録",
  "/inference": "推論実行",
  "/violations": "対応・是正",
  "/alerts": "対応・是正",
  "/swrl-rules": "法令処理・SWRL生成ダッシュ",
  "/requirements": "法令要件",
  "/fibo": "オントロジー",
  "/graph": "監査・影響",
  "/customers": "業務オペレーション",
  "/instruments": "業務オペレーション",
  "/articles": "法令条文",
};

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { data: dashboard } = useGetDashboard();

  const getPageName = () => {
    if (PAGE_NAMES[location]) return PAGE_NAMES[location];
    for (const [path, name] of Object.entries(PAGE_NAMES)) {
      if (path !== "/" && location.startsWith(path)) return name;
    }
    return "";
  };

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location === href || location.startsWith(href);
  };

  interface MenuItemProps {
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    name: string;
    sub?: string;
    badge?: number | null;
  }

  const MenuItem = ({ href, icon: Icon, name, sub, badge }: MenuItemProps) => {
    const active = isActive(href);
    return (
      <Link href={href}>
        <div
          className={cn(
            "flex items-center px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-150 group gap-3 border",
            active
              ? "bg-blue-50 text-blue-700 border-blue-200"
              : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 border-transparent"
          )}
        >
          <Icon
            className={cn(
              "flex-shrink-0 h-4 w-4",
              active ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
            )}
          />
          <span className="flex-1 text-[13px] font-medium leading-tight">
            {name}
            {sub && (
              <span
                className={cn(
                  "block text-[10px] font-normal mt-0.5",
                  active ? "text-blue-500" : "text-slate-400"
                )}
              >
                ({sub})
              </span>
            )}
          </span>
          {badge != null && badge > 0 && (
            <span className="min-w-[20px] h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center px-1.5 flex-shrink-0">
              {badge > 99 ? "99+" : badge}
            </span>
          )}
        </div>
      </Link>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-800">
      {/* Sidebar */}
      <div className="w-[220px] flex-shrink-0 flex flex-col bg-white border-r border-slate-200 h-full shadow-sm">

        {/* Logo */}
        <div className="px-4 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-200">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-slate-800 text-[13px] tracking-tight leading-tight">
                金商法ナレッジDB
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                FIBO × SWRL Console
              </div>
            </div>
          </div>
        </div>

        {/* M Regulation Category */}
        <div className="px-3 py-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5 mb-2">
            <Shield className="w-3 h-3 text-slate-400" />
            <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
              M規制カテゴリ
            </span>
          </div>
          {/* Gradient bar */}
          <div
            className="h-7 rounded-md mb-2 flex items-center justify-center text-xs font-semibold text-white shadow-sm"
            style={{ background: "linear-gradient(to right, #f97316, #a855f7)" }}
          >
            M1〜M8 全規制対応
          </div>
          {/* 4×2 grid */}
          <div className="grid grid-cols-4 gap-1">
            {M_CATEGORIES.map((m) => (
              <div
                key={m}
                className={cn(
                  "h-7 rounded text-[11px] font-semibold flex items-center justify-center border transition-colors",
                  m === "M1"
                    ? "bg-blue-50 text-blue-700 border-blue-200"
                    : "bg-slate-50 text-slate-300 border-slate-200"
                )}
              >
                {m}
              </div>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3 px-2">
          {/* Main menu */}
          <div>
            <div className="px-2 mb-1.5">
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
                メインメニュー
              </span>
            </div>
            <div className="space-y-0.5">
              <MenuItem
                href="/"
                icon={TrendingUp}
                name="取引処理ダッシュ"
                sub="取引モニター"
              />
              <MenuItem
                href="/solicitations"
                icon={Database}
                name="データ取込"
                badge={dashboard?.totalSolicitations ?? null}
              />
              <MenuItem
                href="/inference"
                icon={BrainCircuit}
                name="推論実行"
                badge={dashboard?.pendingViolations ?? null}
              />
              <MenuItem
                href="/violations"
                icon={ClipboardList}
                name="対応・是正"
                badge={dashboard?.pendingViolations ?? null}
              />
            </div>
          </div>

          {/* Admin menu */}
          <div>
            <div className="px-2 mb-1.5">
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
                管理者メニュー
              </span>
            </div>
            <div className="space-y-0.5">
              <MenuItem
                href="/swrl-rules"
                icon={Shield}
                name="法令処理・SWRL生成ダッシュ"
              />
              <MenuItem
                href="/requirements"
                icon={Scale}
                name={"法令要件 \u2192 SWRL生成"}
                badge={null}
              />
              <MenuItem
                href="/fibo"
                icon={Layers}
                name="オントロジー"
                badge={null}
              />
              <MenuItem
                href="/graph"
                icon={ScanSearch}
                name="監査・影響"
                badge={dashboard?.openAlerts ?? null}
              />
              <MenuItem
                href="/customers"
                icon={Briefcase}
                name="業務オペレーション"
                badge={dashboard?.totalCustomers ?? null}
              />
            </div>
          </div>
        </div>

        {/* Bottom: Neo4j status */}
        <div className="p-3 border-t border-slate-100 flex items-center gap-2.5 bg-slate-50">
          <DbIcon className="w-4 h-4 text-blue-500" />
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-[11px] font-medium text-slate-700">Neo4j 接続済</span>
            <span className="text-[9px] text-slate-400 truncate">bolt://localhost:7687</span>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Header */}
        <header className="h-12 border-b border-slate-200 bg-white flex items-center px-6 justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">M1 適合性原則</span>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-sm font-semibold text-slate-700">{getPageName()}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-[10px] px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md border border-blue-200 font-mono font-semibold">
              金商法 第40条
            </div>
          </div>
        </header>

        {/* Main scrollable area */}
        <main className="flex-1 overflow-y-auto bg-slate-100 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

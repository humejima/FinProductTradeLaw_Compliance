import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wrench, Clock, CheckCircle2, FileCheck, BookOpen, Shield, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const RULE_LABEL: Record<string, string> = {
  "V-M2-01": "取引開始前書面の未交付",
  "V-M2-02": "契約前書面の未提供・期限切れ",
  "V-M2-03": "契約前書面の必須記載項目欠如",
  "V-M2-05": "実質的説明義務違反",
  "V-M2-06": "強化説明不足",
  "V-M2-07": "高齢者向け強化説明の未実施・不足",
  "V-M2-08": "確認書の未取得",
  "V-M2-09": "契約締結時書面の未交付",
  "V-M2-11": "特定投資家除外要件の未充足",
};

const RULE_SEV: Record<string, string> = {
  "V-M2-01": "High",    "V-M2-02": "Critical", "V-M2-03": "Critical",
  "V-M2-05": "Critical","V-M2-06": "High",     "V-M2-07": "High",
  "V-M2-08": "High",    "V-M2-09": "High",     "V-M2-11": "High",
};

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-300",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};

const MOCK_CORRECTIONS = [
  {
    id: "COR-M2-001",
    violation: "VIO-M2-033",
    rule: "V-M2-02",
    customer: "田中 義雄",
    product: "仕組債（ノックイン型）",
    measure: "契約前書面の再作成・顧客への再交付（第37条の3）",
    assignee: "佐藤 担当",
    deadline: "2026-06-10",
    status: "対応中",
    progress: 55,
  },
  {
    id: "COR-M2-002",
    violation: "VIO-M2-032",
    rule: "V-M2-05",
    customer: "佐藤 一郎",
    product: "レバレッジETF",
    measure: "口頭説明の実施・説明実施記録作成（第37条の3第2項）",
    assignee: "山田 担当",
    deadline: "2026-06-08",
    status: "完了",
    progress: 100,
  },
  {
    id: "COR-M2-003",
    violation: "VIO-M2-031",
    rule: "V-M2-06",
    customer: "鈴木 美咲",
    product: "外貨建債券（豪ドル建）",
    measure: "強化説明（ExplEnhanced）の追加実施・説明レベル更新（内閣府令117条1項1号）",
    assignee: "田中 担当",
    deadline: "2026-06-12",
    status: "対応中",
    progress: 30,
  },
  {
    id: "COR-M2-004",
    violation: "VIO-M2-030",
    rule: "V-M2-08",
    customer: "高橋 五郎",
    product: "仕組オプション（円建）",
    measure: "理解確認書（comprehensionConfirmationDoc）の徴求・説明記録への紐付け（JSDA規則）",
    assignee: "鈴木 担当",
    deadline: "2026-06-15",
    status: "未着手",
    progress: 0,
  },
  {
    id: "COR-M2-005",
    violation: "VIO-M2-028",
    rule: "V-M2-07",
    customer: "小林 七郎（79歳）",
    product: "外国株式投信D",
    measure: "高齢者プロトコルによる再説明（ExplElderlyEnhanced）・繰り返し確認回数≥2の実施記録作成",
    assignee: "高橋 担当",
    deadline: "2026-06-11",
    status: "未着手",
    progress: 0,
  },
];

const STATUS_CLS: Record<string, string> = {
  対応中: "bg-blue-50 text-blue-700 border-blue-200",
  完了:   "bg-green-50 text-green-700 border-green-200",
  未着手: "bg-slate-50 text-slate-600 border-slate-200",
};
const PROGRESS_COLOR: Record<string, string> = {
  対応中: "bg-blue-500",
  完了:   "bg-green-500",
  未着手: "bg-slate-300",
};

function RuleIcon({ ruleId }: { ruleId: string }) {
  if (ruleId.startsWith("V-M2-0") || ruleId === "V-M2-01") return <FileCheck className="w-4 h-4 text-violet-500 shrink-0" />;
  if (ruleId === "V-M2-11") return <Shield className="w-4 h-4 text-emerald-500 shrink-0" />;
  return <BookOpen className="w-4 h-4 text-slate-500 shrink-0" />;
}

export default function M2Corrections() {
  const counts = {
    未着手: MOCK_CORRECTIONS.filter(c => c.status === "未着手").length,
    対応中: MOCK_CORRECTIONS.filter(c => c.status === "対応中").length,
    完了:   MOCK_CORRECTIONS.filter(c => c.status === "完了").length,
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Wrench className="w-7 h-7 text-blue-600" />
          是正措置（M2 説明義務）
        </h1>
        <p className="text-muted-foreground text-sm">
          V-M2-01〜12 違反に対する是正措置の進捗管理 ／ 書面交付（第37条の2〜4）・実質的説明義務（第37条の3第2項）・強化説明（内閣府令117条）
        </p>
      </div>

      {/* サマリーバー */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "未着手", count: counts.未着手, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200", icon: Clock },
          { label: "対応中", count: counts.対応中, color: "text-blue-700",  bg: "bg-blue-50",  border: "border-blue-200",  icon: Wrench },
          { label: "完了",   count: counts.完了,   color: "text-green-700", bg: "bg-green-50", border: "border-green-200", icon: CheckCircle2 },
        ].map((s) => (
          <Card key={s.label} className={cn("border shadow-sm", s.border, s.bg)}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{s.label}</p>
              </div>
              <s.icon className={cn("w-6 h-6 opacity-50", s.color)} />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 是正措置一覧 */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-2">
            <Wrench className="w-4 h-4 text-blue-600" />
            是正措置一覧（{MOCK_CORRECTIONS.length}件）
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {MOCK_CORRECTIONS.map((c) => {
              const sev = RULE_SEV[c.rule];
              return (
                <div key={c.id} className="px-5 py-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn("px-2 py-0.5 rounded text-[10px] font-semibold border", STATUS_CLS[c.status])}>
                        {c.status}
                      </span>
                      <Badge variant="outline" className="text-[10px] font-mono">{c.id}</Badge>
                      <span className="text-[10px] font-mono text-slate-500">{c.rule}</span>
                      {sev && (
                        <Badge variant="outline" className={cn("text-[8px]", SEV_CLS[sev])}>
                          {sev === "Critical" ? "重大" : sev}
                        </Badge>
                      )}
                      <span className="text-[10px] text-slate-400">{RULE_LABEL[c.rule] ?? ""}</span>
                    </div>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />期限: {c.deadline}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">顧客:</span> {c.customer}　
                      <span className="font-semibold text-slate-700">商品:</span> {c.product}
                    </p>
                    <p className="text-sm text-slate-700 flex items-center gap-2">
                      <RuleIcon ruleId={c.rule} />
                      {c.measure}
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>担当: {c.assignee}</span>
                        <span>{c.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={cn("h-full rounded-full transition-all", PROGRESS_COLOR[c.status])}
                          style={{ width: `${c.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 text-sm">
        <Link href="/m2/violations">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            違反一覧<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
        <Link href="/m2/exceptions">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">
            例外承認<ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>
    </div>
  );
}

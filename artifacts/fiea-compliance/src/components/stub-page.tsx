import { Badge } from "@/components/ui/badge";
import { Construction } from "lucide-react";
import { ReactNode } from "react";

interface StubPageProps {
  title: string;
  description: string;
  pageCode?: string;
  icon?: ReactNode;
}

export function StubPage({ title, description, pageCode, icon }: StubPageProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          {icon && <span className="text-primary">{icon}</span>}
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          {pageCode && (
            <Badge variant="outline" className="font-mono text-xs text-slate-400 border-slate-200">
              {pageCode}
            </Badge>
          )}
        </div>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      <div className="border-2 border-dashed border-slate-200 rounded-xl p-16 text-center bg-white shadow-sm">
        <Construction className="w-12 h-12 mx-auto text-slate-200 mb-4" />
        <h3 className="text-base font-medium text-slate-400">このページは開発中です</h3>
        <p className="text-sm text-slate-300 mt-1">M1フェーズにて次期リリース予定</p>
      </div>
    </div>
  );
}

import { StubPage } from "@/components/stub-page";
import { Briefcase } from "lucide-react";
export default function BizOps() {
  return <StubPage title="業務オペレーション" description="日次業務処理・バッチ実行・マスターデータ同期の管理" pageCode="P46" icon={<Briefcase className="w-7 h-7" />} />;
}

import { StubPage } from "@/components/stub-page";
import { FolderOpen } from "lucide-react";
export default function CaseManagement() {
  return <StubPage title="案件管理" description="コンプライアンス対応案件の進捗・担当者・期限管理" pageCode="P39" icon={<FolderOpen className="w-7 h-7" />} />;
}

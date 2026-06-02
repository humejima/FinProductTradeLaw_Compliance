import { StubPage } from "@/components/stub-page";
import { BadgeCheck } from "lucide-react";
export default function ExceptionApproval() {
  return <StubPage title="例外承認" description="コンプライアンス例外申請の審査・承認ワークフロー管理" pageCode="P37" icon={<BadgeCheck className="w-7 h-7" />} />;
}

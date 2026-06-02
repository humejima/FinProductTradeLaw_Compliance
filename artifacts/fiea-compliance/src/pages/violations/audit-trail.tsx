import { StubPage } from "@/components/stub-page";
import { ScrollText } from "lucide-react";
export default function AuditTrail() {
  return <StubPage title="証跡管理" description="違反対応における操作ログ・証跡文書の管理・保管" pageCode="P36" icon={<ScrollText className="w-7 h-7" />} />;
}

import { StubPage } from "@/components/stub-page";
import { ClipboardCheck } from "lucide-react";
export default function PreScreening() {
  return <StubPage title="事前審査" description="新規顧客・金融商品の適合性事前審査・リスク評価フロー" pageCode="P44" icon={<ClipboardCheck className="w-7 h-7" />} />;
}

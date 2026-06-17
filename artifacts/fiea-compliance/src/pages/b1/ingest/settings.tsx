import { StubPage } from "@/components/stub-page";
import { Settings } from "lucide-react";

export default function B1IngestSettings() {
  return (
    <StubPage
      title="取込設定（B1）"
      description="OTCデリバ取引データの取込元・スケジュール・マッピング設定"
      pageCode="B1-ING-02"
      icon={<Settings className="w-7 h-7" />}
    />
  );
}

import { StubPage } from "@/components/stub-page";
import { FileSpreadsheet } from "lucide-react";

export default function B1IngestTransform() {
  return (
    <StubPage
      title="データ変換（B1）"
      description="OTCデリバ取引データのスキーマ変換・正規化・FIBO ontology マッピング"
      pageCode="B1-ING-03"
      icon={<FileSpreadsheet className="w-7 h-7" />}
    />
  );
}

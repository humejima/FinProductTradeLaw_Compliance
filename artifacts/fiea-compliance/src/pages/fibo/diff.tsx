import { StubPage } from "@/components/stub-page";
import { GitCompare } from "lucide-react";
export default function OwlDiff() {
  return <StubPage title="OWL差分ビュー" description="OWLオントロジーのバージョン間差分・変更影響分析" pageCode="P27" icon={<GitCompare className="w-7 h-7" />} />;
}

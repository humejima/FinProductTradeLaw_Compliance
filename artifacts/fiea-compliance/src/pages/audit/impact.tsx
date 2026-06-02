import { StubPage } from "@/components/stub-page";
import { Zap } from "lucide-react";
export default function ImpactAnalysis() {
  return <StubPage title="影響範囲分析" description="ルール変更・条文改正が既存データに与える影響範囲の分析" pageCode="P42" icon={<Zap className="w-7 h-7" />} />;
}

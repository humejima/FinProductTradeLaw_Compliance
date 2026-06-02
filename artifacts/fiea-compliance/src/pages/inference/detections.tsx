import { StubPage } from "@/components/stub-page";
import { Radar } from "lucide-react";
export default function InferenceDetections() {
  return <StubPage title="検知一覧" description="推論エンジンが検知した適合性問題の一覧・フィルタリング" pageCode="P32" icon={<Radar className="w-7 h-7" />} />;
}

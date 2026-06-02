import { StubPage } from "@/components/stub-page";
import { GitBranch } from "lucide-react";
export default function XaiView() {
  return <StubPage title="XAI推論パス" description="説明可能AI（XAI）による推論根拠の可視化・ルール発火パスの追跡" pageCode="P34" icon={<GitBranch className="w-7 h-7" />} />;
}

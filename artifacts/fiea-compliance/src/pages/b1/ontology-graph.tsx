import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import {
  Network, ZoomIn, ZoomOut, RotateCcw, Maximize2,
  Layers, Code2, ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// ── B1オントロジーグラフ ノード/エッジ定義 ─────────────────────────────────────

type NodeType = "fibo" | "fsa-ext" | "fsa-own" | "rule-i" | "rule-v";

interface GNode {
  id: string;
  label: string;
  jp: string;
  type: NodeType;
  x: number;
  y: number;
  r: number;
}
interface GEdge {
  src: string;
  dst: string;
  label: string;
  style?: "solid" | "dashed";
}

const NODE_COLOR: Record<NodeType, { fill: string; stroke: string; text: string }> = {
  "fibo":     { fill: "#dbeafe", stroke: "#3b82f6", text: "#1d4ed8" },
  "fsa-ext":  { fill: "#ede9fe", stroke: "#7c3aed", text: "#5b21b6" },
  "fsa-own":  { fill: "#fef3c7", stroke: "#d97706", text: "#92400e" },
  "rule-i":   { fill: "#e0e7ff", stroke: "#4f46e5", text: "#3730a3" },
  "rule-v":   { fill: "#fee2e2", stroke: "#dc2626", text: "#991b1b" },
};

const NODES: GNode[] = [
  // M1共通FIBO（青）
  { id: "CustomerAccountHolder",          label: "CustomerAccountHolder",           jp: "顧客口座保有者",     type: "fibo",    x: 80,  y: 80,  r: 48 },
  { id: "DerivativeInstrument",           label: "DerivativeInstrument",            jp: "デリバ商品",         type: "fibo",    x: 380, y: 80,  r: 48 },
  { id: "SolicitationRecord",             label: "SolicitationRecord",              jp: "勧誘記録",           type: "fibo",    x: 680, y: 80,  r: 44 },
  // FSA拡張（紫）
  { id: "CorporateCustomer",              label: "CorporateCustomer",               jp: "法人顧客",           type: "fsa-ext", x: 80,  y: 220, r: 46 },
  { id: "OTCDerivativeProduct",           label: "OTCDerivativeProduct",            jp: "OTCデリバ商品",      type: "fsa-ext", x: 380, y: 220, r: 46 },
  { id: "ProfessionalInvestorStatus",     label: "ProfessionalInvestorStatus",      jp: "特定投資家資格",     type: "fsa-ext", x: 80,  y: 360, r: 44 },
  // FSA独自定義（アンバー）
  { id: "CorporateDerivativeTransaction", label: "CorporateDerivativeTransaction",  jp: "法人デリバ取引",     type: "fsa-own", x: 230, y: 360, r: 50 },
  { id: "CurrencyOptionTransaction",      label: "CurrencyOptionTransaction",       jp: "通貨OPT取引",        type: "fsa-own", x: 230, y: 500, r: 46 },
  { id: "SolicitationConsentRecord",      label: "SolicitationConsentRecord",       jp: "勧誘受託意思確認",   type: "fsa-own", x: 680, y: 220, r: 44 },
  { id: "HedgePurposeRecord",             label: "HedgePurposeRecord",              jp: "ヘッジ目的記録",     type: "fsa-own", x: 530, y: 360, r: 44 },
  { id: "CorporateSuitabilityProfile",    label: "CorporateSuitabilityProfile",     jp: "法人適合性プロファイル", type: "fsa-own", x: 530, y: 220, r: 46 },
  { id: "LossCompensationAgreement",      label: "LossCompensationAgreement",       jp: "損失補填合意",       type: "fsa-own", x: 380, y: 500, r: 44 },
  // I-Rules（インディゴ）
  { id: "I-B1-07", label: "I-B1-07", jp: "SolicitationConsentMissing",  type: "rule-i", x: 680, y: 360, r: 34 },
  { id: "I-B1-08", label: "I-B1-08", jp: "CorporateHedgeExempt",        type: "rule-i", x: 530, y: 460, r: 34 },
  { id: "I-B1-09", label: "I-B1-09", jp: "ProfessionalInvestorExempt",  type: "rule-i", x: 80,  y: 460, r: 34 },
  // V-Rules（赤）
  { id: "V-B1-13", label: "V-B1-13", jp: "断定的判断（Critical）",      type: "rule-v", x: 130, y: 580, r: 32 },
  { id: "V-B1-15", label: "V-B1-15", jp: "損失補填（Critical）",        type: "rule-v", x: 380, y: 620, r: 32 },
  { id: "V-B1-16", label: "V-B1-16", jp: "経験不整合（High）",          type: "rule-v", x: 280, y: 580, r: 32 },
];

const EDGES: GEdge[] = [
  // 継承
  { src: "CorporateCustomer",              dst: "CustomerAccountHolder",          label: "subClassOf" },
  { src: "OTCDerivativeProduct",           dst: "DerivativeInstrument",           label: "subClassOf" },
  { src: "CorporateDerivativeTransaction", dst: "DerivativeInstrument",           label: "subClassOf" },
  { src: "CurrencyOptionTransaction",      dst: "CorporateDerivativeTransaction", label: "subClassOf" },
  { src: "LossCompensationAgreement",      dst: "CorporateDerivativeTransaction", label: "subClassOf" },
  { src: "SolicitationConsentRecord",      dst: "SolicitationRecord",             label: "subClassOf" },
  { src: "HedgePurposeRecord",             dst: "CorporateSuitabilityProfile",    label: "subClassOf" },
  // プロパティ関係
  { src: "CorporateDerivativeTransaction", dst: "CorporateCustomer",              label: "hasCustomer",   style: "dashed" },
  { src: "CorporateDerivativeTransaction", dst: "OTCDerivativeProduct",           label: "hasInstrument", style: "dashed" },
  { src: "CorporateDerivativeTransaction", dst: "SolicitationConsentRecord",      label: "hasConsentRec", style: "dashed" },
  { src: "CorporateCustomer",              dst: "ProfessionalInvestorStatus",     label: "hasStatus",     style: "dashed" },
  // SWRLルール参照
  { src: "I-B1-07", dst: "SolicitationConsentRecord",      label: "infers", style: "dashed" },
  { src: "I-B1-08", dst: "HedgePurposeRecord",             label: "infers", style: "dashed" },
  { src: "I-B1-09", dst: "ProfessionalInvestorStatus",     label: "infers", style: "dashed" },
  { src: "V-B1-13", dst: "CorporateDerivativeTransaction", label: "triggers", style: "dashed" },
  { src: "V-B1-15", dst: "LossCompensationAgreement",      label: "triggers", style: "dashed" },
  { src: "V-B1-16", dst: "CorporateCustomer",              label: "triggers", style: "dashed" },
];

const LEGEND: Array<{ type: NodeType; label: string }> = [
  { type: "fibo",    label: "FIBO標準クラス" },
  { type: "fsa-ext", label: "FSA拡張クラス" },
  { type: "fsa-own", label: "FSA独自クラス" },
  { type: "rule-i",  label: "I-Rule（推論）" },
  { type: "rule-v",  label: "V-Rule（違反）" },
];

const CANVAS_W = 820;
const CANVAS_H = 680;

function getNodeById(id: string): GNode | undefined {
  return NODES.find((n) => n.id === id);
}

export default function B1OntologyGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const [hover, setHover] = useState<GNode | null>(null);
  const [selected, setSelected] = useState<GNode | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragging = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    // Draw edges
    EDGES.forEach((edge) => {
      const src = getNodeById(edge.src);
      const dst = getNodeById(edge.dst);
      if (!src || !dst) return;
      ctx.beginPath();
      ctx.setLineDash(edge.style === "dashed" ? [5, 3] : []);
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(dst.x, dst.y);
      ctx.strokeStyle = edge.style === "dashed" ? "#94a3b8" : "#cbd5e1";
      ctx.lineWidth = edge.style === "dashed" ? 1 : 1.5;
      ctx.stroke();
      ctx.setLineDash([]);

      // Label at midpoint
      const mx = (src.x + dst.x) / 2;
      const my = (src.y + dst.y) / 2;
      ctx.font = "9px monospace";
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.fillText(edge.label, mx, my - 3);
    });

    // Draw nodes
    NODES.forEach((node) => {
      const c = NODE_COLOR[node.type];
      const isHover = hover?.id === node.id;
      const isSel = selected?.id === node.id;

      ctx.beginPath();
      ctx.ellipse(node.x, node.y, node.r, node.r * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? c.stroke : c.fill;
      ctx.fill();
      ctx.strokeStyle = c.stroke;
      ctx.lineWidth = isHover || isSel ? 2.5 : 1.5;
      ctx.stroke();

      // Label
      ctx.font = `bold ${Math.min(10, node.r / 3.5)}px sans-serif`;
      ctx.fillStyle = isSel ? "#fff" : c.text;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = node.label.length > 18 ? node.label.slice(0, 16) + "…" : node.label;
      ctx.fillText(label, node.x, node.y - 4);
      ctx.font = `${Math.min(9, node.r / 4)}px sans-serif`;
      ctx.fillStyle = isSel ? "#fff" : "#64748b";
      ctx.fillText(node.jp, node.x, node.y + 8);
    });

    ctx.restore();
  }, [scale, offset, hover, selected]);

  useEffect(() => { draw(); }, [draw]);

  const hitTest = (cx: number, cy: number): GNode | null => {
    const wx = (cx - offset.x) / scale;
    const wy = (cy - offset.y) / scale;
    return NODES.find((n) => {
      const dx = wx - n.x;
      const dy = wy - n.y;
      return (dx * dx) / (n.r * n.r) + (dy * dy) / ((n.r * 0.5) * (n.r * 0.5)) <= 1;
    }) ?? null;
  };

  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    if (dragging.current) {
      setOffset({ x: dragging.current.ox + (cx - dragging.current.startX), y: dragging.current.oy + (cy - dragging.current.startY) });
    } else {
      setHover(hitTest(cx, cy));
    }
  };
  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    dragging.current = { startX: e.clientX - rect.left, startY: e.clientY - rect.top, ox: offset.x, oy: offset.y };
  };
  const onMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dragging.current) {
      const dx = (e.clientX - canvasRef.current!.getBoundingClientRect().left) - dragging.current.startX;
      const dy = (e.clientY - canvasRef.current!.getBoundingClientRect().top) - dragging.current.startY;
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) {
        const rect = canvasRef.current!.getBoundingClientRect();
        setSelected(hitTest(e.clientX - rect.left, e.clientY - rect.top));
      }
    }
    dragging.current = null;
  };

  const connectedEdges = selected ? EDGES.filter((e) => e.src === selected.id || e.dst === selected.id) : [];

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Network className="w-5 h-5 text-blue-600" />
          <h1 className="text-lg font-bold text-slate-800">GraphDB（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — オントロジーグラフ（FIBO/FSA拡張クラス・SWRLルール関係）
        </p>
      </div>

      <div className="grid grid-cols-[1fr_260px] gap-4 items-start">
        {/* キャンバス */}
        <Card>
          <CardHeader className="pb-2 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                {LEGEND.map((l) => {
                  const c = NODE_COLOR[l.type];
                  return (
                    <div key={l.type} className="flex items-center gap-1 text-[9.5px] text-slate-600">
                      <div className="w-3 h-3 rounded-full border" style={{ backgroundColor: c.fill, borderColor: c.stroke }} />
                      {l.label}
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-1">
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setScale((s) => Math.min(s + 0.2, 2))}>
                  <ZoomIn className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setScale((s) => Math.max(s - 0.2, 0.4))}>
                  <ZoomOut className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }}>
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="w-full cursor-grab active:cursor-grabbing rounded-b-lg"
              style={{ maxHeight: "560px" }}
              onMouseMove={onMouseMove}
              onMouseDown={onMouseDown}
              onMouseUp={onMouseUp}
              onMouseLeave={() => { setHover(null); dragging.current = null; }}
            />
          </CardContent>
        </Card>

        {/* 詳細パネル */}
        <div className="space-y-3">
          {selected ? (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full border" style={{ backgroundColor: NODE_COLOR[selected.type].fill, borderColor: NODE_COLOR[selected.type].stroke }} />
                  <CardTitle className="text-sm font-bold text-slate-800">{selected.label}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-[11.5px]">
                <div>
                  <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-1">日本語ラベル</div>
                  <div className="text-slate-700">{selected.jp}</div>
                </div>
                <div>
                  <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-1">種別</div>
                  <span className="font-mono text-[10px]" style={{ color: NODE_COLOR[selected.type].text }}>{selected.type}</span>
                </div>
                {connectedEdges.length > 0 && (
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">関係（{connectedEdges.length}件）</div>
                    <div className="space-y-1">
                      {connectedEdges.map((e, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-[10px]">
                          <span className="text-slate-500 font-mono text-[9px]">{e.label}</span>
                          <ChevronRight className="w-3 h-3 text-slate-300" />
                          <span className="font-mono font-bold text-violet-700">{e.src === selected.id ? e.dst : e.src}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-[11px] text-slate-400">
                <Network className="w-8 h-8 mx-auto mb-2 text-slate-200" />
                ノードをクリックして<br />詳細を確認
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold text-slate-600 uppercase tracking-wide">グラフ統計</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-[11.5px]">
              {[
                { label: "ノード数",    value: NODES.length },
                { label: "エッジ数",    value: EDGES.length },
                { label: "I-Ruleノード", value: NODES.filter((n) => n.type === "rule-i").length },
                { label: "V-Ruleノード", value: NODES.filter((n) => n.type === "rule-v").length },
              ].map((s) => (
                <div key={s.label} className="flex justify-between">
                  <span className="text-slate-500">{s.label}</span>
                  <span className="font-bold text-slate-700">{s.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

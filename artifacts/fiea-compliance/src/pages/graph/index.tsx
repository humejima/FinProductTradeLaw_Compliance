import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useGetGraphOverview } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Network, ZoomIn, ZoomOut, Maximize } from "lucide-react";
import ForceGraph2D from "react-force-graph-2d";

const getNodeColor = (type: string) => {
  switch (type) {
    case "CustomerAccountHolder": return "#3b82f6";
    case "FinancialInstrument":   return "#10b981";
    case "SuitabilityViolation":  return "#ef4444";
    case "ComplianceAlert":       return "#f59e0b";
    case "SolicitationRecord":    return "#8b5cf6";
    default:                      return "#94a3b8";
  }
};

export default function GraphVis() {
  const { data: graphData, isLoading } = useGetGraphOverview();
  const fgRef = useRef<any>();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [showLabels, setShowLabels] = useState(true);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const drawNode = useCallback(
    (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const { x, y, color, val, name } = node as {
        x: number; y: number; color: string; val: number; name: string;
      };
      const r = Math.sqrt(Math.max(0, val)) * 6;

      // Draw circle
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI, false);
      ctx.fillStyle = color ?? "#94a3b8";
      ctx.fill();

      // White ring
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1.5 / globalScale;
      ctx.stroke();

      // Label — always visible (not only on hover)
      if (!showLabels) return;
      const label = name as string;
      if (!label) return;

      const fontSize = Math.max(9, Math.min(13, 11 / Math.sqrt(globalScale)));
      ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;

      // Background pill for readability
      const textWidth = ctx.measureText(label).width;
      const padX = 3 / globalScale;
      const padY = 1.5 / globalScale;
      const bx = x - textWidth / 2 - padX;
      const by = y + r + 2 / globalScale;
      const bw = textWidth + padX * 2;
      const bh = fontSize + padY * 2;

      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 3 / globalScale);
      ctx.fill();

      ctx.fillStyle = "#1e293b";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(label, x, by + padY);
    },
    [showLabels]
  );

  const formattedData = useMemo(() => {
    if (!graphData) return { nodes: [], links: [] };
    return {
      nodes: graphData.nodes.map((n) => ({
        id: n.id,
        name: n.label,
        val: n.type === "CustomerAccountHolder" ? 8 : n.type === "FinancialInstrument" ? 6 : 4,
        type: n.type,
        color: getNodeColor(n.type),
      })),
      links: graphData.edges.map((e) => ({
        source: e.source,
        target: e.target,
        name: e.type,
      })),
    };
  }, [graphData]);

  if (isLoading) {
    return (
      <div className="space-y-6 h-[calc(100vh-8rem)]">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-full w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] space-y-4">
      <div className="flex justify-between items-center shrink-0 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
            <Network className="w-7 h-7 text-primary" /> Neo4j ナレッジグラフ
          </h1>
          <p className="text-muted-foreground text-sm">
            顧客・金融商品・違反間のオントロジー関係の可視化
          </p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">顧客</Badge>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-200">金融商品</Badge>
          <Badge variant="outline" className="bg-purple-50 text-purple-600 border-purple-200">勧誘</Badge>
          <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">違反</Badge>
          <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">アラート</Badge>
          <button
            onClick={() => setShowLabels((v) => !v)}
            className={`ml-2 px-3 py-1 rounded border text-xs font-medium transition-colors ${
              showLabels
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
            }`}
          >
            {showLabels ? "ラベル非表示" : "ラベル表示"}
          </button>
        </div>
      </div>

      <Card
        className="flex-1 bg-white border-border shadow-sm overflow-hidden relative"
        ref={containerRef}
      >
        {/* Stats overlay */}
        <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur border border-slate-200 p-3 rounded-lg text-xs space-y-1.5 font-mono shadow-sm">
          <div className="font-bold text-slate-700 mb-2 pb-1.5 border-b border-slate-200 uppercase tracking-wider text-[10px]">
            グラフ統計
          </div>
          <div className="text-slate-600">
            ノード: <span className="text-blue-600 font-bold">{formattedData.nodes.length}</span>
          </div>
          <div className="text-slate-600">
            エッジ: <span className="text-blue-600 font-bold">{formattedData.links.length}</span>
          </div>
        </div>

        {/* Zoom controls */}
        <div className="absolute bottom-4 right-4 z-10 flex gap-1.5">
          {[
            { icon: ZoomIn,   action: () => fgRef.current?.zoom(fgRef.current.zoom() * 1.2, 400) },
            { icon: ZoomOut,  action: () => fgRef.current?.zoom(fgRef.current.zoom() / 1.2, 400) },
            { icon: Maximize, action: () => fgRef.current?.zoomToFit(400) },
          ].map(({ icon: Icon, action }, i) => (
            <button
              key={i}
              onClick={action}
              className="p-2 bg-white border border-slate-200 rounded-md hover:bg-slate-50 text-slate-600 shadow-sm"
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>

        {formattedData.nodes.length > 0 && (
          <ForceGraph2D
            ref={fgRef}
            width={dimensions.width}
            height={dimensions.height}
            graphData={formattedData}
            nodeLabel={(node: any) => node.name}
            nodeRelSize={6}
            linkColor={() => "rgba(148,163,184,0.5)"}
            linkWidth={1.5}
            linkDirectionalArrowLength={4}
            linkDirectionalArrowRelPos={1}
            linkDirectionalParticles={1}
            linkDirectionalParticleSpeed={0.004}
            linkDirectionalParticleWidth={2}
            linkCurvature={0.1}
            backgroundColor="#ffffff"
            nodeCanvasObjectMode={() => "replace"}
            nodeCanvasObject={drawNode}
            onNodeClick={(node: any) => {
              fgRef.current?.centerAt(node.x, node.y, 800);
              fgRef.current?.zoom(4, 1000);
            }}
            cooldownTicks={150}
            d3AlphaDecay={0.02}
            d3VelocityDecay={0.3}
          />
        )}
      </Card>
    </div>
  );
}

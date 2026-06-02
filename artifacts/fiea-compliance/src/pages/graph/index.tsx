import { useEffect, useRef, useState, useMemo } from "react";
import { useGetGraphOverview } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Network, ZoomIn, ZoomOut, Maximize } from "lucide-react";
// Dynamic import for force graph to avoid SSR issues if ever used in Next.js, 
// but fine for Vite. ReactForceGraph2D requires canvas which is purely client side.
import ForceGraph2D from 'react-force-graph-2d';

export default function GraphVis() {
  const { data: graphData, isLoading } = useGetGraphOverview();
  const fgRef = useRef<any>();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };
    
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'CustomerAccountHolder': return '#3b82f6';
      case 'FinancialInstrument': return '#10b981';
      case 'SuitabilityViolation': return '#ef4444';
      case 'ComplianceAlert': return '#f59e0b';
      case 'SolicitationRecord': return '#8b5cf6';
      default: return '#64748b';
    }
  };

  const formattedData = useMemo(() => {
    if (!graphData) return { nodes: [], links: [] };
    
    return {
      nodes: graphData.nodes.map(n => ({
        id: n.id,
        name: n.label,
        val: n.type === 'CustomerAccountHolder' ? 8 : n.type === 'FinancialInstrument' ? 6 : 4,
        type: n.type,
        color: getNodeColor(n.type)
      })),
      links: graphData.edges.map(e => ({
        source: e.source,
        target: e.target,
        name: e.type,
      }))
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
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
            <Network className="w-7 h-7 text-primary" /> Neo4j Knowledge Graph
          </h1>
          <p className="text-muted-foreground text-sm">Visualizing ontological relationships between customers, instruments, and violations.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">Customer</Badge>
          <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">Instrument</Badge>
          <Badge variant="outline" className="bg-purple-500/10 text-purple-500 border-purple-500/20">Solicitation</Badge>
          <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">Violation</Badge>
        </div>
      </div>

      <Card className="flex-1 bg-[#0d1117] border-border shadow-sm overflow-hidden relative" ref={containerRef}>
        <div className="absolute top-4 left-4 z-10 bg-background/80 backdrop-blur border border-border p-3 rounded-lg text-xs space-y-2 font-mono">
          <div className="font-bold text-foreground mb-2 pb-2 border-b border-border/50">GRAPH STATS</div>
          <div>Nodes: <span className="text-primary">{formattedData.nodes.length}</span></div>
          <div>Edges: <span className="text-primary">{formattedData.links.length}</span></div>
        </div>
        
        <div className="absolute bottom-4 right-4 z-10 flex gap-2">
          <button onClick={() => fgRef.current?.zoom(fgRef.current.zoom() * 1.2, 400)} className="p-2 bg-background border border-border rounded hover:bg-muted text-foreground">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={() => fgRef.current?.zoom(fgRef.current.zoom() / 1.2, 400)} className="p-2 bg-background border border-border rounded hover:bg-muted text-foreground">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button onClick={() => fgRef.current?.zoomToFit(400)} className="p-2 bg-background border border-border rounded hover:bg-muted text-foreground">
            <Maximize className="w-4 h-4" />
          </button>
        </div>

        {formattedData.nodes.length > 0 && (
          <ForceGraph2D
            ref={fgRef}
            width={dimensions.width}
            height={dimensions.height}
            graphData={formattedData}
            nodeLabel="name"
            nodeColor="color"
            nodeRelSize={6}
            linkColor={() => 'rgba(255,255,255,0.2)'}
            linkWidth={1}
            linkDirectionalArrowLength={3.5}
            linkDirectionalArrowRelPos={1}
            backgroundColor="#0d1117"
            onNodeClick={(node) => {
              // Center/zoom on node
              fgRef.current?.centerAt(node.x, node.y, 1000);
              fgRef.current?.zoom(4, 2000);
            }}
          />
        )}
      </Card>
    </div>
  );
}
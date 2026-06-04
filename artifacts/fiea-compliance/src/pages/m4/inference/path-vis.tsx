import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit } from "lucide-react";

export default function M4PathVisPage() {
  const nodes = [
    { id: "tx",     label: "RelatedPartyTransaction",     x: 40,  y: 80,  color: "#7c3aed" },
    { id: "coi",    label: "ConflictOfInterestSituation", x: 280, y: 80,  color: "#7c3aed" },
    { id: "ibReq",  label: "InformationBarrierRequired",  x: 280, y: 180, color: "#8b5cf6" },
    { id: "consent",label: "CustomerConsentRequired",     x: 280, y: 280, color: "#8b5cf6" },
    { id: "vio",    label: "ConflictOfInterestViolation", x: 520, y: 160, color: "#ef4444" },
  ];
  const edges = [
    { from: "tx",      to: "coi",     label: "I-M4-01" },
    { from: "coi",     to: "ibReq",   label: "I-M4-02" },
    { from: "coi",     to: "consent", label: "I-M4-04" },
    { from: "coi",     to: "vio",     label: "V-M4-01〜V-M4-12" },
    { from: "ibReq",   to: "vio",     label: "V-M4-02/06" },
    { from: "consent", to: "vio",     label: "V-M4-04" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BrainCircuit className="w-6 h-6 text-violet-500" />
          推論パス可視化（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          M4利益相反管理における推論フローをグラフ形式で可視化
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardContent className="p-4">
          <svg width="700" height="350" viewBox="0 0 700 350" className="w-full">
            <defs>
              <marker id="arrow-pv-m4" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#94a3b8" />
              </marker>
            </defs>
            {edges.map((e) => {
              const fn = nodes.find((n) => n.id === e.from);
              const tn = nodes.find((n) => n.id === e.to);
              if (!fn || !tn) return null;
              const x1 = fn.x + 110, y1 = fn.y + 20;
              const x2 = tn.x,       y2 = tn.y + 20;
              const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
              return (
                <g key={`${e.from}-${e.to}`}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth={1.5} markerEnd="url(#arrow-pv-m4)" />
                  <text x={mx} y={my - 4} textAnchor="middle" fontSize={8} fill="#64748b" fontFamily="monospace">{e.label}</text>
                </g>
              );
            })}
            {nodes.map((n) => (
              <g key={n.id}>
                <rect x={n.x} y={n.y} width={220} height={40} rx={6} fill={n.color + "18"} stroke={n.color} strokeWidth={1.5} />
                <text x={n.x + 110} y={n.y + 25} textAnchor="middle" fontSize={9} fontWeight="bold" fill={n.color} fontFamily="monospace">
                  {n.label}
                </text>
              </g>
            ))}
          </svg>
        </CardContent>
      </Card>
    </div>
  );
}

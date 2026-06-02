import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  FileText, 
  ListChecks, 
  Code2, 
  Users, 
  Briefcase, 
  ClipboardCheck, 
  PlayCircle, 
  AlertOctagon, 
  Bell, 
  Network, 
  BookOpen,
  Database
} from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Articles", href: "/articles", icon: FileText },
  { name: "Requirements", href: "/requirements", icon: ListChecks },
  { name: "SWRL Rules", href: "/swrl-rules", icon: Code2 },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Instruments", href: "/instruments", icon: Briefcase },
  { name: "Solicitations", href: "/solicitations", icon: ClipboardCheck },
  { name: "Inference Console", href: "/inference", icon: PlayCircle },
  { name: "Violations", href: "/violations", icon: AlertOctagon },
  { name: "Alerts", href: "/alerts", icon: Bell },
  { name: "Graph Explorer", href: "/graph", icon: Network },
  { name: "FIBO Ontology", href: "/fibo", icon: BookOpen },
];

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar */}
      <div className="w-64 flex flex-col bg-sidebar border-r border-sidebar-border h-full">
        <div className="p-4 border-b border-sidebar-border flex items-center space-x-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">M1</div>
          <div>
            <div className="font-bold text-sidebar-foreground text-sm tracking-tight leading-tight">FIEA COMPLIANCE</div>
            <div className="text-[10px] text-sidebar-accent-foreground font-mono">SUITABILITY DB</div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-2">
            {navigation.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md cursor-pointer transition-colors group",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "mr-3 flex-shrink-0 h-4 w-4",
                        isActive ? "text-primary" : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
                      )}
                      aria-hidden="true"
                    />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="p-4 border-t border-sidebar-border bg-sidebar/50 flex items-center gap-3">
          <Database className="w-4 h-4 text-primary" />
          <div className="flex flex-col">
            <span className="text-xs font-medium text-sidebar-foreground">Neo4j Connected</span>
            <span className="text-[10px] text-muted-foreground">bolt://localhost:7687</span>
          </div>
          <div className="ml-auto w-2 h-2 rounded-full bg-chart-4 animate-pulse"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border bg-card flex items-center px-6 justify-between shrink-0">
          <div className="flex items-center">
            <span className="text-sm font-medium text-muted-foreground">
              {navigation.find(n => location === n.href || (n.href !== "/" && location.startsWith(n.href)))?.name || "Page"}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded border border-border font-mono">
              FIEA Art. 40
            </div>
          </div>
        </header>
        
        {/* Main scrollable area */}
        <main className="flex-1 overflow-y-auto bg-background p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

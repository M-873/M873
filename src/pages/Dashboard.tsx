import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger } from "@/components/ui/sidebar";
import { NavLink } from "@/components/NavLink";
import Logo from "@/components/Logo";
import { fetchFeaturesSafe } from "@/utils/featuresSafeFetch";

interface Feature {
  id: string;
  title: string;
  description: string | null;
  status: string | null;
  sort_order: number | null;
  link: string | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatures = async () => {
      // Use safe fetching to handle missing columns
      const { data, error } = await fetchFeaturesSafe();

      if (error) {
        console.error("Error fetching features:", error);
        // Still set empty array to prevent loading forever
        setFeatures([]);
      } else if (data) {
        setFeatures(data);
      }

      setLoading(false);
    };

    fetchFeatures();
  }, []);
  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background cyber-grid">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-mono tracking-widest uppercase text-primary">LOADING MODULES...</p>
      </div>
    );
  }

  return <SidebarProvider>
    <div className="min-h-screen flex w-full bg-background cyber-grid">
      {/* Sidebar */}
      <Sidebar className="border-r border-primary/20 bg-sidebar">
        <div className="p-4 border-b border-primary/20 bg-background/80">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="hover:bg-primary/10 h-8 w-8 text-foreground">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Logo className="w-8 h-8" />
            <span className="text-lg font-display tracking-widest text-foreground">M<span className="text-primary">873</span></span>
          </div>
        </div>

        <SidebarContent className="bg-sidebar">
          <SidebarGroup>
            <SidebarGroupLabel className="text-primary/80 font-mono text-xs tracking-widest uppercase">MODULES</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="border-primary">
                {features.map(feature => <SidebarMenuItem key={feature.id}>
                  <SidebarMenuButton asChild>
                    <NavLink to={`/upcoming/${feature.id}`} className="text-muted-foreground hover:text-foreground hover:bg-primary/10 text-sm font-mono" activeClassName="bg-primary/15 text-primary">
                      <span>{feature.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>)}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="border-b border-primary/20 bg-background/85 backdrop-blur-md">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-foreground hover:bg-primary/10" />
              <span className="text-xs font-mono tracking-widest uppercase text-muted-foreground">M873 // SYSTEM CONSOLE</span>
            </div>
            <span className="text-[11px] font-mono text-emerald-400">● NODES_READY</span>
          </div>
        </header>

        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <h2 className="text-3xl font-display text-foreground mb-2">SYSTEM <span className="text-primary">MODULES</span></h2>
              <p className="text-sm font-mono text-muted-foreground">
                SELECT AN ACTIVE MODULE OR MONITOR UPCOMING DEPLOYMENTS.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => {
                const isActive = feature.status?.toLowerCase() === 'active';

                return (
                  <Card
                    key={feature.id}
                    className={`hud-card hud-card-hover animate-hud-enter ${!isActive ? 'opacity-90' : ''}`}
                    style={{ animationDelay: `${index * 90}ms` }}
                  >
                    <CardContent className="p-6 space-y-4">
                      <div className="space-y-2">
                        <div className={`inline-block px-3 py-1 rounded-full text-[11px] font-mono tracking-widest uppercase ${isActive
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-primary/10 text-primary border border-primary/30"
                          }`}>
                          {isActive ? "● ACTIVE" : "◌ UPCOMING"}
                        </div>
                        <h3 className="text-lg font-display text-foreground">
                          {feature.title}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {feature.description || "Module initialization pending."}
                        </p>
                      </div>
                      <Button
                        variant={isActive ? "default" : "outline"}
                        className="w-full font-mono text-xs tracking-widest uppercase"
                        onClick={() => {
                          if (feature.link && /^https?:\/\//i.test(feature.link)) {
                            window.open(feature.link, '_blank', 'noopener,noreferrer');
                          } else {
                            navigate(`/upcoming/${feature.id}`);
                          }
                        }}
                      >
                        {isActive ? "LAUNCH MODULE" : "VIEW SPECS"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  </SidebarProvider>;
};
export default Dashboard;

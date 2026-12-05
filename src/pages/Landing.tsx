import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";
import { ExternalLink, Zap, Mail, Phone, Facebook, Github, Instagram, MessageCircle, Linkedin, User } from "lucide-react";
import Logo from "@/components/Logo";
import ownerAvatar from "@/assets/owner-avatar.jfif";
import ChatBot from "@/components/ChatBot";

const Landing = () => {
  const navigate = useNavigate();
  const [showOwnerDialog, setShowOwnerDialog] = useState(false);
  return <div className="min-h-screen bg-background cyber-grid text-foreground relative overflow-x-hidden">
    {/* Ambient HUD Scanline */}
    <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent animate-hud-scan z-40" />
    {/* HUD Header */}
    <header className="w-full border-b border-primary/20 backdrop-blur-md bg-background/85 sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo className="w-10 h-10" />
          <div className="flex flex-col">
            <span className="text-xl font-display font-bold tracking-widest text-foreground">
              M<span className="text-primary">873</span>
            </span>
            <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">
              AI_CORE // v2.6
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-mono tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            SYS.ONLINE
          </span>
          <Button variant="outline" size="sm" className="font-mono text-xs border-primary/30 hover:border-primary" onClick={() => navigate('/dashboard')}>
            CONSOLE
          </Button>
        </div>
      </div>
    </header>

    {/* Hero Section */}
    <main className="container mx-auto px-6 py-20 relative z-10">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono tracking-widest uppercase animate-hud-enter">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            SYSTEM INITIALIZED // M873 NEURAL PLATFORM
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold tracking-wider text-foreground leading-tight animate-hud-enter" style={{ animationDelay: "100ms" }}>
            M873 <span className="text-primary">AUTONOMOUS</span> AI SOLUTIONS<span className="text-primary animate-dot-blink">_</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-hud-enter" style={{ animationDelay: "200ms" }}>
            Precision-engineered AI modules, automated workflows, and intelligent software systems. Built for rapid learning, experimentation, and real-world deployment.
          </p>

        </div>

        <div className="flex gap-4 justify-center pt-4 flex-wrap animate-hud-enter" style={{ animationDelay: "300ms" }}>
          <Button size="lg" className="px-8 py-6 text-sm font-mono tracking-widest uppercase animate-hud-glow transition-transform duration-200 hover:-translate-y-0.5" onClick={() => navigate('/dashboard')}>
            Initialize Console
          </Button>
          <Button variant="outline" size="lg" className="px-8 py-6 text-sm font-mono tracking-widest uppercase border-primary/40 hover:bg-primary/10 transition-transform duration-200 hover:-translate-y-0.5" onClick={() => navigate('/learn-more')}>
            System Specs
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="px-8 py-6 text-sm font-mono tracking-widest uppercase gap-2 border border-border hover:border-primary/40 transition-transform duration-200 hover:-translate-y-0.5"
            onClick={() => setShowOwnerDialog(true)}
          >
            <User className="w-4 h-4 text-primary" />
            Operator Profile
          </Button>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 pt-12 justify-center max-w-5xl mx-auto">
          <Card className="hud-card hud-card-hover animate-hud-enter flex flex-col" style={{ animationDelay: "380ms" }}>
            <CardContent className="p-6 flex-1 flex flex-col justify-between gap-5 text-left">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-11 px-3 rounded-lg bg-[#11151c] border border-[#0A84FF]/45 flex items-center justify-center shadow-[0_0_16px_rgba(10,132,255,0.22)]">
                    <span className="font-mono font-extrabold text-sm tracking-wider">
                      <span className="text-[#0A84FF]">AUTO</span>
                      <span className="text-white">OD</span>
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400 tracking-widest">MOD_01 // LIVE</span>
                </div>
                <h3 className="text-base font-display font-semibold tracking-wider text-foreground">AUTOOD</h3>
                <p className="text-sm text-muted-foreground">
                  AI-powered data annotation platform for computer vision &amp; ML, with bounding boxes, polygons, auto-labeling, and COCO/YOLO export.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full font-mono text-xs tracking-widest uppercase border-primary/40 hover:bg-primary/10 gap-2"
                onClick={() => window.open("https://auto-od.vercel.app/", "_blank", "noopener,noreferrer")}
              >
                Launch AutoOD
                <ExternalLink className="w-3.5 h-3.5 text-primary" />
              </Button>
            </CardContent>
          </Card>

          <Card className="hud-card hud-card-hover animate-hud-enter flex flex-col" style={{ animationDelay: "480ms" }}>
            <CardContent className="p-6 flex-1 flex flex-col justify-between gap-5 text-left">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl overflow-hidden border border-primary/40 bg-white p-0.5 shadow-[0_0_16px_hsl(188_95%_50%/0.2)]">
                    <img
                      src="https://hme2-6e382.web.app/logo-round.png"
                      alt="Mess Meal Manager Logo"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400 tracking-widest">MOD_02 // LIVE</span>
                </div>
                <h3 className="text-base font-display font-semibold tracking-wider text-foreground">MESS MEAL MANAGER</h3>
                <p className="text-sm text-muted-foreground">
                  Smart, transparent hostel meal &amp; expense tracking for roommates, with daily meal logs, bazar expenses, and monthly settlement.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full font-mono text-xs tracking-widest uppercase border-primary/40 hover:bg-primary/10 gap-2"
                onClick={() => window.open("https://hme2-6e382.web.app/", "_blank", "noopener,noreferrer")}
              >
                Launch App
                <ExternalLink className="w-3.5 h-3.5 text-primary" />
              </Button>
            </CardContent>
          </Card>

          <Card className="hud-card hud-card-hover animate-hud-enter flex flex-col" style={{ animationDelay: "580ms" }}>
            <CardContent className="p-6 flex-1 flex flex-col justify-between gap-5 text-left">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-11 px-3 rounded-lg bg-[#0b1220] border border-amber-400/45 flex items-center justify-center gap-1.5 shadow-[0_0_16px_rgba(251,191,36,0.18)]">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span className="font-mono font-extrabold text-xs tracking-wider">
                      <span className="text-primary">FA</span>
                      <span className="text-white"> STUDIO</span>
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400 tracking-widest">MOD_03 // LIVE</span>
                </div>
                <h3 className="text-base font-display font-semibold tracking-wider text-foreground">FA VIDEO STUDIO</h3>
                <p className="text-sm text-muted-foreground">
                  Autonomous AI video &amp; 9:16 reels automation studio with speech analysis, animated captions, and multi-platform auto-publishing.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full font-mono text-xs tracking-widest uppercase border-primary/40 hover:bg-primary/10 gap-2"
                onClick={() => window.open("https://huggingface.co/spaces/Mahfuzul873/fa-video-studio", "_blank", "noopener,noreferrer")}
              >
                Launch Studio
                <ExternalLink className="w-3.5 h-3.5 text-primary" />
              </Button>
            </CardContent>
          </Card>

          <Card className="hud-card hud-card-hover animate-hud-enter flex flex-col opacity-90" style={{ animationDelay: "660ms" }}>
            <CardContent className="p-6 flex-1 flex flex-col justify-between gap-5 text-left">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center">
                    <span className="font-mono text-xs font-bold text-primary">04</span>
                  </div>
                  <span className="text-[11px] font-mono text-primary/80 tracking-widest">MOD_04 // UPCOMING</span>
                </div>
                <h3 className="text-base font-display font-semibold tracking-wider text-foreground">WHERENOW APP</h3>
                <p className="text-sm text-muted-foreground">
                  Smart location &amp; real-time tracking module currently in active M873 development.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full font-mono text-xs tracking-widest uppercase border-primary/30 hover:bg-primary/10"
                onClick={() => navigate('/dashboard')}
              >
                Status: Standby
              </Button>
            </CardContent>
          </Card>

          <Card className="hud-card hud-card-hover animate-hud-enter flex flex-col opacity-90" style={{ animationDelay: "740ms" }}>
            <CardContent className="p-6 flex-1 flex flex-col justify-between gap-5 text-left">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center">
                    <span className="font-mono text-xs font-bold text-primary">05</span>
                  </div>
                  <span className="text-[11px] font-mono text-primary/80 tracking-widest">MOD_05 // UPCOMING</span>
                </div>
                <h3 className="text-base font-display font-semibold tracking-wider text-foreground">NEURAL WORKFLOW</h3>
                <p className="text-sm text-muted-foreground">
                  Autonomous AI agent pipeline &amp; task orchestration slot reserved for upcoming deployment.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full font-mono text-xs tracking-widest uppercase border-primary/30 hover:bg-primary/10"
                onClick={() => navigate('/dashboard')}
              >
                Status: Standby
              </Button>
            </CardContent>
          </Card>

          <Card className="hud-card hud-card-hover animate-hud-enter flex flex-col opacity-90" style={{ animationDelay: "820ms" }}>
            <CardContent className="p-6 flex-1 flex flex-col justify-between gap-5 text-left">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center">
                    <span className="font-mono text-xs font-bold text-primary">06</span>
                  </div>
                  <span className="text-[11px] font-mono text-primary/80 tracking-widest">MOD_06 // UPCOMING</span>
                </div>
                <h3 className="text-base font-display font-semibold tracking-wider text-foreground">FUTURE MODULE</h3>
                <p className="text-sm text-muted-foreground">
                  Next-generation M873 intelligent utility slot, on standby for upcoming system release.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full font-mono text-xs tracking-widest uppercase border-primary/30 hover:bg-primary/10"
                onClick={() => navigate('/dashboard')}
              >
                Status: Standby
              </Button>
            </CardContent>
          </Card>


        </div>
      </div>
    </main>

    {/* Owner Dialog */}
    <Dialog open={showOwnerDialog} onOpenChange={setShowOwnerDialog}>
      <DialogContent className="max-w-lg hud-card border-primary/40">
        <DialogHeader>
          <DialogTitle className="text-xl font-display tracking-wider text-primary">OPERATOR // PROFILE</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-6 pt-4">
          <img
            src={ownerAvatar}
            alt="Md. Mahfuzul Islam"
            className="w-32 h-32 rounded-full object-cover border-2 border-primary/50 shadow-[0_0_24px_hsl(188_95%_50%/0.25)]"
          />
          <div className="text-center space-y-1">
            <h3 className="text-xl font-display font-bold text-foreground">Md. Mahfuzul Islam</h3>
            <p className="text-xs font-mono tracking-widest uppercase text-primary">LEAD ARCHITECT // M873 SYSTEMS</p>
          </div>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <Logo className="w-8 h-8" />
            <a href="tel:+8801710400751" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-125" aria-label="Phone">
              <Phone className="w-6 h-6" />
            </a>
            <a href="mailto:mahfuzulislam873@gmail.com" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-125" aria-label="Email">
              <Mail className="w-6 h-6" />
            </a>
            <a href="https://www.facebook.com/share/17RTaPnUfC/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-125" aria-label="Facebook">
              <Facebook className="w-6 h-6" />
            </a>
            <a href="https://github.com/mahfuzul873" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-125" aria-label="GitHub">
              <Github className="w-6 h-6" />
            </a>
            <a href="https://www.instagram.com/mahfuzul873?igsh=MXI5dXh4ajJlbG5uYw==" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-125" aria-label="Instagram">
              <Instagram className="w-6 h-6" />
            </a>
            <a href="https://wa.me/qr/LQDBPILEL6ZHG1" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-125" aria-label="WhatsApp">
              <MessageCircle className="w-6 h-6" />
            </a>
            <a href="https://www.linkedin.com/in/mahfuzul873" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-125" aria-label="LinkedIn">
              <Linkedin className="w-6 h-6" />
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Footer */}
    <footer className="border-t border-primary/20 mt-20 bg-background/60 backdrop-blur-sm relative z-10">
      <div className="container mx-auto px-6 py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Logo className="w-6 h-6" />
          <span className="text-sm font-display tracking-widest text-foreground">M<span className="text-primary">873</span></span>
        </div>
        <p className="text-xs font-mono tracking-wider text-muted-foreground">
          © {new Date().getFullYear()} M873 AUTONOMOUS SYSTEMS // ALL RIGHTS RESERVED
        </p>
      </div>
    </footer>

    {/* Hidden Owner Access Dot */}
    <button
      onClick={() => navigate('/owner/login')}
      className="fixed bottom-4 right-4 w-2 h-2 bg-primary/40 rounded-full opacity-50 hover:opacity-100 transition-opacity cursor-pointer z-50"
      aria-label="Owner Access"
    />

    {/* ChatBot */}
    <ChatBot />
  </div>;
};
export default Landing;

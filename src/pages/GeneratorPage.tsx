
import { GitBranch, Undo2, Redo2, Sun, Moon } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../components/ui/tooltip";
import { useSeo } from "../hooks/useSeo";
import { useGeneratorStore } from "../stores/generatorStore";
import { useGithubStore } from "../stores/githubStore";
import { useTheme } from "../app/providers/ThemeProvider";
import { ControlPanel } from "../components/generator/ControlPanel";
import { PreviewCanvas } from "../components/generator/PreviewCanvas";
import { toast } from "sonner";

export function GeneratorPage() {
  const { selectedCard } = useGeneratorStore();
  const githubUsername = useGithubStore((state) => state.username);
  const { undo, redo, canUndo, canRedo } = useGeneratorStore();
  const { theme, setTheme } = useTheme();

  // Dynamic SEO Configuration
  useSeo({
    title: githubUsername
      ? `${selectedCard.charAt(0).toUpperCase() + selectedCard.slice(1)} Card for ${githubUsername}`
      : "Generate Beautiful GitHub Cards",
    description: githubUsername
      ? `Generate, customize, and share a GitHub ${selectedCard} card for ${githubUsername}.`
      : "Use our custom builder to design stunning developer cards containing your GitHub profile, top repositories, contribution count, and streaks.",
    username: githubUsername || undefined,
  });

  const isDark = theme === "dark";

  const handleCopyFooterProfile = async () => {
    try {
      await navigator.clipboard.writeText("https://github.com/snowieedev");
      toast.success("GitHub profile copied");
    } catch {
      toast.error("Failed to copy URL");
    }
  };

  // Stagger Page Load Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.05,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 120,
        damping: 18,
      },
    },
  } as const;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen lg:h-screen w-full flex flex-col bg-background text-foreground overflow-y-auto lg:overflow-hidden font-sans select-none"
    >
      {/* 1. Header */}
      <motion.header
        variants={itemVariants}
        className="w-full h-14 shrink-0 border-b border-border/60 flex items-center justify-between px-3 sm:px-6 bg-background/50 backdrop-blur-md z-40"
      >
        {/* Left Logo + Navigation Pills */}
        <div className="flex items-center gap-2 sm:gap-6">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-foreground flex items-center justify-center">
              <GitBranch className="w-3 h-3 text-background" />
            </div>
            <span className="font-medium tracking-tight text-[15px]">GitCard</span>
          </div>

          <div className="flex items-center gap-1.5 bg-muted/30 p-0.5 rounded-full border border-border/40">
            {/* Crafter Pill (Active) */}
            <motion.div
              layoutId="nav-active"
              className="px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-medium bg-background border border-border/80 shadow-[0_1px_2px_rgba(0,0,0,0.05)] text-foreground flex items-center gap-1"
            >
              Crafter
            </motion.div>

            {/* Lab Pill (Inactive with tooltip) */}
            <div className="hidden sm:block">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={(e) => e.preventDefault()}
                    style={{ cursor: "not-allowed" }}
                    className="px-3 py-1 rounded-full text-xs font-medium text-muted-foreground/60 transition-colors hover:text-muted-foreground cursor-not-allowed"
                  >
                    Lab
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Lab is currently under development</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2">
          {/* Undo */}
          <Button
            variant="outline"
            size="icon"
            onClick={undo}
            disabled={!canUndo()}
            className="h-8 w-8 rounded-lg"
            aria-label="Undo action"
          >
            <Undo2 className="w-4 h-4" />
          </Button>

          {/* Redo */}
          <Button
            variant="outline"
            size="icon"
            onClick={redo}
            disabled={!canRedo()}
            className="h-8 w-8 rounded-lg"
            aria-label="Redo action"
          >
            <Redo2 className="w-4 h-4" />
          </Button>

          {/* Vertical Separator */}
          <div className="w-[1px] h-4 bg-border/60 mx-1" />

          {/* Theme Toggle Pill */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="h-8 w-8 rounded-lg relative overflow-hidden"
            aria-label="Toggle application theme"
          >
            <Sun className={`w-4 h-4 transition-all duration-300 ${isDark ? 'scale-0 opacity-0 -rotate-90' : 'scale-100 opacity-100 rotate-0'}`} />
            <Moon className={`absolute w-4 h-4 transition-all duration-300 ${isDark ? 'scale-100 opacity-100 rotate-0' : 'scale-0 opacity-0 rotate-90'}`} />
          </Button>
        </div>
      </motion.header>

      {/* 2. Main Workspace */}
      <motion.div
        variants={itemVariants}
        className="flex-1 w-full max-w-[1600px] mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col lg:flex-row gap-6 lg:overflow-hidden min-h-0"
      >
        {/* Left Side: Live Preview Canvas */}
        <div className="w-full lg:w-[70%] flex flex-col min-h-[350px] lg:min-h-0">
          <PreviewCanvas />
        </div>

        {/* Right Side: Control Panel */}
        <div className="w-full lg:w-[30%] flex flex-col lg:overflow-y-auto shrink-0 pr-0 lg:pr-1">
          <ControlPanel />
        </div>
      </motion.div>

      {/* 3. Footer */}
      <motion.footer
        variants={itemVariants}
        className="w-full min-h-11 h-auto py-3 shrink-0 border-t border-border/60 flex flex-col sm:flex-row flex-wrap items-center justify-center sm:justify-between px-6 gap-3 bg-background/50 backdrop-blur-md text-[12px] text-muted-foreground/80 z-40"
      >
        {/* Left Side - Crafted by snowieedev */}
        <div className="flex items-center gap-2">
          <span>Crafted by</span>
          <button
            onClick={handleCopyFooterProfile}
            className="flex items-center px-2 py-0.5 bg-muted/40 hover:bg-muted/80 border border-border/50 hover:border-border rounded-md text-[11px] text-foreground font-medium transition-all active:scale-[0.97] cursor-pointer"
          >
            Piyush <span className="font-semibold ml-1">@snowieedev</span>
          </button>
        </div>

        {/* Center Muted text */}
        <div className="hidden sm:block text-muted-foreground/60 font-medium">
          Beautiful GitHub cards crafted instantly. No login required.
        </div>

        {/* Right Side Info & External Links */}
        <div className="flex items-center gap-3 font-medium">
          <span>v1.0.0</span>
          <span>•</span>
          <a
            href="https://x.com/snowieedev"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground relative after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1px] after:bg-foreground after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 transition-colors"
          >
            X (Twitter)
          </a>
          <span>•</span>
          <a
            href="https://buymeacoffee.com/snowieedev"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground hover:scale-105 active:scale-95 transition-all text-foreground"
          >
            Buy me a coffee
          </a>
        </div>
      </motion.footer>
    </motion.div>
  );
}

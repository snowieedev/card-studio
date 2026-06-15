import { useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { useGeneratorStore, CardType } from "../../stores/generatorStore";
import { useGithubStore } from "../../stores/githubStore";
import { toast } from "sonner";
import { toPng, toSvg } from "html-to-image";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Slider } from "../ui/slider";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";

export function ControlPanel() {
  const {
    selectedCard,
    setSelectedCard,
    cardTheme,
    setCardTheme,
    borderRadius,
    setBorderRadius,
    squircle,
    setSquircle,
    padding,
    setPadding,
    scale,
    setScale,
    cardNode,
    saveHistoryState,
  } = useGeneratorStore();

  const { fetchUserData, isLoadingProfile, isLoadingRepos, username: currentGithubUser } = useGithubStore();

  const [inputUser, setInputUser] = useState("");
  const [exportScale, setExportScale] = useState<1 | 2 | 3>(2);
  const [exportFormat, setExportFormat] = useState<"PNG" | "SVG">("PNG");
  const [isExporting, setIsExporting] = useState(false);

  const isSearching = isLoadingProfile || isLoadingRepos;
  const isExportDisabled = !currentGithubUser || isSearching;

  const handleSearch = () => {
    if (inputUser.trim()) {
      fetchUserData(inputUser.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleDownload = async () => {
    if (!cardNode) {
      toast.error("Download failed", {
        description: "No card element found to export.",
      });
      return;
    }

    setIsExporting(true);
    const toastId = toast.loading(`Generating ${exportFormat}...`);

    try {
      const filename = `github-card-${currentGithubUser}-${selectedCard}.${exportFormat.toLowerCase()}`;

      if (exportFormat === "PNG") {
        const dataUrl = await toPng(cardNode, {
          pixelRatio: exportScale,
          cacheBust: true,
          backgroundColor: "transparent",
          style: {
            transform: "scale(1) rotateX(0deg) rotateY(0deg)",
            transformOrigin: "top left",
          },
        });

        const link = document.createElement("a");
        link.download = filename;
        link.href = dataUrl;
        link.click();
      } else {
        const dataUrl = await toSvg(cardNode, {
          cacheBust: true,
          backgroundColor: "transparent",
          style: {
            transform: "scale(1) rotateX(0deg) rotateY(0deg)",
            transformOrigin: "top left",
          },
        });

        const prefix = "data:image/svg+xml;charset=utf-8,";
        let svgContent = "";

        if (dataUrl.startsWith(prefix)) {
          svgContent = decodeURIComponent(dataUrl.substring(prefix.length));
        } else if (dataUrl.includes(";base64,")) {
          const base64Index = dataUrl.indexOf(";base64,");
          const base64Content = dataUrl.substring(base64Index + ";base64,".length);
          svgContent = atob(base64Content);
        } else {
          throw new Error("Unsupported SVG format");
        }

        const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
        const blobUrl = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.download = filename;
        link.href = blobUrl;
        link.click();

        setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
      }

      toast.success(`${exportFormat} downloaded`, {
        id: toastId,
        description: `Successfully downloaded ${filename}`,
      });
    } catch (err) {
      console.error(err);
      toast.error("Download failed", {
        id: toastId,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyImageUrl = async () => {
    const origin = window.location.origin;
    const embedUrl = `${origin}/card/${selectedCard}?user=${currentGithubUser}&theme=${cardTheme}`;

    try {
      await navigator.clipboard.writeText(embedUrl);
      toast.success("Image URL copied");
    } catch {
      toast.error("Failed to copy URL");
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full select-none pb-6">
      {/* SECTION 1: GITHUB USER */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 shadow-sm">
        <span className="text-[10px] font-bold tracking-widest text-muted-foreground">GITHUB USER</span>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              value={inputUser}
              onChange={(e) => setInputUser(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="snowieedev"
              className="pl-9"
            />
          </div>
          <Button
            onClick={handleSearch}
            disabled={isSearching || !inputUser.trim()}
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
          </Button>
        </div>
      </div>

      {/* SECTION 2: CARD TYPE */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 shadow-sm">
        <span className="text-[10px] font-bold tracking-widest text-muted-foreground">CARD</span>
        <Tabs value={selectedCard} onValueChange={(val) => setSelectedCard(val as CardType)}>
          <TabsList className="w-full h-auto p-1">
            <TabsTrigger value="profile" className="flex-1 text-xs py-1.5">Profile</TabsTrigger>
            <TabsTrigger value="contributions" className="flex-1 text-xs py-1.5">Contributions</TabsTrigger>
            <TabsTrigger value="streak" className="flex-1 text-xs py-1.5">Streak</TabsTrigger>
            <TabsTrigger value="repository" className="flex-1 text-xs py-1.5">Top Rep</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* SECTION 3: THEME */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 shadow-sm">
        <span className="text-[10px] font-bold tracking-widest text-muted-foreground">THEME</span>
        <Tabs value={cardTheme} onValueChange={(val) => setCardTheme(val as "dark" | "light")}>
          <TabsList className="w-full h-auto p-1">
            <TabsTrigger value="dark" className="flex-1 text-xs py-1.5">Dark</TabsTrigger>
            <TabsTrigger value="light" className="flex-1 text-xs py-1.5">Light</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* SECTION 4: APPEARANCE */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-5 shadow-sm">
        <span className="text-[10px] font-bold tracking-widest text-muted-foreground">APPEARANCE</span>
        
        {/* Border Radius */}
        <div className="flex flex-col gap-3 w-full">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-muted-foreground">Border Radius</span>
            <span className="font-bold tabular-nums">{borderRadius}px</span>
          </div>
          <Slider
            min={8}
            max={48}
            step={1}
            value={[borderRadius]}
            onValueChange={([val]) => setBorderRadius(val)}
            onValueCommit={saveHistoryState}
          />
        </div>

        {/* Squircle Corner Smoothing */}
        <div className="flex flex-col gap-3 w-full">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-muted-foreground">Squircle (Smooth Corners)</span>
            <span className="font-bold tabular-nums">{squircle}%</span>
          </div>
          <Slider
            min={0}
            max={100}
            step={1}
            value={[squircle]}
            onValueChange={([val]) => setSquircle(val)}
            onValueCommit={saveHistoryState}
          />
        </div>

        {/* Padding */}
        <div className="flex flex-col gap-3 w-full">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-muted-foreground">Padding</span>
            <span className="font-bold tabular-nums">{padding}px</span>
          </div>
          <Slider
            min={16}
            max={48}
            step={1}
            value={[padding]}
            onValueChange={([val]) => setPadding(val)}
            onValueCommit={saveHistoryState}
          />
        </div>

        {/* Scale */}
        <div className="flex flex-col gap-3 w-full">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-muted-foreground">Scale</span>
            <span className="font-bold tabular-nums">{scale.toFixed(2)}x</span>
          </div>
          <Slider
            min={0.8}
            max={1.2}
            step={0.05}
            value={[scale]}
            onValueChange={([val]) => setScale(val)}
            onValueCommit={saveHistoryState}
          />
        </div>
      </div>

      {/* SECTION 5: EXPORT */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-4 shadow-sm">
        <span className="text-[10px] font-bold tracking-widest text-muted-foreground">EXPORT</span>
        
        {/* Export Scale */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Scale</span>
          <Tabs value={exportScale.toString()} onValueChange={(val) => setExportScale(parseInt(val) as 1 | 2 | 3)}>
            <TabsList className="w-full h-auto p-1">
              <TabsTrigger value="1" className="flex-1 text-xs py-1.5">1x</TabsTrigger>
              <TabsTrigger value="2" className="flex-1 text-xs py-1.5">2x</TabsTrigger>
              <TabsTrigger value="3" className="flex-1 text-xs py-1.5">3x</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Export Format */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Format</span>
          <Tabs value={exportFormat} onValueChange={(val) => setExportFormat(val as "PNG" | "SVG")}>
            <TabsList className="w-full h-auto p-1">
              <TabsTrigger value="PNG" className="flex-1 text-xs py-1.5">PNG</TabsTrigger>
              <TabsTrigger value="SVG" className="flex-1 text-xs py-1.5">SVG</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Primary and Secondary Action Buttons */}
        <div className="flex flex-col gap-2 pt-2">
          <Button
            onClick={handleDownload}
            disabled={isExportDisabled || isExporting}
            className="w-full"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Download
          </Button>
          
          <Button
            variant="outline"
            onClick={handleCopyImageUrl}
            disabled={isExportDisabled}
            className="w-full"
          >
            Copy Image URL
          </Button>
        </div>
      </div>
    </div>
  );
}

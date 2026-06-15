import { useState } from "react";
import { 
  Image as ImageIcon, 
  Code as CodeIcon, 
  Loader2, 
  ClipboardCopy, 
  FileCode, 
  Code2 
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { toPng, toSvg } from "html-to-image";
import { Stack } from "../layout/Stack";
import { Button } from "../ui/button";
import { useGeneratorStore } from "../../stores/generatorStore";
import { useGithubStore } from "../../stores/githubStore";
import { useTheme } from "../../app/providers/ThemeProvider";

export function ExportActions() {
  const { cardNode, selectedCard } = useGeneratorStore();
  const { username, isLoadingProfile, isLoadingRepos } = useGithubStore();
  const { theme } = useTheme();

  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isExportingSvg, setIsExportingSvg] = useState(false);

  const isSearching = isLoadingProfile || isLoadingRepos;
  const isActionsDisabled = !username || isSearching;

  const getFilename = (extension: string) => {
    return `github-card-${username}-${selectedCard}.${extension}`;
  };

  const handleExportPNG = async () => {
    if (!cardNode) {
      toast.error("Download failed", {
        description: "No card element found to export."
      });
      return;
    }

    setIsExportingPng(true);
    const toastId = toast.loading("Generating PNG image...");

    try {
      // Create high-res output at 2x resolution
      const dataUrl = await toPng(cardNode, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "transparent",
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
        },
      });

      const link = document.createElement("a");
      link.download = getFilename("png");
      link.href = dataUrl;
      link.click();

      toast.success("PNG downloaded", {
        id: toastId,
        description: `Successfully downloaded ${getFilename("png")}`
      });
    } catch (error) {
      console.error("PNG export error:", error);
      toast.error("Download failed", {
        id: toastId,
        description: "Could not render the card to PNG. Check console for details."
      });
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleExportSVG = async () => {
    if (!cardNode) {
      toast.error("Download failed", {
        description: "No card element found to export."
      });
      return;
    }

    setIsExportingSvg(true);
    const toastId = toast.loading("Generating SVG vector...");

    try {
      const dataUrl = await toSvg(cardNode, {
        cacheBust: true,
        backgroundColor: "transparent",
      });

      // Data URL structure: data:image/svg+xml;charset=utf-8,serialized_xml
      const prefix = "data:image/svg+xml;charset=utf-8,";
      let svgContent = "";

      if (dataUrl.startsWith(prefix)) {
        svgContent = decodeURIComponent(dataUrl.substring(prefix.length));
      } else if (dataUrl.includes(";base64,")) {
        const base64Index = dataUrl.indexOf(";base64,");
        const base64Content = dataUrl.substring(base64Index + ";base64,".length);
        svgContent = atob(base64Content);
      } else {
        throw new Error("Unsupported SVG data URL format");
      }

      const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.download = getFilename("svg");
      link.href = blobUrl;
      link.click();

      // Cleanup
      setTimeout(() => URL.revokeObjectURL(blobUrl), 100);

      toast.success("SVG downloaded", {
        id: toastId,
        description: `Successfully downloaded ${getFilename("svg")}`
      });
    } catch (error) {
      console.error("SVG export error:", error);
      toast.error("Download failed", {
        id: toastId,
        description: "Could not compile the card into an SVG vector."
      });
    } finally {
      setIsExportingSvg(false);
    }
  };

  const handleCopyImage = async () => {
    if (!cardNode) {
      toast.error("Failed to copy", {
        description: "No card element found to copy."
      });
      return;
    }

    const toastId = toast.loading("Rendering image for clipboard...");

    try {
      const dataUrl = await toPng(cardNode, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "transparent",
      });

      const response = await fetch(dataUrl);
      const blob = await response.blob();

      await navigator.clipboard.write([
        new ClipboardItem({
          "image/png": blob,
        }),
      ]);

      toast.success("Image copied to clipboard", {
        id: toastId,
        description: "PNG image written to your clipboard."
      });
    } catch (err) {
      console.error("Image copy error:", err);
      toast.error("Failed to copy", {
        id: toastId,
        description: "Could not write image to clipboard."
      });
    }
  };

  const handleCopyMarkdown = async () => {
    if (isActionsDisabled) return;
    const origin = window.location.origin;
    const embedPath = `/api/card/${selectedCard}?user=${username}&theme=${theme}`;
    const absoluteUrl = `${origin}${embedPath}`;
    const markdownCode = `[![GitHub Card](${absoluteUrl})](${origin}/generator?user=${username})`;

    try {
      await navigator.clipboard.writeText(markdownCode);
      toast.success("Markdown copied", {
        description: "Markdown image snippet copied to clipboard."
      });
    } catch (err) {
      toast.error("Failed to copy", {
        description: "Could not copy Markdown code."
      });
    }
  };

  const handleCopyEmbedCode = async () => {
    if (isActionsDisabled) return;
    const origin = window.location.origin;
    const embedPath = `/api/card/${selectedCard}?user=${username}&theme=${theme}`;
    const absoluteUrl = `${origin}${embedPath}`;
    const htmlSnippet = `<a href="${origin}/generator?user=${username}">\n  <img src="${absoluteUrl}" alt="GitHub Card" />\n</a>`;

    try {
      await navigator.clipboard.writeText(htmlSnippet);
      toast.success("Embed code copied", {
        description: "HTML embed snippet copied to clipboard."
      });
    } catch (err) {
      toast.error("Failed to copy", {
        description: "Could not copy HTML embed code."
      });
    }
  };

  return (
    <Stack gap="lg">
      <h3 className="text-sm font-semibold text-foreground tracking-wide uppercase">
        Export & Share
      </h3>
      
      <Stack gap="md">
        {/* Download Section (Grid) */}
        <div className="grid grid-cols-2 gap-2">
          {/* Download PNG */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              variant="outline" 
              className="w-full justify-center gap-2 h-10" 
              onClick={handleExportPNG}
              disabled={isActionsDisabled || isExportingPng}
              aria-label="Download PNG image of this card"
            >
              {isExportingPng ? (
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              ) : (
                <ImageIcon className="w-4 h-4 text-muted-foreground" />
              )}
              <span>Download PNG</span>
            </Button>
          </motion.div>

          {/* Download SVG */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              variant="outline" 
              className="w-full justify-center gap-2 h-10" 
              onClick={handleExportSVG}
              disabled={isActionsDisabled || isExportingSvg}
              aria-label="Download SVG vector of this card"
            >
              {isExportingSvg ? (
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              ) : (
                <CodeIcon className="w-4 h-4 text-muted-foreground" />
              )}
              <span>Download SVG</span>
            </Button>
          </motion.div>
        </div>

        {/* Copy Options Section (Vertical stack) */}
        <Stack gap="sm">
          {/* Copy Image to Clipboard */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              variant="outline" 
              className="w-full justify-between h-10" 
              onClick={handleCopyImage}
              disabled={isActionsDisabled}
              aria-label="Copy PNG image to clipboard"
            >
              <span className="flex items-center gap-2">
                <ClipboardCopy className="w-4 h-4 text-muted-foreground" />
                Copy Image to Clipboard
              </span>
            </Button>
          </motion.div>

          {/* Copy Markdown Link */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              variant="outline" 
              className="w-full justify-between h-10" 
              onClick={handleCopyMarkdown}
              disabled={isActionsDisabled}
              aria-label="Copy markdown image link"
            >
              <span className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-muted-foreground" />
                Copy Markdown
              </span>
            </Button>
          </motion.div>

          {/* Copy Embed HTML */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              variant="outline" 
              className="w-full justify-between h-10" 
              onClick={handleCopyEmbedCode}
              disabled={isActionsDisabled}
              aria-label="Copy HTML embed code"
            >
              <span className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-muted-foreground" />
                Copy Embed Code
              </span>
            </Button>
          </motion.div>
        </Stack>
      </Stack>

      <p className="text-xs text-muted-foreground/60 text-center mt-1">
        Supports PNG clipboard copy and vector SVG downloads.
      </p>
    </Stack>
  );
}

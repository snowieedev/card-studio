import { HTMLAttributes, useRef, useState, useEffect } from "react";
import { useMotionValue, useSpring, useTransform, motion } from "framer-motion";
import { getSvgPath } from "figma-squircle";
import { cn } from "../../../lib/utils";
import { useGeneratorStore } from "../../../stores/generatorStore";
import { useGithubStore } from "../../../stores/githubStore";

interface CardShellProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "minimal";
  loading?: boolean;
  borderRadius?: number;
  squircle?: number;
  padding?: number;
  cardTheme?: "dark" | "light";
}

const cardThemeVariables = {
  dark: {
    '--card': 'oklch(0.205 0 0)',
    '--card-foreground': 'oklch(0.985 0 0)',
    '--border': 'transparent', // Remove white outline in dark mode
    '--muted': 'oklch(0.269 0 0)',
    '--muted-foreground': 'oklch(0.708 0 0)',
    '--level-0': '#161616',
    '--level-1': '#0e4429',
    '--level-2': '#006d32',
    '--level-3': '#26a641',
    '--level-4': '#39d353',
    '--foreground': 'oklch(0.985 0 0)',
  },
  light: {
    '--card': 'oklch(1 0 0)',
    '--card-foreground': 'oklch(0.145 0 0)',
    '--border': 'rgba(0, 0, 0, 0.08)', // Proper outline in light mode
    '--muted': 'oklch(0.97 0 0)',
    '--muted-foreground': 'oklch(0.45 0 0)', // More visible in light mode
    '--level-0': '#ebedf0',
    '--level-1': '#9be9a8',
    '--level-2': '#40c463',
    '--level-3': '#30a14e',
    '--level-4': '#216e39',
    '--foreground': 'oklch(0.145 0 0)',
  }
};

export function CardShell({
  children,
  className,
  loading = false,
  style,
  borderRadius: propBorderRadius,
  squircle: propSquircle,
  padding: propPadding,
  cardTheme: propCardTheme,
  ...props
}: CardShellProps) {
  const storeSettings = useGeneratorStore();
  const { username } = useGithubStore();

  const borderRadius = propBorderRadius !== undefined ? propBorderRadius : storeSettings.borderRadius;
  const squircle = propSquircle !== undefined ? propSquircle : storeSettings.squircle;
  const padding = propPadding !== undefined ? propPadding : storeSettings.padding;
  const cardTheme = propCardTheme !== undefined ? propCardTheme : storeSettings.cardTheme;
  const { selectedCard } = storeSettings;

  const isStatic = propBorderRadius !== undefined || propSquircle !== undefined || propPadding !== undefined || propCardTheme !== undefined;
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [clipId] = useState(() => `squircle-clip-${Math.random().toString(36).substring(2, 9)}`);
  
  // Dimensions for squircle path calculation
  const [dims, setDims] = useState({ width: 448, height: 280 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setDims({ width, height });
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // 3D Tilt Motion Values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useTransform(mouseY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-4, 4]);

  const springConfig = { damping: 25, stiffness: 220, mass: 0.6 };
  const rotateXSpring = useSpring(rotateX, springConfig);
  const rotateYSpring = useSpring(rotateY, springConfig);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const x = event.clientX - rect.left - width / 2;
    const y = event.clientY - rect.top - height / 2;
    mouseX.set(x / width);
    mouseY.set(y / height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Bouncy Spring scale animation on state changes
  const bounceScale = useMotionValue(1);
  const bounceScaleSpring = useSpring(bounceScale, { stiffness: 450, damping: 14 });

  useEffect(() => {
    bounceScale.set(0.95);
    const timeout = setTimeout(() => {
      bounceScale.set(1);
    }, 40);
    return () => clearTimeout(timeout);
  }, [selectedCard, cardTheme, borderRadius, squircle, padding, username, bounceScale]);

  // Calculate squircle path
  const hasSquircle = squircle > 0;
  const smoothing = squircle / 100;
  
  const svgPath = getSvgPath({
    width: dims.width,
    height: dims.height,
    cornerRadius: borderRadius,
    cornerSmoothing: smoothing,
  });

  const innerStyle: React.CSSProperties = hasSquircle
    ? { clipPath: `url(#${clipId})` }
    : { borderRadius: `${borderRadius}px` };

  const themeVars = cardThemeVariables[cardTheme] || cardThemeVariables.dark;

  return (
    <div style={{ perspective: 1000 }} className="w-full flex justify-center">
      <motion.div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: rotateXSpring,
          rotateY: rotateYSpring,
          transformStyle: "preserve-3d",
          filter: "drop-shadow(0px 20px 32px rgba(0, 0, 0, 0.60))",
          scale: isStatic ? 1 : bounceScaleSpring,
          width: "100%",
          maxWidth: "448px",
        }}
        className="relative"
      >
        <div
          style={{
            padding: `${padding}px`,
            ...innerStyle,
            ...themeVars,
            ...style,
          }}
          className={cn(
            "w-full bg-card text-card-foreground transition-colors duration-250",
            cardTheme === "light" ? "border border-border" : "border-none",
            loading && "pointer-events-none",
            className
          )}
          {...props}
        >
          {children}
        </div>

        {hasSquircle && (
          <svg width="0" height="0" style={{ position: "absolute" }}>
            <defs>
              <clipPath id={clipId}>
                <path d={svgPath} />
              </clipPath>
            </defs>
          </svg>
        )}
      </motion.div>
    </div>
  );
}

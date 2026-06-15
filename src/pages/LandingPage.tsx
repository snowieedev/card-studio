import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "../components/ui/input";
import { useSeo } from "../hooks/useSeo";
import { useTheme } from "../app/providers/ThemeProvider";
import { useGithubStore } from "../stores/githubStore";
import { Slider } from "../components/ui/slider";

import { ProfileCard } from "../components/cards/ProfileCard";
import { ContributionCard } from "../components/cards/ContributionCard";
import { StreakCard } from "../components/cards/StreakCard";
import { TopRepositoryCard } from "../components/cards/TopRepositoryCard";

import {
  Sun, 
  Moon, 
  ArrowRight, 
  ExternalLink,
  Menu,
  X
} from "lucide-react";

// Deterministic contribution level generator for mock data
const generateMockWeeks = (seed: number) => {
  return Array.from({ length: 24 }, (_, w) => ({
    days: Array.from({ length: 7 }, (_, d) => {
      const val = (Math.sin(w * 0.4 + d * 0.7 + seed) + 1) / 2;
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      let count = 0;
      if (val > 0.82) { level = 4; count = 8 + Math.floor(val * 4); }
      else if (val > 0.68) { level = 3; count = 5 + Math.floor(val * 3); }
      else if (val > 0.52) { level = 2; count = 3 + Math.floor(val * 2); }
      else if (val > 0.32) { level = 1; count = 1 + Math.floor(val * 2); }
      return {
        date: `2026-01-01`,
        count,
        level,
      };
    })
  }));
};

const mockProfiles = {
  piyush: {
    id: 1,
    username: "snowieedev",
    displayName: "Piyush",
    avatar: "https://github.com/github.png",
    bio: "Crafting sleek user interfaces & developer tools. Open source enthusiast.",
    followers: 4120,
    following: 180,
    publicRepos: 89,
    location: "Delhi, India",
    company: "Card Studio",
    blog: "snowieedev.com",
    createdAt: "2020-01-01T00:00:00Z",
    profileUrl: "https://github.com/snowieedev"
  },
  sarah: {
    id: 2,
    username: "sarah_dev",
    displayName: "Sarah Jenkins",
    avatar: "https://github.com/github.png",
    bio: "Security engineer @cyber-net. Writing Rust and Go. Lover of cryptography.",
    followers: 1520,
    following: 98,
    publicRepos: 45,
    location: "London, UK",
    company: "@cyber-net",
    blog: "sarahj.io",
    createdAt: "2020-01-01T00:00:00Z",
    profileUrl: "https://github.com/sarah_dev"
  },
  alex: {
    id: 3,
    username: "alex_streaks",
    displayName: "Alex Rivera",
    avatar: "https://github.com/github.png",
    bio: "Full stack engineer. Building next-generation web apps. Next.js & TypeScript.",
    followers: 890,
    following: 240,
    publicRepos: 32,
    location: "Austin, TX",
    company: "SaaS Lab",
    blog: "alexrivera.dev",
    createdAt: "2020-01-01T00:00:00Z",
    profileUrl: "https://github.com/alex_streaks"
  },
  elena: {
    id: 4,
    username: "elena_r",
    displayName: "Elena Rostova",
    avatar: "https://github.com/github.png",
    bio: "Data scientist and ML engineer. Python, PyTorch, and cloud infrastructure.",
    followers: 3100,
    following: 50,
    publicRepos: 67,
    location: "Berlin, Germany",
    company: "NeuroTech",
    blog: "elena.ai",
    createdAt: "2020-01-01T00:00:00Z",
    profileUrl: "https://github.com/elena_r"
  }
};

const mockContributions = {
  piyush: {
    totalContributions: 2481,
    weeks: generateMockWeeks(10)
  },
  sarah: {
    totalContributions: 1024,
    weeks: generateMockWeeks(42)
  },
  alex: {
    totalContributions: 843,
    weeks: generateMockWeeks(88)
  }
};

const mockStreaks = {
  piyush: {
    currentStreak: 42,
    longestStreak: 124,
    totalContributions: 2481,
    streakStart: "2026-05-04",
    streakEnd: "2026-06-15"
  },
  sarah: {
    currentStreak: 18,
    longestStreak: 52,
    totalContributions: 1024,
    streakStart: "2026-05-28",
    streakEnd: "2026-06-15"
  }
};

const mockRepos = {
  piyush: {
    id: 1,
    name: "card-studio",
    description: "A premium, developer-focused SaaS product for generating high-fidelity shareable GitHub card visuals.",
    stars: 1240,
    forks: 104,
    language: "TypeScript",
    updatedAt: "2026-06-15T00:00:00Z",
    repoUrl: "https://github.com/snowieedev/card-studio",
    isFork: false
  },
  sarah: {
    id: 2,
    name: "rust-crypto",
    description: "Modern, secure cryptographic primitive implementations in pure Rust.",
    stars: 840,
    forks: 62,
    language: "Rust",
    updatedAt: "2026-06-15T00:00:00Z",
    repoUrl: "https://github.com/sarah/rust-crypto",
    isFork: false
  },
  alex: {
    id: 3,
    name: "next-saas-template",
    description: "A highly optimized, production-ready template for starting SaaS applications with Next.js and Tailwind.",
    stars: 2150,
    forks: 310,
    language: "TypeScript",
    updatedAt: "2026-06-15T00:00:00Z",
    repoUrl: "https://github.com/alex/next-saas-template",
    isFork: false
  }
};

// Dynamic generators for interactive section
const getDynamicProfile = (username: string) => {
  const name = username.trim() || "snowieedev";
  const formattedName = name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return {
    id: 1,
    username: name,
    displayName: formattedName,
    avatar: `https://github.com/${name}.png`,
    bio: `Passionate software engineer building beautiful tools, dashboards, and developer products.`,
    followers: 1420,
    following: 210,
    publicRepos: 54,
    location: "San Francisco, CA",
    company: "@studio-labs",
    blog: `${name}.dev`,
    createdAt: "2021-03-01T00:00:00Z",
    profileUrl: `https://github.com/${name}`
  };
};

const getDynamicContributions = (username: string) => {
  const seed = username.trim() ? username.trim().charCodeAt(0) : 12;
  return {
    totalContributions: 1450 + (seed * 5),
    weeks: generateMockWeeks(seed)
  };
};

const getDynamicStreak = (username: string) => {
  const seed = username.trim() ? username.trim().charCodeAt(0) : 12;
  return {
    currentStreak: 15 + (seed % 20),
    longestStreak: 55 + (seed % 40),
    totalContributions: 1620,
    streakStart: "2026-05-01",
    streakEnd: "2026-06-15"
  };
};

const getDynamicRepo = (username: string) => {
  const name = username.trim() || "snowieedev";
  const seed = name.charCodeAt(0);
  return {
    id: 1,
    name: `${name}-core`,
    description: `Core logic, styling tokens, and layout engine for ${name}'s flagship projects.`,
    stars: 480 + (seed * 3),
    forks: 52 + (seed % 15),
    language: seed % 2 === 0 ? "TypeScript" : "Go",
    updatedAt: "2026-06-15T00:00:00Z",
    repoUrl: `https://github.com/${name}/${name}-core`,
    isFork: false
  };
};

export function LandingPage() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  
  // Navbar scroll state
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // GitHub store values
  const { 
    fetchUserData, 
    profile: storeProfile, 
    repos: storeRepos, 
    contributions: storeContributions, 
    streak: storeStreak, 
    isLoadingProfile, 
    isLoadingRepos, 
    isLoadingContributions 
  } = useGithubStore();

  // Interactive generator preview state
  const [previewUser, setPreviewUser] = useState("snowieedev");
  const [searchUser, setSearchUser] = useState("snowieedev");
  const [previewTheme, setPreviewTheme] = useState<"dark" | "light">("dark");
  const [previewCard, setPreviewCard] = useState<"profile" | "contributions" | "streak" | "repository">("profile");

  // Local card configuration settings
  const [borderRadius, setBorderRadius] = useState(24);
  const [padding, setPadding] = useState(32);
  const [squircle, setSquircle] = useState(60);

  // Trigger search on mount and when searchUser changes
  useEffect(() => {
    if (searchUser.trim()) {
      fetchUserData(searchUser).catch(err => console.error(err));
    }
  }, [searchUser, fetchUserData]);

  // Active preview data resolution
  const getActiveProfile = () => {
    if (storeProfile && storeProfile.username.toLowerCase() === searchUser.toLowerCase()) {
      return storeProfile;
    }
    return getDynamicProfile(searchUser);
  };

  const getActiveContributions = () => {
    if (storeContributions && storeProfile && searchUser.toLowerCase() === storeProfile.username.toLowerCase()) {
      return storeContributions;
    }
    return getDynamicContributions(searchUser);
  };

  const getActiveStreak = () => {
    if (storeStreak && storeProfile && searchUser.toLowerCase() === storeProfile.username.toLowerCase()) {
      return storeStreak;
    }
    return getDynamicStreak(searchUser);
  };

  const getActiveRepo = () => {
    if (storeRepos.length > 0 && storeProfile && searchUser.toLowerCase() === storeProfile.username.toLowerCase()) {
      return storeRepos[0];
    }
    return getDynamicRepo(searchUser);
  };

  const isCurrentCardLoading = () => {
    if (previewCard === "profile") return isLoadingProfile;
    if (previewCard === "contributions") return isLoadingContributions;
    if (previewCard === "streak") return isLoadingProfile || isLoadingContributions;
    if (previewCard === "repository") return isLoadingRepos;
    return false;
  };

  // Dynamic SEO Configuration
  useSeo({
    title: "Generate Beautiful GitHub Cards — Card Studio",
    description: "Create premium, customizable, and high-fidelity cards representing your GitHub contribution history, repositories, and coder stats.",
    keywords: "github card, contribution card, developer profile, github streak, card-studio"
  });

  const isDark = theme === "dark";



  return (
    <div className="min-h-screen bg-[#FBFBFA] dark:bg-[#0B0B0A] text-foreground font-sans transition-colors duration-300 selection:bg-neutral-200 dark:selection:bg-neutral-800 antialiased overflow-x-hidden flex flex-col">
      {/* 1. Sticky Navigation */}
      <header className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled ? "bg-[#FBFBFA]/80 dark:bg-[#0B0B0A]/80 backdrop-blur-md border-b border-neutral-200/50 dark:border-neutral-800/30 py-3" : "bg-transparent border-b border-transparent py-5"}`}>
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-[6px] bg-neutral-900 dark:bg-neutral-100 flex items-center justify-center">
              <span className="text-[11px] font-bold text-neutral-100 dark:text-neutral-900 font-mono leading-none">G</span>
            </div>
            <span className="font-semibold tracking-tight text-neutral-800 dark:text-neutral-200 text-sm">GitHub Card Studio</span>
          </div>

          {/* Center Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-10 text-[14px] font-light text-neutral-500 dark:text-neutral-400">
            <a href="#selected-cards" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors duration-200">Gallery</a>
            <button onClick={() => navigate('/generator')} className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors duration-200 cursor-pointer">Generator</button>
            <a href="#interactive-preview" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors duration-200">Cards</a>
          </nav>

          {/* Right Action Row */}
          <div className="hidden md:flex items-center gap-3 lg:gap-5">
            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="p-2 rounded-full text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors duration-200 cursor-pointer"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* GitHub icon link */}
            <a 
              href="https://github.com/snowieedev/card-studio" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors duration-200 flex items-center justify-center"
              aria-label="GitHub Repository"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </a>

            <button
              onClick={() => navigate('/generator')}
              className="px-5 py-2 rounded-xl bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-[#F9F9F7] dark:text-[#191919] dark:hover:bg-[#F2F2EE] border border-neutral-900/10 dark:border-black/5 text-sm font-medium shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              Generate Card
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-3">
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="p-2 rounded-full text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors duration-200 cursor-pointer"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden bg-[#FBFBFA] dark:bg-[#0B0B0A] border-b border-neutral-200/50 dark:border-neutral-800/30"
            >
              <div className="px-6 py-4 flex flex-col gap-4">
                <a href="#selected-cards" onClick={() => setIsMobileMenuOpen(false)} className="text-neutral-600 dark:text-neutral-300 font-medium">Gallery</a>
                <button onClick={() => { navigate('/generator'); setIsMobileMenuOpen(false); }} className="text-left text-neutral-600 dark:text-neutral-300 font-medium">Generator</button>
                <a href="#interactive-preview" onClick={() => setIsMobileMenuOpen(false)} className="text-neutral-600 dark:text-neutral-300 font-medium">Cards</a>
                <div className="pt-4 border-t border-neutral-200/50 dark:border-neutral-800/30 flex flex-col gap-4">
                  <a href="https://github.com/snowieedev/card-studio" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-neutral-600 dark:text-neutral-300 font-medium">
                    GitHub Repository <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => { navigate('/generator'); setIsMobileMenuOpen(false); }}
                    className="w-full px-5 py-3 rounded-xl bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-[#F9F9F7] dark:text-[#191919] border border-neutral-900/10 font-medium shadow-sm"
                  >
                    Generate Card
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* 2. Hero Section */}
        <section className="relative pt-12 pb-12 md:pt-28 md:pb-16 max-w-[1400px] mx-auto w-full px-6 md:px-12 lg:px-24 flex flex-col items-center text-center">
          <div className="max-w-[800px] space-y-6">
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-serif text-neutral-900 dark:text-neutral-50 tracking-tight font-normal leading-[1.1] pb-2"
            >
              Generate beautiful <br />
              <span className="relative inline-block px-1">
                GitHub Cards
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 310 40"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="absolute left-0 -bottom-3 w-full h-[18px] md:h-[22px] text-[#E55050] pointer-events-none overflow-visible"
                  preserveAspectRatio="none"
                >
                  <motion.path
                    d="M17.0039 32.6826C32.2307 32.8412 47.4552 32.8277 62.676 32.8118C67.3044 32.807 96.546 33.0555 104.728 32.0775C113.615 31.0152 104.516 28.3028 102.022 27.2826C89.9573 22.3465 77.3751 19.0254 65.0451 15.0552C57.8987 12.7542 37.2813 8.49399 44.2314 6.10216C50.9667 3.78422 64.2873 5.81914 70.4249 5.96641C105.866 6.81677 141.306 7.58809 176.75 8.59886C217.874 9.77162 258.906 11.0553 300 14.4892"
                    stroke="currentColor"
                    strokeWidth={8}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: 1.4,
                      ease: [0.22, 1, 0.36, 1],
                      delay: 0.5
                    }}
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-neutral-500 dark:text-neutral-400 text-lg sm:text-xl font-light leading-relaxed max-w-2xl mx-auto"
            >
              Transform your GitHub profile, stats, and repositories into beautiful, <br />
              high-fidelity cards ready for your portfolio or README.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex justify-center items-center gap-6 pt-4"
            >
              <button 
                onClick={() => navigate('/generator')}
                className="px-6 py-3 text-sm font-medium rounded-xl bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-[#F9F9F7] dark:text-[#191919] dark:hover:bg-[#F2F2EE] border border-neutral-900/10 dark:border-black/5 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-sm flex items-center gap-2 cursor-pointer"
              >
                Generate Card <ArrowRight className="w-4 h-4" />
              </button>
              
              <a 
                href="#selected-cards"
                className="text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 font-medium text-sm transition-colors duration-200 relative group py-1"
              >
                View Gallery
                <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-neutral-900 dark:bg-neutral-100 transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            </motion.div>
          </div>
        </section>

        {/* 3. Hero Visual - Overlapping stacked composition */}
        <section className="w-full px-12 md:px-24 pb-20 flex flex-col items-center">
          {/* Desktop Visual: Floating layered stack */}
          <div className="hidden md:block relative w-full max-w-[1200px] h-[480px] -mt-4 mb-8 select-none border-b border-transparent">
            {/* Background elements */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(100,100,100,0.03),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.015),transparent_70%)] pointer-events-none" />
            
            {/* Card 1: Contribution Card (Left, z-10) */}
            <motion.div
              initial={{ opacity: 0, y: 120, rotate: -10 }}
              animate={{ opacity: 1, y: [90, 80, 90] }}
              transition={{ 
                opacity: { duration: 0.8, delay: 0.3 },
                y: {
                  duration: 5.5,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                  delay: 0.2
                }
              }}
              style={{ transformOrigin: "bottom center" }}
              className="absolute left-[2%] lg:left-[5%] z-10 w-[340px] lg:w-[448px]"
            >
              <ContributionCard 
                data={mockContributions.sarah} 
                cardTheme="light" 
                borderRadius={20} 
                squircle={80} 
                padding={20}
                className="shadow-[0_15px_35px_rgba(0,0,0,0.06)] dark:shadow-[0_15px_35px_rgba(0,0,0,0.5)] border border-neutral-200/50"
              />
            </motion.div>

            {/* Card 2: Profile Card (Middle Left, z-20) */}
            <motion.div
              initial={{ opacity: 0, y: 100, rotate: -4 }}
              animate={{ opacity: 1, y: [45, 35, 45] }}
              transition={{ 
                opacity: { duration: 0.8, delay: 0.35 },
                y: {
                  duration: 5,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                  delay: 0.4
                }
              }}
              style={{ transformOrigin: "bottom center" }}
              className="absolute left-[24%] lg:left-[27%] z-20 w-[340px] lg:w-[448px]"
            >
              <ProfileCard 
                profile={mockProfiles.piyush} 
                cardTheme="dark" 
                borderRadius={24} 
                squircle={60} 
                padding={24}
                className="shadow-[0_25px_60px_rgba(0,0,0,0.3)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.6)]"
              />
            </motion.div>

            {/* Card 3: Streak Card (Middle Right, z-30) */}
            <motion.div
              initial={{ opacity: 0, y: 90, rotate: 2 }}
              animate={{ opacity: 1, y: [35, 25, 35] }}
              transition={{ 
                opacity: { duration: 0.8, delay: 0.4 },
                y: {
                  duration: 4.8,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                  delay: 0.6
                }
              }}
              style={{ transformOrigin: "bottom center" }}
              className="absolute left-[47%] lg:left-[50%] z-30 w-[340px] lg:w-[448px]"
            >
              <StreakCard 
                data={mockStreaks.sarah} 
                cardTheme="dark" 
                borderRadius={20} 
                squircle={100} 
                padding={18}
                className="shadow-[0_18px_40px_rgba(0,0,0,0.25)] dark:shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
              />
            </motion.div>

            {/* Card 4: Top Repository Card (Right, z-40) */}
            <motion.div
              initial={{ opacity: 0, y: 110, rotate: 8 }}
              animate={{ opacity: 1, y: [65, 55, 65] }}
              transition={{ 
                opacity: { duration: 0.8, delay: 0.45 },
                y: {
                  duration: 5.2,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                  delay: 0.8
                }
              }}
              style={{ transformOrigin: "bottom center" }}
              className="absolute left-[70%] lg:left-[72%] z-40 w-[340px] lg:w-[448px]"
            >
              <TopRepositoryCard 
                repo={mockRepos.alex} 
                cardTheme="light" 
                borderRadius={18} 
                squircle={40} 
                padding={18}
                className="shadow-[0_12px_30px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.4)] border border-neutral-200/50"
              />
            </motion.div>
          </div>

          {/* Mobile Visual: A clean responsive vertical stack */}
          <div className="flex md:hidden flex-col gap-6 w-full max-w-sm mt-6">
            <ProfileCard profile={mockProfiles.piyush} cardTheme="dark" borderRadius={24} squircle={60} className="shadow-lg" />
            <ContributionCard data={mockContributions.sarah} cardTheme="light" borderRadius={24} squircle={60} className="shadow-md border border-neutral-200/50" />
            <StreakCard data={mockStreaks.sarah} cardTheme="dark" borderRadius={24} squircle={60} className="shadow-lg" />
            <TopRepositoryCard repo={mockRepos.alex} cardTheme="light" borderRadius={24} squircle={60} className="shadow-md border border-neutral-200/50" />
          </div>
        </section>

        {/* 4. Selected Cards Section */}
        <section id="selected-cards" className="py-24 border-t border-neutral-200/50 dark:border-neutral-800/30">
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-24">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase mb-12 md:mb-16">
              Selected Cards
            </p>

            <div className="space-y-36">
              {/* Profile Card Showcase */}
              <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
                <div className="w-full lg:w-[42%] text-left space-y-5">
                  <span className="text-sm font-mono text-neutral-400 dark:text-neutral-500">01 / Profile Card</span>
                  <h3 className="text-3xl sm:text-4xl font-serif text-neutral-900 dark:text-neutral-50 font-normal leading-tight">
                    Beautiful developer identity card.
                  </h3>
                  <p className="text-neutral-500 dark:text-neutral-400 text-base leading-relaxed font-light">
                    Highlight your location, bio, company, and primary developer statistics in a sleek, customizable layout. Give your audience an instant visual overview of your identity.
                  </p>
                </div>
                <div className="w-full lg:w-[50%] flex justify-center">
                  <div className="w-full max-w-[448px]">
                    <ProfileCard profile={mockProfiles.piyush} cardTheme="dark" borderRadius={24} squircle={70} padding={32} />
                  </div>
                </div>
              </div>

              {/* Contribution Card Showcase */}
              <div className="flex flex-col lg:flex-row-reverse items-center justify-between gap-12 lg:gap-20">
                <div className="w-full lg:w-[42%] text-left space-y-5">
                  <span className="text-sm font-mono text-neutral-400 dark:text-neutral-500">02 / Contribution Card</span>
                  <h3 className="text-3xl sm:text-4xl font-serif text-neutral-900 dark:text-neutral-50 font-normal leading-tight">
                    Visualize yearly contribution activity.
                  </h3>
                  <p className="text-neutral-500 dark:text-neutral-400 text-base leading-relaxed font-light">
                    Display your commit history graph styled with rounded cubic points, harmonized colors, and a clean summary showing your total contribution count, most active day, and highest daily count.
                  </p>
                </div>
                <div className="w-full lg:w-[50%] flex justify-center">
                  <div className="w-full max-w-[448px]">
                    <ContributionCard data={mockContributions.piyush} cardTheme="light" borderRadius={24} squircle={70} padding={32} className="border border-neutral-200/50 shadow-md" />
                  </div>
                </div>
              </div>

              {/* Streak Card Showcase */}
              <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
                <div className="w-full lg:w-[42%] text-left space-y-5">
                  <span className="text-sm font-mono text-neutral-400 dark:text-neutral-500">03 / Streak Card</span>
                  <h3 className="text-3xl sm:text-4xl font-serif text-neutral-900 dark:text-neutral-50 font-normal leading-tight">
                    Highlight coding consistency.
                  </h3>
                  <p className="text-neutral-500 dark:text-neutral-400 text-base leading-relaxed font-light">
                    Keep tabs on your coding schedule. The streak card highlights your current streak, longest streak, and displays a clean activity timeline with a dedicated flame badge.
                  </p>
                </div>
                <div className="w-full lg:w-[50%] flex justify-center">
                  <div className="w-full max-w-[448px]">
                    <StreakCard data={mockStreaks.piyush} cardTheme="dark" borderRadius={24} squircle={70} padding={32} />
                  </div>
                </div>
              </div>

              {/* Top Repository Card Showcase */}
              <div className="flex flex-col lg:flex-row-reverse items-center justify-between gap-12 lg:gap-20">
                <div className="w-full lg:w-[42%] text-left space-y-5">
                  <span className="text-sm font-mono text-neutral-400 dark:text-neutral-500">04 / Repository Card</span>
                  <h3 className="text-3xl sm:text-4xl font-serif text-neutral-900 dark:text-neutral-50 font-normal leading-tight">
                    Showcase your best project.
                  </h3>
                  <p className="text-neutral-500 dark:text-neutral-400 text-base leading-relaxed font-light">
                    Give visibility to your flagship open-source project. This card renders the language badge, description, and key repository engagement stats like stars and forks.
                  </p>
                </div>
                <div className="w-full lg:w-[50%] flex justify-center">
                  <div className="w-full max-w-[448px]">
                    <TopRepositoryCard repo={mockRepos.piyush} cardTheme="light" borderRadius={24} squircle={70} padding={32} className="border border-neutral-200/50 shadow-md" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Card Generator Interactive Preview Section */}
        <section id="interactive-preview" className="py-24 border-t border-neutral-200/50 dark:border-neutral-800/30 bg-neutral-50/20 dark:bg-neutral-950/5">
          <div className="max-w-[1100px] mx-auto px-6 md:px-12 lg:px-24 text-center">
            {/* Clean Section Heading */}
            <h2 className="text-3xl md:text-5xl font-serif text-neutral-900 dark:text-neutral-50 font-normal tracking-tight mb-16">
              Interactive Studio Preview
            </h2>

            {/* Premium Container */}
            <div className="bg-white dark:bg-[#0E0E0D] border border-neutral-200/60 dark:border-neutral-800/40 rounded-3xl overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.03)] dark:shadow-[0_12px_50px_rgba(0,0,0,0.5)] p-4 md:p-8 flex flex-col gap-8">
              
              {/* Premium Top Navigation Tabs */}
              <div className="flex justify-center border-b border-neutral-200/50 dark:border-neutral-800/30 pb-3 gap-1.5 overflow-x-auto">
                {([
                  { id: "profile", label: "Profile" },
                  { id: "contributions", label: "Contribution" },
                  { id: "streak", label: "Streak" },
                  { id: "repository", label: "Top Repository" }
                ] as const).map((tab) => {
                  const isActive = previewCard === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setPreviewCard(tab.id)}
                      className={`relative px-4 py-2 rounded-full text-xs md:text-sm font-medium transition-colors duration-250 cursor-pointer ${
                        isActive ? "text-neutral-900 dark:text-neutral-50" : "text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="active-preview-tab"
                          className="absolute inset-0 bg-neutral-100 dark:bg-neutral-900 rounded-full -z-10 border border-neutral-200/30 dark:border-neutral-800/20"
                          transition={{ type: "spring", stiffness: 350, damping: 28 }}
                        />
                      )}
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Main Layout Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                
                {/* Left Side: Card Customization Area */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6 text-left border-r-0 lg:border-r border-neutral-200/50 dark:border-neutral-800/20 pr-0 lg:pr-8">
                  <div className="space-y-6">
                    {/* 1. Username Input */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">GitHub Username</label>
                      <div className="flex gap-2">
                        <Input 
                          value={previewUser} 
                          onChange={(e) => setPreviewUser(e.target.value)} 
                          onKeyDown={(e) => {
                            if (e.key === "Enter") setSearchUser(previewUser);
                          }}
                          placeholder="Enter username..."
                          maxLength={25}
                          className="bg-neutral-50/50 dark:bg-neutral-950/40 border border-neutral-200 dark:border-neutral-850 focus-visible:ring-1 focus-visible:ring-neutral-400 text-sm h-10 px-3"
                        />
                        <button
                          onClick={() => setSearchUser(previewUser)}
                          className="px-4 py-2 text-xs font-medium rounded-lg bg-neutral-900 dark:bg-neutral-100 text-neutral-50 dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer shrink-0"
                        >
                          Generate
                        </button>
                      </div>
                    </div>

                    {/* 2. Theme Selector */}
                    <div className="space-y-2.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">Card Theme</label>
                      <div className="grid grid-cols-2 gap-2 bg-neutral-50 dark:bg-neutral-950/60 p-1 rounded-xl border border-neutral-200/50 dark:border-neutral-850/40">
                        <button
                          onClick={() => setPreviewTheme("dark")}
                          className={`py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                            previewTheme === "dark" 
                              ? "bg-white dark:bg-neutral-850 shadow-sm text-neutral-950 dark:text-neutral-50 border border-neutral-200/30 dark:border-neutral-800/40" 
                              : "text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
                          }`}
                        >
                          Dark
                        </button>
                        <button
                          onClick={() => setPreviewTheme("light")}
                          className={`py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                            previewTheme === "light" 
                              ? "bg-white dark:bg-neutral-850 shadow-sm text-neutral-950 dark:text-neutral-50 border border-neutral-200/30 dark:border-neutral-800/40" 
                              : "text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
                          }`}
                        >
                          Light
                        </button>
                      </div>
                    </div>

                    {/* 3. Card settings (Sliders) */}
                    <div className="space-y-5 pt-2">
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                          <span>Border Radius</span>
                          <span className="font-mono">{borderRadius}px</span>
                        </div>
                        <Slider 
                          value={[borderRadius]} 
                          onValueChange={(val) => setBorderRadius(val[0])} 
                          min={0} 
                          max={40} 
                          step={1}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                          <span>Padding</span>
                          <span className="font-mono">{padding}px</span>
                        </div>
                        <Slider 
                          value={[padding]} 
                          onValueChange={(val) => setPadding(val[0])} 
                          min={16} 
                          max={48} 
                          step={2}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                          <span>Squircle Shape</span>
                          <span className="font-mono">{squircle}%</span>
                        </div>
                        <Slider 
                          value={[squircle]} 
                          onValueChange={(val) => setSquircle(val[0])} 
                          min={0} 
                          max={100} 
                          step={5}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Generate Button linking to page */}
                  <button
                    onClick={() => {
                      // Save username to the store before going to editor
                      useGithubStore.getState().fetchUserData(searchUser).catch(() => {});
                      navigate('/generator');
                    }}
                    className="w-full py-3 mt-4 text-sm font-medium rounded-xl bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-[#F9F9F7] dark:text-[#191919] dark:hover:bg-[#F2F2EE] border border-neutral-900/10 dark:border-black/5 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    Open in Studio <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Right Side: Live Card Preview */}
                <div className="lg:col-span-7 flex items-center justify-center min-h-[380px] bg-neutral-50/50 dark:bg-neutral-950/40 rounded-2xl border border-neutral-200/40 dark:border-neutral-850/30 p-4 md:p-8 relative overflow-hidden select-none">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${previewCard}-${previewTheme}-${searchUser}-${borderRadius}-${padding}-${squircle}`}
                      initial={{ opacity: 0, scale: 0.98, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -6 }}
                      transition={{ duration: 0.22 }}
                      className="w-full max-w-[420px]"
                    >
                      {previewCard === "profile" && (
                        <ProfileCard 
                          profile={getActiveProfile()} 
                          loading={isCurrentCardLoading()}
                          cardTheme={previewTheme} 
                          borderRadius={borderRadius} 
                          squircle={squircle} 
                          padding={padding} 
                        />
                      )}
                      {previewCard === "contributions" && (
                        <ContributionCard 
                          data={getActiveContributions()} 
                          loading={isCurrentCardLoading()}
                          cardTheme={previewTheme} 
                          borderRadius={borderRadius} 
                          squircle={squircle} 
                          padding={padding} 
                        />
                      )}
                      {previewCard === "streak" && (
                        <StreakCard 
                          data={getActiveStreak()} 
                          loading={isCurrentCardLoading()}
                          cardTheme={previewTheme} 
                          borderRadius={borderRadius} 
                          squircle={squircle} 
                          padding={padding} 
                        />
                      )}
                      {previewCard === "repository" && (
                        <TopRepositoryCard 
                          repo={getActiveRepo()} 
                          loading={isCurrentCardLoading()}
                          cardTheme={previewTheme} 
                          borderRadius={borderRadius} 
                          squircle={squircle} 
                          padding={padding} 
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* 6. Why GitHub Card Studio Section */}
        <section className="py-24 border-t border-neutral-200/50 dark:border-neutral-800/30">
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-24">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-24 gap-y-12 md:gap-y-16 text-left">
              <div className="space-y-3">
                <h4 className="text-xl font-medium text-neutral-950 dark:text-neutral-50">Beautiful by default.</h4>
                <p className="text-neutral-500 dark:text-neutral-400 font-light leading-relaxed">
                  Every margin, padding, typography weight, and color scheme has been selected with extreme care. You don't need design skills to build beautiful visual cards.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-xl font-medium text-neutral-950 dark:text-neutral-50">Designed for portfolios.</h4>
                <p className="text-neutral-500 dark:text-neutral-400 font-light leading-relaxed">
                  Perfect for dropping directly into personal websites, portfolio headers, resume sites, or your GitHub README. Complete styling control allows perfect design matches.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-xl font-medium text-neutral-950 dark:text-neutral-50">Isolated theme controls.</h4>
                <p className="text-neutral-500 dark:text-neutral-400 font-light leading-relaxed">
                  Choose a rich dark styling card for dark mode sites, or clean warm light cards for light mode websites, independent of the host page's active color scheme.
                </p>
              </div>
              <div className="space-y-3">
                <h4 className="text-xl font-medium text-neutral-950 dark:text-neutral-50">Export ready in seconds.</h4>
                <p className="text-neutral-500 dark:text-neutral-400 font-light leading-relaxed">
                  Get production-ready outputs instantly. Save cards as scalable vector SVGs or high-definition PNGs for immediate sharing and offline publications.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Gallery / Design Showcase Section */}
        <section id="selected-cards" className="py-24 border-t border-neutral-200/50 dark:border-neutral-800/30">
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-24">
            <div className="text-left space-y-4 mb-16 md:mb-20">
              <span className="text-xs font-semibold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase">Design Gallery</span>
              <h2 className="text-3xl md:text-5xl font-serif text-neutral-900 dark:text-neutral-50 font-normal tracking-tight">
                Inspirational configurations.
              </h2>
              <p className="text-neutral-500 dark:text-neutral-400 text-base max-w-lg font-light leading-relaxed">
                Take a look at different layouts, theme styling, and border radii settings showing diverse developer identities.
              </p>
            </div>

            {/* Masonry Columns Layout */}
            <div className="columns-1 md:columns-2 lg:columns-3 gap-10 space-y-10 select-none">
              {/* Card 1: Piyush Profile Dark */}
              <div className="break-inside-avoid transform hover:scale-[1.015] transition-all duration-300 shadow-sm hover:shadow-md rounded-3xl">
                <ProfileCard profile={mockProfiles.piyush} cardTheme="dark" borderRadius={24} squircle={60} />
              </div>
              
              {/* Card 2: Sarah Contributions Light */}
              <div className="break-inside-avoid transform hover:scale-[1.015] transition-all duration-300 shadow-sm hover:shadow-md rounded-3xl">
                <ContributionCard data={mockContributions.sarah} cardTheme="light" borderRadius={24} squircle={80} className="border border-neutral-200/50 shadow-md" />
              </div>

              {/* Card 3: Alex Streak Dark */}
              <div className="break-inside-avoid transform hover:scale-[1.015] transition-all duration-300 shadow-sm hover:shadow-md rounded-3xl">
                <StreakCard data={mockStreaks.sarah} cardTheme="dark" borderRadius={12} squircle={0} />
              </div>

              {/* Card 4: Elena Repository Light */}
              <div className="break-inside-avoid transform hover:scale-[1.015] transition-all duration-300 shadow-sm hover:shadow-md rounded-3xl">
                <TopRepositoryCard repo={mockRepos.sarah} cardTheme="light" borderRadius={20} squircle={50} className="border border-neutral-200/50 shadow-md" />
              </div>

              {/* Card 5: Sarah Profile Light */}
              <div className="break-inside-avoid transform hover:scale-[1.015] transition-all duration-300 shadow-sm hover:shadow-md rounded-3xl">
                <ProfileCard profile={mockProfiles.sarah} cardTheme="light" borderRadius={28} squircle={70} className="border border-neutral-200/50 shadow-md" />
              </div>

              {/* Card 6: Alex Repository Dark */}
              <div className="break-inside-avoid transform hover:scale-[1.015] transition-all duration-300 shadow-sm hover:shadow-md rounded-3xl">
                <TopRepositoryCard repo={mockRepos.alex} cardTheme="dark" borderRadius={24} squircle={90} />
              </div>
            </div>
          </div>
        </section>

        {/* 8. Workflow Section */}
        <section className="py-24 border-t border-neutral-200/50 dark:border-neutral-800/30">
          <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-24">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 dark:text-neutral-500 uppercase mb-12 md:mb-16">
              Three Steps
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 text-left">
              <div className="space-y-4">
                <div className="text-6xl font-serif text-neutral-200 dark:text-neutral-800/80 leading-none">01</div>
                <h4 className="text-xl font-medium text-neutral-900 dark:text-neutral-50">Enter a username.</h4>
                <p className="text-neutral-500 dark:text-neutral-400 font-light leading-relaxed text-sm">
                  Simply write down any public GitHub username. No auth flows or keys are needed—we read from public endpoints only.
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-6xl font-serif text-neutral-200 dark:text-neutral-800/80 leading-none">02</div>
                <h4 className="text-xl font-medium text-neutral-900 dark:text-neutral-50">Customize settings.</h4>
                <p className="text-neutral-500 dark:text-neutral-400 font-light leading-relaxed text-sm">
                  Modify the borders, padding parameters, light/dark styling, and layout options. Make it look perfectly styled for your site.
                </p>
              </div>
              <div className="space-y-4">
                <div className="text-6xl font-serif text-neutral-200 dark:text-neutral-800/80 leading-none">03</div>
                <h4 className="text-xl font-medium text-neutral-900 dark:text-neutral-50">Export and share.</h4>
                <p className="text-neutral-500 dark:text-neutral-400 font-light leading-relaxed text-sm">
                  Download crisp PNG or vector SVG files instantly, or copy the direct markup code. Share it anywhere you write code.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Final CTA Section */}
        <section className="py-24 md:py-36 border-t border-neutral-200/50 dark:border-neutral-800/30 text-center bg-neutral-50/20 dark:bg-neutral-950/5">
          <div className="max-w-[800px] mx-auto px-6 md:px-12 lg:px-24 space-y-6 md:space-y-8">
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif text-neutral-900 dark:text-neutral-50 tracking-tight font-normal leading-tight">
              Create your GitHub card.
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 text-lg md:text-xl font-light max-w-md mx-auto leading-relaxed">
              Generate beautiful, customizable GitHub profile visualizations in seconds.
            </p>
            <div className="pt-4">
              <button 
                onClick={() => navigate('/generator')}
                className="px-8 py-4 text-base font-medium rounded-xl bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-[#F9F9F7] dark:text-[#191919] dark:hover:bg-[#F2F2EE] border border-neutral-900/10 dark:border-black/5 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 mx-auto cursor-pointer"
              >
                Generate Card <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Footer */}
      <footer className="py-12 md:py-16 border-t border-neutral-200/50 dark:border-neutral-800/30 bg-[#FBFBFA] dark:bg-[#0B0B0A] text-neutral-400 dark:text-neutral-500 text-sm">
        <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-20 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8">
          <div className="flex items-center gap-2">
            <div className="w-4.5 h-4.5 rounded-[5px] bg-neutral-400 dark:bg-neutral-600 flex items-center justify-center">
              <span className="text-[10px] font-bold text-background font-mono leading-none">G</span>
            </div>
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">GitHub Card Studio</span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 md:gap-8">
            <a href="#selected-cards" className="hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors">Gallery</a>
            <button onClick={() => navigate('/generator')} className="hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors cursor-pointer">Generator</button>
            <a 
              href="https://github.com/snowieedev/card-studio" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors flex items-center gap-1.5"
            >
              GitHub <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          
          <div className="text-xs text-center md:text-left">
            © {new Date().getFullYear()} GitHub Card Studio. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

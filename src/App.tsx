import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "./app/providers/ThemeProvider";
import { router } from "./app/router";
import { Toaster } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";

function App() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "GitHub Card Studio",
      "url": "https://github-card-studio.vercel.app",
      "logo": "https://github-card-studio.vercel.app/favicon.svg",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "GitHub Card Studio",
      "url": "https://github-card-studio.vercel.app",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://github-card-studio.vercel.app/generator?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
  ];

  return (
    <ThemeProvider defaultTheme="dark" storageKey="github-card-studio-theme">
      <TooltipProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <RouterProvider router={router} />
        <Toaster />
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;

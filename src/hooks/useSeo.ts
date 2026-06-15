import { useEffect } from "react";

interface SeoProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogType?: string;
  ogImage?: string;
  username?: string;
}

export function useSeo({
  title,
  description = "A custom generator for beautiful, dynamic, and highly customizable GitHub profile cards.",
  keywords = "github, card, studio, developer tools, github cards, profile card, contributions, streak, top repositories",
  ogType = "website",
  ogImage,
  username,
}: SeoProps = {}) {
  useEffect(() => {
    // Dynamic Title
    let finalTitle = "GitHub Card Studio";
    if (title) {
      finalTitle = `${title} | GitHub Card Studio`;
    } else if (username) {
      finalTitle = `GitHub Card for ${username} | GitHub Card Studio`;
    }
    document.title = finalTitle;

    // Update Meta Description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", description);

    // Update Meta Keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement("meta");
      metaKeywords.setAttribute("name", "keywords");
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute("content", keywords);

    // Update OpenGraph
    const ogProperties = {
      "og:title": finalTitle,
      "og:description": description,
      "og:type": ogType,
      "og:image": ogImage || `${window.location.origin}/favicon.svg`,
      "og:url": window.location.href,
    };

    Object.entries(ogProperties).forEach(([prop, val]) => {
      let meta = document.querySelector(`meta[property="${prop}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("property", prop);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", val);
    });

    // Update Twitter Cards
    const twitterProperties = {
      "twitter:card": "summary_large_image",
      "twitter:title": finalTitle,
      "twitter:description": description,
      "twitter:image": ogImage || `${window.location.origin}/favicon.svg`,
    };

    Object.entries(twitterProperties).forEach(([name, val]) => {
      let meta = document.querySelector(`meta[name="${name}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", name);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", val);
    });
  }, [title, description, keywords, ogType, ogImage, username]);
}

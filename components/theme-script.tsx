"use client";

// Applies the visitor's saved theme (from the toggle) to <html> while the
// browser parses <head>, before anything is painted, so a dark-mode visitor
// never sees a flash of light mode. With nothing saved, no attribute is set
// and the CSS follows the OS setting (see globals.css).
//
// Per Next's "Preventing flash before hydration" guide: a Client Component
// rendering type="text/plain" on the client keeps React from warning about
// the <script>; suppressHydrationWarning covers the type mismatch.

export const THEME_STORAGE_KEY = "theme";

const script = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()`;

export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}

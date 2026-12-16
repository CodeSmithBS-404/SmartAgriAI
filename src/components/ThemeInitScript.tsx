"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";

const THEME_INIT_INLINE = `(function(){try{var k="smartagri_theme";var s=localStorage.getItem(k);var m=document.cookie.match(/(?:^|;\\s*)smartagri_theme=(dark|light)/);var resolved=s==="dark"||s==="light"?s:(m?m[1]:"light");document.documentElement.classList.toggle("dark",resolved==="dark");if(!m||m[1]!==resolved){document.cookie=k+"="+resolved+"; path=/; max-age=31536000; samesite=lax";}}catch(e){}})();`;

export function ThemeInitScript() {
  const insertedRef = useRef(false);

  useServerInsertedHTML(() => {
    if (insertedRef.current) return null;
    insertedRef.current = true;
    return (
      <script
        id="theme-init"
        dangerouslySetInnerHTML={{ __html: THEME_INIT_INLINE }}
      />
    );
  });

  return null;
}

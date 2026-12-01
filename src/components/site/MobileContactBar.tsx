"use client";

import { useEffect, useRef } from "react";

export type MobileContactBarProps = {
  label: string;
  callback: { href: string; label: string };
  line: { href: string; label: string; newTabLabel: string };
  call: { href: string; label: string };
};

/**
 * On a phone, the three ways to ask for a line stay within a thumb's reach
 * once the visitor has scrolled past the page's opening: leave a number (the
 * form, on this page where it has one), LINE, and the phone. It is in the
 * page's HTML, off screen; the few lines here only watch a mark over the first
 * screen (no scroll handler) and show the bar when that mark has left. Without
 * scripts it stays away and the page's own contact band does the job.
 */
export function MobileContactBar({ label, callback, line, call }: MobileContactBarProps) {
  const mark = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mark.current || !bar.current || typeof IntersectionObserver !== "function") return;
    const element = bar.current;
    const observer = new IntersectionObserver(([entry]) => element.toggleAttribute("data-shown", !entry.isIntersecting));
    observer.observe(mark.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={mark} className="tm-contact-bar-mark" aria-hidden="true" />
      <nav ref={bar} className="tm-contact-bar" aria-label={label} data-contact-bar="">
        <a href={callback.href} data-cta="bar-callback" className="tm-contact-bar-main">
          {callback.label}
        </a>
        <a href={line.href} data-cta="bar-line" target="_blank" rel="noopener noreferrer" className="tm-contact-bar-other">
          {line.label}
          <span className="sr-only"> ({line.newTabLabel})</span>
        </a>
        <a href={call.href} data-cta="bar-call" className="tm-contact-bar-other tm-contact-bar-icon" aria-label={call.label}>
          <svg viewBox="0 0 24 24" width="1.25em" height="1.25em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6.6 3.5h2.7l1.3 4-1.9 1.4a12.5 12.5 0 0 0 6.4 6.4l1.4-1.9 4 1.3v2.7a2.1 2.1 0 0 1-2.3 2.1A17.4 17.4 0 0 1 4.5 5.8a2.1 2.1 0 0 1 2.1-2.3Z" />
          </svg>
        </a>
      </nav>
    </>
  );
}

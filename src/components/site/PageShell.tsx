import type { ReactNode } from "react";

import { formatPhone, resolveLink, telHref } from "@/lib/content/render";
import { localizePath } from "@/lib/i18n/locales";

import { ContactBand } from "./ContactBand";
import type { RenderContext } from "./context";
import { MobileContactBar } from "./MobileContactBar";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

type PageShellProps = {
  ctx: RenderContext;
  /** Unprefixed path of the page, used for the current menu item and the language switch. */
  path: string;
  children: ReactNode;
  /** The contact page already is the contact band. */
  contactBand?: boolean;
  /** The page starts under the floating navigation (the home page's hero fills the screen). */
  flush?: boolean;
};

/** Navigation, main landmark, closing contact band and footer shared by every public page. */
export function PageShell({ ctx, path, children, contactBand = true, flush = false }: PageShellProps) {
  const { site } = ctx;
  const phone = site.contact.phones[0];
  // The pages that carry the call-back form themselves (CallbackSection); from the others the bar goes to the contact page's.
  const formHere = path === "/service" || (ctx.leads !== "off" && (path === "/" || path === "/broadband"));
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-tm-ink focus:px-4 focus:py-3 focus:text-tm-on-ink"
      >
        {ctx.t(ctx.site.ui.skipToContent)}
      </a>
      <SiteHeader ctx={ctx} path={path} />
      <main id="main" tabIndex={-1} className={`focus-visible:outline-none ${flush ? "" : "tm-main-offset"}`.trim()}>
        {children}
      </main>
      {contactBand ? <ContactBand ctx={ctx} /> : null}
      <SiteFooter ctx={ctx} path={path} />
      {/* Not in the editor's preview: it would lie over the fields being edited. */}
      {ctx.edit ? null : (
        <MobileContactBar
          label={ctx.t(site.ui.footerContact)}
          callback={{ href: formHere ? "#callback" : `${localizePath("/service", ctx.locale)}#callback`, label: ctx.t(site.ui.requestCallback) }}
          line={{
            href: resolveLink({ kind: "contact", channel: "line-service" }, ctx.locale, site).href,
            label: ctx.t(site.ui.chatOnLine),
            newTabLabel: ctx.t(site.ui.opensInNewTab),
          }}
          call={{ href: telHref(phone.number), label: `${ctx.t(site.ui.call)} ${formatPhone(phone.number)}` }}
        />
      )}
    </>
  );
}

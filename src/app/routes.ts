// src/app/routes.ts
import { langFromPath, preferredLang, type Lang } from "../i18n";
import { initDeferredMedia } from "../ui/deferredMedia";
import { applySeoHead } from "./seoHead";

export type RouterInit = {
  routeRoot: HTMLDivElement;
  getLang: () => Lang;
  setLangFromRouter: (lang: Lang) => void;
  t: (en: string, ru: string, ua: string) => string;
  escapeHtml: (s: string) => string;
  pages: {
    privacy: (lang: Lang) => string;
    terms: (lang: Lang) => string;
    gdpr: (lang: Lang) => string;
    guide: (lang: Lang) => string;
    cookies: (lang: Lang) => string;
    icons: (lang: Lang) => string;
  };
  renderToolPage: () => void;
};

type ParsedPath = { lang: Lang; route: string };

function parsePathname(pathname: string, fallbackLang: Lang): ParsedPath {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const parts = clean.split("/").filter(Boolean); // no empty
  const first = langFromPath(clean);
  if (first) {
    const rest = "/" + parts.slice(1).join("/");
    return { lang: first, route: rest === "/" ? "/" : rest };
  }
  return { lang: fallbackLang, route: clean };
}

export function buildPath(lang: Lang, route: string) {
  const r = route.startsWith("/") ? route : "/" + route;
  if (r === "/") return `/${lang}/`;
  return `/${lang}${r}`;
}

export function initRoutes(cfg: RouterInit) {

  function renderDocPage(title: string, html: string, lang: Lang) {
    cfg.routeRoot.innerHTML = `
      <section class="page">
        <div class="page-head">
          <h2>${cfg.escapeHtml(title)}</h2>
          <div class="page-actions">
            <a class="btn back-link" href="${buildPath(lang, "/")}">← ${cfg.escapeHtml(cfg.t("Back","Назад","Назад"))}</a>
          </div>
        </div>

        <article class="md">${html}</article>
      </section>
    `;
    initDeferredMedia(cfg.routeRoot);
  }

  function ensureLangInUrl(parsed: ParsedPath) {
    // If URL doesn't have locale prefix, normalize it to /{lang}/...
    const hasPrefix = langFromPath(window.location.pathname);
    if (!hasPrefix) {
      const target = buildPath(parsed.lang, parsed.route);
      window.history.replaceState({}, "", target + window.location.search + window.location.hash);
    }
  }

  function renderRoute() {
    window.scrollTo(0, 0);

    const fallback = preferredLang();
    const parsed = parsePathname(window.location.pathname, fallback);

    // Keep i18n state aligned with URL locale (without re-pushing history).
    if (parsed.lang !== cfg.getLang()) {
      cfg.setLangFromRouter(parsed.lang);
      return;
    }

    ensureLangInUrl(parsed);

    const lang = parsed.lang;
    let route = parsed.route || "/";

    // Client-side safety redirects for legacy thin pages.
    // Server-side 301 is handled via public/_redirects, but keep this to avoid duplicates in dev/preview.
    const legacyTo: Record<string, string> = {
      "/how-to-use": "/guide",
      "/faq": "/guide",
      "/about": "/guide",
      "/lineage-2-crest-maker": "/guide",
      "/create-lineage-2-clan-crest": "/guide",
      "/l2-crest-16x12-bmp-requirements": "/guide",
      "/l2-alliance-crest-24x12-bmp": "/guide",
    };
    const mapped = legacyTo[route];
    if (mapped) {
      const target = buildPath(lang, mapped);
      window.history.replaceState({}, "", target + window.location.search + window.location.hash);
      route = mapped;
    }

    // Update <title>, meta, canonical and hreflang for current route.
    applySeoHead(lang, route);

    // Static docs pages
    if (route === "/privacy") {
      return renderDocPage(
        cfg.t("Privacy Policy", "Политика конфиденциальности", "Політика конфіденційності"),
        cfg.pages.privacy(lang),
        lang
      );
    }
    if (route === "/terms") {
      return renderDocPage(
        cfg.t("Terms of Service", "Пользовательское соглашение", "Умови користування"),
        cfg.pages.terms(lang),
        lang
      );
    }
    if (route === "/gdpr") {
      return renderDocPage(cfg.t("GDPR", "GDPR", "GDPR"), cfg.pages.gdpr(lang), lang);
    }
    if (route === "/cookies") {
      return renderDocPage(
        cfg.t("Cookies", "Cookies", "Cookies"),
        cfg.pages.cookies(lang),
        lang
      );
    }
    if (route === "/icons") {
      return renderDocPage(
        cfg.t("Gallery", "Галерея", "Галерея"),
        cfg.pages.icons(lang),
        lang
      );
    }
    if (route === "/guide") {
      return renderDocPage(
        cfg.t("How to use", "Как пользоваться", "Як користуватися"),
        cfg.pages.guide(lang),
        lang
      );
    }

    // Default: tool page
    return cfg.renderToolPage();
  }

  function setLangInUrl(nextLang: Lang) {
    const parsed = parsePathname(window.location.pathname, cfg.getLang());
    const next = buildPath(nextLang, parsed.route);
    window.history.replaceState({}, "", next + window.location.search + window.location.hash);
  }

  return { renderRoute, setLangInUrl };
}

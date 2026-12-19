"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Gem,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import Container from "@/components/ui/Container";
import HeaderSearch from "@/components/search/HeaderSearch";
import { useCart } from "@/context/CartContext";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";

const EVENTS_MENU_ID = "__events__";

export default function HeaderClient({ categories = [] }) {
  const pathname = usePathname();
  const isHomePage = pathname === ROUTES.HOME;
  const { totalItems, openCart } = useCart();

  const [openCategoryId, setOpenCategoryId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileEventsOpen, setMobileEventsOpen] = useState(false);
  const [headerSearchOpen, setHeaderSearchOpen] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [expandedMobileCatId, setExpandedMobileCatId] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setHasMounted(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const badgeCount = hasMounted ? totalItems : 0;

  const closeMenuButtonRef = useRef(null);
  const openMenuButtonRef = useRef(null);
  const navRef = useRef(null);

  // Escape key and body scroll lock for mobile drawer
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpenCategoryId(null);
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          openMenuButtonRef.current?.focus();
        }
      }
    }

    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      closeMenuButtonRef.current?.focus();
    } else {
      document.body.style.overflow = "";
    }

    function handlePointerDown(event) {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenCategoryId(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
      {/* Primary Top Utility Row (GIVA-inspired clean 3-zone header) */}
      <Container>
        <div className="flex h-14 items-center justify-between gap-3 lg:h-[4.25rem] lg:gap-4">
          {/* Left: Animated 3-bar hamburger + Brand Mark */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              ref={openMenuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={
                mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-bg-secondary lg:hidden"
            >
              <span className="relative flex h-4 w-5 flex-col items-center justify-between">
                <span
                  className={`block h-[1.5px] w-5 origin-center bg-ink transition-all duration-300 ease-in-out ${
                    mobileMenuOpen ? "translate-y-[7px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-5 bg-ink transition-all duration-200 ease-in-out ${
                    mobileMenuOpen ? "scale-x-0 opacity-0" : "opacity-100"
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-5 origin-center bg-ink transition-all duration-300 ease-in-out ${
                    mobileMenuOpen ? "-translate-y-[7px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>

            <Link
              href={ROUTES.HOME}
              className="flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span className="font-serif text-xl font-medium tracking-[0.14em] text-ink uppercase sm:text-2xl">
                {siteConfig.brand.name}
              </span>
              <span className="hidden whitespace-nowrap text-[10px] tracking-[0.16em] text-gold-text uppercase sm:block">
                {siteConfig.brand.tagline}
              </span>
            </Link>
          </div>

          {/* Center: Desktop Search Bar (visible directly on homepage) */}
          {isHomePage ? (
            <div className="hidden max-w-md flex-1 lg:block xl:max-w-lg">
              <HeaderSearch />
            </div>
          ) : (
            <div className="hidden flex-1 lg:block" />
          )}

          {/* Right: Search Icon (on non-home pages) + Cart Button */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {!isHomePage ? (
              <button
                type="button"
                onClick={() => setHeaderSearchOpen((prev) => !prev)}
                aria-label={headerSearchOpen ? "Close search" : "Open search"}
                aria-expanded={headerSearchOpen}
                className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-bg-secondary"
              >
                {headerSearchOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Search className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            ) : null}

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag (${badgeCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-bg-secondary"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {badgeCount > 0 ? (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold leading-none text-ink">
                  {badgeCount > 99 ? "99+" : badgeCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* Always-Visible Mobile Search Row on Homepage */}
        {isHomePage ? (
          <div className="pb-3 lg:hidden">
            <HeaderSearch />
          </div>
        ) : headerSearchOpen ? (
          <div className="border-t border-border-subtle py-3">
            <div className="mx-auto max-w-xl">
              <HeaderSearch onNavigate={() => setHeaderSearchOpen(false)} />
            </div>
          </div>
        ) : null}
      </Container>

      {/* Desktop Category Navigation Strip (single-row on laptop & compact per-item dropdowns) */}
      <nav
        ref={navRef}
        aria-label="Primary jewellery categories"
        className="relative hidden border-t border-border-subtle bg-bg-primary lg:block"
        onMouseLeave={() => setOpenCategoryId(null)}
      >
        <Container>
          <ul className="flex flex-wrap items-center justify-center gap-x-0.5 xl:gap-x-1.5">
            <li className="shrink-0">
              <Link
                href={ROUTES.PRODUCTS}
                className={`inline-flex h-11 items-center whitespace-nowrap px-2 text-[11px] font-medium uppercase tracking-[0.11em] transition-colors xl:px-3 xl:text-xs xl:tracking-[0.14em] ${
                  pathname === ROUTES.PRODUCTS
                    ? "border-b-2 border-ink text-ink"
                    : "text-ink hover:text-gold-text"
                }`}
              >
                All Jewellery
              </Link>
            </li>

            {categories.map((category) => {
              const catHref = ROUTES.CATEGORY(category.slug);
              const isCurrent =
                pathname === catHref || pathname.startsWith(`${catHref}/`);
              const hasSubs = Boolean(category.subcategories?.length);
              const isExpanded = openCategoryId === category.id && hasSubs;

              return (
                <li
                  key={category.id}
                  className="relative shrink-0"
                  onMouseEnter={() =>
                    setOpenCategoryId(hasSubs ? category.id : null)
                  }
                  onMouseLeave={() => setOpenCategoryId(null)}
                >
                  <div className="flex items-center">
                    <Link
                      href={catHref}
                      className={`inline-flex h-11 items-center whitespace-nowrap px-2 text-[11px] font-medium uppercase tracking-[0.11em] transition-colors xl:px-2.5 xl:text-xs xl:tracking-[0.14em] ${
                        isCurrent
                          ? "border-b-2 border-ink text-ink"
                          : "text-ink hover:text-gold-text"
                      }`}
                    >
                      {category.name}
                    </Link>
                    {hasSubs ? (
                      <button
                        type="button"
                        aria-label={`Toggle ${category.name} subcategories`}
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setOpenCategoryId(isExpanded ? null : category.id)
                        }
                        className="-ml-1 inline-flex h-8 w-5 items-center justify-center text-muted hover:text-ink"
                      >
                        <ChevronDown
                          className={`h-3 w-3 transition-transform duration-200 ${
                            isExpanded ? "rotate-180 text-ink" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    ) : null}
                  </div>

                  {/* Compact Dropdown directly below this category only */}
                  {isExpanded ? (
                    <div className="absolute left-0 top-full z-40 min-w-[210px] border border-border-subtle bg-surface py-1.5 shadow-lg">
                      <Link
                        href={catHref}
                        onClick={() => setOpenCategoryId(null)}
                        className="flex items-center justify-between border-b border-border-subtle/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-text hover:bg-bg-primary hover:text-ink"
                      >
                        <span>All {category.name}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <ul className="py-1">
                        {category.subcategories.map((sub) => (
                          <li key={sub.id}>
                            <Link
                              href={ROUTES.SUBCATEGORY(category.slug, sub.slug)}
                              onClick={() => setOpenCategoryId(null)}
                              className="flex items-center justify-between px-4 py-2 text-xs text-ink transition-colors hover:bg-bg-primary hover:text-gold-text"
                            >
                              <span>{sub.name}</span>
                              <ChevronRight
                                className="h-3 w-3 text-muted"
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </li>
              );
            })}

            <li
              className="relative shrink-0"
              onMouseEnter={() => setOpenCategoryId(EVENTS_MENU_ID)}
              onMouseLeave={() => setOpenCategoryId(null)}
            >
              <button
                type="button"
                aria-expanded={openCategoryId === EVENTS_MENU_ID}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenCategoryId((prev) =>
                    prev === EVENTS_MENU_ID ? null : EVENTS_MENU_ID
                  )
                }
                className={`inline-flex h-11 items-center gap-1 whitespace-nowrap px-2 text-[11px] font-medium uppercase tracking-[0.11em] transition-colors xl:px-3 xl:text-xs xl:tracking-[0.14em] ${
                  pathname === ROUTES.EVENTS ||
                  pathname.startsWith(`${ROUTES.EVENTS}/`)
                    ? "border-b-2 border-ink text-ink"
                    : "text-ink hover:text-gold-text"
                }`}
              >
                <span>Events</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    openCategoryId === EVENTS_MENU_ID ? "rotate-180 text-ink" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openCategoryId === EVENTS_MENU_ID ? (
                <div
                  role="menu"
                  aria-label="Events options"
                  className="absolute right-0 top-full z-40 min-w-[200px] border border-border-subtle bg-surface py-1.5 shadow-lg"
                >
                  <Link
                    role="menuitem"
                    href={ROUTES.EVENTS}
                    onClick={() => setOpenCategoryId(null)}
                    className={`flex items-center justify-between px-4 py-2 text-xs transition-colors hover:bg-bg-primary hover:text-gold-text ${
                      pathname === ROUTES.EVENTS
                        ? "font-semibold text-gold-text"
                        : "text-ink"
                    }`}
                  >
                    <span>Upcoming Events</span>
                    <ChevronRight
                      className="h-3 w-3 text-muted"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    role="menuitem"
                    href={ROUTES.PAST_EVENTS}
                    onClick={() => setOpenCategoryId(null)}
                    className={`flex items-center justify-between px-4 py-2 text-xs transition-colors hover:bg-bg-primary hover:text-gold-text ${
                      pathname === ROUTES.PAST_EVENTS
                        ? "font-semibold text-gold-text"
                        : "text-ink"
                    }`}
                  >
                    <span>Past Events</span>
                    <ChevronRight
                      className="h-3 w-3 text-muted"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              ) : null}
            </li>

            <li className="shrink-0">
              <Link
                href={ROUTES.ANTI_TARNISH}
                className={`inline-flex h-11 items-center whitespace-nowrap px-2 text-[11px] font-medium uppercase tracking-[0.11em] transition-colors xl:px-3 xl:text-xs xl:tracking-[0.14em] ${
                  pathname === ROUTES.ANTI_TARNISH
                    ? "border-b-2 border-ink text-ink"
                    : "text-ink hover:text-gold-text"
                }`}
              >
                Know Your Jewellery
              </Link>
            </li>
          </ul>
        </Container>
      </nav>
    </header>

      {/* Mobile Navigation Drawer (rendered outside <header> so backdrop-blur never traps fixed inset-0) */}
      <div
        id="mobile-navigation-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-50 flex lg:hidden ${
          mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          className={`fixed inset-0 bg-ink/45 backdrop-blur-[1px] transition-opacity duration-300 ease-out ${
            mobileMenuOpen ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
          onClick={() => {
            setMobileMenuOpen(false);
            openMenuButtonRef.current?.focus();
          }}
        />

        <div
          className={`relative z-10 flex h-full w-[86%] max-w-sm flex-col bg-surface shadow-2xl transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-14 items-center justify-between border-b border-border-subtle px-4">
            <span className="font-serif text-lg tracking-[0.14em] text-ink uppercase">
              {siteConfig.brand.name}
            </span>
            <button
              ref={closeMenuButtonRef}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openMenuButtonRef.current?.focus();
              }}
              aria-label="Close navigation menu"
              className="flex h-10 w-10 items-center justify-center text-ink hover:bg-bg-secondary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="border-b border-border-subtle bg-bg-primary/60 px-4 py-3">
              <Link
                href={ROUTES.PRODUCTS}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink hover:text-gold-text"
              >
                <span>All Jewellery</span>
                <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
              </Link>
              <Link
                href={ROUTES.ANTI_TARNISH}
                onClick={() => setMobileMenuOpen(false)}
                className={`mt-2 flex items-center justify-between border-t border-border-subtle/70 pt-2.5 text-xs font-semibold uppercase tracking-[0.14em] hover:text-gold-text ${
                  pathname === ROUTES.ANTI_TARNISH ? "text-gold-text" : "text-ink"
                }`}
              >
                <span>Know Your Jewellery</span>
                <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
              </Link>
            </div>

            <ul className="divide-y divide-border-subtle">
              {categories.map((cat) => {
                const hasSubs = Boolean(cat.subcategories?.length);
                const isExpanded = expandedMobileCatId === cat.id;

                return (
                  <li key={cat.id} className="bg-surface">
                    {hasSubs ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedMobileCatId(isExpanded ? null : cat.id)
                          }
                          aria-expanded={isExpanded}
                          className="flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-bg-primary/60"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-subtle bg-bg-secondary">
                              {cat.image ? (
                                <OptimizedImage
                                  src={cat.image}
                                  alt={cat.name}
                                  fill
                                  sizes="36px"
                                  className="object-cover"
                                />
                              ) : (
                                <Gem
                                  className="h-4 w-4 text-gold-text"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <span className="text-sm font-medium text-ink">
                              {cat.name}
                            </span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-muted transition-transform duration-300 ${
                              isExpanded ? "rotate-180 text-ink" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        <div
                          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                            isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          }`}
                        >
                          <div className="overflow-hidden bg-bg-primary/60">
                            <ul className="space-y-0.5 border-t border-border-subtle/70 py-2 pl-16 pr-4">
                              <li>
                                <Link
                                  href={ROUTES.CATEGORY(cat.slug)}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="flex items-center justify-between py-2 text-xs font-semibold uppercase tracking-[0.1em] text-gold-text hover:text-ink"
                                >
                                  <span>All {cat.name}</span>
                                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                              </li>
                              {cat.subcategories.map((sub) => (
                                <li key={sub.id}>
                                  <Link
                                    href={ROUTES.SUBCATEGORY(cat.slug, sub.slug)}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex items-center justify-between py-2 text-sm text-ink transition-colors hover:text-gold-text"
                                  >
                                    <span>{sub.name}</span>
                                    <ChevronRight
                                      className="h-3.5 w-3.5 text-muted"
                                      aria-hidden="true"
                                    />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </>
                    ) : (
                      <Link
                        href={ROUTES.CATEGORY(cat.slug)}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-3.5 transition-colors hover:bg-bg-primary/60"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-subtle bg-bg-secondary">
                            {cat.image ? (
                              <OptimizedImage
                                src={cat.image}
                                alt={cat.name}
                                fill
                                sizes="36px"
                                className="object-cover"
                              />
                            ) : (
                              <Gem
                                className="h-4 w-4 text-gold-text"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <span className="text-sm font-medium text-ink">
                            {cat.name}
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Expandable Mobile Events Options */}
          {mobileEventsOpen ? (
            <div className="grid grid-cols-2 border-t border-border-subtle bg-surface text-center text-[11px] font-medium uppercase tracking-[0.12em]">
              <Link
                href={ROUTES.EVENTS}
                onClick={() => {
                  setMobileEventsOpen(false);
                  setMobileMenuOpen(false);
                }}
                className={`border-r border-border-subtle py-3 hover:bg-bg-secondary ${
                  pathname === ROUTES.EVENTS ? "font-semibold text-gold-text" : "text-ink"
                }`}
              >
                Upcoming Events
              </Link>
              <Link
                href={ROUTES.PAST_EVENTS}
                onClick={() => {
                  setMobileEventsOpen(false);
                  setMobileMenuOpen(false);
                }}
                className={`py-3 hover:bg-bg-secondary ${
                  pathname === ROUTES.PAST_EVENTS
                    ? "font-semibold text-gold-text"
                    : "text-ink"
                }`}
              >
                Past Events
              </Link>
            </div>
          ) : null}

          {/* Bottom Utility Links */}
          <div className="grid grid-cols-3 border-t border-border-subtle bg-bg-primary text-center text-[11px] font-medium uppercase tracking-[0.12em]">
            <Link
              href={ROUTES.COLLECTIONS}
              onClick={() => {
                setMobileEventsOpen(false);
                setMobileMenuOpen(false);
              }}
              className="border-r border-border-subtle py-3.5 text-ink hover:bg-bg-secondary"
            >
              Collections
            </Link>
            <Link
              href={ROUTES.ABOUT}
              onClick={() => {
                setMobileEventsOpen(false);
                setMobileMenuOpen(false);
              }}
              className="border-r border-border-subtle py-3.5 text-ink hover:bg-bg-secondary"
            >
              Our Story
            </Link>
            <button
              type="button"
              aria-expanded={mobileEventsOpen}
              onClick={() => setMobileEventsOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1 py-3.5 text-ink hover:bg-bg-secondary"
            >
              <span>Events</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-200 ${
                  mobileEventsOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

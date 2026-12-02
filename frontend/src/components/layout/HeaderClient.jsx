"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Menu,
  MessageCircle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import Container from "@/components/ui/Container";
import HeaderSearch from "@/components/search/HeaderSearch";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { EXTERNAL_LINK_PROPS } from "@/utils/sanitize";

export default function HeaderClient({ categories = [] }) {
  const pathname = usePathname();
  const [openCategoryId, setOpenCategoryId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileActiveCatId, setMobileActiveCatId] = useState(
    categories[0]?.id || null
  );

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

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const activeCategoryObj = categories.find((c) => c.id === openCategoryId);
  const mobileSelectedCat =
    categories.find((c) => c.id === mobileActiveCatId) || categories[0];

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
      {/* Primary Top Utility Row (GIVA-inspired clean 3-zone header) */}
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 lg:h-[4.25rem]">
          {/* Left: Mobile hamburger + Brand Mark */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              ref={openMenuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-bg-secondary lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              href={ROUTES.HOME}
              className="flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span className="font-serif text-xl font-medium tracking-[0.14em] text-ink uppercase sm:text-2xl">
                {siteConfig.brand.name}
              </span>
              <span className="hidden text-[10px] tracking-[0.22em] text-gold-text uppercase sm:block">
                {siteConfig.brand.tagline}
              </span>
            </Link>
          </div>

          {/* Center: Desktop Search Bar (GIVA wide centered search) */}
          <div className="hidden max-w-md flex-1 lg:block xl:max-w-lg">
            <HeaderSearch />
          </div>

          {/* Right: Utility Actions (no auth/cart per spec) */}
          <div className="flex items-center gap-1 sm:gap-4">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label={mobileSearchOpen ? "Close search bar" : "Open search bar"}
              aria-expanded={mobileSearchOpen}
              className="flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-bg-secondary lg:hidden"
            >
              {mobileSearchOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Search className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <Link
              href={ROUTES.COLLECTIONS}
              className={`hidden items-center gap-1.5 px-2.5 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors lg:inline-flex ${
                pathname === ROUTES.COLLECTIONS
                  ? "text-gold-text"
                  : "text-ink hover:text-gold-text"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
              Collections
            </Link>

            <Link
              href={ROUTES.ABOUT}
              className={`hidden px-2.5 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors xl:inline-flex ${
                pathname === ROUTES.ABOUT
                  ? "text-gold-text"
                  : "text-ink hover:text-gold-text"
              }`}
            >
              Our Story
            </Link>

            <a
              href={buildWhatsAppEnquiryUrl()}
              {...EXTERNAL_LINK_PROPS}
              aria-label="Enquire on WhatsApp"
              className="inline-flex h-10 items-center gap-1.5 border border-border-strong bg-bg-primary px-3 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-bg-secondary"
            >
              <MessageCircle className="h-4 w-4 text-gold-text" aria-hidden="true" />
              <span className="hidden sm:inline">Enquire</span>
            </a>
          </div>
        </div>

        {/* Expandable Mobile Search Bar */}
        {mobileSearchOpen ? (
          <div className="border-t border-border-subtle py-3 lg:hidden">
            <HeaderSearch onNavigate={() => setMobileSearchOpen(false)} />
          </div>
        ) : null}
      </Container>

      {/* Desktop Category Navigation Strip with Mega Menu */}
      <nav
        ref={navRef}
        aria-label="Primary jewellery categories"
        className="relative hidden border-t border-border-subtle bg-bg-primary lg:block"
        onMouseLeave={() => setOpenCategoryId(null)}
      >
        <Container>
          <ul className="flex flex-wrap items-center justify-center gap-1 xl:gap-3">
            <li>
              <Link
                href={ROUTES.PRODUCTS}
                className={`inline-flex h-11 items-center px-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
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
              const isExpanded = openCategoryId === category.id;

              return (
                <li
                  key={category.id}
                  onMouseEnter={() => setOpenCategoryId(category.id)}
                >
                  <div className="flex items-center">
                    <Link
                      href={catHref}
                      className={`inline-flex h-11 items-center px-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                        isCurrent
                          ? "border-b-2 border-ink text-ink"
                          : "text-ink hover:text-gold-text"
                      }`}
                    >
                      {category.name}
                    </Link>
                    {category.subcategories?.length ? (
                      <button
                        type="button"
                        aria-label={`Toggle ${category.name} subcategories`}
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setOpenCategoryId(isExpanded ? null : category.id)
                        }
                        className="inline-flex h-8 w-6 items-center justify-center text-muted hover:text-ink"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            isExpanded ? "rotate-180 text-ink" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}

            <li>
              <Link
                href={ROUTES.CONTACT}
                className={`inline-flex h-11 items-center px-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  pathname === ROUTES.CONTACT
                    ? "border-b-2 border-ink text-ink"
                    : "text-ink hover:text-gold-text"
                }`}
              >
                Contact
              </Link>
            </li>
          </ul>
        </Container>

        {/* Desktop Mega Menu Panel */}
        {activeCategoryObj ? (
          <div className="absolute right-0 left-0 top-full z-40 border-b border-border-strong bg-surface shadow-sm">
            <Container className="py-8">
              <div className="grid grid-cols-12 items-center gap-8">
                <div className="col-span-5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold-text">
                    {activeCategoryObj.name}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-ink">
                    Explore {activeCategoryObj.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {activeCategoryObj.description}
                  </p>
                  <Link
                    href={ROUTES.CATEGORY(activeCategoryObj.slug)}
                    onClick={() => setOpenCategoryId(null)}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:text-gold-text"
                  >
                    View all {activeCategoryObj.name}
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="col-span-4 border-l border-border-subtle pl-8">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                    Shop by Style
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {activeCategoryObj.subcategories?.map((sub) => (
                      <li key={sub.id}>
                        <Link
                          href={ROUTES.SUBCATEGORY(
                            activeCategoryObj.slug,
                            sub.slug
                          )}
                          onClick={() => setOpenCategoryId(null)}
                          className="flex items-center justify-between text-sm text-ink transition-colors hover:text-gold-text"
                        >
                          <span>{sub.name}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-3">
                  <Link
                    href={ROUTES.CATEGORY(activeCategoryObj.slug)}
                    onClick={() => setOpenCategoryId(null)}
                    className="group block overflow-hidden border border-border-subtle bg-bg-secondary"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={activeCategoryObj.image}
                        alt={activeCategoryObj.name}
                        fill
                        sizes="260px"
                        unoptimized={activeCategoryObj.image?.startsWith("/uploads/")}
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  </Link>
                </div>
              </div>
            </Container>
          </div>
        ) : null}
      </nav>

      {/* Mobile Navigation Drawer (GIVA-inspired category rail + visual subcategory cards) */}
      {mobileMenuOpen ? (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-ink/40"
            aria-hidden="true"
            onClick={() => {
              setMobileMenuOpen(false);
              openMenuButtonRef.current?.focus();
            }}
          />

          <div className="relative z-10 flex h-full w-full max-w-sm flex-col bg-surface">
            <div className="flex h-16 items-center justify-between border-b border-border-subtle px-4">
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

            <div className="grid flex-1 grid-cols-12 overflow-hidden">
              {/* Left Category Rail */}
              <div className="col-span-5 overflow-y-auto border-r border-border-subtle bg-bg-primary">
                <ul className="divide-y divide-border-subtle">
                  {categories.map((cat) => {
                    const selected = mobileSelectedCat?.id === cat.id;
                    return (
                      <li key={cat.id}>
                        <button
                          type="button"
                          onClick={() => setMobileActiveCatId(cat.id)}
                          className={`flex w-full items-center justify-between px-3 py-3.5 text-left text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                            selected
                              ? "border-l-2 border-ink bg-surface text-ink"
                              : "text-muted hover:text-ink"
                          }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Right Visual Category + Subcategory Panel */}
              <div className="col-span-7 overflow-y-auto p-4">
                {mobileSelectedCat ? (
                  <div>
                    <Link
                      href={ROUTES.CATEGORY(mobileSelectedCat.slug)}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block border border-border-subtle bg-bg-primary p-2"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg-secondary">
                        <Image
                          src={mobileSelectedCat.image}
                          alt={mobileSelectedCat.name}
                          fill
                          sizes="180px"
                          unoptimized={mobileSelectedCat.image?.startsWith("/uploads/")}
                          className="object-cover"
                        />
                      </div>
                      <p className="mt-2 flex items-center justify-between text-xs font-medium uppercase tracking-[0.12em] text-ink">
                        <span>All {mobileSelectedCat.name}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </p>
                    </Link>

                    <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                      Subcategories
                    </p>
                    <ul className="mt-2 space-y-1">
                      {mobileSelectedCat.subcategories?.map((sub) => (
                        <li key={sub.id}>
                          <Link
                            href={ROUTES.SUBCATEGORY(
                              mobileSelectedCat.slug,
                              sub.slug
                            )}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between py-2 text-sm text-ink hover:text-gold-text"
                          >
                            <span>{sub.name}</span>
                            <ChevronRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Bottom Utility Links */}
            <div className="grid grid-cols-3 border-t border-border-subtle bg-bg-primary text-center text-[11px] font-medium uppercase tracking-[0.12em]">
              <Link
                href={ROUTES.PRODUCTS}
                onClick={() => setMobileMenuOpen(false)}
                className="border-r border-border-subtle py-3.5 text-ink hover:bg-bg-secondary"
              >
                All Pieces
              </Link>
              <Link
                href={ROUTES.COLLECTIONS}
                onClick={() => setMobileMenuOpen(false)}
                className="border-r border-border-subtle py-3.5 text-ink hover:bg-bg-secondary"
              >
                Collections
              </Link>
              <Link
                href={ROUTES.CONTACT}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 text-ink hover:bg-bg-secondary"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

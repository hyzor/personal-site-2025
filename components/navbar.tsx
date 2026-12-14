"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type MouseEvent,
} from "react";
import { Link } from "@heroui/link";
import {
  Navbar as HeroUINavbar,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
} from "@heroui/navbar";
import clsx from "clsx";

import { GithubIcon, LinkedInIcon, MailIcon } from "@/components/icons";
import { siteConfig } from "@/config/site";

// The glide runs even when the OS asks for reduced motion — it is part of the
// site's feel — but wheel/touch/key input cancels it. See AGENTS.md before
// adding a `prefers-reduced-motion` short-circuit.
// NAVBAR_OFFSET matches the 3rem app bar height and `scroll-margin-top`.
const NAVBAR_OFFSET = 48;
const MIN_SCROLL_DURATION = 400;
const MAX_SCROLL_DURATION = 900;

const easeInOutCubic = (progress: number) =>
  progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;

const SOCIAL_LINK_CLASSNAME =
  "group grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-zinc-200 ring-1 ring-white/10 transition-colors duration-200 hover:bg-white/[0.12] hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none";

interface SocialLinkProps {
  ariaLabel: string;
  href: string;
  Icon: ComponentType<{ size?: number }>;
  isExternal?: boolean;
}

const SocialLink = ({ ariaLabel, href, Icon, isExternal }: SocialLinkProps) => (
  <Link
    isExternal={isExternal}
    aria-label={ariaLabel}
    className={SOCIAL_LINK_CLASSNAME}
    href={href}
  >
    <Icon size={20} />
  </Link>
);

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const scrollFrameRef = useRef<number | null>(null);
  const scrollCleanupRef = useRef<(() => void) | null>(null);

  const stopScroll = () => {
    if (scrollFrameRef.current !== null) {
      cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    }

    scrollCleanupRef.current?.();
    scrollCleanupRef.current = null;
  };

  const handleSmoothScroll = (event: MouseEvent, href: string) => {
    // Let the browser handle new-tab/window clicks and modified navigation.
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();

    const targetId = href.replace("#", "");
    const targetElement = document.getElementById(targetId);

    if (!targetElement) return;

    stopScroll();

    const startY = window.scrollY;
    const targetY =
      targetElement.getBoundingClientRect().top + startY - NAVBAR_OFFSET;
    const distance = targetY - startY;

    if (Math.abs(distance) < 2) return;

    const duration = Math.min(
      MAX_SCROLL_DURATION,
      Math.max(MIN_SCROLL_DURATION, Math.abs(distance) * 0.35),
    );
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);

      window.scrollTo(0, startY + distance * easeInOutCubic(progress));

      if (progress < 1) {
        scrollFrameRef.current = requestAnimationFrame(step);
        return;
      }

      stopScroll();
    };

    // A manual gesture should always win over the animation.
    const cancelOnUserInput = () => stopScroll();

    window.addEventListener("wheel", cancelOnUserInput, { passive: true });
    window.addEventListener("touchstart", cancelOnUserInput, { passive: true });
    window.addEventListener("keydown", cancelOnUserInput);
    scrollCleanupRef.current = () => {
      window.removeEventListener("wheel", cancelOnUserInput);
      window.removeEventListener("touchstart", cancelOnUserInput);
      window.removeEventListener("keydown", cancelOnUserInput);
    };

    scrollFrameRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (scrollFrameRef.current !== null) {
        cancelAnimationFrame(scrollFrameRef.current);
      }

      scrollCleanupRef.current?.();
    };
  }, []);

  // The bar rests nearly clear at the top of the page and firms up once
  // content starts scrolling beneath it, so links stay readable.
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 8;

      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -70% 0px",
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection((prev) =>
            entry.target.id === prev ? prev : entry.target.id,
          );
        }
      });
    };

    const observer = new IntersectionObserver(
      observerCallback,
      observerOptions,
    );

    siteConfig.navItems.forEach((item) => {
      const targetId = item.href.replace("#", "");
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        observer.observe(targetElement);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const handleDesktopChange = () => {
      if (desktopQuery.matches) {
        setIsMenuOpen(false);
      }
    };

    desktopQuery.addEventListener("change", handleDesktopChange);

    return () => {
      desktopQuery.removeEventListener("change", handleDesktopChange);
    };
  }, []);

  const isBarSolid = isScrolled || isMenuOpen;

  return (
    <div
      className={clsx(
        "fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300",
        isBarSolid
          ? "border-white/10 bg-black/45"
          : "border-white/[0.06] bg-black/20",
      )}
    >
      <HeroUINavbar
        isMenuOpen={isMenuOpen}
        height="3rem"
        maxWidth="full"
        position="static"
        onMenuOpenChange={setIsMenuOpen}
        className="relative border-none bg-transparent"
        classNames={{
          wrapper: "mx-auto max-w-7xl bg-transparent px-4 sm:px-6 lg:px-8",
          menu: "bg-black/70 backdrop-blur-xl backdrop-saturate-150",
          menuItem: "bg-transparent",
          toggle:
            "rounded-full bg-white/[0.06] text-zinc-100 ring-1 ring-white/10 transition-colors hover:bg-white/[0.12]",
        }}
      >
        {/* Equal empty grow items on both sides keep the cluster in the true center. */}
        <NavbarContent
          aria-hidden="true"
          as="div"
          className="hidden lg:flex"
          justify="start"
        />

        <NavbarContent as="div" className="hidden lg:flex" justify="center">
          <ul className="flex flex-nowrap items-center justify-center gap-1 overflow-x-hidden">
            {siteConfig.navItems.map((item) => {
              const targetId = item.href.replace("#", "");
              const isActive = activeSection === targetId;

              return (
                <NavbarItem key={item.href} className="flex-shrink-0">
                  <a
                    aria-current={isActive ? "location" : undefined}
                    className={clsx(
                      "inline-flex items-center rounded-full px-4 py-1.5 text-[13px] tracking-[0.14em] whitespace-nowrap uppercase transition-colors duration-200",
                      "focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none",
                      isActive
                        ? "bg-white/10 font-medium text-white ring-1 ring-white/10"
                        : "text-zinc-300 hover:bg-white/[0.06] hover:text-white",
                    )}
                    href={item.href}
                    onClick={(event) => handleSmoothScroll(event, item.href)}
                  >
                    {item.label}
                  </a>
                </NavbarItem>
              );
            })}
          </ul>

          <span
            aria-hidden="true"
            className="h-5 w-px flex-shrink-0 bg-white/10"
          />

          <div className="flex flex-shrink-0 items-center gap-2">
            <SocialLink
              ariaLabel="Github"
              href={siteConfig.links.github}
              Icon={GithubIcon}
              isExternal
            />
            <SocialLink
              ariaLabel="LinkedIn"
              href={siteConfig.links.linkedin}
              Icon={LinkedInIcon}
              isExternal
            />
            <SocialLink
              ariaLabel="Email"
              href={siteConfig.links.email}
              Icon={MailIcon}
            />
          </div>
        </NavbarContent>

        <NavbarContent
          aria-hidden="true"
          as="div"
          className="hidden lg:flex"
          justify="end"
        />

        <NavbarContent
          className="flex basis-1 pl-2 pr-2 lg:hidden"
          justify="end"
        >
          <NavbarItem className="flex flex-shrink-0 items-center gap-2">
            <SocialLink
              ariaLabel="Github"
              href={siteConfig.links.github}
              Icon={GithubIcon}
              isExternal
            />
            <SocialLink
              ariaLabel="LinkedIn"
              href={siteConfig.links.linkedin}
              Icon={LinkedInIcon}
              isExternal
            />
            <SocialLink
              ariaLabel="Email"
              href={siteConfig.links.email}
              Icon={MailIcon}
            />
            <NavbarMenuToggle
              aria-label={
                isMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              // Explicit size: HeroUI's default toggle box collapses to a 2px
              // strip, leaving the visible icon lines outside the hit area.
              className="ml-3 h-10 w-10 touch-manipulation"
            />
          </NavbarItem>
        </NavbarContent>

        <NavbarMenu>
          <div className="mx-4 mt-2 flex flex-col gap-2">
            {siteConfig.navItems.map((item) => {
              const targetId = item.href.replace("#", "");
              const isActive = activeSection === targetId;

              return (
                <NavbarMenuItem key={item.href}>
                  <a
                    aria-current={isActive ? "location" : undefined}
                    className={clsx(
                      "block rounded-xl px-4 py-2.5 text-[15px] tracking-[0.14em] uppercase transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none",
                      isActive
                        ? "bg-white/10 font-medium text-white ring-1 ring-white/10"
                        : "text-zinc-300 hover:bg-white/[0.06] hover:text-white",
                    )}
                    href={item.href}
                    onClick={(event) => {
                      handleSmoothScroll(event, item.href);
                      setIsMenuOpen(false);
                    }}
                  >
                    {item.label}
                  </a>
                </NavbarMenuItem>
              );
            })}
          </div>
        </NavbarMenu>
      </HeroUINavbar>
    </div>
  );
};

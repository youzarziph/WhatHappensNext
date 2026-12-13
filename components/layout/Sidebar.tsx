"use client";

import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  LayoutDashboard,
  History,
  LogOut,
  LogIn,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  User,
  Users,
  Trophy,
} from "lucide-react";



const menuStyles = `
.staggered-menu-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  z-index: 40;
  pointer-events: none;
}
.staggered-menu-wrapper.fixed-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 40;
  overflow: hidden;
}
.staggered-menu-header {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2em;
  background: transparent;
  pointer-events: none;
  z-index: 20;
}
.staggered-menu-header > * { pointer-events: auto; }
.sm-logo { display: flex; align-items: center; user-select: none; }
.sm-logo-text {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #ffffff;
  text-decoration: none;
}
.sm-toggle {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #ffffff;
  font-weight: 500;
  font-size: 14px;
  letter-spacing: 1px;
  line-height: 1;
  overflow: visible;
}
.sm-toggle:focus-visible { outline: 2px solid #ffffffaa; outline-offset: 4px; border-radius: 4px; }
.sm-toggle-textWrap {
  position: relative;
  display: inline-block;
  height: 1em;
  overflow: hidden;
  white-space: nowrap;
}
.sm-toggle-textInner { display: flex; flex-direction: column; line-height: 1; }
.sm-toggle-line { display: block; height: 1em; line-height: 1; }
.sm-icon {
  position: relative;
  width: 14px;
  height: 14px;
  flex: 0 0 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  will-change: transform;
}
.sm-icon-line {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 100%;
  height: 2px;
  background: currentColor;
  border-radius: 2px;
  transform: translate(-50%, -50%);
  will-change: transform;
}
.staggered-menu-panel {
  position: absolute;
  top: 0;
  right: 0;
  width: clamp(280px, 40vw, 460px);
  height: 100%;
  background: #011d1c;
  display: flex;
  flex-direction: column;
  padding: 6em 2.5em 2.5em 2.5em;
  overflow-y: auto;
  z-index: 10;
  pointer-events: auto;
  opacity: 1;
  border-left: 1px solid #003734;
}
.sm-prelayers {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: clamp(280px, 40vw, 460px);
  pointer-events: none;
  z-index: 5;
  opacity: 1;
}
.sm-prelayer {
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
  width: 100%;
}
.sm-panel-inner { flex: 1; display: flex; flex-direction: column; gap: 1rem; }
.sm-panel-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.25rem; }
.sm-panel-itemWrap { position: relative; overflow: hidden; line-height: 1; }
.sm-panel-item {
  position: relative;
  color: #ffffff;
  font-weight: 600;
  font-size: clamp(1.8rem, 4vw, 2.5rem);
  cursor: pointer;
  line-height: 1;
  letter-spacing: -2px;
  text-transform: uppercase;
  display: inline-block;
  text-decoration: none;
  padding-right: 1.8em;
  background: none;
  border: none;
  font-family: inherit;
  transition: color 0.25s;
}
.sm-panel-item:hover { color: #cbfffc; }
.sm-panel-itemLabel { display: inline-block; will-change: transform; transform-origin: 50% 100%; }
.sm-panel-list[data-numbering] { counter-reset: smItem; }
.sm-panel-list[data-numbering] .sm-panel-item::after {
  counter-increment: smItem;
  content: counter(smItem, decimal-leading-zero);
  position: absolute;
  top: 0.1em;
  right: 2.8em;
  font-size: 16px;
  font-weight: 400;
  color: #00827c;
  letter-spacing: 0;
  pointer-events: none;
  user-select: none;
  opacity: var(--sm-num-opacity, 0);
}
.sm-divider { width: 100%; height: 1px; background: #003734; margin: 1rem 0; }
.sm-user-section { display: flex; flex-direction: column; gap: 0.5rem; margin-top: auto; padding-top: 1.5rem; border-top: 1px solid #003734; }
.sm-user-name { font-size: 12px; color: #bbc7c6; letter-spacing: 1px; text-transform: uppercase; padding: 0.5rem 0; }
.sm-signout-btn {
  background: none;
  border: 1px solid #003734;
  color: #bbc7c6;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  padding: 10px 16px;
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.2s, color 0.2s;
  font-family: inherit;
}
.sm-signout-btn:hover { border-color: #cbfffc; color: #cbfffc; }
.sm-auth-links { display: flex; flex-direction: column; gap: 0.5rem; margin-top: auto; padding-top: 1.5rem; border-top: 1px solid #003734; }
.sm-auth-link {
  display: block;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  padding: 10px 16px;
  border-radius: 6px;
  text-decoration: none;
  text-align: center;
  transition: all 0.2s;
}
.sm-auth-link-ghost { color: #bbc7c6; border: 1px solid #003734; }
.sm-auth-link-ghost:hover { border-color: #cbfffc; color: #cbfffc; }
.sm-auth-link-filled { background: linear-gradient(90deg, #00827c, #cbfffc); color: #011d1c; }
@media (max-width: 640px) {
  .staggered-menu-panel { width: 100%; left: 0; right: 0; }
  .sm-prelayers { width: 100%; left: 0; right: 0; }
}
`;

interface MenuItem {
  label: string;
  href: string;
}

export default function StaggeredMenu() {
  const { data: session } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const panelRef = useRef<HTMLElement>(null);
  const preLayersRef = useRef<HTMLDivElement>(null);
  const preLayerElsRef = useRef<Element[]>([]);
  const plusHRef = useRef<HTMLSpanElement>(null);
  const plusVRef = useRef<HTMLSpanElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const textInnerRef = useRef<HTMLSpanElement>(null);
  const [textLines, setTextLines] = useState(["Menu", "Close"]);
  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closeTweenRef = useRef<gsap.core.Tween | null>(null);
  const spinTweenRef = useRef<gsap.core.Tween | null>(null);
  const textCycleAnimRef = useRef<gsap.core.Tween | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const busyRef = useRef(false);
  const itemEntranceTweenRef = useRef<gsap.core.Tween | null>(null);

 

const navItems = [
  { href: "/predict", icon: Sparkles, label: "Predict" },
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/history", icon: History, label: "History" },
  { href: "/community", icon: Users, label: "Community" },
  { href: "/leaderboard", icon: Trophy, label: "Leaderboard" },
];

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panel = panelRef.current;
      const preContainer = preLayersRef.current;
      const plusH = plusHRef.current;
      const plusV = plusVRef.current;
      const icon = iconRef.current;
      const textInner = textInnerRef.current;
      if (!panel || !plusH || !plusV || !icon || !textInner) return;

      let preLayers: Element[] = [];
      if (preContainer) {
        preLayers = Array.from(preContainer.querySelectorAll(".sm-prelayer"));
      }
      preLayerElsRef.current = preLayers;

      gsap.set([panel, ...preLayers], { xPercent: 100, opacity: 1 });
      if (preContainer) gsap.set(preContainer, { xPercent: 0, opacity: 1 });
      gsap.set(plusH, { transformOrigin: "50% 50%", rotate: 0 });
      gsap.set(plusV, { transformOrigin: "50% 50%", rotate: 90 });
      gsap.set(icon, { rotate: 0, transformOrigin: "50% 50%" });
      gsap.set(textInner, { yPercent: 0 });
    });
    return () => ctx.revert();
  }, []);

  const buildOpenTimeline = useCallback(() => {
    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return null;

    openTlRef.current?.kill();
    if (closeTweenRef.current) { closeTweenRef.current.kill(); closeTweenRef.current = null; }
    itemEntranceTweenRef.current?.kill();

    const itemEls = Array.from(panel.querySelectorAll(".sm-panel-itemLabel"));
    const numberEls = Array.from(panel.querySelectorAll(".sm-panel-list[data-numbering] .sm-panel-item"));

    const layerStates = layers.map(el => ({ el, start: 100 }));

    if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
    if (numberEls.length) gsap.set(numberEls, { "--sm-num-opacity": 0 });

    const tl = gsap.timeline({ paused: true });

    layerStates.forEach((ls, i) => {
      tl.fromTo(ls.el, { xPercent: ls.start }, { xPercent: 0, duration: 0.5, ease: "power4.out" }, i * 0.07);
    });

    const lastTime = layerStates.length ? (layerStates.length - 1) * 0.07 : 0;
    const panelInsertTime = lastTime + (layerStates.length ? 0.08 : 0);
    const panelDuration = 0.65;

    tl.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: panelDuration, ease: "power4.out" }, panelInsertTime);

    if (itemEls.length) {
      const itemsStart = panelInsertTime + panelDuration * 0.15;
      tl.to(itemEls, { yPercent: 0, rotate: 0, duration: 1, ease: "power4.out", stagger: { each: 0.1, from: "start" } }, itemsStart);
      if (numberEls.length) {
        tl.to(numberEls, { duration: 0.6, ease: "power2.out", "--sm-num-opacity": 1, stagger: { each: 0.08, from: "start" } }, itemsStart + 0.1);
      }
    }

    openTlRef.current = tl;
    return tl;
  }, []);

  const playOpen = useCallback(() => {
    if (busyRef.current) return;
    busyRef.current = true;
    const tl = buildOpenTimeline();
    if (tl) {
      tl.eventCallback("onComplete", () => { busyRef.current = false; });
      tl.play(0);
    } else {
      busyRef.current = false;
    }
  }, [buildOpenTimeline]);

  const playClose = useCallback(() => {
    openTlRef.current?.kill();
    openTlRef.current = null;
    itemEntranceTweenRef.current?.kill();
    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return;
    const all = [...layers, panel];
    closeTweenRef.current?.kill();
    closeTweenRef.current = gsap.to(all, {
      xPercent: 100, duration: 0.32, ease: "power3.in", overwrite: "auto",
      onComplete: () => {
        const itemEls = Array.from(panel.querySelectorAll(".sm-panel-itemLabel"));
        if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
        const numberEls = Array.from(panel.querySelectorAll(".sm-panel-list[data-numbering] .sm-panel-item"));
        if (numberEls.length) gsap.set(numberEls, { "--sm-num-opacity": 0 });
        busyRef.current = false;
      }
    });
  }, []);

  const animateIcon = useCallback((opening: boolean) => {
    const icon = iconRef.current;
    if (!icon) return;
    spinTweenRef.current?.kill();
    if (opening) {
      spinTweenRef.current = gsap.to(icon, { rotate: 225, duration: 0.8, ease: "power4.out", overwrite: "auto" });
    } else {
      spinTweenRef.current = gsap.to(icon, { rotate: 0, duration: 0.35, ease: "power3.inOut", overwrite: "auto" });
    }
  }, []);

  const animateText = useCallback((opening: boolean) => {
    const inner = textInnerRef.current;
    if (!inner) return;
    textCycleAnimRef.current?.kill();
    const currentLabel = opening ? "Menu" : "Close";
    const targetLabel = opening ? "Close" : "Menu";
    const cycles = 3;
    const seq = [currentLabel];
    let last = currentLabel;
    for (let i = 0; i < cycles; i++) {
      last = last === "Menu" ? "Close" : "Menu";
      seq.push(last);
    }
    if (last !== targetLabel) seq.push(targetLabel);
    seq.push(targetLabel);
    setTextLines(seq);
    gsap.set(inner, { yPercent: 0 });
    const lineCount = seq.length;
    const finalShift = ((lineCount - 1) / lineCount) * 100;
    textCycleAnimRef.current = gsap.to(inner, { yPercent: -finalShift, duration: 0.5 + lineCount * 0.07, ease: "power4.out" });
  }, []);

  const toggleMenu = useCallback(() => {
    const target = !openRef.current;
    openRef.current = target;
    setOpen(target);
    if (target) { playOpen(); } else { playClose(); }
    animateIcon(target);
    animateText(target);
  }, [playOpen, playClose, animateIcon, animateText]);

  const closeMenu = useCallback(() => {
    if (openRef.current) {
      openRef.current = false;
      setOpen(false);
      playClose();
      animateIcon(false);
      animateText(false);
    }
  }, [playClose, animateIcon, animateText]);

  const handleNavClick = useCallback((href: string) => {
    closeMenu();
    setTimeout(() => router.push(href), 350);
  }, [closeMenu, router]);

  React.useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        panelRef.current && !panelRef.current.contains(event.target as Node) &&
        toggleBtnRef.current && !toggleBtnRef.current.contains(event.target as Node)
      ) { closeMenu(); }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, closeMenu]);

  return (
    <>
      <style>{menuStyles}</style>
      <div className="staggered-menu-wrapper fixed-wrapper" data-open={open || undefined}>
        <div ref={preLayersRef} className="sm-prelayers" aria-hidden="true">
          <div className="sm-prelayer" style={{ background: "#003734" }} />
          <div className="sm-prelayer" style={{ background: "#00827c" }} />
        </div>

        <header className="staggered-menu-header" aria-label="Main navigation header">
          <div className="sm-logo">
            <button onClick={() => handleNavClick("/")} className="sm-logo-text" style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
              WHN?
            </button>
          </div>
          <button
            ref={toggleBtnRef}
            className="sm-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={toggleMenu}
            type="button"
          >
            <span className="sm-toggle-textWrap" aria-hidden="true">
              <span ref={textInnerRef} className="sm-toggle-textInner">
                {textLines.map((l, i) => (
                  <span className="sm-toggle-line" key={i}>{l}</span>
                ))}
              </span>
            </span>
            <span ref={iconRef} className="sm-icon" aria-hidden="true">
              <span ref={plusHRef} className="sm-icon-line" />
              <span ref={plusVRef} className="sm-icon-line" style={{ transform: "translate(-50%, -50%) rotate(90deg)" }} />
            </span>
          </button>
        </header>

        <aside ref={panelRef} className="staggered-menu-panel" aria-hidden={!open}>
          <div className="sm-panel-inner">
            <ul className="sm-panel-list" role="list" data-numbering>
              {navItems.map((item, idx) => (
                <li className="sm-panel-itemWrap" key={item.href + idx}>
                  <button
                    className="sm-panel-item"
                    onClick={() => handleNavClick(item.href)}
                    data-index={idx + 1}
                  >
                    <span className="sm-panel-itemLabel">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>

            {session ? (
              <div className="sm-user-section">
                <span className="sm-user-name">{session.user?.name}</span>
                <button
                  className="sm-signout-btn"
                  onClick={() => { closeMenu(); setTimeout(() => signOut({ callbackUrl: "/" }), 350); }}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="sm-auth-links">
                <button onClick={() => handleNavClick("/login")} className="sm-panel-item" style={{ fontSize: "2rem" }}>
                  <span className="sm-panel-itemLabel">Sign in</span>
                </button>
                <button onClick={() => handleNavClick("/register")} className="sm-panel-item" style={{ fontSize: "2rem", color: "#cbfffc" }}>
                  <span className="sm-panel-itemLabel">Sign up</span>
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

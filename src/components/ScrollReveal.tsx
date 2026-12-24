"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const ROOT_SELECTOR = [
  ".shell > *",
  ".landing main > *",
  ".auth-page > *",
  ".state-page > *",
  ".legal-content > *",
].join(", ");

const CHILD_SELECTOR = [
  ".quest-grid > *",
  ".item-grid > *",
  ".tx-list > *",
  ".notif-list > *",
  ".steps > *",
  ".bento > *",
  ".form-section",
].join(", ");

const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const ROOT_DURATION = 760;
const CHILD_DURATION = 680;
const ROOT_STAGGER = 90;
const CHILD_STAGGER = 85;

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const waiting = new Set<Element>();
    const animations: Animation[] = [];
    const observers: IntersectionObserver[] = [];

    function markWaiting(el: Element) {
      el.classList.add("reveal-wait");
      waiting.add(el);
    }

    function play(
      el: Element,
      delay: number,
      duration: number,
      distance: number,
    ) {
      el.classList.remove("reveal-wait");
      waiting.delete(el);
      const anim = el.animate(
        [
          { opacity: 0, transform: `translateY(${distance}px)` },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration, delay, easing: EASING, fill: "backwards" },
      );
      animations.push(anim);
    }

    const frame = requestAnimationFrame(() => {
      const roots = Array.from(document.querySelectorAll(ROOT_SELECTOR));
      if (!roots.length) return;

      const viewportBottom = () => window.innerHeight;
      const isNearViewport = (el: Element) => {
        const rect = el.getBoundingClientRect();
        return rect.top < viewportBottom() * 0.96 && rect.bottom > 0;
      };

      const childObserver = new IntersectionObserver(
        (entries, observer) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .map((entry) => entry.target)
            .sort((a, b) =>
              a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
                ? -1
                : 1,
            );
          if (!visible.length) return;
          visible.forEach((el, index) => {
            observer.unobserve(el);
            play(el, Math.min(index, 5) * CHILD_STAGGER, CHILD_DURATION, 22);
          });
        },
        { rootMargin: "0px 0px -7% 0px", threshold: 0.08 },
      );
      observers.push(childObserver);

      function observeChild(el: Element) {
        markWaiting(el);
        childObserver.observe(el);
      }

      function revealChildren(children: Element[], baseDelay: number) {
        let sequence = 0;
        for (const child of children) {
          const rect = child.getBoundingClientRect();
          if (rect.top < viewportBottom() * 0.96 && rect.bottom > 0) {
            play(
              child,
              baseDelay + Math.min(sequence, 6) * CHILD_STAGGER,
              CHILD_DURATION,
              22,
            );
            sequence += 1;
          } else {
            observeChild(child);
          }
        }
      }

      const rootObserver = new IntersectionObserver(
        (entries, observer) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .map((entry) => entry.target)
            .sort((a, b) =>
              a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
                ? -1
                : 1,
            );
          if (!visible.length) return;
          visible.forEach((root, index) => {
            observer.unobserve(root);
            const delay = Math.min(index, 4) * ROOT_STAGGER;
            play(root, delay, ROOT_DURATION, 30);
            const children = Array.from(root.querySelectorAll(CHILD_SELECTOR));
            if (children.length) revealChildren(children, delay + 140);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
      );
      observers.push(rootObserver);

      let initialSequence = 0;
      for (const root of roots) {
        const children = Array.from(root.querySelectorAll(CHILD_SELECTOR));
        if (isNearViewport(root)) {
          const delay = Math.min(initialSequence, 4) * ROOT_STAGGER;
          initialSequence += 1;
          play(root, delay, ROOT_DURATION, 30);
          if (children.length) revealChildren(children, delay + 140);
        } else {
          markWaiting(root);
          for (const child of children) markWaiting(child);
          rootObserver.observe(root);
        }
      }
    });

    return () => {
      cancelAnimationFrame(frame);
      observers.forEach((observer) => observer.disconnect());
      animations.forEach((anim) => anim.cancel());
      waiting.forEach((el) => el.classList.remove("reveal-wait"));
      waiting.clear();
    };
  }, [pathname]);

  return null;
}

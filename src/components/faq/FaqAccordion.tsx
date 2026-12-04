"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { FAQS } from "@/data/faqs";
import { FaqItem } from "@/components/faq/FaqItem";

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(() => {
    if (typeof window === "undefined") return FAQS[0]?.id ?? null;
    const hashId = window.location.hash.startsWith("#faq-")
      ? window.location.hash.slice(5)
      : null;
    return FAQS.some((item) => item.id === hashId)
      ? hashId
      : FAQS[0]?.id ?? null;
  });
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      if (!hash.startsWith("#faq-")) return;

      const id = hash.slice(5);
      if (!FAQS.some((item) => item.id === id)) return;

      setOpenId(id);
      window.requestAnimationFrame(() => {
        document.getElementById(`faq-button-${id}`)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowDown") nextIndex = (index + 1) % FAQS.length;
    if (event.key === "ArrowUp") nextIndex = (index - 1 + FAQS.length) % FAQS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = FAQS.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {FAQS.map((item, index) => (
        <FaqItem
          key={item.id}
          item={item}
          index={index}
          open={openId === item.id}
          buttonRef={(node) => {
            buttonRefs.current[index] = node;
          }}
          onToggle={() => setOpenId((current) => (current === item.id ? null : item.id))}
          onKeyDown={(event) => handleKeyDown(event, index)}
        />
      ))}
    </div>
  );
}

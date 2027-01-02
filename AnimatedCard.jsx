import React, { useEffect, useRef } from "react";

// The card remains readable without IntersectionObserver or animation.
export default function AnimatedCard({ as: Element = "article", className = "", children, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const card = ref.current;
    if (!card || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        card.dataset.entered = "true";
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);
  return (
    <Element ref={ref} className={"card " + className} {...props}>
      {children}
    </Element>
  );
}

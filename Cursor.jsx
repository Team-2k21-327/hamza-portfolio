import React, { useEffect, useRef } from "react";
export default function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    const effect = ref.current;
    const mouse = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const hide = () => {
      effect.hidden = true;
    };
    const move = (e) => {
      if (e.pointerType !== "mouse" || !mouse.matches) {
        hide();
        return;
      }
      effect.hidden = false;
      effect.style.transform =
        "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      effect.classList.toggle("over-link", !!e.target.closest("a,button,[role=button]"));
    };
    document.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    mouse.addEventListener("change", hide);
    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      mouse.removeEventListener("change", hide);
    };
  }, []);
  return (
    <div className="ember" ref={ref} aria-hidden="true" hidden>
      <span />
    </div>
  );
}

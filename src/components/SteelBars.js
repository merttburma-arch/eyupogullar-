import { useEffect, useRef } from "react";

export default function SteelBars() {
    const canvas = useRef(null);

    useEffect(() => {
        const element = canvas.current;
        if (!window.WebGL2RenderingContext || !window.IntersectionObserver) {
            element.hidden = true;
            return;
        }
        const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
        let model;
        let frame;
        let disposed = false;
        let visible = false;
        let started = false;

        function render() {
            frame = null;
            const top = element.getBoundingClientRect().top;
            model.render(motion.matches ? 1 - top / window.innerHeight : 0.5);
        }

        function schedule() {
            if (visible && model && !frame) frame = requestAnimationFrame(render);
        }

        async function load() {
            started = true;
            try {
                const { createBars } = await import("./steelModel");
                if (disposed) return;
                const context = element.getContext("webgl2", { alpha: true, antialias: true });
                if (!context) {
                    element.hidden = true;
                    return;
                }
                model = createBars(element, context);
                element.classList.add("loaded");
                schedule();
            } catch {
                element.hidden = true;
            }
        }

        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible && !started) load();
            schedule();
        });
        observer.observe(element);
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            disposed = true;
            observer.disconnect();
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
            model?.dispose();
        };
    }, []);

    return <canvas className="steel-bars" aria-hidden="true" ref={canvas} />;
}

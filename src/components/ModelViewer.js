import { useEffect, useRef, useState } from "react";
import { Layers, RotateCcw, RotateCw } from "lucide-react";

function mountViewer(canvas, scene) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const target = { angle: 0.56, elevation: 0.4, separation: 0 };
    const current = { ...target, angle: 0.12 };
    let frame;
    let previousTime = 0;
    let drag = null;

    function draw(time) {
        frame = null;
        const elapsed = Math.min(50, time - previousTime);
        previousTime = time;
        const step = reducedMotion.matches || drag ? 1 : 1 - Math.exp(-elapsed / 135);
        let moving = false;
        for (const key of Object.keys(target)) {
            current[key] += (target[key] - current[key]) * step;
            if (Math.abs(target[key] - current[key]) > 0.001) moving = true;
        }
        scene.render(current.angle, current.elevation, current.separation);
        if (moving) schedule();
    }

    function schedule() {
        if (!frame) frame = requestAnimationFrame(draw);
    }

    function startDrag(event) {
        if (!event.isPrimary || event.button !== 0) return;
        drag = { left: event.clientX, top: event.clientY, ...current };
        canvas.setPointerCapture(event.pointerId);
    }

    function move(event) {
        if (!drag || !event.isPrimary) return;
        target.angle = drag.angle - (event.clientX - drag.left) * 5 / canvas.clientWidth;
        target.elevation = Math.min(0.66, Math.max(0.1, drag.elevation + (event.clientY - drag.top) * 0.002));
        schedule();
    }

    function release() {
        drag = null;
    }

    const observer = new ResizeObserver(() => {
        if (canvas.clientWidth && canvas.clientHeight) {
            scene.resize(canvas.clientWidth, canvas.clientHeight);
            schedule();
        }
    });
    observer.observe(canvas);
    canvas.addEventListener("pointerdown", startDrag);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("lostpointercapture", release);

    return {
        turn(direction) {
            target.angle += direction * Math.PI / 4;
            schedule();
        },
        separate(value) {
            target.separation = value ? 1 : 0;
            schedule();
        },
        dispose() {
            observer.disconnect();
            cancelAnimationFrame(frame);
            canvas.removeEventListener("pointerdown", startDrag);
            canvas.removeEventListener("pointermove", move);
            canvas.removeEventListener("lostpointercapture", release);
            scene.dispose();
        },
    };
}

export default function ModelViewer({ onUnavailable }) {
    const canvas = useRef(null);
    const viewer = useRef(null);
    const [ready, setReady] = useState(false);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        let disposed = false;
        const element = canvas.current;
        async function load() {
            try {
                const context = window.WebGL2RenderingContext &&
                    element.getContext("webgl2", { alpha: true, antialias: true });
                if (!context) {
                    onUnavailable();
                    return;
                }
                const { createScene } = await import("./constructionModel");
                if (disposed) return;
                viewer.current = mountViewer(element, createScene(element, context));
                setReady(true);
            } catch {
                if (!disposed) onUnavailable();
            }
        }
        load();
        element.addEventListener("webglcontextlost", onUnavailable);
        return () => {
            disposed = true;
            element.removeEventListener("webglcontextlost", onUnavailable);
            viewer.current?.dispose();
        };
    }, [onUnavailable]);

    function handleKey(event) {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            viewer.current?.turn(event.key === "ArrowLeft" ? -1 : 1);
        }
    }

    return (
        <div className="model-viewer">
            <div className="model-stage">
                {!ready && <span role="status">3B model yükleniyor…</span>}
                <canvas
                    ref={canvas}
                    role="img"
                    tabIndex={0}
                    aria-label="Vinçli şantiye maketi. Döndürmek için sürükleyin veya sağ ve sol ok tuşlarını kullanın."
                    onKeyDown={handleKey}
                />
            </div>
            <div className="model-tools" role="group" aria-label="Model kontrolleri">
                <button disabled={!ready} onClick={() => viewer.current.turn(-1)} aria-label="Modeli sola döndür">
                    <RotateCcw size={17} />
                </button>
                <button disabled={!ready} onClick={() => viewer.current.turn(1)} aria-label="Modeli sağa döndür">
                    <RotateCw size={17} />
                </button>
                <button disabled={!ready} onClick={() => {
                    viewer.current.separate(!expanded);
                    setExpanded(!expanded);
                }}>
                    <Layers size={18} /> {expanded ? "Katları birleştir" : "Katları ayır"}
                </button>
            </div>
        </div>
    );
}

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, Pause, Play, X } from "lucide-react";
import steel from "../img/demir-teslimat.webp";
import renewal from "../img/kentselDönüşüm.jpg";
import house from "../img/konut.webp";

const projects = [
    { title: "Demir Tedariki", image: steel, alt: "İnşaat demirlerinin kamyona yüklenmesi" },
    { title: "Müstakil Konut", image: house, alt: "İki katlı bahçeli evin dış cephesi" },
    { title: "Kentsel Dönüşüm", image: renewal, alt: "Eski binanın yanında yükselen yeni konutlar" },
];

function GalleryArrows({ move }) {
    return (
        <>
            <button aria-label="Önceki proje" onClick={() => move(-1)}><ArrowLeft size={21} /></button>
            <button aria-label="Sonraki proje" onClick={() => move(1)}><ArrowRight size={21} /></button>
        </>
    );
}

export default function Projects() {
    const gallery = useRef(null);
    const dialog = useRef(null);
    const swipe = useRef(null);
    const [active, setActive] = useState(1);
    const [playing, setPlaying] = useState(true);
    const [visible, setVisible] = useState(() => !window.IntersectionObserver);
    const [hovered, setHovered] = useState(false);
    const rotating = playing && visible && !hovered;
    const selected = projects[active];

    useEffect(() => {
        if (!window.IntersectionObserver) return;
        const observer = new IntersectionObserver(([entry]) => {
            setVisible(entry.intersectionRatio >= 0.35);
        }, { threshold: 0.35 });
        observer.observe(gallery.current);
        return () => observer.disconnect();
    }, []);

    function move(step) {
        setPlaying(false);
        setActive(current => (current + step + projects.length) % projects.length);
    }

    function handleKey(event) {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const step = event.key === "ArrowRight" ? 1 : -1;
        move(step);
        if (gallery.current.contains(event.target)) {
            const next = (active + step + projects.length) % projects.length;
            gallery.current.children[next].focus({ preventScroll: true });
        }
    }

    function startSwipe(event) {
        swipe.current = event.touches.length === 1 ? event.touches[0] : null;
    }

    function finishSwipe(event) {
        if (!swipe.current) return;
        const horizontal = event.changedTouches[0].clientX - swipe.current.clientX;
        const vertical = event.changedTouches[0].clientY - swipe.current.clientY;
        swipe.current = null;
        if (Math.abs(horizontal) > Math.max(48, Math.abs(vertical) * 1.5)) {
            move(horizontal < 0 ? 1 : -1);
        }
    }

    return (
        <section
            id="projects"
            className="wrap section-space"
            tabIndex={-1}
            aria-labelledby="projects-heading"
            onKeyDown={handleKey}
            onFocus={event => {
                if (event.target.matches(":focus-visible")) setPlaying(false);
            }}
        >
            <header className="projects-header">
                <p className="eyebrow">Portföy</p>
                <h2 id="projects-heading">Son projelerimiz</h2>
                <div className="gallery-controls">
                    <button
                        className="gallery-play"
                        aria-label={playing ? "Otomatik geçişi durdur" : "Otomatik geçişi başlat"}
                        onClick={() => setPlaying(!playing)}
                    >
                        <svg viewBox="0 0 48 48" aria-hidden="true" className="gallery-timer">
                            <circle
                                key={active}
                                cx="24" cy="24" r="22.5" pathLength="1"
                                style={{ animationPlayState: rotating ? "running" : "paused" }}
                                onAnimationEnd={() => {
                                    if (rotating) setActive((active + 1) % projects.length);
                                }}
                            />
                        </svg>
                        {playing ? <Pause size={16} /> : <Play size={16} />}
                    </button>
                    <GalleryArrows move={move} />
                </div>
            </header>
            <div
                ref={gallery}
                className="project-reel"
                style={{ "--tracks": projects.map((project, index) => index === active ? "3.2fr" : "1fr").join(" ") }}
                onPointerEnter={event => {
                    if (event.pointerType === "mouse") setHovered(true);
                }}
                onPointerLeave={() => setHovered(false)}
                onTouchStart={startSwipe}
                onTouchEnd={finishSwipe}
            >
                {projects.map((project, index) => (
                    <button
                        key={project.title}
                        className="project-panel"
                        aria-current={index === active ? "true" : undefined}
                        aria-label={`${project.title} görselini büyüt`}
                        aria-haspopup="dialog"
                        onPointerMove={event => {
                            if (event.pointerType === "mouse" && index !== active) setActive(index);
                        }}
                        onFocus={event => {
                            if (event.target.matches(":focus-visible")) setActive(index);
                        }}
                        onClick={() => {
                            setPlaying(false);
                            setActive(index);
                            dialog.current.showModal();
                        }}
                    >
                        <img loading="lazy" src={project.image} alt="" />
                        <span className="project-index">0{index + 1}</span>
                        <span className="project-spine">{project.title}</span>
                        <span className="project-caption">
                            {project.title}
                            <span className="project-expand"><Maximize2 size={21} /></span>
                        </span>
                    </button>
                ))}
            </div>
            <p className="sr-only" aria-live={rotating ? "off" : "polite"}>
                {active + 1} / {projects.length} — {selected.title}
            </p>
            <dialog ref={dialog} aria-labelledby="project-title" onClick={event => {
                if (event.target === dialog.current) dialog.current.close();
            }}>
                <div className="gallery-controls">
                    <h3 id="project-title" aria-live="polite">{selected.title}</h3>
                    <GalleryArrows move={move} />
                    <button aria-label="Görseli kapat" onClick={() => dialog.current.close()}><X /></button>
                </div>
                <img
                    src={selected.image}
                    alt={selected.alt}
                    loading="lazy"
                    onTouchStart={startSwipe}
                    onTouchEnd={finishSwipe}
                />
            </dialog>
        </section>
    );
}

import { useCallback, useEffect, useRef, useState } from "react";
import {
    ArrowDown, ArrowUpRight, BadgeCheck, Building2, ChartNoAxesCombined, DraftingCompass,
    Box, HardHat, Image, Menu, Mouse, Truck, X,
} from "lucide-react";
import site from "../img/santiye.webp";
import drawing from "../img/teknik-cizim.webp";
import ModelViewer from "./ModelViewer";

const sections = [
    ["home", "Ana Sayfa"],
    ["prices", "Demir Fiyatları"],
    ["about", "Hakkımızda"],
    ["services", "Hizmetler"],
    ["projects", "Projeler"],
    ["contact", "İletişim"],
];

export function goToSection(id) {
    const section = document.getElementById(id);
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start" });
}

function Brand() {
    return (
        <button className="brand" onClick={() => goToSection("home")} aria-label="Eyüboğulları İnşaat ana sayfa">
            <svg viewBox="0 0 48 52" width="46" height="50" fill="currentColor" aria-hidden="true">
                <path d="M22 1 2 12.5v27L22 51v-8.7L9.5 35v-7l12.5 7.2v-8.7L9.5 19.3V17L22 9.8Z" />
                <path fill="var(--accent)" d="M26 1 46 12.5v27L26 51v-8.7L38.5 35v-7L26 35.2v-8.7l12.5-7.2V17L26 9.8Z" />
            </svg>
            <span>EYÜBOĞULLARI<small>İNŞAAT</small></span>
        </button>
    );
}

export function Navbar() {
    const [open, setOpen] = useState(false);
    const [current, setCurrent] = useState("home");
    const toggle = useRef(null);

    useEffect(() => {
        const targets = sections.map(([id]) => document.getElementById(id));
        const trackSection = () => {
            const active = targets.filter(target => target.getBoundingClientRect().top <= window.innerHeight * 0.32);
            setCurrent(active.length ? active[active.length - 1].id : "home");
        };
        trackSection();
        window.addEventListener("scroll", trackSection, { passive: true });
        return () => window.removeEventListener("scroll", trackSection);
    }, []);

    const navigate = (id) => {
        setOpen(false);
        goToSection(id);
    };

    return (
        <header
            className="site-header"
            onKeyDown={event => {
                if (open && event.key === "Escape") {
                    setOpen(false);
                    toggle.current.focus();
                }
            }}
            onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
            }}
        >
            <div className="wrap header-inner">
                <Brand />
                <button
                    ref={toggle}
                    className="menu-toggle"
                    aria-controls="site-nav"
                    aria-expanded={open}
                    aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
                    onClick={() => setOpen(!open)}
                >
                    {open ? <X /> : <Menu />}
                </button>
                <nav id="site-nav" aria-label="Ana menü" className={open ? "is-open" : ""}>
                    {sections.map(([id, title]) => (
                        <button key={id} aria-current={id === current ? "location" : undefined} onClick={() => navigate(id)}>
                            {title}
                        </button>
                    ))}
                </nav>
                <button onClick={() => navigate("contact")} className="action primary">
                    Teklif Al <ArrowUpRight size={19} />
                </button>
            </div>
        </header>
    );
}

const stats = [
    { icon: Building2, number: "25", suffix: "+", label: "Tamamlanan Bina" },
    { icon: Truck, number: "50.000", suffix: "+", label: "Ton Yıllık Demir Satışı" },
    { icon: HardHat, number: "6", label: "Yıllık Tecrübe" },
    { icon: BadgeCheck, number: "A", suffix: "+", label: "Kalite Standardı" },
];

export function Hero() {
    const [view, setView] = useState("model");
    const [unavailable, setUnavailable] = useState(false);
    const handleUnavailable = useCallback(() => {
        setUnavailable(true);
        setView("photo");
    }, []);

    return (
        <section id="home" tabIndex={-1} aria-labelledby="intro-title">
            <div className={`hero ${view}`}>
                {view !== "model" && <>
                    <img className="hero-photo" src={site} alt="" />
                    <img className="hero-drawing" src={drawing} alt="" />
                </>}
                <div className="wrap hero-inner">
                    <div className="hero-copy">
                        <p className="eyebrow">İnşaat &amp; Demir Çelik</p>
                        <h1 id="intro-title">Yapılarınızın<br />Temelindeki <em>Güç</em></h1>
                        <p className="intro">
                            Anahtar teslim inşaat projelerinden şantiyenize demir çelik tedarikine kadar her aşamada yanınızdayız.
                        </p>
                        <div className="hero-actions">
                            <button className="action primary" onClick={() => goToSection("prices")}>
                                <ChartNoAxesCombined size={20} /> Demir Fiyatları
                            </button>
                            <button className="action outline-light" onClick={() => goToSection("projects")}>
                                Projelerimiz <ArrowUpRight size={20} />
                            </button>
                        </div>
                    </div>
                    {view === "model" && <ModelViewer onUnavailable={handleUnavailable} />}
                    <div className="hero-base">
                        <button className="scroll-cue" onClick={() => goToSection("prices")}>
                            <Mouse size={21} strokeWidth={1.6} /><ArrowDown size={21} /> Aşağı kaydır
                        </button>
                        <div className="view-switch" role="group" aria-label="Şantiye görünümü">
                            {!unavailable && (
                                <button aria-pressed={view === "model"} onClick={() => setView("model")}>
                                    <Box size={18} /> 3B Model
                                </button>
                            )}
                            <button aria-pressed={view === "photo"} onClick={() => setView("photo")}>
                                <Image size={17} /> Fotoğraf
                            </button>
                            <button aria-pressed={view === "blueprint"} onClick={() => setView("blueprint")}>
                                <DraftingCompass size={18} /> Teknik Çizim
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <dl className="wrap stats">
                {stats.map(({ icon: Icon, number, suffix, label }) => (
                    <div key={label}>
                        <dt><Icon strokeWidth={1.55} />{label}</dt>
                        <dd>{number}<em>{suffix}</em></dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

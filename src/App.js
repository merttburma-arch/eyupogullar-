import { useState } from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import {
    ArrowRight, ArrowUp, ArrowUpRight, Building2, Check, Hammer,
    Mail, MapPin, Phone, Truck,
} from "lucide-react";
import AdminPanel from "./components/AdminPanel";
import { goToSection, Hero, Navbar } from "./components/Hero";
import PriceList from "./components/PriceList";
import Projects from "./components/Projects";
import kaptan from "./img/kaptan.png";
import tosyali from "./img/tosyalı.png";
import yesil from "./img/yesıl.png";
import kardemir from "./img/kardemir.webp";
import icdas from "./img/icdas.png";
import icc from "./img/içc.png";
import diler from "./img/diler.png";
import colakoglu from "./img/colakıglu.png";
import team from "./img/ofis.webp";
import "@fontsource-variable/manrope";
import "@fontsource/barlow-condensed/800.css";
import "./App.css";
import "./components/ModelViewer.css";
import "./components/Projects.css";

const API_BASE = "https://backend-production-a12c.up.railway.app";

const partners = [
    { name: "İÇDAŞ", logo: icdas },
    { name: "KAPTAN GRUP", logo: kaptan },
    { name: "İDÇ", logo: icc },
    { name: "KARDEMİR", logo: kardemir },
    { name: "ÇOLAKOĞLU", logo: colakoglu },
    { name: "TOSYALI", logo: tosyali },
    { name: "DİLER", logo: diler },
    { name: "YEŞİL", logo: yesil },
];

function Partners() {
    return (
        <section className="partners wrap">
            <h2 className="text-center">Çözüm ortaklarımız ve tedarikçilerimiz</h2>
            <div className="grid grid-cols-4 lg:grid-cols-8 items-center gap-5 lg:gap-8">
                {partners.map(({ name, logo }) => (
                    <img key={name} src={logo} alt={name} loading="lazy" />
                ))}
            </div>
        </section>
    );
}

function About() {
    return (
        <section id="about" tabIndex={-1} className="section-space">
            <div className="wrap about-panel">
                <img src={team} alt="Şantiye sahasını inceleyen inşaat ekibi" loading="lazy" />
                <div>
                    <p className="eyebrow">Hakkımızda</p>
                    <h2>6 yıllık tecrübeyle<br />güven inşa ediyoruz</h2>
                    <p className="body-copy">
                        Eyüboğulları İnşaat olarak İstanbul’da konut ve ticari yapılar inşa ediyoruz.
                        Demir çelik tedarikinde, malzeme seçiminden şantiyeye teslimata kadar
                        işin her adımını ekibimizle takip ediyoruz.
                    </p>
                    <ul className="grid gap-3 mt-7 font-bold">
                        {["Zamanında ve eksiksiz teslimat", "Sertifikalı yapı malzemeleri", "Projeye özel çözümler"].map(item => (
                            <li key={item} className="flex items-center gap-3"><Check size={19} />{item}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}

const services = [
    {
        icon: Building2,
        title: "Müteahhitlik ve inşaat",
        text: "Konut ve ticari yapıların temelinden çatıya tüm inşaat sürecini yönetiyor, projeleri anahtar teslim tamamlıyoruz.",
    },
    {
        icon: Truck,
        title: "Demir çelik satışı",
        text: "İÇDAŞ, Kaptan ve İDÇ bayiliklerimizle farklı çaplardaki inşaat demirlerini doğrudan şantiyenize teslim ediyoruz.",
    },
    {
        icon: Hammer,
        title: "Kentsel dönüşüm",
        text: "Eski ve riskli yapıların yerine güncel deprem yönetmeliğine uygun, modern yaşam alanları inşa ediyoruz.",
    },
];

function Services() {
    return (
        <section id="services" tabIndex={-1} className="section-space">
            <div className="wrap">
                <p className="eyebrow">Hizmetler</p>
                <h2>Faaliyet alanlarımız</h2>
                <div className="service-grid">
                    {services.map(({ title, icon: Icon, text }, index) => (
                        <article key={title}>
                            <div className="flex justify-between items-center" aria-hidden="true">
                                <Icon size={38} strokeWidth={1.6} /> <span>0{index + 1}</span>
                            </div>
                            <h3>{title}</h3>
                            <p className="body-copy">{text}</p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

const Contact = () => {
    const [formData, setFormData] = useState({
        name: "",
        surname: "",
        email: "",
        message: "",
    });
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ show: false, message: "", type: "" });

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData(previous => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setAlert({ show: false, message: "", type: "" });

        try {
            const response = await fetch(`${API_BASE}/api/contact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                setAlert({ show: true, message: data.message || "Mesaj gönderildi!", type: "success" });
                setFormData({ name: "", surname: "", email: "", message: "" });
            } else {
                setAlert({ show: true, message: data.error || "Mesaj gönderilemedi.", type: "error" });
            }
        } catch (error) {
            setAlert({
                show: true,
                message: "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin.",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <section id="contact" tabIndex={-1} className="section-space">
            <div className="wrap">
                <div className="contact-layout">
                    <div>
                        <p className="eyebrow">İletişim</p>
                        <h2>Projenizi konuşalım</h2>
                        <p className="body-copy">
                            Ücretsiz keşif ve fiyat teklifi için formu doldurun veya doğrudan bize ulaşın.
                        </p>
                        <address className="grid mt-7 not-italic">
                            <a href="tel:+905330482257"><Phone />+90 (533) 048 22 57</a>
                            <a href="mailto:eyubogullariinsaat@gmail.com"><Mail />eyubogullariinsaat@gmail.com</a>
                            <a href="https://maps.google.com/maps?q=Çobançeşme,+Sanayi+Cd.+No:+44,+Bahçelievler/İstanbul" target="_blank" rel="noreferrer">
                                <MapPin />Nish İstanbul, Çobançeşme, Sanayi Cd. No. 44<br />
                                34196 Bahçelievler / İstanbul <ArrowUpRight />
                            </a>
                        </address>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-2 gap-4">
                            <label>Adınız
                                <input name="name" autoComplete="given-name" value={formData.name} onChange={handleChange} required />
                            </label>
                            <label>Soyadınız
                                <input name="surname" autoComplete="family-name" value={formData.surname} onChange={handleChange} required />
                            </label>
                        </div>
                        <label>E-posta adresiniz
                            <input type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} required />
                        </label>
                        <label>Mesajınız
                            <textarea name="message" rows="4" value={formData.message} onChange={handleChange} required />
                        </label>
                        {alert.show && <p role="status" className={alert.type}>{alert.message}</p>}
                        <button type="submit" disabled={loading} className="action primary">
                            {loading ? "Gönderiliyor…" : "Mesaj Gönder"} <ArrowRight size={19} />
                        </button>
                    </form>
                </div>
                <iframe
                    src="https://maps.google.com/maps?q=Çobançeşme,+Sanayi+Cd.+No:+44,+Bahçelievler/İstanbul&t=&z=15&ie=UTF8&iwloc=&output=embed"
                    width="100%"
                    height="320"
                    allowFullScreen
                    loading="lazy"
                    title="Eyüboğulları ofis konumu"
                />
            </div>
        </section>
    );
};

function HomePage() {
    return (
        <div className="homepage antialiased">
            <button className="skip-link" onClick={() => goToSection("home")}>İçeriğe geç</button>
            <Navbar />
            <main>
                <Hero />
                <PriceList apiBase={API_BASE} />
                <Partners />
                <About />
                <Services />
                <Projects />
                <Contact />
            </main>
            <footer>
                <div className="wrap flex items-center justify-between gap-5">
                    <p>© {new Date().getFullYear()} Eyüboğulları İnşaat ve Yapı Malzemeleri A.Ş. Tüm hakları saklıdır.</p>
                    <button aria-label="Başa dön" onClick={() => goToSection("home")}><ArrowUp size={22} /></button>
                </div>
            </footer>
        </div>
    );
}

function App() {
    return (
        <HashRouter>
            <Routes>
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="/" element={<HomePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </HashRouter>
    );
}

export default App;

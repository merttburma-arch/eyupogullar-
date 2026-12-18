import { useEffect, useState } from "react";
import SteelBars from "./SteelBars";
import { AlertCircle, ChevronDown, CircleCheck, MapPin, MessageCircle, Phone } from "lucide-react";

const samplePrices = {
    basePrices: { p8: 24500, p10: 24200, p12: 23900 },
    districts: [
        { name: "Esenyurt", cost: 0 },
        { name: "Beylikdüzü", cost: 50 },
        { name: "Avcılar", cost: 100 },
        { name: "Büyükçekmece", cost: 150 },
        { name: "Bağcılar", cost: 150 },
        { name: "Bahçelievler", cost: 150 },
        { name: "Küçükçekmece", cost: 150 },
        { name: "Bakırköy", cost: 200 },
        { name: "Bayrampaşa", cost: 200 },
        { name: "Esenler", cost: 200 },
        { name: "Güngören", cost: 200 },
        { name: "Zeytinburnu", cost: 250 },
        { name: "Başakşehir", cost: 250 },
        { name: "Eyüpsultan", cost: 250 },
        { name: "Gaziosmanpaşa", cost: 250 },
        { name: "Kağıthane", cost: 250 },
        { name: "Sultangazi", cost: 300 },
        { name: "Fatih", cost: 300 },
        { name: "Beyoğlu", cost: 300 },
        { name: "Şişli", cost: 300 },
        { name: "Üsküdar", cost: 350 },
        { name: "Ümraniye", cost: 350 },
        { name: "Kadıköy", cost: 350 },
        { name: "Ataşehir", cost: 300 },
        { name: "Kartal", cost: 300 },
        { name: "Maltepe", cost: 300 },
        { name: "Beşiktaş", cost: 350 },
        { name: "Çekmeköy", cost: 350 },
        { name: "Pendik", cost: 350 },
        { name: "Sancaktepe", cost: 400 },
        { name: "Sultanbeyli", cost: 400 },
        { name: "Beykoz", cost: 400 },
        { name: "Sarıyer", cost: 400 },
        { name: "Tuzla", cost: 400 },
        { name: "Arnavutköy", cost: 400 },
        { name: "Çatalca", cost: 600 },
        { name: "Silivri", cost: 700 },
        { name: "Şile", cost: 800 },
    ],
};

const sizes = [
    ["p8", "8"],
    ["p10", "10"],
    ["p12", "12 – 32"],
];

export default function PriceList({ apiBase }) {
    const [prices, setPrices] = useState(null);
    const [district, setDistrict] = useState("Esenyurt");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        let cancelled = false;

        async function fetchPrices() {
            try {
                const response = await fetch(`${apiBase}/api/prices`, { signal: controller.signal });
                if (!response.ok) throw new Error();
                const data = await response.json();
                if (!data.districts?.length ||
                    !data.districts.every(item => item.name && Number.isFinite(item.cost)) ||
                    !sizes.every(([key]) => Number.isFinite(data.basePrices?.[key]))) {
                    throw new Error();
                }
                if (!cancelled) setPrices(data);
            } catch {
                if (!cancelled) setPrices(samplePrices);
            } finally {
                clearTimeout(timeout);
            }
        }

        fetchPrices();
        return () => {
            cancelled = true;
            controller.abort();
            clearTimeout(timeout);
        };
    }, [apiBase, attempt]);

    const selected = prices?.districts.find(item => item.name === district) || prices?.districts[0];
    const updated = Date.parse(prices?.lastUpdated);
    const order = `Merhaba, ${selected?.name} için sipariş vermek istiyorum.`;

    return (
        <section id="prices" tabIndex={-1} className="section-space">
            <div className="wrap price-layout">
                <div>
                    <p className="eyebrow">Şantiye teslim</p>
                    <h2>Demir fiyatları</h2>
                    <SteelBars />
                    <label htmlFor="district" className="block font-bold mb-2">Teslimat ilçesi</label>
                    <div className="district-field">
                        <MapPin size={21} />
                        <select
                            id="district"
                            value={selected?.name || ""}
                            disabled={!prices}
                            onChange={event => setDistrict(event.target.value)}
                        >
                            {!prices && <option value="">Yükleniyor…</option>}
                            {prices?.districts.map(({ name }) => <option key={name}>{name}</option>)}
                        </select>
                        <ChevronDown size={18} />
                    </div>
                    <p className="price-note flex items-center gap-2">
                        <CircleCheck size={18} /> Fiyatlara KDV ve nakliye dahildir.
                    </p>
                </div>

                <div className="price-panel" aria-busy={!prices}>
                    {!prices ? <p role="status">Fiyat listesi yükleniyor…</p> : (
                        <>
                            {prices === samplePrices && (
                                <div role="alert" className="price-warning">
                                    <AlertCircle size={19} />
                                    Örnek fiyatlar gösteriliyor. Güncel listeye ulaşılamadı.
                                    <button onClick={() => { setPrices(null); setAttempt(attempt + 1); }}>Yeniden dene</button>
                                </div>
                            )}
                            <table className="w-full">
                                <caption aria-live="polite">
                                    <span>{selected.name} · İstanbul</span>
                                    {Number.isFinite(updated) && (
                                        <span>Güncelleme {new Date(updated).toLocaleDateString("tr-TR")}</span>
                                    )}
                                </caption>
                                <thead>
                                    <tr>
                                        <th scope="col">İnşaat demiri</th>
                                        <th scope="col">Ton fiyatı</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sizes.map(([key, diameter]) => (
                                        <tr key={key}>
                                            <th scope="row">Ø {diameter} mm <span>B420C</span></th>
                                            <td>{(prices.basePrices[key] + selected.cost).toLocaleString("tr-TR")} ₺</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="order-actions">
                                <a className="action dark" href={`https://wa.me/905330482257?text=${encodeURIComponent(order)}`}>
                                    <MessageCircle size={18} /> WhatsApp Sipariş
                                </a>
                                <a className="action" href="tel:+905330482257"><Phone size={17} /> Hemen Ara</a>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}

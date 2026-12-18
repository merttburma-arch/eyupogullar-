import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Hero } from "./components/Hero";
import PriceList from "./components/PriceList";
import Projects from "./components/Projects";
import { createScene } from "./components/constructionModel";

jest.mock("./components/constructionModel", () => ({ createScene: jest.fn() }));

test("falls back to photo and drawing when WebGL is unavailable", () => {
    render(<Hero />);
    expect(screen.queryByRole("button", { name: "3B Model" })).not.toBeInTheDocument();
    const photo = screen.getByRole("button", { name: "Fotoğraf" });
    const drawing = screen.getByRole("button", { name: "Teknik Çizim" });

    expect(photo).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(drawing);
    expect(drawing).toHaveAttribute("aria-pressed", "true");
    expect(photo).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(photo);
    expect(drawing).toHaveAttribute("aria-pressed", "false");
});

test("rotates, separates and releases the model when switching views", async () => {
    const originalWebGL = window.WebGL2RenderingContext;
    const originalObserver = window.ResizeObserver;
    const originalMatch = window.matchMedia;
    const context = jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({});
    const scene = { render: jest.fn(), dispose: jest.fn() };
    createScene.mockReturnValue(scene);
    window.WebGL2RenderingContext = jest.fn();
    window.ResizeObserver = jest.fn(() => ({ observe: jest.fn(), disconnect: jest.fn() }));
    window.matchMedia = () => ({ matches: true });
    try {
        render(<Hero />);
        const separate = screen.getByRole("button", { name: "Katları ayır" });
        await waitFor(() => expect(separate).toBeEnabled());
        fireEvent.click(separate);
        await waitFor(() => expect(scene.render).toHaveBeenCalledWith(expect.any(Number), expect.any(Number), 1));
        const [initialAngle] = scene.render.mock.calls[0];
        fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowRight" });
        await waitFor(() => expect(scene.render.mock.calls.at(-1)[0]).not.toBe(initialAngle));
        fireEvent.click(screen.getByRole("button", { name: "Katları birleştir" }));
        await waitFor(() => expect(scene.render).toHaveBeenLastCalledWith(expect.any(Number), expect.any(Number), 0));
        fireEvent.click(screen.getByRole("button", { name: "Fotoğraf" }));
        expect(scene.dispose).toHaveBeenCalledTimes(1);
    } finally {
        context.mockRestore();
        window.WebGL2RenderingContext = originalWebGL;
        window.ResizeObserver = originalObserver;
        window.matchMedia = originalMatch;
    }
});

describe("project gallery", () => {
    test("wraps project selection, stops rotation and moves keyboard focus", () => {
        render(<Projects />);
        const next = screen.getByRole("button", { name: "Sonraki proje" });
        const first = screen.getByRole("button", { name: /Demir Tedariki/ });
        const last = screen.getByRole("button", { name: /Kentsel Dönüşüm/ });
        fireEvent.click(next);
        expect(last).toHaveAttribute("aria-current", "true");
        expect(screen.getByRole("button", { name: "Otomatik geçişi başlat" })).toBeEnabled();
        fireEvent.keyDown(last, { key: "ArrowRight" });
        expect(first).toHaveAttribute("aria-current", "true");
        expect(first).toHaveFocus();
        fireEvent.keyDown(first, { key: "ArrowLeft" });
        expect(last).toHaveFocus();
    });

    test("changes panels on horizontal swipes but preserves vertical scrolling", () => {
        render(<Projects />);
        const panel = screen.getByRole("button", { name: /Müstakil Konut/ });
        const touches = [{ clientX: 230, clientY: 250 }];
        fireEvent.touchStart(panel, { touches });
        fireEvent.touchEnd(panel, { changedTouches: [{ clientX: 180, clientY: 40 }] });
        expect(panel).toHaveAttribute("aria-current", "true");
        fireEvent.touchStart(panel, { touches });
        fireEvent.touchEnd(panel, { changedTouches: [{ clientX: 48, clientY: 260 }] });
        expect(screen.getByRole("button", { name: /Kentsel Dönüşüm/ })).toHaveAttribute("aria-current", "true");
    });
});

describe("delivery prices", () => {
    const originalFetch = global.fetch;
    const response = {
        ok: true,
        json: async () => ({
            basePrices: { p8: 30000, p10: 29500, p12: 29000 },
            districts: [{ name: "Avcılar", cost: 0 }, { name: "Şişli", cost: 250 }],
        }),
    };

    beforeEach(() => {
        global.fetch = jest.fn().mockResolvedValue(response);
    });

    afterEach(() => {
        global.fetch = originalFetch;
    });

    test("uses the available district for the prices and order link", async () => {
        render(<PriceList apiBase="" />);
        const district = screen.getByRole("combobox", { name: "Teslimat ilçesi" });
        expect(await screen.findByText("30.000 ₺")).toBeInTheDocument();
        expect(district).toHaveValue("Avcılar");

        fireEvent.change(district, { target: { value: "Şişli" } });
        expect(screen.getByText("30.250 ₺")).toBeInTheDocument();
        expect(screen.getByText("29.750 ₺")).toBeInTheDocument();
        expect(screen.getByText("29.250 ₺")).toBeInTheDocument();
        const order = screen.getByRole("link", { name: "WhatsApp Sipariş" });
        expect(decodeURIComponent(order.href)).toContain("Şişli");
    });

    test("marks sample prices and supports retry after a server failure", async () => {
        global.fetch.mockResolvedValueOnce({ ok: false });
        render(<PriceList apiBase="" />);
        expect(await screen.findByRole("alert")).toHaveTextContent("Örnek fiyatlar");
        fireEvent.click(screen.getByRole("button", { name: "Yeniden dene" }));
        expect(await screen.findByText("30.000 ₺")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});

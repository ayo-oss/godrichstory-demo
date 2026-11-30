// Rotate03ImageTiltHover - 같은 항목 vanilla index.html 의 React 판. 변수는 props 로 받는다
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import styles from "./Rotate03ImageTiltHover.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

type Props = {
    /** 호버 상태로 가는 시간 (scss $tilt-ms) */
    tiltMs?: string;
    /** 살짝 미끄러지며 멈춘다 */
    easing?: string;
    /** 반사 하이라이트 색 */
    color?: string;
    /** s03 PIVOT: 회전의 기준점. 50% 50% → 0% 50% 으로 바꾸면 왼쪽 모서리를 축으로 도는 카드가 된다 */
    pivot?: string;
    /** 격자 미리보기 여부 — 사람이 건드리면 꺼진다 */
    demo?: boolean;
};

type Card = { id: string; cap: string };

const CARDS: Card[] = [
    { id: "l", cap: "봄 언덕" },
    { id: "m", cap: "여름 바다" },
    { id: "r", cap: "가을 산" },
];

const RX = 80;   // 반사가 가로지르는 타원의 가로 반지름 (px) — scss demo-glare 과 같은 공식
const RY = 40;   // 세로 반지름 (px)

function Scene({ uid, id }: { uid: string; id: string }) {
    // 자체 그라디언트 + SVG 장면 — gradient id 는 인스턴스마다 고유 (같은 페이지에 여러 개 놓아도 충돌 없음)
    const g = (n: string): string => uid + "-" + n;
    if (id === "l") {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 124">
                <defs>
                    <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe9fb" /><stop offset="1" stopColor="#f5f1fb" /></linearGradient>
                    <linearGradient id={g("hill")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a3d9c0" /><stop offset="1" stopColor="#74c3a2" /></linearGradient>
                </defs>
                <rect width="170" height="124" fill={"url(#" + g("sky") + ")"}></rect>
                <circle cx="132" cy="30" r="13" fill="#ffe3a8"></circle>
                <path d="M0 78 Q42 50 88 74 T170 68 V124 H0 Z" fill={"url(#" + g("hill") + ")"}></path>
                <path d="M0 98 Q60 80 120 98 T170 92 V124 H0 Z" fill="#5fb590" opacity="0.9"></path>
                <g fill="#fff" opacity="0.8"><ellipse cx="44" cy="30" rx="16" ry="6"></ellipse><ellipse cx="58" cy="27" rx="10" ry="5"></ellipse></g>
            </svg>
        );
    }
    if (id === "m") {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 124">
                <defs>
                    <linearGradient id={g("sea")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b4cdf0" /><stop offset="1" stopColor="#8fb4dd" /></linearGradient>
                </defs>
                <rect width="170" height="124" fill="#fdebd6"></rect>
                <circle cx="52" cy="44" r="17" fill="#ffdfa8"></circle>
                <rect y="60" width="170" height="64" fill={"url(#" + g("sea") + ")"}></rect>
                <g stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7"><path d="M14 78 h28"></path><path d="M70 90 h36"></path><path d="M118 74 h30"></path><path d="M28 104 h44"></path></g>
            </svg>
        );
    }
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 124">
            <defs>
                <linearGradient id={g("dusk")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9dcf6" /><stop offset="1" stopColor="#f9dbe4" /></linearGradient>
                <linearGradient id={g("mt")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a795d8" /><stop offset="1" stopColor="#8673c4" /></linearGradient>
            </defs>
            <rect width="170" height="124" fill={"url(#" + g("dusk") + ")"}></rect>
            <circle cx="124" cy="32" r="12" fill="#fff6d8"></circle>
            <path d="M0 96 L46 46 L78 84 L108 40 L170 100 V124 H0 Z" fill={"url(#" + g("mt") + ")"}></path>
            <path d="M46 46 L58 59 L52 62 L40 52 Z" fill="#fff" opacity="0.7"></path>
        </svg>
    );
}

export default function Rotate03ImageTiltHover({ tiltMs = "420ms", easing = "ease-out", color = "#ffffff", pivot = "50% 50%", demo = true }: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [preview, setPreview] = useState(demo);
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 인스턴스 고유 id 접두사 — SVG gradient id 충돌 방지
    const uid = useRef<string>("r3" + Math.random().toString(36).slice(2, 8)).current ?? "r3";

    useEffect(() => {
        const rootQ = rootRef.current;
        const innerQ = rootQ ? (rootQ.querySelector('[data-role="inner"]') as HTMLElement | null) : null;
        if (!rootQ || !innerQ) { return; }
        const rootEl: HTMLElement = rootQ;
        const innerEl: HTMLElement = innerQ;
        // 480×300 고정판을 무대 폭에 맞춘다 (543 골격)
        function fit(): void {
            innerEl.style.transform = "scale(" + (rootEl.clientWidth / 480) + ")";
        }
        fit();
        window.addEventListener("resize", fit);
        return () => { window.removeEventListener("resize", fit); };
    }, []);

    // 반사 위치 = 포인터가 카드 중심에서 이루는 각도 θ 의 (RX·sin θ, RY·cos θ) — demo-glare 키프레임과 같은 공식
    function placeGlare(card: HTMLElement, ev: ReactPointerEvent<HTMLElement>): void {
        const glare = card.querySelector('[data-role="glare"]') as HTMLElement | null;
        if (!glare) { return; }
        const box = card.getBoundingClientRect();
        const k = box.width / 170;
        const dx = (ev.clientX - (box.left + box.width / 2)) / k;
        const dy = (ev.clientY - (box.top + box.height / 2)) / k;
        const theta = Math.atan2(dy, dx);
        glare.style.setProperty("--gx", (RX * Math.sin(theta)).toFixed(1));
        glare.style.setProperty("--gy", (RY * Math.cos(theta)).toFixed(1));
    }

    const vars = { "--tilt-ms": tiltMs, "--easing": easing, "--glare": color, "--pivot": pivot } as CSSProperties;

    return (
        <div ref={rootRef} className={cx("tl") + (preview ? " is-demo" : "")} style={vars}>
            <div className={cx("tl__in")} data-role="inner">
                <p className={cx("tl__title")}>{"포인터를 올려 보세요"}</p>
                <div className={cx("tl__row")}>
                    {CARDS.map((c) => (
                        <figure
                            key={c.id}
                            className={cx("tl__card tl__card--" + c.id)}
                            onPointerMove={(ev: ReactPointerEvent<HTMLElement>) => { if (!reduced) { placeGlare(ev.currentTarget, ev); } }}
                            onPointerEnter={() => { setPreview(false); }}
                        >
                            <div className={cx("tl__img")} aria-hidden="true"><Scene uid={uid} id={c.id}></Scene></div>
                            <figcaption className={cx("tl__cap")}>{c.cap}</figcaption>
                            <span className={cx("tl__glare")} data-role="glare" aria-hidden="true"></span>
                        </figure>
                    ))}
                </div>
            </div>
        </div>
    );
}

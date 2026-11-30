// Gradient01LinearAngle - 같은 항목 vanilla index.html 의 React 판. props 로 변수 3개를 CSS 변수로 내린다
import { type CSSProperties, useEffect, useRef, useState } from "react";
import styles from "./Gradient01LinearAngle.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

type Props = {
    /** 선형 그라디언트 각도 (기본 135deg, 변형 s01: 90deg) */
    gradAngle?: string;
    /** 두 색이 섞이는 구간 (기본 0% = 띠, 변형 s02: 35% = 안개) */
    stopSoft?: string;
    /** 아이콘 강조 색 */
    color?: string;
    /** 사람이 올렸을 때 자동 시연을 멈춘다 */
    demo?: boolean;
};


export default function Gradient01LinearAngle({ gradAngle = "135deg", stopSoft = "0%", color = "#ffc49f", demo = true }: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [isDemo, setIsDemo] = useState<boolean>(demo);
    const [angle, setAngle] = useState<number>(135);

    useEffect(() => {
        const hit = rootRef.current;
        if (!hit) {
            return;
        }
        const rootEl: HTMLElement = hit;
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        let raf = 0;
        function frame(): void {
            const raw = getComputedStyle(rootEl).getPropertyValue("--a").trim();
            const v = parseFloat(raw);
            if (!Number.isNaN(v)) {
                setAngle((prev) => (Math.round(prev) === Math.round(v) ? prev : v));
            }
            raf = requestAnimationFrame(frame);
        }
        if (!mq.matches && isDemo) {
            raf = requestAnimationFrame(frame);
        }
        return function () {
            cancelAnimationFrame(raf);
        };
    }, [isDemo]);

    return (
        <main className={cx("stage")}>
            <div
                ref={rootRef}
                className={cx("ez") + (isDemo ? " is-demo" : "")}
                style={{ "--a": gradAngle, "--soft": stopSoft, "--accent": color } as CSSProperties}
                onPointerEnter={(): void => setIsDemo(false)}
                onPointerLeave={(): void => setIsDemo(demo)}
            >
                <div className={cx("board")} aria-hidden="true"></div>
                <div className={cx("shine")} aria-hidden="true"></div>

                <section className={cx("hero")}>
                    <p className={cx("eyebrow")}>
                        <svg className={cx("ic")} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,128l-72,72V56Z" opacity="0.2" /><path d="M221.66,122.34l-72-72A8,8,0,0,0,136,56v64H40a8,8,0,0,0,0,16h96v64a8,8,0,0,0,13.66,5.66l72-72A8,8,0,0,0,221.66,122.34ZM152,180.69V75.31L204.69,128Z" /></svg>
                        {'가을 시즌 오픈'}
                    </p>
                    <h1>{'새로운 계절,'}<br />{'새로운 빛'}</h1>
                </section>

                <button className={cx("cta")} type="button">{'지금 시작하기'}</button>

                <p className={cx("readout")} data-role="angle">
                    <span className={cx("val")}>{Math.round(angle)}°</span> <span className={cx("unit")}>{'선형'}</span>
                </p>
            </div>
        </main>
    );
}

// Gradient03DriftMove - 같은 항목 vanilla index.html 의 React 판. props 로 변수 3개를 CSS 변수로 내린다
import { type CSSProperties, useEffect, useRef, useState } from "react";
import styles from "./Gradient03DriftMove.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

type Props = {
    /** 한 방향으로 흐르는 시간 (기본 12000ms, 변형 s03: 4000ms) */
    driftMs?: string;
    /** 흐름의 시간 곡선 (기본 linear) */
    easing?: string;
    /** 아이콘 강조 색 */
    color?: string;
    /** 사람이 올렸을 때 자동 시연을 멈춘다 */
    demo?: boolean;
};

export default function Gradient03DriftMove({ driftMs = "12000ms", easing = "linear", color = "#ffc49f", demo = true }: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [isDemo, setIsDemo] = useState<boolean>(demo);
    const [drift, setDrift] = useState<number>(0);

    useEffect(() => {
        const hit = rootRef.current;
        if (!hit) {
            return;
        }
        const surfHit = hit.querySelector('[data-role="surf"]');
        if (!surfHit) {
            return;
        }
        // 좁힌 값을 null 이 없는 타입으로 고정 - 클로저(frame) 안에서도 좁힘이 유지된다
        const rootEl: HTMLElement = hit;
        const surf: HTMLElement = surfHit as HTMLElement;
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        let raf = 0;

        // 표면의 이동량을 읽어 0~100% 로 - 흐름의 현재 지점 (표면 자체는 CSS keyframes 가 민다)
        function frame(): void {
            const m = new DOMMatrixReadOnly(getComputedStyle(surf).transform);
            const next = Math.round((-m.e / surf.offsetWidth) * 200);   // -50% 지점이 100%
            setDrift((prev) => (prev === next ? prev : next));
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
                style={{ "--drift-ms": driftMs, "--easing": easing, "--accent": color } as CSSProperties}
                onPointerEnter={(): void => setIsDemo(false)}
                onPointerLeave={(): void => setIsDemo(demo)}
            >
                <div className={cx("surf")} data-role="surf" aria-hidden="true"></div>
                <div className={cx("floor")} aria-hidden="true"></div>

                <article className={cx("card")}>
                    <p className={cx("date")}>
                        <svg className={cx("ic")} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,48H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H216a8,8,0,0,0,8-8V56A8,8,0,0,0,216,48Z" opacity="0.2" /><path d="M208,40H184V24a8,8,0,0,0-16,0V40H88V24a8,8,0,0,0-16,0V40H48A16,16,0,0,0,32,56V216a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V56A16,16,0,0,0,208,40ZM48,56H72V72a8,8,0,0,0,16,0V56h80V72a8,8,0,0,0,16,0V56h24l0,32H48ZM208,216H48V104H208Z" /></svg>
                        {'11월 29일 · 온라인'}
                    </p>
                    <h1>{'겨울 오픈 세션'}</h1>
                    <p className={cx("desc")}>{'새 기능을 처음 공개하는 날'}</p>
                    <button className={cx("btn")} type="button">{'자리 예약하기'}</button>
                </article>

                <p className={cx("readout")} data-role="drift">
                    <span className={cx("val")}>{drift}%</span> <span className={cx("unit")}>{'흐름'}</span>
                </p>
            </div>
        </main>
    );
}

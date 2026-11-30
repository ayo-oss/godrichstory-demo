// Gradient02RadialStack - 같은 항목 vanilla index.html 의 React 판. props 로 변수 3개를 CSS 변수로 내린다
import { type CSSProperties, useEffect, useRef, useState } from "react";
import styles from "./Gradient02RadialStack.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

type Props = {
    /** 왼쪽 위 장 크기 (%) */
    blobA?: string;
    /** 오른쪽 아래 장 크기 (%) */
    blobB?: string;
    /** 아이콘 강조 색 */
    color?: string;
    /** 사람이 올렸을 때 자동 시연을 멈춘다 */
    demo?: boolean;
};

// 장 크기 (%) - style.scss 의 $blob-a·$blob-b 기본값과 같다 (겹침 두께 계산용)
const BLOB_A = 62;
const BLOB_B = 58;
// 원 중심 (무대 %) - radial-gradient at 값과 같다
const POS_A = { x: 20, y: 20 };
const POS_B = { x: 80, y: 80 };

type Pt = { x: number; y: number };

// 중심에서 가장 먼 모서리까지 거리 - CSS 원형 그라디언트 기본(farthest-corner) 의 반지름 기준
function farthest(c: Pt, w: number, h: number): number {
    const dx = Math.max(c.x, w - c.x);
    const dy = Math.max(c.y, h - c.y);
    return Math.sqrt(dx * dx + dy * dy);
}

export default function Gradient02RadialStack({ blobA = "62%", blobB = "58%", color = "#a6dbff", demo = true }: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [isDemo, setIsDemo] = useState<boolean>(demo);
    const [overlap, setOverlap] = useState<number>(42);

    useEffect(() => {
        const hit = rootRef.current;
        if (!hit) {
            return;
        }
        const aHit = hit.querySelector('[data-role="blob-a"]');
        const bHit = hit.querySelector('[data-role="blob-b"]');
        const cardHit = hit.querySelector('[data-role="card"]');
        if (!aHit || !bHit || !cardHit) {
            return;
        }
        // 좁힌 값을 null 이 없는 타입으로 고정 - 클로저(paint) 안에서도 좁힘이 유지된다
        const rootEl: HTMLElement = hit;
        const a: HTMLElement = aHit as HTMLElement;
        const b: HTMLElement = bHit as HTMLElement;
        const card: HTMLElement = cardHit as HTMLElement;
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        let raf = 0;

        // 장의 현재 중심 (px) - 시연은 CSS keyframes (translate) 가 움직인다, JS 는 그 결과 행렬을 읽는다
        function center(el: HTMLElement, pos: Pt): Pt {
            const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
            return { x: rootEl.clientWidth * pos.x / 100 + m.e, y: rootEl.clientHeight * pos.y / 100 + m.f };
        }

        // 카드 그림자 = 두 장의 위치에서 계산한 근사값. 방향은 장 중심 -> 카드 중심, 색은 장 색,
        // 세기는 장이 카드에 가까울수록 진하다
        function paint(): void {
            const ca = center(a, POS_A);
            const cb = center(b, POS_B);
            const cr = card.getBoundingClientRect();
            const zr = rootEl.getBoundingClientRect();
            const cxp = cr.left - zr.left + cr.width / 2;
            const cyp = cr.top - zr.top + cr.height / 2;
            function shadow(c: Pt): { dx: number; dy: number; k: number } {
                const dx = cxp - c.x;
                const dy = cyp - c.y;
                const d = Math.sqrt(dx * dx + dy * dy) || 1;
                const k = Math.max(0, Math.min(1, 1 - (d - 40) / 220));  // 40px 안은 1, 260px 밖은 0
                return { dx: (dx / d) * 16 * k, dy: (dy / d) * 16 * k, k };
            }
            const sa = shadow(ca);
            const sb = shadow(cb);
            const near = Math.max(sa.k, sb.k);   // 가까운 장 쪽 그림자가 지배한다
            const gray = (0.18 * (1 - 0.6 * near)).toFixed(3);
            rootEl.style.setProperty("--sh-a", sa.dx.toFixed(1) + "px " + sa.dy.toFixed(1) + "px 26px rgba(255, 196, 159, " + (0.7 * sa.k).toFixed(3) + ")");
            rootEl.style.setProperty("--sh-b", sb.dx.toFixed(1) + "px " + sb.dy.toFixed(1) + "px 26px rgba(166, 219, 255, " + (0.7 * sb.k).toFixed(3) + ")");
            rootEl.style.setProperty("--sh-gray", "0 12px 24px rgba(29, 28, 26, " + gray + ")");
            // 겹침 두께: 두 원 반지름의 합에서 두 중심 사이 거리를 뺀 값 (무대 폭 %)
            const w = rootEl.clientWidth;
            const h = rootEl.clientHeight;
            const rA = farthest(ca, w, h) * BLOB_A / 100;
            const rB = farthest(cb, w, h) * BLOB_B / 100;
            const dab = Math.sqrt((ca.x - cb.x) * (ca.x - cb.x) + (ca.y - cb.y) * (ca.y - cb.y));
            const next = Math.round((rA + rB - dab) / w * 100);
            setOverlap((prev) => (prev === next ? prev : next));
            raf = requestAnimationFrame(paint);
        }

        if (!mq.matches && isDemo) {
            raf = requestAnimationFrame(paint);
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
                style={{ "--blob-a": blobA, "--blob-b": blobB, "--accent": color } as CSSProperties}
                onPointerEnter={(): void => setIsDemo(false)}
                onPointerLeave={(): void => setIsDemo(demo)}
            >
                <div className={cx("blob blob-a")} data-role="blob-a" aria-hidden="true"></div>
                <div className={cx("blob blob-b")} data-role="blob-b" aria-hidden="true"></div>

                <form className={cx("card")} data-role="card" onSubmit={(e: { preventDefault(): void }): void => { e.preventDefault(); }}>
                    <p className={cx("lock")}>
                        <svg className={cx("ic")} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M216,96V208a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V96a8,8,0,0,1,8-8H208A8,8,0,0,1,216,96Z" opacity="0.2" /><path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z" /></svg>
                        {'다시 와서 반가워요'}
                    </p>
                    <h1>{'로그인'}</h1>
                    <label className={cx("field")}>
                        <span className={cx("label")}>{'이메일'}</span>
                        <input className={cx("input")} type="email" autoComplete="off" defaultValue="hari@godrichstory.com" />
                    </label>
                    <button className={cx("btn")} type="submit">{'계속하기'}</button>
                </form>

                <p className={cx("readout")} data-role="gap">
                    <span className={cx("val")}>{overlap}%</span> <span className={cx("unit")}>{'겹침 두께'}</span>
                </p>
            </div>
        </main>
    );
}

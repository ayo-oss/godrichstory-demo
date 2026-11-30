// Rotate01SpinLoop - 같은 항목 vanilla index.html 의 React 판. 변수 3개는 props 로 받는다
import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import styles from "./Rotate01SpinLoop.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

type Props = {
    /** 한 바퀴 걸리는 시간 (scss $spin-ms). 1200 → 3600 으로 세 배 느리게 */
    spinMs?: string;
    /** 무한 루프는 linear 여야 매 바퀴가 이어진다 */
    easing?: string;
    /** 진행 링 색 */
    color?: string;
    /** 격자 미리보기 여부 — 사람이 건드리면 false 로 바꿔 멈춘다 */
    demo?: boolean;
};

const ARROWS_CLOCKWISE = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
        <path d="M224,48V152a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h96V48H112a8,8,0,0,1,0-16H216A8,8,0,0,1,224,48Z" opacity="0.2" />
        <path d="M224,48V152a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h96V48H112a8,8,0,0,1,0-16H216A8,8,0,0,1,224,48ZM112,200H32V96h88a8,8,0,0,0,0-16H24a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8h88a8,8,0,0,0,0-16Z" />
    </svg>
);

export default function Rotate01SpinLoop({ spinMs = "1200ms", easing = "linear", color = "#93a4ca", demo = true }: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    const vars = { "--spin-ms": spinMs, "--easing": easing, "--ring": color } as CSSProperties;
    const arcVars = (reduced ? { "--p": "180deg" } : {}) as CSSProperties;

    return (
        <div ref={rootRef} className={cx("sp") + (demo ? " is-demo" : "")} style={vars}>
            <div className={cx("sp__in")} data-role="inner">
                <div className={cx("sp__ring")}>
                    <div className={cx("sp__arc")} data-role="arc" style={arcVars}></div>
                    <div className={cx("sp__hole")}></div>
                </div>
                <div className={cx("sp__ico")} role="img" aria-label={"동기화 아이콘이 한 바퀴 돌고, 그 주기를 따라 진행 링이 차올랐다가 비워지는 장면"}>
                    {ARROWS_CLOCKWISE}
                </div>
                <p className={cx("sp__txt")}>
                    <span className={cx("sp__t1")}>{"동기화 중"}</span>
                    <span className={cx("sp__t2")}>{"3 개 남음"}</span>
                </p>
            </div>
        </div>
    );
}

// Rotate02ClickQuarter - 같은 항목 vanilla index.html 의 React 판. 변수는 props 로 받는다
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import styles from "./Rotate02ClickQuarter.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

type Props = {
    /** 한 번 누를 때 90 도 돌아가는 시간 (scss $turn-ms) */
    turnMs?: string;
    /** 딸깍 — 끝에서 살짝 느려지며 멈춘다 */
    easing?: string;
    /** 분기 눈금·부채꼴 자국 색 */
    color?: string;
    /** s02 SPIN_DIR: 1 = 시계 방향, -1 = 반시계 방향 */
    spinDir?: 1 | -1;
    /** 격자 미리보기 여부 — 사람이 건드리면 꺼진다 */
    demo?: boolean;
};

const TICKS = 24;          // 눈금 칸 수 (15 도마다 한 칸)
const QUARTER = TICKS / 4; // 6 칸마다 분기 눈금 (0·6·12·18 번)
const DIR_NAME = ["위", "오른쪽", "아래", "왼쪽"];
const DEMO_AT = [400, 900, 1400, 1900];   // 2초마다 네 번 누른다 (한 바퀴)
const DEG = "{n} 도";                      // 상태 줄

export default function Rotate02ClickQuarter({ turnMs = "420ms", easing = "ease-out", color = "#93a4ca", spinDir = 1, demo = true }: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [step, setStep] = useState(0);
    const [preview, setPreview] = useState(demo);

    // 누적각 — step 은 되돌아가지 않는다 (0 → 90 → 180 → 270 → 360). 그래서 화살표가 뒤로 돌아가지 않는다
    const angle = step * 90 * spinDir;
    const quarter = ((step * spinDir) % 4 + 4) % 4;   // 현재 step%4 번째 분기 눈금
    const spoken = "{a} 도 — 화살표가 {b}".replace("{a}", String(step * 90)).replace("{b}", DIR_NAME[quarter]);
    const statusText = DEG.replace("{n}", String(step * 90));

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

    // 격자 미리보기 — 2초마다 DEMO_AT 시각에 네 번 누른다. 첫 변화는 200ms 뒤
    useEffect(() => {
        if (!preview) { return; }
        const timers: number[] = [];
        function schedule(): void {
            DEMO_AT.forEach((t) => { timers.push(window.setTimeout(() => { setStep((s) => s + 1); }, t)); });
            timers.push(window.setTimeout(schedule, 2000));
        }
        schedule();
        return () => { timers.forEach((id) => { window.clearTimeout(id); }); };
    }, [preview]);

    const vars = { "--turn-ms": turnMs, "--easing": easing, "--ring": color } as CSSProperties;
    const angleVars = { "--angle": angle + "deg" } as CSSProperties;

    return (
        <div
            ref={rootRef}
            className={cx("qt") + (preview ? " is-demo" : "")}
            style={vars}
            onPointerDown={() => { setPreview(false); }}
        >
            <div className={cx("qt__in")} data-role="inner">
                <p className={cx("qt__title")}>{"정렬 방향"}</p>
                <div className={cx("qt__dial")} role="img" aria-label={"24 칸 눈금 원판 위로 90 도 부채꼴 자국이 차례로 옮겨 가고, 분기 눈금 하나가 채워지는 장면"}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" aria-hidden="true">
                        <circle className={cx("qt__face")} cx="96" cy="96" r="92"></circle>
                        <g>
                            {Array.from({ length: TICKS }, (_, i) => {
                                const major = i % QUARTER === 0;
                                return (
                                    <rect
                                        key={i}
                                        className={cx(major ? "qt__tick qt__tick--major" : "qt__tick")}
                                        x={major ? 93 : 95}
                                        y={major ? 12 : 18}
                                        width={major ? 6 : 2}
                                        height={major ? 22 : 12}
                                        rx="1"
                                        transform={"rotate(" + (i * 360 / TICKS) + " 96 96)"}
                                        data-on={major && i / QUARTER === quarter ? "1" : "0"}
                                    ></rect>
                                );
                            })}
                        </g>
                        <path className={cx("qt__sweep")} style={angleVars} data-on={step > 0 ? "1" : "0"} d="M96 96 L96 20 A76 76 0 0 0 20 96 Z"></path>
                        <circle className={cx("qt__hub")} cx="96" cy="96" r="6"></circle>
                    </svg>
                </div>
                <button className={cx("qt__btn")} type="button" onClick={() => { setPreview(false); setStep((s) => s + 1); }}>
                    <span>{"더 보기"}</span>
                    <span className={cx("qt__arrow")} style={angleVars} aria-hidden="true">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 256 256" fill="currentColor"><path d="M208,160H48l80-80Z" opacity="0.2" /><path d="M213.66,154.34l-80-80a8,8,0,0,0-11.32,0l-80,80A8,8,0,0,0,48,168H208a8,8,0,0,0,5.66-13.66ZM67.31,152,128,91.31,188.69,152Z" /></svg>
                    </span>
                </button>
                <p className={cx("qt__status")} aria-live="off">{statusText}</p>
                <p className={cx("qt__speak")} role="status" aria-live="polite">{spoken}</p>
            </div>
        </div>
    );
}

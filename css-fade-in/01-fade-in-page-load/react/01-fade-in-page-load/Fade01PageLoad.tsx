// Fade01PageLoad - 같은 항목 vanilla index.html 의 React 판. 같은 계산을 useEffect 안에서 돌린다
// props: 지속(ms)·가속·강조색 — SCSS 변수 3개 자리. props 가 없으면 vanilla 와 같은 기본값
import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./Fade01PageLoad.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

export type Fade01PageLoadProps = {
  fadeMs?: number;    // $fade-ms — 올라오는 데 걸리는 시간 (기본 600, 변형 s01 은 1400)
  easing?: string;    // $easing
  color?: string;     // $color — 메인 버튼·진행 선·확인 아이콘
};

// vanilla 의 <script> 를 그대로 옮겼다 — 요소는 data-role 로 찾고, 시계는 .clk 의 currentTime, 리스너는 언마운트 때 abort 로 뗀다
function main(root: HTMLElement): void | (() => void) {
    var ac = new AbortController();
        if (!root) { return; }
        // ── 547-01 페이지 로드 — 등장은 CSS animation(rise, fill-mode both) 이 전부다.
        //    진짜 페이지에는 이 스크립트가 없다. 여기 있는 코드는 격자 안에서 2 초마다 등장을 다시 보여 주고
        //    상태 줄에 계산값(마지막 요소가 끝나는 시각) 을 쓰는 시연 장치다.
        var LOOP_MS = 2000;     // 시연 주기 — style.scss 의 $loop-ms 와 같다 (캡처 창 24프레임의 약수)
        var T_START = 200;      // 첫 요소 지연 — $t-start
        var STEP_MS = 80;       // 요소 사이 시차 — $t-step
        var N_RISE = 6;         // .ld__rise 요소 수 (kicker·title·sub·actions·card1·card2)
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var q = function (role: string): HTMLElement { return root.querySelector<HTMLElement>('[data-role="' + role + '"]') as HTMLElement; };
        var inner = q('inner');
        var pad = q('pad');
        var statusP = q('status');
        var pauseBtn = q('pause');
        var doneP = q('done');
        var clkEl = q('clk');
        var riseEls = Array.prototype.slice.call(root.querySelectorAll<HTMLElement>('.ld__rise, .ld__prog-fill, .ld__prog-ic'));
        // 한 번만 도는 애니메이션 요소 = .ld__rise 6 개 + 진행 선 + 확인 아이콘. 개수가 다르면 스크립트 전체가 멈추므로 맞는지 먼저 본다
        if (!inner || !pad || !statusP || !pauseBtn || !doneP || !clkEl || riseEls.length !== N_RISE + 2) { return; }
        var SUMMARY = '불투명도 0 과 8 픽셀 아래에서 한 번 올라오고, 끝난 뒤에도 사라지지 않는다';
        var lastStatus = '';
        var paused = false;
        var raf = 0;
        var clock: Animation | null = null;
        var prevT = 0;
        // $fade-ms — 스타일시트가 실제로 쓰는 지속 시간(ms). 변형 s01 이 값을 바꾸면 상태 줄도 따라간다
        function fadeMs() {
            var an = riseEls[0].getAnimations()[0];
            if (an && an.effect) {
                var timing = an.effect.getComputedTiming();
                return Math.round(Number(timing.duration));
            }
            return 600;
        }
        // 마지막 요소(card2) 의 등장이 끝나는 시각 = 시작 지연 + (요소 수 − 1) × 시차 + 지속 시간
        function endAt() { return T_START + (N_RISE - 1) * STEP_MS + fadeMs(); }
        function fit() {
            var k = root.clientWidth / 480;
            inner.style.transform = 'scale(' + k + ')';
        }
        function setStatus(s: string) {
            if (s !== lastStatus) { statusP.textContent = s; lastStatus = s; }
        }
        function allAnims() { return pad.getAnimations({ subtree: true }); }
        function setPaused(p: boolean) {
            paused = p;
            pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
            var all = allAnims();
            for (var i = 0; i < all.length; i += 1) { if (p) { all[i].pause(); } else { all[i].play(); } }
            doneP.textContent = SUMMARY;
        }
        // 시연 시계가 한 바퀴 돌면 한 번만 도는 애니메이션(등장·진행 선·확인 아이콘) 을 0 으로 되돌려 다시 보여 준다
        function replayRise() {
            for (var i = 0; i < riseEls.length; i += 1) {
                var list = riseEls[i].getAnimations();
                for (var j = 0; j < list.length; j += 1) {
                    list[j].currentTime = 0;
                    if (paused) { list[j].pause(); } else { list[j].play(); }
                }
            }
        }
        function tick() {
            if (!clock) { clock = clkEl.getAnimations()[0]; }
            if (clock) {
                var t = Number(clock.currentTime);
                if (isFinite(t)) {
                    var e = endAt();
                    var el = Math.max(0, Math.min(t - T_START, e - T_START));
                    // 상태 줄 — 시계에서 읽은 값. 등장이 끝나기 전엔 경과 시간, 끝난 뒤엔 끝 시각을 적는다
                    setStatus(t >= e
                        ? '등장 완료 ' + e + 'ms · 끝 상태 유지 · fade ' + fadeMs() + 'ms · 시차 ' + STEP_MS + 'ms'
                        : '올라오는 중 ' + Math.round(el) + 'ms / ' + (e - T_START) + 'ms · 시차 ' + STEP_MS + 'ms');
                    if (t < prevT - 400 && !paused) { replayRise(); }   // 시계가 주기 끝에서 0 으로 돌아왔다 — 한 번째 재생을 되돌린다
                    prevT = t;
                }
            }
            raf = requestAnimationFrame(tick);
        }
        pauseBtn.addEventListener('click', function () { setPaused(!paused); }, { signal: ac.signal });
        pad.addEventListener('keydown', function (ev) {
            if (ev.target === pauseBtn) { return; }
            if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); setPaused(!paused); }
            else if (ev.key === 'r' || ev.key === 'R') { setPaused(false); replayRise(); }
        }, { signal: ac.signal });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { setPaused(true); } }, { signal: ac.signal });
        window.addEventListener('resize', fit, { signal: ac.signal });
        fit();
        doneP.textContent = SUMMARY;
        if (reduced) {
            // reduce — 애니메이션 없이 끝 상태를 바로 그린다 (숨기지 않는다)
            statusP.textContent = '등장 완료 ' + endAt() + 'ms · 끝 상태 유지 · fade ' + fadeMs() + 'ms · 시차 ' + STEP_MS + 'ms';
            return;
        }
        raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ac.abort(); };
}

export default function Fade01PageLoad(props: Fade01PageLoadProps) {
  const fadeMs = props.fadeMs ?? 600;
  const easing = props.easing ?? "ease-out";
  const color = props.color ?? "#93a4ca";
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) { return; }
    return main(el);
  }, []);
  // 마지막 요소가 끝나는 시각 = 시작 200 + 다섯 번째 지연(5 × 80) + 지속 — 진행 선·확인 아이콘이 이 시각에 맞춘다
  const endMs = 200 + 5 * 80 + fadeMs;
  const vars = { "--p-duration": `${fadeMs}ms`, "--p-easing": easing, "--p-color": color, "--p-end-ms": `${endMs}ms` } as CSSProperties;
  return (
    <main className={cx("stage")}>
      <div className={cx("ld is-demo")} ref={rootRef} style={vars}>
        <div className={cx("ld__in")} data-role="inner">
          <div className={cx("ld__pad")} data-role="pad" tabIndex={0} role="application" aria-label="시연 무대 — Space 또는 Enter 로 일시정지, R 로 처음부터">
            <div className={cx("ld__page")}>
              <div className={cx("ld__rise ld__rise--kicker")} data-role="kicker"><i className={cx("ld__dot")} aria-hidden="true"></i><span>새 소식</span></div>
              <h1 className={cx("ld__rise ld__rise--title")} data-role="title">첫 화면은 조용히 열립니다</h1>
              <p className={cx("ld__rise ld__rise--sub")} data-role="sub">제목, 보조 문구, 버튼이 80 밀리초 간격으로 차례로 올라옵니다.</p>
              <div className={cx("ld__rise ld__rise--actions")} data-role="actions">
                <button className={cx("ld__btn ld__btn--main")} type="button">지금 시작하기</button>
                <button className={cx("ld__btn ld__btn--ghost")} type="button">더 알아보기</button>
              </div>
              <div className={cx("ld__cards")}>
                <article className={cx("ld__card ld__rise ld__rise--c1")} data-role="card1">
                  <b className={cx("ld__card-k")}>빠른 설정</b>
                  <span className={cx("ld__card-v")}>3 분이면 충분해요</span>
                </article>
                <article className={cx("ld__card ld__rise ld__rise--c2")} data-role="card2">
                  <b className={cx("ld__card-k")}>어디서나</b>
                  <span className={cx("ld__card-v")}>폰과 노트북 모두</span>
                </article>
              </div>
            </div>
            <div className={cx("ld__meta")}>
              <div className={cx("ld__prog")} aria-hidden="true"><i className={cx("ld__prog-fill")} data-role="fill"></i><i className={cx("ld__prog-ic")} data-role="icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/></svg></i></div>
              <p className={cx("ld__status")} data-role="status" aria-live="off">장면 준비</p>
              <p className={cx("ld__read")} data-role="read" aria-hidden="true">불투명도 0 과 8 픽셀 아래에서 한 번 올라오고, 끝난 뒤에도 사라지지 않는다</p>
              <div className={cx("ld__ctrl")}>
                <button className={cx("ld__pause")} data-role="pause" type="button" aria-pressed="false">일시정지</button>
              </div>
            </div>
            <p className={cx("ld__done")} data-role="done" role="status" aria-live="polite"></p>
            <i className={cx("clk")} data-role="clk" aria-hidden="true"></i>
          </div>
        </div>
      </div>
    </main>
  );
}

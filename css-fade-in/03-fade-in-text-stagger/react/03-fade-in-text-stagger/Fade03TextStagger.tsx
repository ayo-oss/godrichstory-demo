// Fade03TextStagger - 같은 항목 vanilla index.html 의 React 판. 같은 계산을 useEffect 안에서 돌린다
// props: 지속(ms)·가속·강조색 — SCSS 변수 3개 자리. props 가 없으면 vanilla 와 같은 기본값
import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./Fade03TextStagger.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

export type Fade03TextStaggerProps = {
  staggerMs?: number;  // $stagger-ms — 줄 사이 시차 (기본 70, 변형 s03 은 220)
  easing?: string;    // $easing
  color?: string;     // $color — 타임라인 점
};

// vanilla 의 <script> 를 그대로 옮겼다 — 요소는 data-role 로 찾고, 시계는 .clk 의 currentTime, 리스너는 언마운트 때 abort 로 뗀다
function main(root: HTMLElement): void | (() => void) {
    var ac = new AbortController();
        if (!root) { return; }
        // ── 547-03 글자 시차 — 줄마다 animation-delay: calc(줄 번호 × 시차). 위에서 아래로 차례로 읽힌다.
        //    진짜 페이지에는 이 스크립트가 없다. 여기는 격자 안에서 2 초마다 다시 읽어 보여 주고
        //    상태 줄에 계산값(지금 줄·다음 줄까지 남은 시간) 을 적는 시연 장치다.
        var LOOP_MS = 2000;     // 시연 주기 — style.scss 의 $loop-ms
        var T_START = 200;      // 첫 줄 지연 — $t-start
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var q = function (role: string): HTMLElement { return root.querySelector<HTMLElement>('[data-role="' + role + '"]') as HTMLElement; };
        var inner = q('inner');
        var pad = q('pad');
        var statusP = q('status');
        var pauseBtn = q('pause');
        var doneP = q('done');
        var clkEl = q('clk');
        var lines = Array.prototype.slice.call(root.querySelectorAll<HTMLElement>('.line'));
        var onceEls = Array.prototype.slice.call(root.querySelectorAll<HTMLElement>('.line, .ts__dot, .ts__by'));
        var gaps = [q('gap0'), q('gap1'), q('gap2')];
        if (!inner || !pad || !statusP || !pauseBtn || !doneP || !clkEl || lines.length !== 4) { return; }
        var lastStatus = '';
        var paused = false;
        var raf = 0;
        var clock: Animation | null = null;
        var prevT = 0;
        // stagger — 첫 줄과 둘째 줄의 지연 차이. 스타일시트의 $stagger-ms 를 그대로 읽는다 (변형 s03: 220)
        function staggerMs() {
            var a = lines[0].getAnimations()[0];
            var b = lines[1].getAnimations()[0];
            if (a && b && a.effect && b.effect) {
                return Math.round(Number(b.effect.getComputedTiming().delay) - Number(a.effect.getComputedTiming().delay));
            }
            return 70;
        }
        function lineMs() {
            var a = lines[0].getAnimations()[0];
            return a && a.effect ? Math.round(Number(a.effect.getComputedTiming().duration)) : 520;
        }
        function fit() {
            var k = root.clientWidth / 480;
            inner.style.transform = 'scale(' + k + ')';
        }
        function setStatus(s: string) {
            if (s !== lastStatus) { statusP.textContent = s; lastStatus = s; }
        }
        function allAnims() { return pad.getAnimations({ subtree: true }); }
        // 요약 문구(보조기기용) — 시차 값은 스타일시트에서 읽는다
        var SUMMARY = '줄마다 ' + staggerMs() + ' 밀리초씩 뒤에 시작해 위에서 아래로 차례로 읽힌다';
        function setPaused(p: boolean) {
            paused = p;
            pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
            var all = allAnims();
            for (var i = 0; i < all.length; i += 1) { if (p) { all[i].pause(); } else { all[i].play(); } }
            doneP.textContent = SUMMARY;
        }
        // 시연 시계가 한 바퀴 돌면 한 번만 도는 애니메이션(줄·점·필자) 을 0 으로 되돌려 다시 읽는다
        function replay() {
            for (var i = 0; i < onceEls.length; i += 1) {
                var list = onceEls[i].getAnimations();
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
                    var st = staggerMs();
                    var dur = lineMs();
                    // 지금 줄 = 아직 끝나지 않은 첫 줄. 계산: 경과 − 지연 × 줄 번호 가 지속 시간보다 작은 줄
                    var idx = -1;
                    var since = 0;
                    for (var i = 0; i < lines.length; i += 1) {
                        var p = t - T_START - i * st;
                        if (p < dur) { idx = i; since = p; break; }
                    }
                    // 상태 줄 — 시계에서 읽은 값으로 지금 줄과 남은 시간을 적는다
                    if (idx < 0) {
                        setStatus('4 줄 모두 읽힘 · 마지막 줄 끝 ' + (T_START + 3 * st + dur) + 'ms · 시차 ' + st + 'ms');
                    } else if (since < 0) {
                        setStatus((idx + 1) + ' / 4 줄 · 시작까지 ' + Math.round(-since) + 'ms · 시차 ' + st + 'ms');
                    } else {
                        setStatus((idx + 1) + ' / 4 줄 · 읽는 중 ' + Math.round(since) + 'ms / ' + dur + 'ms · 시차 ' + st + 'ms');
                    }
                    if (t < prevT - 400 && !paused) { replay(); }   // 시계가 주기 끝에서 0 으로 돌아왔다 — 한 번째 재생을 되돌린다
                    prevT = t;
                }
            }
            raf = requestAnimationFrame(tick);
        }
        pauseBtn.addEventListener('click', function () { setPaused(!paused); }, { signal: ac.signal });
        pad.addEventListener('keydown', function (ev) {
            if (ev.target === pauseBtn) { return; }
            if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); setPaused(!paused); }
            else if (ev.key === 'r' || ev.key === 'R') { setPaused(false); replay(); }
        }, { signal: ac.signal });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { setPaused(true); } }, { signal: ac.signal });
        window.addEventListener('resize', fit, { signal: ac.signal });
        fit();
        doneP.textContent = SUMMARY;
        var label = staggerMs() + 'ms';
        for (var g = 0; g < gaps.length; g += 1) { if (gaps[g]) { gaps[g].textContent = label; } }
        if (reduced) {
            // reduce — 움직임 없이 전부 읽힌 상태로 그린다
            setStatus('움직임 없이 4 줄을 모두 보여 줍니다 · 시차 ' + staggerMs() + 'ms');
            return;
        }
        raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ac.abort(); };
}

export default function Fade03TextStagger(props: Fade03TextStaggerProps) {
  const staggerMs = props.staggerMs ?? 70;
  const easing = props.easing ?? "ease-out";
  const color = props.color ?? "#93a4ca";
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) { return; }
    return main(el);
  }, []);
  // 마지막 줄이 끝나는 시각 = 시작 200 + 세 번째 지연(3 × 시차) + 줄 지속 520 — 필자 줄이 이 시각에 맞춘다
  const endMs = 200 + 3 * staggerMs + 520;
  const vars = { "--p-stagger": `${staggerMs}ms`, "--p-easing": easing, "--p-color": color, "--p-end-ms": `${endMs}ms` } as CSSProperties;
  return (
    <main className={cx("stage")}>
      <div className={cx("ts is-demo")} ref={rootRef} style={vars}>
        <div className={cx("ts__in")} data-role="inner">
          <div className={cx("ts__pad")} data-role="pad" tabIndex={0} role="application" aria-label="시연 무대 — Space 또는 Enter 로 일시정지, R 로 처음부터">
            <blockquote className={cx("ts__quote")}>
              <span className={cx("ts__mark")} aria-hidden="true">“</span>
              <span className={cx("line")} style={{ "--i": 0 }}>첫 화면은 한 번에 다 주지 않는다</span>
              <span className={cx("line")} style={{ "--i": 1 }}>제목이 먼저 오고</span>
              <span className={cx("line")} style={{ "--i": 2 }}>보조 문구가 뒤를 따른다</span>
              <span className={cx("line")} style={{ "--i": 3 }}>80 밀리초면 충분하다</span>
              <cite className={cx("ts__by")}>첫 화면 작업 노트</cite>
            </blockquote>
            <div className={cx("ts__meta")}>
              <i className={cx("ts__rail")} aria-hidden="true"></i>
              <div className={cx("ts__dots")} aria-hidden="true">
                <i className={cx("ts__dot")} style={{ "--i": 0 }}></i>
                <i className={cx("ts__dot")} style={{ "--i": 1 }}></i>
                <i className={cx("ts__dot")} style={{ "--i": 2 }}></i>
                <i className={cx("ts__dot")} style={{ "--i": 3 }}></i>
              </div>
              <span className={cx("ts__gap")} data-role="gap0" style={{ "--i": 0 }} aria-hidden="true">70ms</span>
              <span className={cx("ts__gap")} data-role="gap1" style={{ "--i": 1 }} aria-hidden="true">70ms</span>
              <span className={cx("ts__gap")} data-role="gap2" style={{ "--i": 2 }} aria-hidden="true">70ms</span>
              <p className={cx("ts__status")} data-role="status" aria-live="off">장면 준비</p>
              <p className={cx("ts__read")} data-role="read" aria-hidden="true">줄마다 70 밀리초씩 뒤에 시작해 위에서 아래로 차례로 읽힌다</p>
              <div className={cx("ts__ctrl")}>
                <button className={cx("ts__pause")} data-role="pause" type="button" aria-pressed="false">일시정지</button>
              </div>
            </div>
            <p className={cx("ts__done")} data-role="done" role="status" aria-live="polite"></p>
            <i className={cx("clk")} data-role="clk" aria-hidden="true"></i>
          </div>
        </div>
      </div>
    </main>
  );
}

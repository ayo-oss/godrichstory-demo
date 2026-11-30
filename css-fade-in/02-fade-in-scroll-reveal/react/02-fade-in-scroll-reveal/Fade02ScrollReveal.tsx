// Fade02ScrollReveal - 같은 항목 vanilla index.html 의 React 판. 같은 계산을 useEffect 안에서 돌린다
// props: 지속(ms)·가속·강조색 — SCSS 변수 3개 자리. props 가 없으면 vanilla 와 같은 기본값
import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./Fade02ScrollReveal.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

export type Fade02ScrollRevealProps = {
  fadeMs?: number;    // $fade-ms — 일어나는 데 걸리는 시간 (기본 600)
  easing?: string;    // $easing
  color?: string;     // $color — 진행 막대
};

// vanilla 의 <script> 를 그대로 옮겼다 — 요소는 data-role 로 찾고, 시계는 .clk 의 currentTime, 리스너는 언마운트 때 abort 로 뗀다
function main(root: HTMLElement): void | (() => void) {
    var ac = new AbortController();
        if (!root) { return; }
        // ── 547-02 스크롤 등장 — 관찰 지점(뷰포트 아래에서 10% 위) 을 요소의 아래쪽이 넘으면 .is-in, 그 뒤로는 관찰을 멈춘다.
        //    데모(.is-demo) 는 스크롤 대신 .sr__scroller 를 올리고, 각 요소가 넘는 시각을 위치로 계산해 keyframes 지연에 넣는다.
        var LOOP_MS = 2000;       // 시연 주기 — style.scss 의 $loop-ms
        var SCROLL_FROM = 200;    // 스크롤이 시작하는 시각 — $scroll-from
        var SCROLL_TO = 1500;     // 스크롤이 멈추는 시각 — $scroll-to
        var OBSERVE = 0.9;        // 관찰 지점 — 창 높이의 90% ($observe = rootMargin '0px 0px -10% 0px')
        var SUMMARY = '관찰 지점이 요소의 아래쪽 10% 를 넘으면 일어나고, 한 번 보인 요소는 다시 사라지지 않는다';
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var q = function (role: string): HTMLElement { return root.querySelector<HTMLElement>('[data-role="' + role + '"]') as HTMLElement; };
        var inner = q('inner');
        var pad = q('pad');
        var win = q('win');
        var scroller = q('scroller');
        var statusP = q('status');
        var readP = q('read');
        var pauseBtn = q('pause');
        var doneP = q('done');
        var ticksEl = q('ticks');
        var els = Array.prototype.slice.call(root.querySelectorAll<HTMLElement>('.reveal'));
        if (!inner || !pad || !win || !scroller || !statusP || !readP || !pauseBtn || !doneP || !ticksEl || els.length !== 4) { return; }
        var demo = root.classList.contains('is-demo');
        var paused = false;
        var raf = 0;
        var lastStatus = '';
        var prevT = 0;
        var triggers: { at: number; y: number }[] = [];        // 요소마다 { at: 시각(ms), y: 그때 올라간 픽셀 }
        var travel = 0;           // 스크롤 총 이동 = 내용 높이 − 창 높이
        var io: IntersectionObserver | null = null;            // 진짜 동작의 IntersectionObserver (.is-demo 가 없을 때만 만든다)

        function fit() {
            var k = root.clientWidth / 480;
            inner.style.transform = 'scale(' + k + ')';
        }
        function setStatus(s: string) {
            if (s !== lastStatus) { statusP.textContent = s; lastStatus = s; }
        }
        function translateY(el: HTMLElement) {
            var m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
            return -m.m42;   // 위로 올라간 만큼 양수
        }
        // measure — 요소의 아래쪽이 창 기준 몇 픽셀 아래에 있는지(스크롤 0 기준) 재고, 관찰 지점을 넘는 시각을 계산한다
        function measure() {
            var winR = win.getBoundingClientRect();
            var k = root.clientWidth / 480;
            var winH = winR.height / k;
            var now = translateY(scroller);
            travel = scroller.scrollHeight - winH;
            if (travel < 1) { travel = 1; }
            triggers = [];
            var ticksHtml = '';
            for (var i = 0; i < els.length; i += 1) {
                var r = els[i].getBoundingClientRect();
                var base = (r.bottom - winR.top) / k + now;   // 스크롤 0 일 때의 아래쪽 위치
                var y = Math.max(0, base - winH * OBSERVE);   // 이만큼 올라가면 관찰 지점을 넘는다
                var at = y <= 0 ? SCROLL_FROM : SCROLL_FROM + (SCROLL_TO - SCROLL_FROM) * (y / travel);
                if (at > SCROLL_TO) { at = SCROLL_TO; }
                triggers.push({ at: at, y: y });
                els[i].style.setProperty('--reveal-delay', Math.round(at) + 'ms');
                ticksHtml += '<i class="' + styles.sr__tick + '" style="left:' + (100 * y / travel).toFixed(2) + '%"></i>';
            }
            ticksEl.innerHTML = ticksHtml;
        }
        // 시연 시계가 한 바퀴 돌면 한 번만 도는 등장 애니메이션을 0 으로 되돌려 다시 보여 준다
        function replay() {
            for (var i = 0; i < els.length; i += 1) {
                var list = els[i].getAnimations();
                for (var j = 0; j < list.length; j += 1) {
                    list[j].currentTime = 0;
                    if (paused) { list[j].pause(); } else { list[j].play(); }
                }
            }
        }
        function allAnims() { return pad.getAnimations({ subtree: true }); }
        function setPaused(p: boolean) {
            paused = p;
            pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
            var all = allAnims();
            for (var i = 0; i < all.length; i += 1) { if (p) { all[i].pause(); } else { all[i].play(); } }
            doneP.textContent = SUMMARY;
        }
        function tick() {
            if (demo) {
                var anims = scroller.getAnimations();
                var an = anims.length ? anims[0] : null;
                var t = an ? Number(an.currentTime) : 0;
                if (isFinite(t)) {
                    var y = translateY(scroller);
                    var pct = Math.round(100 * y / travel);
                    var n = 0;
                    var nextY = 0;
                    for (var i = 0; i < triggers.length; i += 1) {
                        if (y >= triggers[i].y - 0.5) { n += 1; } else { nextY = triggers[i].y; break; }
                    }
                    // 상태 줄 — 올라간 픽셀과 보인 요소 수. 다음 요소까지 남은 픽셀도 함께
                    setStatus(n === triggers.length
                        ? '올라간 ' + Math.round(y) + 'px / ' + Math.round(travel) + 'px · ' + pct + '% · 보인 요소 ' + n + ' / ' + triggers.length + ' · 전부 등장'
                        : '올라간 ' + Math.round(y) + 'px / ' + Math.round(travel) + 'px · ' + pct + '% · 보인 요소 ' + n + ' / ' + triggers.length + ' · 다음 요소까지 ' + Math.max(0, Math.round(nextY - y)) + 'px');
                    if (t < prevT - 400 && !paused) { replay(); }   // 시계가 주기 끝에서 0 으로 돌아왔다
                    prevT = t;
                }
            }
            raf = requestAnimationFrame(tick);
        }
        // 진짜 동작 — .is-demo 가 없을 때만. 요소의 아래쪽이 관찰 지점을 넘으면 is-in 을 붙이고 그 요소의 관찰을 끝낸다
        function observe() {
            io = new IntersectionObserver(function (entries, ob) {
                for (var i = 0; i < entries.length; i += 1) {
                    if (!entries[i].isIntersecting) { continue; }
                    entries[i].target.classList.add('is-in');
                    ob.unobserve(entries[i].target);   // 한 번 보인 요소는 다시 보지 않는다 — 콜백이 받은 관찰자로 끝낸다
                }
            }, { root: win, rootMargin: '0px 0px -10% 0px' });
            for (var i = 0; i < els.length; i += 1) { io.observe(els[i]); }
        }
        pauseBtn.addEventListener('click', function () { setPaused(!paused); }, { signal: ac.signal });
        pad.addEventListener('keydown', function (ev) {
            if (ev.target === pauseBtn) { return; }
            if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); setPaused(!paused); }
        }, { signal: ac.signal });
        document.addEventListener('visibilitychange', function () { if (document.hidden) { setPaused(true); } }, { signal: ac.signal });
        window.addEventListener('resize', function () { fit(); if (demo) { measure(); } }, { signal: ac.signal });
        fit();
        readP.textContent = SUMMARY;
        doneP.textContent = SUMMARY;
        if (reduced) {
            // reduce — 숨기지 않는다. 전부 보인 상태로 그린다
            setStatus('움직임 없이 전부 보인 상태로 그립니다');
            for (var i = 0; i < els.length; i += 1) { els[i].classList.add('is-in'); }
            return;
        }
        if (demo) { measure(); } else { observe(); }
        raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ac.abort(); if (io) { io.disconnect(); } };
}

export default function Fade02ScrollReveal(props: Fade02ScrollRevealProps) {
  const fadeMs = props.fadeMs ?? 600;
  const easing = props.easing ?? "ease-out";
  const color = props.color ?? "#93a4ca";
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) { return; }
    return main(el);
  }, []);
  const vars = { "--p-duration": `${fadeMs}ms`, "--p-easing": easing, "--p-color": color } as CSSProperties;
  return (
    <main className={cx("stage")}>
      <div className={cx("sr is-demo")} ref={rootRef} style={vars}>
        <div className={cx("sr__in")} data-role="inner">
          <div className={cx("sr__pad")} data-role="pad" tabIndex={0} role="application" aria-label="시연 무대 — Space 또는 Enter 로 일시정지">
            <div className={cx("sr__win")} data-role="win">
              <div className={cx("sr__scroller")} data-role="scroller">
                <h2 className={cx("sr__h reveal")} data-role="el">기능 안내 <small>아래로 스크롤</small></h2>
                          <article className={cx("sr__card reveal")} data-role="el">
                  <span className={cx("sr__ic")} aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z" opacity="0.2"/><path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z"/></svg></span>
                  <div><b className={cx("sr__t")}>한 번 보이면 끝까지</b><span className={cx("sr__d")}>관찰을 멈춰 다시 사라지지 않습니다</span></div>
                </article>

                          <article className={cx("sr__card reveal")} data-role="el">
                  <span className={cx("sr__ic")} aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M96,240l16-80L48,136,160,16,144,96l64,24Z" opacity="0.2"/><path d="M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z"/></svg></span>
                  <div><b className={cx("sr__t")}>8 픽셀만 올라옵니다</b><span className={cx("sr__d")}>같은 시간에 불투명도 0 에서 1 로</span></div>
                </article>

                          <article className={cx("sr__card reveal")} data-role="el">
                  <span className={cx("sr__ic")} aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M200,112l-72,72L56,112Z" opacity="0.2"/><path d="M122.34,189.66a8,8,0,0,0,11.32,0l72-72A8,8,0,0,0,200,104H136V32a8,8,0,0,0-16,0v72H56a8,8,0,0,0-5.66,13.66ZM180.69,120,128,172.69,75.31,120ZM224,216a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,216Z"/></svg></span>
                  <div><b className={cx("sr__t")}>관찰 지점은 아래에서 10%</b><span className={cx("sr__d")}>그 전에는 아직 보이지 않는 구간</span></div>
                </article>

              </div>
              <i className={cx("sr__line")} aria-hidden="true"><span className={cx("sr__line-tag")}>10%</span></i>
            </div>
            <div className={cx("sr__meta")}>
              <div className={cx("sr__bar")} aria-hidden="true"><i className={cx("sr__bar-fill")}></i></div>
              <div className={cx("sr__ticks")} data-role="ticks" aria-hidden="true"></div>
              <p className={cx("sr__status")} data-role="status" aria-live="off">장면 준비</p>
              <p className={cx("sr__read")} data-role="read" aria-hidden="true"></p>
              <div className={cx("sr__ctrl")}>
                <button className={cx("sr__pause")} data-role="pause" type="button" aria-pressed="false">일시정지</button>
              </div>
            </div>
            <p className={cx("sr__done")} data-role="done" role="status" aria-live="polite"></p>
          </div>
        </div>
      </div>
    </main>
  );
}

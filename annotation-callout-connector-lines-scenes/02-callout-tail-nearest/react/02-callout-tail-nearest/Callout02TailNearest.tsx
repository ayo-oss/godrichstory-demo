// Callout02TailNearest - 같은 항목 vanilla index.html 의 React 판. 같은 계산을 useEffect 안에서 돌린다
import { useEffect, useRef } from "react";
import styles from "./Callout02TailNearest.module.scss";

const cx = (s: string): string => s.split(" ").map((n) => styles[n] ?? n).join(" ");

function main(root: HTMLElement): () => void {
    const W = 480;
    const CX0 = 8;
    const CW = 432;
    function clamp(v: number, lo: number, hi: number): number { return v < lo ? lo : (v > hi ? hi : v); }
    function lerp(a: number, b: number, k: number): number { return a + (b - a) * k; }
    function fill(s: string, ...v: any[]): string {
        const keys = ['{a}', '{b}', '{c}', '{d}', '{e}', '{f}', '{g}', '{h}'];
        let o = s;
        for (let i = 0; i < keys.length; i += 1) {
            o = o.split(keys[i]).join(i < v.length ? String(v[i]) : '');
        }
        return o;
    }
    function f0(v: number): string { return String(Math.round(v)); }
    function f1(v: number): string { return (Math.round(v * 10) / 10).toFixed(1); }
    function f2(v: number): string { return (Math.round(v * 100) / 100).toFixed(2); }
    const rootEl = root;
    const innerQ = rootEl.querySelector('[data-role="inner"]') as HTMLElement | null;
    const sceneQ = rootEl.querySelector('[data-role="scene"]') as HTMLElement | null;
    const chartQ = rootEl.querySelector('[data-role="chart"]') as HTMLElement | null;
    const probeQ = rootEl.querySelector('[data-role="probe"]') as HTMLElement | null;
    const padQ = rootEl.querySelector('[data-role="pad"]') as HTMLElement | null;
    const pauseQ = rootEl.querySelector('[data-role="pause"]') as HTMLElement | null;
    const statusQ = rootEl.querySelector('[data-role="status"]') as HTMLElement | null;
    const readAQ = rootEl.querySelector('[data-role="reada"]') as HTMLElement | null;
    const readBQ = rootEl.querySelector('[data-role="readb"]') as HTMLElement | null;
    const doneQ = rootEl.querySelector('[data-role="done"]') as HTMLElement | null;
    if (!innerQ || !sceneQ || !chartQ || !probeQ || !padQ || !pauseQ || !statusQ || !readAQ || !readBQ || !doneQ) {
        return function () { };
    }
    const innerEl = innerQ;
    const sceneEl = sceneQ;
    const chartEl = chartQ;
    const probeEl = probeQ;
    const padEl = padQ;
    const pauseBtn = pauseQ;
    const statusP = statusQ;
    const readA = readAQ;
    const readB = readBQ;
    const doneP = doneQ;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function make(tag: string, cls: string, parent: HTMLElement): HTMLElement {
        const e = document.createElement(tag) as HTMLElement;
        if (cls) {
            e.className = cx(cls);
        }
        parent.appendChild(e);
        return e;
    }
    function put(e: HTMLElement, x: number, y: number, w: number, h: number): void {
        e.style.left = x + 'px';
        e.style.top = y + 'px';
        if (w > 0) {
            e.style.width = w + 'px';
        }
        if (h > 0) {
            e.style.height = h + 'px';
        }
    }
    const scWrap = make('div', 'scwrap', sceneEl);
    const clkEl = make('i', 'clk', sceneEl);
    function clearAll(): void {
        scWrap.textContent = '';
        chartEl.textContent = '';
        probeEl.textContent = '';
    }
    function seedHash(i: number, seed: number): number {
        const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
        return x - Math.floor(x);
    }
    function animsIn(host: HTMLElement): Animation[] {
        return host.getAnimations({ subtree: true });
    }
    function spanOf(d: number, dur: number, k?: number): { s: number; e: number; k: number } { return { s: d, e: d + dur, k: k === undefined ? 0 : k }; }
    function bar(cls: string, x: number, y: number, w: number, h: number): HTMLElement {
        const e = make('i', cls, chartEl);
        put(e, x, y, w, h);
        return e;
    }
    function drawRows(segs: { s: number; e: number; k: number }[], max: number): void {
        const n = segs.length;
        const h = clamp(Math.floor((34 - (n - 1)) / n), 2, 7);
        for (let i = 0; i < n; i += 1) {
            const sg = segs[i];
            const x = CX0 + clamp(sg.s, 0, max) / max * CW;
            const w = Math.max(2, (clamp(sg.e, 0, max) - clamp(sg.s, 0, max)) / max * CW);
            bar('bar k' + sg.k, x, 5 + i * (h + 1), w, h);
        }
    }
    function axis(max: number): void {
        const a = make('b', 'ax', chartEl);
        a.textContent = '0';
        put(a, CX0, 40, 0, 0);
        const b = make('b', 'ax ax--r', chartEl);
        b.textContent = f0(max) + 'ms';
        put(b, CX0 + CW - 60, 40, 60, 0);
    }
    let headEl: HTMLElement | null = null;
    function setReads(a: string, b: string): void {
        readA.textContent = a;
        readB.textContent = b;
    }
    let piNow: number = 0;
    function run(cfg: { count: number; build: (i: number) => number; frame: (t: number) => string; head?: boolean }): () => void {
        const off = new AbortController();
        let pi: number = 0;
        let cycle: number = 2000;
        let paused: boolean = false;
        let raf: number = 0;
        let clock: Animation | null = null;
        let lastStatus: string = '';
        function fit(): void {
            const k = rootEl.clientWidth / W;
            innerEl.style.transform = 'scale(' + k + ')';
        }
        function rebuild(): void {
            clearAll();
            piNow = pi;
            cycle = Math.max(2000, cfg.build(pi));
            headEl = cfg.head === false ? null : make('i', 'ph', chartEl);
            clkEl.style.animationDuration = f0(cycle) + 'ms';
            const all = animsIn(sceneEl);
            clock = null;
            for (let i = 0; i < all.length; i += 1) {
                const an = all[i] as CSSAnimation & { effect?: (AnimationEffect & { target?: EventTarget | null }) };
                if (an.animationName && an.effect && an.effect.target === clkEl) {
                    clock = an;
                }
            }
        }
        function restart(): void {
            const all = animsIn(sceneEl);
            for (let i = 0; i < all.length; i += 1) {
                all[i].currentTime = 0;
                if (paused) {
                    all[i].pause();
                }
                else {
                    all[i].play();
                }
            }
        }
        function tick(): void {
            const ct = clock ? Number(clock.currentTime) : 0;
            const t = isFinite(ct) ? ct : 0;
            if (headEl) {
                headEl.style.transform = 'translateX(' + (CX0 + clamp(t / cycle, 0, 1) * CW) + 'px)';
            }
            const s = cfg.frame(t);
            if (s !== lastStatus) {
                statusP.textContent = s;
                lastStatus = s;
            }
            if (!paused && clock && t >= cycle - 1) {
                pi = (pi + 1) % cfg.count;
                rebuild();
                restart();
            }
            raf = requestAnimationFrame(tick);
        }
        function setPaused(p: boolean): void {
            paused = p;
            pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
            const all = animsIn(sceneEl);
            for (let i = 0; i < all.length; i += 1) {
                if (p) {
                    all[i].pause();
                }
                else {
                    all[i].play();
                }
            }
            doneP.textContent = readB.textContent;
        }
        function shift(d: number): void {
            pi = (pi + d + cfg.count) % cfg.count;
            rebuild();
            restart();
            doneP.textContent = readB.textContent;
        }
        pauseBtn.addEventListener('click', function () { setPaused(!paused); }, { signal: off.signal });
        padEl.addEventListener('keydown', function (ev) {
            if (ev.target === pauseBtn) {
                return;
            }
            if (ev.key === ' ' || ev.key === 'Enter') {
                ev.preventDefault();
                setPaused(!paused);
            }
            else if (ev.key === 'r' || ev.key === 'R') {
                shift(-pi);
            }
            else if (ev.key === 'ArrowRight') {
                ev.preventDefault();
                shift(1);
            }
            else if (ev.key === 'ArrowLeft') {
                ev.preventDefault();
                shift(-1);
            }
        }, { signal: off.signal });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                setPaused(true);
            }
        }, { signal: off.signal });
        window.addEventListener('resize', fit, { signal: off.signal });
        fit();
        rebuild();
        if (reduced) {
            cfg.frame(1e9);
            statusP.textContent = readB.textContent;
            doneP.textContent = readB.textContent;
        }
        else {
            restart();
            raf = requestAnimationFrame(tick);
        }
        return function () {
            cancelAnimationFrame(raf);
            off.abort();
        };
    }

    // ── 542-02 꼬리 최단 연결 — 가장자리에서 가장 가까운 점.
    //    제품 화면 위에 말풍선 하나와 대상 점 하나. 대상 점이 시간에 따라 둥근 사각 궤도로 천천히 돈다.
    //    nearestPoint(r, tx, ty) 가 말풍선 둘레 위의 점들(사변을 N 등분) 가운데 대상까지 거리가 가장 짧은 점을
    //    매 프레임 다시 고르고, 그 거리 dist 와 점이 화면에 함께 바뀐다. TAIL_CURVE 0 은 직선(변형 3 은 1 → 베지어).
    // easeInOut — 떠오르는 곡선. 느리게 시작해 가운데서 빨라지고 느리게 멈춘다 (k³ 곡선, 0→1)
    //   springK(통통 튀는 스프링) 로 띄우면 시작 50ms 만에 화면이 80% 나타나 첫 큰 변화가 말풍선 없는 프레임에 몰렸다.
    type Rect = { x: number; y: number; w: number; h: number };
    function easeInOut(k: number): number {
        k = clamp(k, 0, 1);
        return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    }
    const TAIL_CURVE = 0;     // 변형 3: 0 → 1 (직선 → 베지어 곡선) — 이 씬에서는 0 으로 두고 상수만 선언
    const RIM_N = 72;         // 둘레를 나누는 점의 수 (데모 상수)
    const T_RISE = 200;       // 첫 변화는 150ms 뒤 — 말풍선이 뜬다
    const T_ORBIT = 1400;     // 대상 점이 반 바퀴 도는 데 걸리는 시간
    const ORBIT_W = 84;       // 궤도의 가로 반경 (제품 화면 폭 120 을 넘어 좌우로 삐져나온다)
    const ORBIT_H = 44;       // 궤도의 세로 반경
    let noteEl!: HTMLElement;
    let lineEl!: SVGPathElement;
    let dotEl!: SVGCircleElement;
    let markEl!: SVGCircleElement;
    // 꼬리 요소 — 클래스 이름으로 찾지 않는다(React 판은 CSS 모듈이라 클래스 이름이 바뀐다)
    let tailEl!: HTMLElement;
    let chipEls: HTMLElement[] = [];
    // 둘레 위의 k 번째 점 — 사각형(x, y, w, h) 의 네 변을 RIM_N 등분
    function rimPoint(r: Rect, k: number): { x: number; y: number } {
        const n = RIM_N;
        const per = 2 * (r.w + r.h);
        let d = (k % n) / n * per;
        if (d < r.w) { return { x: r.x + d, y: r.y }; }
        d -= r.w;
        if (d < r.h) { return { x: r.x + r.w, y: r.y + d }; }
        d -= r.h;
        if (d < r.w) { return { x: r.x + r.w - d, y: r.y + r.h }; }
        d -= r.w;
        return { x: r.x, y: r.y + r.h - d };
    }
    // nearestPoint — 둘레 점들 가운데 대상 (tx, ty) 까지 거리가 가장 짧은 점. argmin |p_i − t|
    function nearestPoint(r: Rect, tx: number, ty: number): { p: { x: number; y: number }; d: number } {
        let best: { x: number; y: number } | null = null;
        let bd = Infinity;
        for (let k = 0; k < RIM_N; k += 1) {
            const p = rimPoint(r, k);
            const d = Math.hypot(p.x - tx, p.y - ty);
            if (d < bd) { bd = d; best = p; }
        }
        return { p: best as { x: number; y: number }, d: bd };
    }
    // 대상 점의 궤도 — 제품 화면 안팎을 크게 도는 둥근 사각. 사인·코사인을 세제곱근으로 섞어 모서리를 만든다.
    // 궤도를 넓혀 연결선이 길게 그어지고 대상이 제품 화면을 가로지른다 (면적은 값의 전파 범위로 — 레이아웃·로직 불변)
    function orbit(t: number): { x: number; y: number } {
        const a = (t - T_RISE) / T_ORBIT * Math.PI;
        const c = Math.cos(a), s = Math.sin(a);
        const k = 0.72;
        const sq = function (v: number): number { return Math.sign(v) * Math.pow(Math.abs(v), k); };
        return { x: 224 + sq(c) * ORBIT_W, y: 66 + sq(s) * ORBIT_H };
    }
    function easeOutC(k: number): number { return 1 - Math.pow(1 - clamp(k, 0, 1), 3); }
    function springK(k: number): number {
        k = clamp(k, 0, 1);
        if (k >= 1) { return 1; }
        return 1 - Math.exp(-5.5 * k) * Math.cos(8 * k) * (1 - k * 0.2);
    }
    function box(parent: HTMLElement, cls: string, x: number, y: number, w: number, h: number): HTMLElement {
        const e = make('i', cls, parent);
        put(e, x, y, w, h);
        return e;
    }
    let screenEl!: HTMLElement;
    // buildScreen — 씬 1 과 같은 가짜 제품 화면
    function buildScreen(): void {
        screenEl = make('div', 'screen', scWrap);
        put(screenEl, 164, 14, 120, 110);
        box(screenEl, 's-top', 0, 0, 120, 18);
        box(screenEl, 's-logo', 8, 7, 30, 5);
        box(screenEl, 's-nav', 86, 7, 26, 5);
        box(screenEl, 's-title', 8, 26, 64, 6);
        box(screenEl, 's-sub', 8, 36, 86, 4);
        box(screenEl, 's-btn s-btn--a', 8, 48, 40, 12);
        box(screenEl, 's-btn s-btn--b', 52, 48, 28, 12);
        for (let i = 0; i < 5; i += 1) {
            const hgt = 10 + Math.round(20 * (0.35 + 0.65 * seedHash(i, 3)));
            box(screenEl, 's-bar s-bar--c' + i, 8 + i * 8, 98 - hgt, 5, hgt);
        }
        for (let c = 0; c < 2; c += 1) {
            const cd = box(screenEl, 's-card', 52 + c * 32, 64, 28, 36);
            box(cd, 's-thumb s-thumb--c' + c, 3, 3, 22, 14);
            box(cd, 's-line', 3, 20, 20, 3);
            box(cd, 's-line s-line--s', 3, 26, 14, 3);
            box(cd, 's-dot', 3, 32, 6, 3);
        }
    }
    const NOTE_R: Rect = { x: 288, y: 92, w: 140, h: 44 };
    function buildNote(): void {
        const svg: SVGSVGElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', cx('wires'));
        svg.setAttribute('viewBox', '0 0 448 156');
        svg.setAttribute('aria-hidden', 'true');
        sceneEl.appendChild(svg);
        lineEl = document.createElementNS('http://www.w3.org/2000/svg', 'path') as SVGPathElement;
        lineEl.setAttribute('class', cx('wire'));
        lineEl.setAttribute('pathLength', '100');
        lineEl.setAttribute('stroke-dasharray', '100 100');
        svg.appendChild(lineEl);
        dotEl = document.createElementNS('http://www.w3.org/2000/svg', 'circle') as SVGCircleElement;
        dotEl.setAttribute('class', cx('aim'));
        dotEl.setAttribute('r', '5');
        svg.appendChild(dotEl);
        markEl = document.createElementNS('http://www.w3.org/2000/svg', 'circle') as SVGCircleElement;
        markEl.setAttribute('class', cx('rim-mark'));
        markEl.setAttribute('r', '4');
        svg.appendChild(markEl);
        noteEl = make('div', 'note nr', scWrap);
        put(noteEl, NOTE_R.x, NOTE_R.y, NOTE_R.w, NOTE_R.h);
        tailEl = make('i', 'note__tail', noteEl);
        const num = make('b', 'note__num', noteEl);
        num.textContent = '1';
        const bt = make('b', 'note__t', noteEl);
        bt.textContent = '이번 주 통계';
        const bd = make('span', 'note__d', noteEl);
        bd.textContent = '막대가 일자별 횟수다';
    }
    function frame(t: number): string {
        if (!noteEl) { return ''; }
        // 제품 화면·말풍선이 같은 곡선으로 떠오른다 — T_RISE 200ms 부터 360ms 동안. 곡선은 springK 가 아니라 easeInOut 다
        // (씬 1 과 같은 이유 — springK 는 시작 50ms 만에 80% 가 나타나 말풍선이 반쯤 뜬 포스터가 뽑혔다, 2026-11-27 실측).
        const ks = easeInOut((t - T_RISE) / 360);
        screenEl.style.transform = 'translateY(' + f2((1 - ks) * 10) + 'px)';
        screenEl.style.boxShadow = '0 ' + f0(4 + ks * 8) + 'px ' + f0(8 + ks * 16) + 'px rgba(23, 20, 26, ' + f2(0.16 - ks * 0.06) + ')';
        screenEl.style.opacity = ks > 0 ? '1' : '0';
        const kr = easeInOut((t - T_RISE) / 360);
        noteEl.style.transform = 'translateY(' + f2((1 - kr) * 10) + 'px) scale(' + f2(kr) + ')';
        noteEl.style.opacity = kr > 0 ? '1' : '0';
        // 대상 점이 궤도를 돈다 — 첫 200ms 는 궤도의 시작점에 머문다
        const o = orbit(Math.max(t, T_RISE));
        dotEl.setAttribute('cx', f1(o.x));
        dotEl.setAttribute('cy', f1(o.y));
        dotEl.style.opacity = t >= T_RISE ? '0.9' : '0';
        // 꼬리 — 둘레 점 가운데 대상까지 가장 가까운 점을 시작점으로. 직선(꼬리) 은 그 점에서 대상 점까지.
        const np = nearestPoint(NOTE_R, o.x, o.y);
        const kl = easeOutC((t - T_RISE - 120) / 240);
        lineEl.setAttribute('d', 'M' + f1(np.p.x) + ' ' + f1(np.p.y) + ' L' + f1(o.x) + ' ' + f1(o.y));
        lineEl.setAttribute('stroke-dashoffset', f1(100 * (1 - kl)));
        lineEl.style.opacity = kl > 0 ? '1' : '0';
        markEl.setAttribute('cx', f1(np.p.x));
        markEl.setAttribute('cy', f1(np.p.y));
        markEl.style.opacity = kl > 0 ? '1' : '0';
        // 꼬리 삼각형(흰 마름모) 은 둘레의 최단 점으로 옮겨 붙는다
        tailEl.style.left = f1(np.p.x - NOTE_R.x - 6) + 'px';
        tailEl.style.top = f1(np.p.y - NOTE_R.y - 6) + 'px';
        tailEl.style.right = 'auto';
        // 칩 — nearestPoint·TAIL_CURVE·dist. 글자를 쓴 뒤 실측 폭으로 이어 붙인다(겹침 0)
        if (chipEls.length === 3) {
            chipEls[0].textContent = 'nearestPoint ' + f0(RIM_N);
            chipEls[1].textContent = 'TAIL_CURVE ' + f0(TAIL_CURVE);
            chipEls[2].textContent = 'dist ' + f1(np.d) + 'px';
            const kFit: number = Number((innerEl.style.transform.match(/scale\(([\d.]+)\)/) || [0, 1])[1]) || 1;
            const widths: number[] = chipEls.map(function (e: HTMLElement) { return e.getBoundingClientRect().width / kFit; });
            const total = widths[0] + widths[1] + widths[2] + 16;
            let cxp = (448 - total) / 2;
            for (let c = 0; c < 3; c += 1) {
                put(chipEls[c], cxp, 136, 0, 0);
                cxp += widths[c] + 8;
            }
        }
        return fill('말풍선 1/1 · nearestPoint dist {a}px · x {b} y {c}', f1(np.d), f0(np.p.x), f0(np.p.y));
    }
    function build(i: number): number {
        clearAll();
        buildScreen();
        buildNote();
        chipEls = [];
        for (let c = 0; c < 3; c += 1) {
            chipEls.push(make('b', 'ov ovs', sceneEl));
        }
        drawRows([spanOf(0, T_RISE, 0), spanOf(T_RISE, T_ORBIT, 1), spanOf(T_RISE + T_ORBIT, T_ORBIT, 2)], T_RISE + T_ORBIT * 2);
        axis(T_RISE + T_ORBIT * 2);
        setReads(fill('꼬리 최단 연결 — nearestPoint · TAIL_CURVE {a}', f0(TAIL_CURVE)),
            '대상 점이 도는 동안 둘레의 가장 가까운 점이 꼬리 시작점으로 다시 정해진다');
        doneP.textContent = '';
        return T_RISE + T_ORBIT * 2;
    }

    return run({ count: 2, build: build, frame: frame, head: false });   // 차트 재생 헤드(검은 세로선) 는 끈다
}

export default function Callout02TailNearest() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    return main(rootEl);
  }, []);

  return (
        <div ref={rootRef} className={cx("ez") + " is-demo"}>
          <div className={cx("ez__in")} data-role="inner">
            <div className={cx("ez__pad")} data-role="pad" tabIndex={0} role="application" aria-label={'시연 무대 — Space 또는 Enter 로 일시정지, R 로 처음부터, 왼쪽·오른쪽 방향키로 다른 값으로'}>
              <div className={cx("ez__scene")} data-role="scene" role="img" aria-label={'대상 점이 천천히 도는 동안 말풍선 가장자리 위의 점들 가운데 그 점까지 가장 가까운 점이 꼬리 시작점으로 다시 정해지고 그 거리가 수치로 바뀌는 장면'}></div>
              <div className={cx("ez__probe")} data-role="probe" aria-hidden="true"></div>
              <div className={cx("ez__chart")} data-role="chart" aria-hidden="true"></div>
              <p className={cx("ez__status")} data-role="status" aria-live="off">{'장면 준비'}</p>
              <p className={cx("ez__reada")} data-role="reada" aria-hidden="true"></p>
              <p className={cx("ez__readb")} data-role="readb" aria-hidden="true"></p>
              <div className={cx("ez__ctrl")}>
                <button className={cx("ez__pause")} data-role="pause" type="button" aria-pressed={'false'}>{'일시정지'}</button>
              </div>
              <p className={cx("ez__done")} data-role="done" role="status" aria-live="polite"></p>
            </div>
          </div>
        </div>
  );
}

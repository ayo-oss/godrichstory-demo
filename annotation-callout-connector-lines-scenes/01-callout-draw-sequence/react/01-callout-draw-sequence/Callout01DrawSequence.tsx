// Callout01DrawSequence - 같은 항목 vanilla index.html 의 React 판. 같은 계산을 useEffect 안에서 돌린다
import { useEffect, useRef } from "react";
import styles from "./Callout01DrawSequence.module.scss";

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

    // ── 542-01 주석 말풍선 — 선 그리기와 번호순 등장.
    //    흰 제품 화면(가짜 UI) 위에 흰 말풍선 CALLOUT_N 개가 번호순으로 등장한다.
    //    먼저 연결선이 대상 점에서 말풍선 꼬리까지 stroke-dashoffset 으로 그려지고(pathLength 100 정규화),
    //    선이 닿으면 말풍선이 스프링으로 통통 팝한다. tiltOf(i) 가 제각각 −TILT_MAX 도부터 TILT_MAX 도 사이의
    //    각도를 정해 손글씨 주석처럼 기울게 한다. shown (등장한 수) 이 따로 오른다.
    // easeInOut — 떠오르는 곡선. 느리게 시작해 가운데서 빨라지고 느리게 멈춘다 (k³ 곡선, 0→1)
    //   springK(통통 튀는 스프링) 로 띄우면 시작 50ms 만에 화면이 80% 나타나 첫 큰 변화가 말풍선 없는 프레임에 몰렸다.
    type Seat = { x: number; y: number; w: number; ax: number; ay: number; left: boolean };
    type Callout = { el: HTMLElement; line: SVGPathElement; dot: SVGCircleElement; s: Seat; i: number; tilt: number };
    function easeInOut(k: number): number {
        k = clamp(k, 0, 1);
        return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    }
    const TILT_MAX = 6;       // 변형 1: 6 → 14
    const TILT_MAX_VAR = 14;  // 변형 1 의 값 (화살표로 넘어간 회차)
    const CALLOUT_N = 4;      // 말풍선 수 (변형 2: 4 → 9 — 이 씬의 자리는 네 개, 늘리면 겹침 쌍이 늘어난다)
    const T_SCREEN = 200;     // 첫 변화는 150ms 뒤 — 제품 화면이 떠오른다
    const T_SCREEN_D = 360;   // 제품 화면이 떠오르는 시간
    const T_LINE0 = 520;      // 첫 연결선이 그려지기 시작하는 순간
    const T_LINE = 240;       // 연결선 하나를 그리는 시간
    const T_POP = 200;        // 선이 닿은 뒤 말풍선이 팝하는 시간
    const T_STEP = 220;       // 말풍선 하나가 시작되고 다음 말풍선이 시작되기까지 (번호순)
    const T_SWEEP = 1500;     // 다 뜬 뒤 제품 화면 위를 광택이 쓸고 지나가는 순간
    const T_SWEEP_D = 400;    // 광택이 지나가는 시간
    let tiltMax: number = TILT_MAX;
    let shown: number = 0;
    let screenEl!: HTMLElement;
    let shineEl!: HTMLElement;
    let notes: Callout[] = [];
    let chipEls: HTMLElement[] = [];
    let svgEl!: SVGSVGElement;
    // tiltOf — 말풍선 i 의 기울기 (deg). 짝수는 왼쪽(−), 홀수는 오른쪽(+) 으로 기울고
    // 크기는 TILT_MAX × (0.45 부터 1 까지) — i 가 커질수록 조금 더 눕는다 (제각각이다)
    function tiltOf(i: number): number {
        const s = (i % 2 === 0) ? -1 : 1;
        return s * tiltMax * (0.45 + 0.55 * (i + 1) / CALLOUT_N);
    }
    // 말풍선 자리 — 제품 화면(x 164~284 · y 14~124) 을 둘러싼 네 모서리. ax·ay 가 연결선이 가리키는 대상 점.
    // 아래쪽 말풍선은 y 84~140 — 제품 화면 아래 칩 줄(146~162) 과 겹치지 않는다.
    function seats(n: number): Seat[] {
        const out: Seat[] = [];
        for (let i = 0; i < n; i += 1) {
            const left = (i % 2 === 0);
            const row = Math.floor(i / 2) % 2;
            out.push({
                x: left ? 12 : 300,
                y: 2 + row * 82,
                w: 136,
                ax: left ? 168 : 280,
                ay: 36 + row * 66,
                left: left
            });
        }
        return out;
    }
    function easeOutC(k: number): number { return 1 - Math.pow(1 - clamp(k, 0, 1), 3); }
    // springK — 통통 튀는 부드러운 스프링 (감쇠 진동 — 목표를 살짝 넘겼다가 돌아온다)
    function springK(k: number): number {
        k = clamp(k, 0, 1);
        if (k >= 1) { return 1; }
        return 1 - Math.exp(-5.5 * k) * Math.cos(8 * k) * (1 - k * 0.2);
    }
    function popK(k: number): number {
        k = clamp(k, 0, 1);
        if (k >= 1) { return 1; }
        return 1 - Math.exp(-6 * k) * Math.cos(11 * k);
    }
    function mkSvg(): void {
        svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg') as SVGSVGElement;
        svgEl.setAttribute('class', cx('wires'));
        svgEl.setAttribute('viewBox', '0 0 448 156');
        svgEl.setAttribute('aria-hidden', 'true');
        sceneEl.appendChild(svgEl);
    }
    function box(parent: HTMLElement, cls: string, x: number, y: number, w: number, h: number): HTMLElement {
        const e = make('i', cls, parent);
        put(e, x, y, w, h);
        return e;
    }
    // buildScreen — 가짜 제품 화면. 상단 바·제목 줄·버튼 둘·그래프 막대·카드 셋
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
        shineEl = box(screenEl, 's-shine', -70, 0, 44, 110);
    }
    function buildNotes(): void {
        notes = [];
        const st = seats(CALLOUT_N);
        mkSvg();
        for (let i = 0; i < CALLOUT_N; i += 1) {
            const s: Seat = st[i];
            const line: SVGPathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            line.setAttribute('class', cx('wire w' + i));
            // 연결선 — 대상 점에서 말풍선 꼬리 끝까지. 직선 두 마디: 대상 점 → 꺾임점 → 꼬리 끝
            const tx = s.left ? s.x + s.w + 8 : s.x - 8;
            const ty = s.y + 22;
            const mx = s.left ? tx - 12 : tx + 12;
            line.setAttribute('d', 'M' + f1(s.ax) + ' ' + f1(s.ay) + ' L' + f1(mx) + ' ' + f1(ty) + ' L' + f1(tx) + ' ' + f1(ty));
            line.setAttribute('pathLength', '100');
            line.setAttribute('stroke-dasharray', '100 100');
            line.setAttribute('stroke-dashoffset', '100');
            svgEl.appendChild(line);
            const dot: SVGCircleElement = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            dot.setAttribute('class', cx('aim a' + i));
            dot.setAttribute('cx', f1(s.ax));
            dot.setAttribute('cy', f1(s.ay));
            dot.setAttribute('r', '0');
            svgEl.appendChild(dot);
            const el = make('div', 'note n' + i + (s.left ? ' nl' : ' nr'), scWrap);
            put(el, s.x, s.y, s.w, 0);
            const tail = make('i', 'note__tail', el);
            const num = make('b', 'note__num', el);
            num.textContent = f0(i + 1);
            const body = make('span', 'note__body', el);
            const bt = make('b', 'note__t', body);
            bt.textContent = NOTE_TXT[i].t;
            const bd = make('span', 'note__d', body);
            bd.textContent = NOTE_TXT[i].d;
            notes.push({ el: el, line: line, dot: dot, s: s, i: i, tilt: tiltOf(i) });
        }
    }
    const NOTE_TXT: { t: string; d: string }[] = [
        { t: '검색으로 바로 찾기', d: '상단 창에 이름을 넣는다' },
        { t: '새 문서 만들기', d: '버튼을 눌러 빈 문서를 연다' },
        { t: '이번 주 통계', d: '막대가 일자별 횟수다' },
        { t: '최근 문서', d: '카드를 눌러 이어서 쓴다' }
    ];
    function frame(t: number): string {
        if (!screenEl) { return ''; }
        // 제품 화면이 떠오른다 — T_SCREEN 200ms 부터 T_SCREEN_D 360ms 동안. 곡선은 통통 튀는 springK 가 아니라 easeInOut 다.
        // springK 로 띄우면 시작 50ms 만에 화면이 80% 나타나 그 프레임이 가장 큰 변화가 되고, 말풍선이 하나도 없는 포스터가
        // 뽑혔다(2026-11-27 실측). easeInOut 은 가운데(417ms) 에 가장 크게 움직여 그 프레임에 화면이 75% 떠 있다.
        const kr = easeInOut((t - T_SCREEN) / T_SCREEN_D);
        screenEl.style.transform = 'translateY(' + f2((1 - kr) * 10) + 'px)';
        const shY = 4 + kr * 8;
        const shB = 8 + kr * 16;
        const shA = 0.16 - kr * 0.06;
        screenEl.style.boxShadow = '0 ' + f0(shY) + 'px ' + f0(shB) + 'px rgba(23, 20, 26, ' + f2(shA) + ')';
        screenEl.style.opacity = kr > 0 ? '1' : '0';
        shown = 0;
        for (let r = 0; r < notes.length; r += 1) {
            const nt: Callout = notes[r];
            const d0 = T_LINE0 + r * T_STEP;
            const kl = easeOutC((t - d0) / T_LINE);
            nt.line.setAttribute('stroke-dashoffset', f1(100 * (1 - kl)));
            nt.line.style.opacity = kl > 0 ? '1' : '0';
            nt.dot.setAttribute('r', f1(4 * easeOutC((t - d0 + 120) / 200)));
            const kp = popK((t - d0 - T_LINE) / T_POP);
            const kt = easeOutC((t - d0 - T_LINE) / (T_POP * 2));
            const tilt = nt.tilt * kt;
            nt.el.style.transform = 'translateY(' + f2((1 - kp) * 8) + 'px) rotate(' + f2(tilt) + 'deg) scale(' + f2(kp) + ')';
            nt.el.style.opacity = kp > 0 ? '1' : '0';
            if (kp > 0) { shown += 1; }
        }
        // 광택 — 다 뜬 뒤 제품 화면 위를 왼쪽에서 오른쪽으로 쓸고 지나간다 (translateX 만)
        const ks = (t - T_SWEEP) / T_SWEEP_D;
        const kse = easeOutC(ks);
        shineEl.style.transform = 'translateX(' + f1(ks > 0 ? (kse * (120 + 140) - 70) : -70) + 'px)';
        shineEl.style.opacity = ks > 0 && ks < 1 ? '1' : '0';
        // 칩 — TILT_MAX·CALLOUT_N·tiltOf
        const di = Math.min(Math.max(shown - 1, 0), CALLOUT_N - 1);
        if (chipEls.length === 3) {
            chipEls[0].textContent = 'TILT_MAX ' + f0(tiltMax) + '°';
            chipEls[1].textContent = 'CALLOUT_N ' + f0(CALLOUT_N);
            chipEls[2].textContent = 'tiltOf(' + f0(di) + ') = ' + f1(tiltOf(di)) + '°';
            // 칩은 글자가 바뀔 때마다 폭이 달라진다 — 실측 폭만큼 이어 붙여 가운데 정렬한다(겹침 0).
            // inner 에는 scale(k) 가 걸려 있어 getBoundingClientRect 는 축소된 폭을 돌려준다 — k 로 나눠 레이아웃 px 로 정규화(541-03 교훈)
            const kFit: number = Number((innerEl.style.transform.match(/scale\(([\d.]+)\)/) || [0, 1])[1]) || 1;
            const widths: number[] = chipEls.map(function (e: HTMLElement) { return e.getBoundingClientRect().width / kFit; });
            const total = widths[0] + widths[1] + widths[2] + 16;
            let cxp = (448 - total) / 2;
            for (let c = 0; c < 3; c += 1) {
                put(chipEls[c], cxp, 136, 0, 0);
                cxp += widths[c] + 8;
            }
        }
        return fill('말풍선 {a}/{b} · tiltOf({c}) {d}° · shown {e}',
            f0(shown), f0(CALLOUT_N), f0(di), f1(tiltOf(di)), f0(shown));
    }
    function build(i: number): number {
        tiltMax = (i === 1) ? TILT_MAX_VAR : TILT_MAX;
        clearAll();
        buildScreen();
        buildNotes();
        chipEls = [];
        // 칩 — 좌우로 넓게 펼쳐 한 줄에 세 개. 칩 폭이 제각각이라 고정 간격으로 두면 겹친다 → 한 번 그린 뒤 실측 폭으로 다시 놓는다.
        for (let c = 0; c < 3; c += 1) {
            const e = make('b', 'ov ovs', sceneEl);
            put(e, 152 + c * 48, 136, 0, 0);
            chipEls.push(e);
        }
        const ov = make('b', 'ov', sceneEl);
        put(ov, 296, 168, 0, 0);
        drawRows([spanOf(0, T_SCREEN, 0), spanOf(T_SCREEN, T_SCREEN_D, 2), spanOf(T_LINE0, (CALLOUT_N - 1) * T_STEP + T_LINE + T_POP * 2, 1), spanOf(T_SWEEP, T_SWEEP_D, 2)], 2000);
        axis(2000);
        setReads(fill('주석 말풍선 — CALLOUT_N {a} · TILT_MAX {b}° · tiltOf', f0(CALLOUT_N), f0(tiltMax)),
            '연결선이 먼저 그려지고 말풍선이 번호순으로 통통 뜬다');
        doneP.textContent = '';
        return 2000;
    }

    return run({ count: 3, build: build, frame: frame, head: false });   // 차트 재생 헤드(검은 세로선) 는 끈다 — 538 과 같다
}

export default function Callout01DrawSequence() {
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
              <div className={cx("ez__scene")} data-role="scene" role="img" aria-label={'흰 제품 화면 위에 흰 말풍선 네 개가 번호순으로 연결선을 먼저 그리고 나서 통통 뜨며 제마다 다른 각도로 기울고 등장한 수가 오르는 장면'}></div>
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

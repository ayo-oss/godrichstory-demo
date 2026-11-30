// Callout03DodgePointer - 같은 항목 vanilla index.html 의 React 판. 같은 계산을 useEffect 안에서 돌린다
import { useEffect, useRef } from "react";
import styles from "./Callout03DodgePointer.module.scss";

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

    // ── 542-03 포인터 회피 — 밀림과 스프링 복귀.
    //    제품 화면 위에 말풍선 네 개(씬 1 의 자리). 가짜 포인터가 시연 시계를 따라 화면을 가로지른다.
    //    포인터가 다가오면 가까울수록 센 힘으로 말풍선이 밀려나고, 서로 겹치면 겹친 깊이에 비례해 밀어내며,
    //    포인터가 멀어지면 stepSpring 이 제자리로 되돌린다. 칩 PUSH_R·overlap·stepSpring 은 소스에 실재하는 식별자.
    // easeInOut — 떠오르는 곡선. 느리게 시작해 가운데서 빨라지고 느리게 멈춘다 (k³ 곡선, 0→1)
    //   springK(통통 튀는 스프링) 로 띄우면 시작 50ms 만에 화면이 80% 나타나 첫 큰 변화가 말풍선 없는 프레임에 몰렸다.
    type Seat = { x: number; y: number; w: number; h: number };
    type Spring = { x: number; y: number; vx: number; vy: number };
    type Note = { el: HTMLElement; s: Seat; i: number; b: Spring; tail: HTMLElement };
    function easeInOut(k: number): number {
        k = clamp(k, 0, 1);
        return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    }
    const PUSH_R = 96;        // 포인터의 영향 반경 (px) — 이 안에 들면 밀린다. 좌우 말풍선(각 136px 폭) 이 서로 닿을 만큼
    const T_RISE = 200;       // 첫 변화는 150ms 뒤 — 말풍선이 뜬다
    const T_POINTER0 = 700;   // 포인터가 등장하는 순간
    const T_POINTER = 1200;   // 포인터가 화면을 가로지르는 시간
    const MAX_PUSH = 56;      // 제자리에서 밀릴 수 있는 최대 거리 (px) — 위·아래 말풍선 틈(38px) 보다 커서 둘이 겹친다
    const MAX_PUSH_Y = 22;    // 세로로 밀릴 수 있는 최대 거리 (px) — 무대(높이 156) 에서 위 행은 위로 2px·아래 행은 아래로 28px 여유뿐이다.
                             // 그대로 두면 포인터가 지날 때 말풍선이 장면 밖으로 잘려 나갔다(2026-11-27 실측). 세로는 좁히고 좌우는 MAX_PUSH 그대로
    const K3 = 60;            // 스프링 강성 (제자리로 당기는 힘) — 낮춰 밀린 뒤 통통 튀며 돌아온다
    const C3 = 9;             // 감쇠 (비감쇠 주기 약 0.8초 — 포인터가 지나간 뒤 0.8초 안에 제자리)
    let notes: Note[] = [];
    let ptrEl!: HTMLElement;
    let screenEl!: HTMLElement;
    let chipEls: HTMLElement[] = [];
    let overlapMax: number = 0;
    // 말풍선 자리 — 씬 1 과 같은 네 모서리
    function seats(n: number): Seat[] {
        const out: Seat[] = [];
        for (let i = 0; i < n; i += 1) {
            const left = (i % 2 === 0);
            const row = Math.floor(i / 2) % 2;
            out.push({ x: left ? 12 : 300, y: 2 + row * 82, w: 136, h: 44 });
        }
        return out;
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
    const NOTE_TXT: { t: string; d: string }[] = [
        { t: '검색으로 바로 찾기', d: '상단 창에 이름을 넣는다' },
        { t: '새 문서 만들기', d: '버튼을 눌러 빈 문서를 연다' },
        { t: '이번 주 통계', d: '막대가 일자별 횟수다' },
        { t: '최근 문서', d: '카드를 눌러 이어서 쓴다' }
    ];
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
    function buildNotes(): void {
        const st = seats(4);
        notes = [];
        for (let i = 0; i < 4; i += 1) {
            const s: Seat = st[i];
            const el = make('div', 'note n' + i + (i % 2 === 0 ? ' nl' : ' nr'), scWrap);
            put(el, s.x, s.y, s.w, s.h);
            const tail = make('i', 'note__tail', el);
            const num = make('b', 'note__num', el);
            num.textContent = f0(i + 1);
            // 글자는 note__body 래퍼 안에 — 씬 1 과 같다. 래퍼 없이 상자에 바로 넣으면 배지(왼쪽 위 6,6) 위에 글자가 겹친다
            const body = make('span', 'note__body', el);
            const bt = make('b', 'note__t', body);
            bt.textContent = NOTE_TXT[i].t;
            const bd = make('span', 'note__d', body);
            bd.textContent = NOTE_TXT[i].d;
            // b: 물리 상태(변위·속도) — 스프링 적분 stepSpring 이 쓴다
            notes.push({ el: el, s: s, i: i, b: { x: 0, y: 0, vx: 0, vy: 0 }, tail: tail });
        }
        ptrEl = make('div', 'ptr', scWrap);
        put(ptrEl, -20, -20, 18, 22);
        ptrEl.innerHTML = '<svg viewBox="0 0 18 22" width="18" height="22" aria-hidden="true">'
            + '<path d="M2 1 L2 17 L6.5 13.5 L9.5 20 L12 19 L9.2 12.6 L15 12.6 Z" fill="#ffffff" stroke="#17141a" stroke-width="1.6" stroke-linejoin="round"/></svg>';
        ptrEl.style.opacity = '0';
    }
    // 가짜 포인터의 경로 — 제품 화면을 왼쪽 위에서 오른쪽 아래로 비스듬히 가로지른다
    function pointerAt(t: number): { x: number; y: number; on: boolean } {
        const k = clamp((t - T_POINTER0) / T_POINTER, 0, 1);
        // 왼쪽 두 말풍선 사이(y 2~46 과 y 84~128 의 틈, y 65) 에서 오른쪽 두 말풍선 사이까지 가로지른다 —
        // 네 말풍선 모두 영향 반경 PUSH_R 안을 지나 밀리고, 같은 쪽 위·아래 말풍선은 서로 밀려 겹친다
        const ex = easeOutC(k);
        return { x: 40 + ex * 370, y: 65 + Math.sin(ex * Math.PI * 3) * 5, on: t >= T_POINTER0 && t < T_POINTER0 + T_POINTER };
    }
    // stepSpring — 질량 스프링 적분 (오일러 세미 임플리시트). a = (home − x)·K3 − v·C3
    function stepSpring(b: Spring, fx: number, fy: number, dt: number): void {
        const ax = (0 - b.x) * K3 + fx - b.vx * C3;
        const ay = (0 - b.y) * K3 + fy - b.vy * C3;
        b.vx += ax * dt;
        b.vy += ay * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
    }
    let lastT: number = 0;
    function frame(t: number): string {
        // 제품 화면이 떠오른다 — T_RISE 200ms 부터 360ms 동안, 곡선은 easeInOut (씬 1 과 같은 이유). 말풍선 네 개는 첫 프레임부터
        // 보이고 밀림 이동만 한다 — 포인터가 지나는 700ms 뒤의 큰 변화가 포스터가 된다.
        const ks = easeInOut((t - T_RISE) / 360);
        screenEl.style.transform = 'translateY(' + f2((1 - ks) * 10) + 'px)';
        screenEl.style.boxShadow = '0 ' + f0(4 + ks * 8) + 'px ' + f0(8 + ks * 16) + 'px rgba(23, 20, 26, ' + f2(0.16 - ks * 0.06) + ')';
        screenEl.style.opacity = ks > 0 ? '1' : '0';
        const dt = clamp((t - lastT) / 1000, 0, 0.05);
        lastT = t;
        const pp: { x: number; y: number; on: boolean } = pointerAt(t);
        put(ptrEl, pp.x - 2, pp.y - 1, 18, 22);
        ptrEl.style.opacity = pp.on ? '1' : '0';
        // 포인터 반경 원 — 영향 반경 PUSH_R 을 보여 준다
        ringEl.setAttribute('cx', f1(pp.x));
        ringEl.setAttribute('cy', f1(pp.y));
        ringEl.setAttribute('r', f0(PUSH_R));
        ringEl.style.opacity = pp.on ? '0.9' : '0';
        // ① 포인터 회피 — 가까울수록 센 힘. ② 말풍선끼리 — 겹친 깊이에 비례해 서로 민다
        overlapMax = 0;
        for (let i = 0; i < notes.length; i += 1) {
            const n: Note = notes[i];
            const cxp = n.s.x + n.s.w / 2 + n.b.x;
            const cyp = n.s.y + n.s.h / 2 + n.b.y;
            let fx = 0, fy = 0;
            if (pp.on) {
                const dx = cxp - pp.x, dy = cyp - pp.y;
                const d = Math.max(Math.hypot(dx, dy), 1);
                if (d < PUSH_R) {
                    const f = (PUSH_R - d) / PUSH_R * 9000;
                    fx += dx / d * f;
                    fy += dy / d * f;
                }
            }
            for (let j = 0; j < notes.length; j += 1) {
                if (j === i) { continue; }
                const m: Note = notes[j];
                const ox = (n.s.w + m.s.w) / 2 - Math.abs(cxp - (m.s.x + m.s.w / 2 + m.b.x));
                const oy = (n.s.h + m.s.h) / 2 - Math.abs(cyp - (m.s.y + m.s.h / 2 + m.b.y));
                if (ox > 0 && oy > 0) {
                    overlapMax = Math.max(overlapMax, Math.min(ox, oy));
                    const sgn = cxp < (m.s.x + m.s.w / 2 + m.b.x) ? -1 : 1;
                    fx += sgn * ox * 400;
                    fy += (oy > ox ? (cyp < (m.s.y + m.s.h / 2 + m.b.y) ? -1 : 1) * oy * 400 : 0);
                }
            }
            stepSpring(n.b, fx, fy, dt);
            // 밀림 상한 — 제자리에서 MAX_PUSH 보다 멀리는 가지 않는다(화면 밖으로 나가는 것을 막는다)
            const mag = Math.hypot(n.b.x, n.b.y);
            if (mag > MAX_PUSH) {
                n.b.x *= MAX_PUSH / mag;
                n.b.y *= MAX_PUSH / mag;
            }
            // 세로 상한 — 무대(높이 156) 에서 위 행(y 2) 은 위로 2px·아래 행(y 84, 높이 44) 은 아래로 28px 여유뿐이다.
            // 세로로 덜 밀린 만큼은 좌우로 더 밀린다(힘의 방향은 그대로, 세로 성분만 좁힌다)
            if (Math.abs(n.b.y) > MAX_PUSH_Y) {
                n.b.y = Math.sign(n.b.y) * MAX_PUSH_Y;
            }
            n.el.style.transform = 'translate(' + f2(n.b.x) + 'px,' + f2(n.b.y) + 'px)';
            n.el.style.opacity = '1';
        }
        if (chipEls.length === 3) {
            chipEls[0].textContent = 'PUSH_R ' + f0(PUSH_R) + 'px';
            chipEls[1].textContent = 'overlap ' + f1(overlapMax) + 'px';
            chipEls[2].textContent = 'stepSpring K ' + f0(K3) + ' C ' + f0(C3);
            const kFit: number = Number((innerEl.style.transform.match(/scale\(([\d.]+)\)/) || [0, 1])[1]) || 1;
            const widths: number[] = chipEls.map(function (e: HTMLElement) { return e.getBoundingClientRect().width / kFit; });
            const total = widths[0] + widths[1] + widths[2] + 16;
            let cxp = (448 - total) / 2;
            for (let c = 0; c < 3; c += 1) {
                put(chipEls[c], cxp, 136, 0, 0);
                cxp += widths[c] + 8;
            }
        }
        return fill('말풍선 4/4 · overlap {a}px · 포인터 {b}', f1(overlapMax), pp.on ? 'ON' : 'OFF');
    }
    let ringEl!: SVGCircleElement;
    function build(i: number): number {
        clearAll();
        buildScreen();
        buildNotes();
        const svg: SVGSVGElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', cx('wires'));
        svg.setAttribute('viewBox', '0 0 448 156');
        svg.setAttribute('aria-hidden', 'true');
        sceneEl.appendChild(svg);
        ringEl = document.createElementNS('http://www.w3.org/2000/svg', 'circle') as SVGCircleElement;
        ringEl.setAttribute('class', cx('ring'));
        svg.appendChild(ringEl);
        chipEls = [];
        for (let c = 0; c < 3; c += 1) {
            chipEls.push(make('b', 'ov ovs', sceneEl));
        }
        lastT = 0;
        drawRows([spanOf(0, T_RISE, 0), spanOf(T_POINTER0, T_POINTER, 1), spanOf(T_POINTER0 + T_POINTER, 800, 2)], T_POINTER0 + T_POINTER + 800);
        axis(T_POINTER0 + T_POINTER + 800);
        setReads(fill('포인터 회피 — PUSH_R {a}px · stepSpring', f0(PUSH_R)),
            '포인터가 가까우면 밀리고 멀어지면 스프링으로 제자리');
        doneP.textContent = '';
        return T_POINTER0 + T_POINTER + 800;
    }

    return run({ count: 2, build: build, frame: frame, head: false });   // 차트 재생 헤드(검은 세로선) 는 끈다
}

export default function Callout03DodgePointer() {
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
              <div className={cx("ez__scene")} data-role="scene" role="img" aria-label={'말풍선 네 개가 떠 있는 화면에 포인터가 다가오면 가까울수록 센 힘으로 밀려나고, 서로 겹치면 밀어내며, 포인터가 멀어지면 스프링 계산으로 제자리로 돌아오는 장면'}></div>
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

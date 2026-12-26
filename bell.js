// Ring the bell: the windows light up, night falls, and you are at the 2026 design.
(() => {
    const root = document.documentElement, belfry = document.getElementById('belfry');
    const header = document.querySelector('header'), footer = document.querySelector('footer');
    const make = (tag, props, parent) => parent.appendChild(Object.assign(document.createElement(tag), props));

    // How large the cathedral can be, and where it stands
    const place = () => {
        const W = root.clientWidth, H = document.body.clientHeight, wide = W > H * 1.1;
        const set = (name, value) => root.style.setProperty(name, value);
        root.classList.toggle('wide', wide);
        let k, x, y;
        if (wide) {
            k = Math.min(H / 1519, W * .52 / 1280);
            const gap = Math.max(16, W * .025), column = Math.min(W - 1280 * k - gap * 2.5, Math.max(780, W * .38));
            x = (W - 1280 * k - gap - column) / 2;
            y = (H - 1519 * k) / 2;
            set('--cl', x + 1280 * k + gap + 'px');
            set('--cw', column + 'px');
        } else {
            const top = header.offsetHeight + 4, room = footer.offsetTop - top - 104;
            k = Math.min(W / 1280, room / 1519);
            x = (W - 1280 * k) / 2;
            y = top + (room - 1519 * k) / 2;
        }
        set('--k', k);
        set('--x', x + 'px');
        set('--y', y + 'px');
    };
    addEventListener('resize', place);
    document.fonts.ready.then(place);
    place();

    // Every text belongs to a window, a door or the gargoyle: [text, x, y, width, height, its lights]
    const lights = document.getElementById('lights').children, index = document.getElementById('index');
    const shade = make('div', { id: 'shade' }, document.body);
    let open = null, from = null;
    const shut = () => {
        if (!open) return;
        open.classList.remove('open');
        document.body.classList.remove('reading');
        for (const e of document.querySelectorAll('.on')) e.classList.remove('on');
        open = null;
        from.focus({ preventScroll: true });
    };
    for (const [id, x, y, w, h, own] of [
        ['zen-preamble', 262, 280, 220, 350, [0, 1]], ['zen-explanation', 798, 280, 220, 350, [2, 3]],
        ['zen-summary', 550, 470, 178, 205, [15, 16]],
        ['zen-participation', 285, 900, 195, 190, [4, 5]], ['zen-requirements', 530, 845, 216, 216, [8]], ['zen-benefits', 800, 900, 195, 190, [6, 7]],
        ['design-selection', 275, 1205, 200, 290, [9, 10]], ['design-archives', 538, 1205, 200, 290, [11, 12]], ['zen-resources', 805, 1205, 200, 290, [13, 14]]
    ]) {
        const text = document.getElementById(id), title = text.querySelector('h3');
        const name = title ? title.textContent.replace(':', '') : 'CSS Zen Garden';
        const spot = make('button', { type: 'button', className: 'spot' }, belfry);
        spot.setAttribute('aria-label', name);
        spot.style.cssText = `left:${x / 12.8}%;top:${y / 15.19}%;width:${w / 12.8}%;height:${h / 15.19}%`;
        const close = make('button', { type: 'button', className: 'close', textContent: 'Close' }, text);
        close.addEventListener('click', shut);
        const doors = [spot];
        if (title) doors.push(make('button', { type: 'button', textContent: name }, index));

        const light = on => {
            for (const i of own) lights[i].classList.toggle('on', on);
            if (doors[1]) doors[1].classList.toggle('on', on);
        };
        for (const door of doors) {
            door.addEventListener('pointerenter', () => light(true));
            door.addEventListener('pointerleave', () => light(open === text));
            door.addEventListener('focus', () => light(true));
            door.addEventListener('blur', () => light(open === text));
            door.addEventListener('click', e => {
                e.stopPropagation();
                if (open === text) return shut();
                shut();
                open = text;
                from = door;
                document.body.classList.add('reading');
                text.classList.add('open');
                light(true);
                // The text grows out of the middle of its window
                const s = spot.getBoundingClientRect(), t = text.getBoundingClientRect();
                text.style.setProperty('--fx', s.x + s.width / 2 - t.x + 'px');
                text.style.setProperty('--fy', s.y + s.height / 2 - t.y + 'px');
                text.scrollTop = 0;
                close.focus({ preventScroll: true });
            });
        }
    }
    addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
    addEventListener('click', e => { if (open && !open.contains(e.target)) shut(); });

    // A church bell is a handful of tones that do not quite fit together
    function strike(ctx, when) {
        const out = ctx.createGain();
        out.gain.value = .5;
        out.connect(ctx.destination);
        for (const [ratio, level, length] of [[.5, .3, 4], [1, .4, 3.2], [1.19, .3, 2.4], [1.5, .16, 1.8], [2, .4, 1.9], [2.52, .16, 1.1], [3.01, .16, .9], [4.1, .12, .6], [5.4, .08, .35]]) {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.frequency.value = 262 * ratio;
            g.gain.setValueAtTime(0, when);
            g.gain.linearRampToValueAtTime(level, when + .006);
            g.gain.exponentialRampToValueAtTime(.0006, when + length);
            o.connect(g).connect(out);
            o.start(when);
            o.stop(when + length);
        }
    }

    let rung = false;
    document.getElementById('ring').addEventListener('click', () => {
        if (rung) return;
        rung = true;
        const go = () => location.assign('remastered/');
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            strike(ctx, ctx.currentTime + .02);
        } catch { /* no sound, still a bell */ }
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setTimeout(go, 700);
        document.body.classList.add('ringing');
        const night = root.appendChild(document.createElement('div'));
        night.id = 'nightfall';
        setTimeout(() => { night.style.opacity = 1; }, 850);
        setTimeout(go, 1400);
    });

    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

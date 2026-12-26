// Ring the bell: the windows light up, night falls, and you are at the 2026 design.
(() => {
    const root = document.documentElement, belfry = document.getElementById('belfry');
    const header = document.querySelector('header'), footer = document.querySelector('footer');
    const touch = matchMedia('(max-width: 1099px), (hover: none)');

    // How large the cathedral can be, and where it stands
    const place = () => {
        const W = root.clientWidth, tap = touch.matches;
        root.classList.toggle('tap', tap);
        let k = W / 1280, x = 0, y = 0;
        if (tap) {
            const H = document.body.clientHeight, wide = W > H * 1.1;
            root.classList.toggle('wide', wide);
            if (wide) {
                k = Math.min(H / 1519, W * .55 / 1280);
                y = (H - 1519 * k) / 2;
            } else {
                const top = header.offsetHeight + 4, room = footer.offsetTop - top - 104;
                k = Math.min(k, room / 1519);
                x = (W - 1280 * k) / 2;
                y = top + (room - 1519 * k) / 2;
            }
        } else root.classList.remove('wide');
        root.style.setProperty('--k', k);
        root.style.setProperty('--x', x + 'px');
        root.style.setProperty('--y', y + 'px');
    };
    addEventListener('resize', place);
    touch.addEventListener('change', place);
    document.fonts.ready.then(place);
    place();

    // Without a mouse there is no hover, so every window and door is a button
    let open = null, from = null;
    const shut = () => {
        if (!open) return;
        open.classList.remove('open');
        open = null;
        from.focus({ preventScroll: true });
    };
    for (const [id, x, y, w, h] of [
        ['zen-explanation', 262, 280, 220, 350], ['zen-summary', 550, 470, 178, 205], ['zen-preamble', 798, 280, 220, 350],
        ['zen-benefits', 285, 900, 195, 190], ['zen-requirements', 530, 845, 216, 216], ['zen-participation', 800, 900, 195, 190],
        ['zen-resources', 275, 1205, 200, 290], ['design-archives', 538, 1205, 200, 290], ['design-selection', 805, 1205, 200, 290]
    ]) {
        const text = document.getElementById(id), title = text.querySelector('h3');
        const spot = belfry.appendChild(document.createElement('button'));
        spot.type = 'button';
        spot.className = 'spot';
        spot.setAttribute('aria-label', title ? title.textContent.replace(':', '') : 'CSS Zen Garden');
        spot.style.cssText = `left:${x / 12.8}%;top:${y / 15.19}%;width:${w / 12.8}%;height:${h / 15.19}%`;
        const close = text.appendChild(document.createElement('button'));
        close.type = 'button';
        close.className = 'close';
        close.textContent = 'Close';
        close.addEventListener('click', shut);
        spot.addEventListener('click', e => {
            e.stopPropagation();
            shut();
            open = text;
            from = spot;
            text.classList.add('open');
            text.scrollTop = 0;
            close.focus({ preventScroll: true });
        });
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
        document.querySelectorAll('#lights > *').forEach((p, i) => setTimeout(() => { p.style.opacity = 1; }, i * 45));
        const night = root.appendChild(document.createElement('div'));
        night.id = 'nightfall';
        setTimeout(() => { night.style.opacity = 1; }, 850);
        setTimeout(go, 1400);
    });

    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

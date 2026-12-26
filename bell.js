// Ring the bell: the windows light up, night falls, and you are at the 2026 design.
(() => {
    const belfry = document.getElementById('belfry'), root = document.documentElement;

    // The cathedral is a "contain" background, so work out where it landed
    const place = () => {
        const page = root.getBoundingClientRect(), body = document.body.getBoundingClientRect();
        const k = Math.min(root.clientWidth / 1280, page.height / 1519), width = 1280 * k;
        belfry.style.width = width + 'px';
        belfry.style.height = 1519 * k + 'px';
        belfry.style.left = (root.clientWidth - width) / 2 - body.left + page.left + 'px';
        belfry.style.top = page.top - body.top + 'px';
    };
    new ResizeObserver(place).observe(root);
    place();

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
            strike(ctx, ctx.currentTime + .05);
            strike(ctx, ctx.currentTime + 1.2);
        } catch { /* no sound, still a bell */ }
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setTimeout(go, 900);
        document.body.classList.add('ringing');
        document.querySelectorAll('#lights path').forEach((p, i) => setTimeout(() => { p.style.opacity = 1; }, 250 + i * 130));
        const night = root.appendChild(document.createElement('div'));
        night.id = 'nightfall';
        setTimeout(() => { night.style.opacity = 1; }, 1600);
        setTimeout(go, 2400);
    });

    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

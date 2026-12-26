// The walk: one canvas behind the text. Every picture is loaded and on the graphics card
// before the first frame shows, so nothing can appear late or in pieces.
(() => {
    const root = document.documentElement;
    const canvas = document.createElement('canvas');
    canvas.id = 'church';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
    if (!gl) return root.classList.add('still');

    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const names = ['facade', 'rose', 'moon', 'wall', 'floor', 'bay1', 'bay2', 'garden'];
    const EYE = .56, LENGTH = 740;

    // Pictures as four corners [x, y, z] from top left, clockwise, plus how often they repeat.
    // The building is measured in units of 1/100 of the screen height, the eye is 100 units away.
    const flat = (l, t, w, h, z) => [[l, t, z], [l + w, t, z], [l + w, t + h, z], [l, t + h, z]];
    const NEAR = 92, FAR = -638, u0 = -16 / 186, u1 = 714 / 186;
    const inside = [
        { tex: 'garden', at: flat(-140, -78.75, 280, 157.5, -740) },
        { tex: 'floor', at: [[-34, 40, FAR], [34, 40, FAR], [34, 40, NEAR], [-34, 40, NEAR]], uv: [0, u0, 1, u1] },
        { tex: 'wall', at: [[-34, -125, NEAR], [-34, -125, FAR], [-34, 40, FAR], [-34, 40, NEAR]], uv: [u0, 0, u1, 1] },
        { tex: 'wall', at: [[34, -125, FAR], [34, -125, NEAR], [34, 40, NEAR], [34, 40, FAR]], uv: [u1, 0, u0, 1] },
    ];
    for (let i = 0; i < 9; i++) inside.push({ tex: i % 2 ? 'bay2' : 'bay1', at: flat(-34, -130, 68, 170, -544 + 62 * i) });
    // The outside is measured in widths of the facade, with the rose window at the eye
    const moon = { tex: 'moon', at: flat(-.49, -.74, .98, .98, 0) };
    const facade = { tex: 'facade', at: flat(-638 / 1280, -953 / 1280, 1, 1519 / 1280, 0) };
    const rose = { tex: 'rose', at: flat(-108 / 1280, -108 / 1280, 216 / 1280, 216 / 1280, 0) };
    const quads = [...inside, moon, facade, rose];

    const compile = (vs, fs) => {
        const p = gl.createProgram();
        for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
            const s = gl.createShader(type);
            gl.shaderSource(s, '#version 300 es\n' + src);
            gl.compileShader(s);
            gl.attachShader(p, s);
        }
        gl.bindAttribLocation(p, 0, 'p');
        gl.bindAttribLocation(p, 1, 't');
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
        const u = {};
        for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
            const { name } = gl.getActiveUniform(p, i);
            u[name] = gl.getUniformLocation(p, name);
        }
        return { p, u };
    };

    let picture, wash, textures;

    function build(bitmaps) {
        picture = compile(`
            in vec3 p; in vec2 t; out vec2 v;
            uniform vec2 size; uniform float scale, walk;
            void main() {
                float w = 1. - (p.z + walk) / 100.;
                vec2 c = p.xy * scale / size * 2.;
                gl_Position = vec4(c.x, -c.y + (1. - 2. * ${EYE}) * w, w - .04, w);
                v = t;
            }`, `
            precision mediump float;
            in vec2 v; out vec4 o; uniform sampler2D s; uniform float alpha;
            void main() { o = texture(s, v) * alpha; }`);
        wash = compile(`
            in vec3 p; void main() { gl_Position = vec4(p.xy, 0, 1); }`, `
            precision highp float;
            out vec4 o; uniform vec2 size; uniform float unit, wide, night, dawn;
            float noise() { return (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5) / 200.; }
            void main() {
                vec2 q = vec2(gl_FragCoord.x - size.x * .5, size.y * (1. - ${EYE}) - gl_FragCoord.y);
                if (night > .5) {
                    float d = length(q + vec2(0, wide * .25)) / wide;
                    vec3 c = mix(vec3(.663, .671, .753), vec3(.349, .353, .439), clamp(d / .62, 0., 1.));
                    o = vec4(mix(c, vec3(.141, .129, .184), clamp((d - .62) / .63, 0., 1.)) + noise(), 1);
                    return;
                }
                float d = length(q) / unit;
                vec4 light = mix(vec4(vec3(1, .914, .745) * .5, .5), vec4(vec3(.745, .706, .804) * .16, .16), clamp(d / 16., 0., 1.));
                light *= 1. - clamp((d - 16.) / 22., 0., 1.);
                float dark = .7 * clamp((d - 45.) / 75., 0., 1.);
                o = (light + vec4(vec3(.047, .035, .07) * dark, dark) * (1. - light.a)) * dawn;
                o.rgb += noise() * dawn;
            }`);

        const data = [];
        quads.forEach(({ at: [a, b, c, d], uv: [l, t, r, m] = [0, 0, 1, 1] }) =>
            data.push(...a, l, t, ...b, r, t, ...d, l, m, ...c, r, m));
        data.push(-1, -1, 0, 0, 0, 1, -1, 0, 0, 0, -1, 1, 0, 0, 0, 1, 1, 0, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);

        const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
        textures = {};
        names.forEach((name, i) => {
            gl.bindTexture(gl.TEXTURE_2D, textures[name] = gl.createTexture());
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmaps[i]);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            const wrap = name === 'wall' || name === 'floor' ? gl.REPEAT : gl.CLAMP_TO_EDGE;
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
            if (sharp && wrap === gl.REPEAT) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        });
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    // Sizes are read once here, never while scrolling
    let W, H, last, quality = Math.min(devicePixelRatio || 1, 2);
    function measure() {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        last = (root.scrollHeight - innerHeight) / H;
        const w = Math.round(W * quality), h = Math.round(H * quality);
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        wake();
    }

    const clamp = x => Math.min(1, Math.max(0, x));
    const header = document.querySelector('header');

    function draw(y) {
        const unit = Math.max(H / 100, W * .0058) * quality, wide = Math.min(H * .84, W * 1.22) * quality;
        gl.viewport(0, 0, canvas.width, canvas.height);

        const paint = (q, scale, walk, alpha = 1) => {
            gl.useProgram(picture.p);
            gl.uniform2f(picture.u.size, canvas.width, canvas.height);
            gl.uniform1f(picture.u.scale, scale);
            gl.uniform1f(picture.u.walk, walk);
            gl.uniform1f(picture.u.alpha, alpha);
            gl.bindTexture(gl.TEXTURE_2D, textures[q.tex]);
            gl.drawArrays(gl.TRIANGLE_STRIP, quads.indexOf(q) * 4, 4);
        };
        const cover = (night, dawn) => {
            gl.useProgram(wash.p);
            gl.uniform2f(wash.u.size, canvas.width, canvas.height);
            gl.uniform1f(wash.u.unit, unit);
            gl.uniform1f(wash.u.wide, wide);
            gl.uniform1f(wash.u.night, night);
            gl.uniform1f(wash.u.dawn, dawn);
            gl.drawArrays(gl.TRIANGLE_STRIP, quads.length * 4, 4);
        };

        // With less motion the three places are stills that change into each other
        const still = calm.matches;
        const enter = still ? 0 : clamp(y / 1.5) * 98;
        const glass = still ? 1 : 1 - clamp((y - 1.18) / .28);
        const front = still ? 1 - clamp((y - .5) / .5) : +(y < 1.5);
        const walk = still ? (y > last - 2 ? LENGTH : 0) : clamp((y - 1) / (last - 2)) * LENGTH;
        const outside = still ? front > 0 : y < 1.16;

        if (!outside || still) {
            gl.clearColor(.29, .275, .34, 1);
            gl.clear(gl.COLOR_BUFFER_BIT);
            // Sand below the picture of the garden, for tall screens
            gl.enable(gl.SCISSOR_TEST);
            gl.scissor(0, 0, canvas.width, canvas.height * (1 - EYE));
            gl.clearColor(.675, .635, .608, 1);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.disable(gl.SCISSOR_TEST);
            for (const q of inside) if (Math.min(...q.at.map(c => c[2])) + walk < 98) paint(q, unit, walk);
            cover(0, still ? +(walk === 0) : clamp((last - 1.1 - y) / 2.2));
        }
        if (outside && front === 1) {
            cover(1, 1);
            paint(moon, wide, 0);
        }
        if (front > 0) {
            paint(facade, wide, enter, front);
            if (glass > 0) paint(rose, wide, enter, glass * front);
        }

        const seen = still ? front : 1 - clamp((y - .08) / .54);
        header.style.opacity = seen;
        root.classList.toggle('inside', y > .12);
        root.classList.toggle('garden', y > last - .05);
    }

    let ready = false, running = false, at = null, before = 0, slow = 0, frames = 0;
    function frame(now) {
        const goal = scrollY / H, gap = Math.min(100, now - before);
        before = now;
        at = at === null || calm.matches || Math.abs(goal - at) > 4 ? goal : at + (goal - at) * (1 - Math.exp(-gap / 60));
        if (Math.abs(goal - at) < .0005) at = goal;
        draw(at);

        // A phone that cannot keep up gets fewer pixels rather than fewer frames
        if (gap < 100) {
            slow += gap;
            if (++frames === 24) {
                if (slow / frames > 22 && quality > 1) {
                    quality = Math.max(1, quality * .75);
                    measure();
                    draw(at);
                }
                slow = frames = 0;
            }
        }
        running = at !== goal;
        if (running) requestAnimationFrame(frame);
    }
    function wake() {
        if (!ready || running) return;
        running = true;
        before = performance.now();
        requestAnimationFrame(frame);
    }

    // One hiccup on a train must not cost the whole church, so every picture gets three tries
    const fetchPicture = async (name, tries = 3) => {
        const image = new Image();
        image.src = `art/${name}.webp` + (tries < 3 ? '?' + tries : '');
        try {
            await image.decode();
            return await createImageBitmap(image, { premultiplyAlpha: 'premultiply' });
        } catch (error) {
            if (tries === 1) throw error;
            await new Promise(next => setTimeout(next, 400));
            return fetchPicture(name, tries - 1);
        }
    };
    const load = () => Promise.all(names.map(name => fetchPicture(name)));
    const start = () => load().then(bitmaps => {
        build(bitmaps);
        bitmaps.forEach(b => b.close());
        ready = true;
        measure();
        canvas.classList.add('ready');
    }).catch(error => {
        console.error(error);
        ready = false;
        root.classList.add('still');
    });

    addEventListener('scroll', wake, { passive: true });
    calm.addEventListener('change', wake);
    new ResizeObserver(() => ready && measure()).observe(document.body);
    new ResizeObserver(() => ready && measure()).observe(canvas);
    // Phones may take the graphics card away from a tab in the background
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; });
    canvas.addEventListener('webglcontextrestored', start);
    start();
})();

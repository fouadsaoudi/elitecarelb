import { animate } from 'animejs';
import { useEffect, useRef } from 'react';
import { reducedMotion } from '../lib/motion';

const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// The cloth is a height field: ridged noise for creases, flattened wherever the mask has been ironed.
const FRAGMENT = `
precision highp float;
uniform vec2 size; uniform float time; uniform vec3 base; uniform vec3 sheen; uniform vec2 light; uniform vec2 shade; uniform sampler2D mask;
uniform vec2 weaves; uniform float wipe; // Previous and next weave, and how far the next has been thrown across.
vec2 hash(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return -1. + 2. * fract(sin(p) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(dot(hash(i), f), dot(hash(i+vec2(1,0)), f-vec2(1,0)), u.x),
             mix(dot(hash(i+vec2(0,1)), f-vec2(0,1)), dot(hash(i+vec2(1,1)), f-vec2(1,1)), u.x), u.y);
}
float ridge(vec2 p){ float n = noise(p), r = 1. - sqrt(n * n + .0012) * 1.9; return r * r; }
// Weaves: 0 plain, 1 waffle towelling, 2 striped shirting, 3 herringbone wool, 4 bed linen, 5 plain white.
float zigzag(vec2 q){ return abs(fract(q.x * 7.) - .5) * 2. / 14.; }
float thread(float k, vec2 q){
  if (k < .5 || (k > 1.5 && k < 2.5)) return 0.;
  if (k < 1.5) { vec2 c = abs(fract(q * 17.) - .5) * 2.; float rim = max(c.x, c.y); return rim * rim * rim * .013; }
  if (k < 3.5) return sin((q.y + zigzag(q) * 1.6) * 250.) * .0011;
  return (noise(q * vec2(26., 190.)) + noise(q * vec2(190., 26.))) * .0009;
}
float band(float x, float centre, float halfWidth){ return 1. - smoothstep(halfWidth, halfWidth + .002, abs(x - centre)); }
vec3 dye(float k, vec2 q){
  if (k < .5) return base;
  if (k < 1.5) return vec3(.70, .91, .83);
  if (k < 2.5) { float x = fract(q.x * 15.) / 15.; return mix(vec3(.97, .99, .98), vec3(.05, .31, .34), max(band(x, .02, .0055), band(x, .036, .0012))); }
  if (k < 3.5) return mix(vec3(.02, .22, .25), vec3(.13, .42, .44), .5 + .5 * sin((q.y + zigzag(q) * 1.6) * 250.));
  if (k > 4.5) return vec3(.96, .985, .975);
  float y = q.y + q.x * .22;
  return mix(vec3(.96, .985, .975), vec3(.60, .85, .76), max(band(y, .30, .02), max(band(y, .345, .004), band(y, .255, .004))));
}
float height(vec2 p, float flat_){
  vec2 w = p + .16 * vec2(noise(p * 1.7 + time * .02), noise(p * 1.7 + 9.));
  vec2 a = mat2(.82, .57, -.57, .82) * w, b = mat2(.45, -.89, .89, .45) * w; // Folds run along two diagonals, as cloth does.
  float crease = ridge(a * vec2(1.1, 3.4)) * .5 + ridge(b * vec2(1.6, 4.6) + 3.) * .3 + ridge(a * vec2(5., 9.) + 7.) * .07;
  float drape = noise(a * vec2(.6, 1.3) + vec2(time * .04, time * .02)) * .4;
  float crest = (p.x * .9 + p.y * .45) - wipe;
  float ripple = weaves.x == weaves.y ? 0. : .1 * exp(-crest * crest * 60.); // The leading fold of the new cloth.
  return drape + crease * .3 * (1. - flat_ * .97) + ripple;
}
void main(){
  vec2 uv = gl_FragCoord.xy / size, p = gl_FragCoord.xy / size.y;
  float e = .0022, flat_ = texture2D(mask, uv).r, h = height(p, flat_); // One mask sample, so its coarse grid never shows as slope.
  vec2 slope = vec2(h - height(p + vec2(e, 0), flat_), h - height(p + vec2(0, e), flat_)) / e;
  float k = p.x * .9 + p.y * .45 < wipe ? weaves.y : weaves.x;
  vec2 q = p + slope * .008; // Pattern follows the folds.
  float t = thread(k, q);
  slope += vec2(t - thread(k, q + vec2(e, 0)), t - thread(k, q + vec2(0, e))) / e;
  // Threads sit on whole pixels (three per period), so the weave cannot alias into bands.
  vec2 weave = floor(gl_FragCoord.xy) * 2.0943951;
  vec3 n = normalize(normalize(vec3(slope, 1.35)) + vec3(.05 * sin(weave), 0.));
  vec3 l = normalize(vec3(vec2(-.55, .65) + (light - uv) * .5, .8));
  float diffuse = clamp(dot(n, l), 0., 1.);
  float spec = pow(clamp(dot(reflect(-l, n), vec3(0, 0, 1)), 0., 1.), 9.);
  vec3 colour = dye(k, q);
  if (k < .5) { gl_FragColor = vec4(colour * (shade.x + shade.y * diffuse) + sheen * spec, 1.); return; }
  // Shadows on pale cloth lean teal rather than grey.
  float pale = smoothstep(.2, .8, colour.g), lit = clamp(.3 + .85 * diffuse, 0., 1.1);
  gl_FragColor = vec4(colour * mix(vec3(lit), mix(vec3(.42, .66, .66), vec3(1.04), lit), pale) + .05 * spec, 1.);
}`;

const TONES = {
    teal: { base: [0.024, 0.262, 0.292], sheen: [0.1, 0.2, 0.19], shade: [0.42, 0.82] },
    mint: { base: [0.76, 0.94, 0.87], sheen: [0.08, 0.06, 0.07], shade: [0.72, 0.34] },
};
const WEAVES = { 'wash-fold': 1, pressing: 2, 'garment-cleaning': 3, 'bedding-linen': 4, 'plain-white': 5 };
const COLS = 128;
const ROWS = 72;

// Listens on its parent, so text laid over the cloth does not block the ironing.
// `service` picks a weave by slug; a service without one gets plain cloth in the given tone.
export default function Fabric({ tone = 'teal', press = false, service }) {
    const canvas = useRef(null);
    const weave = WEAVES[service] ?? 0;
    const shown = useRef(weave);
    const change = useRef(null);

    useEffect(() => change.current?.(weave), [weave]);

    useEffect(() => {
        const el = canvas.current;
        const gl = el.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
        if (!gl) return; // The parent's flat colour stays visible.

        const program = gl.createProgram();
        for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program));
            return;
        }
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
            gl.texParameteri(gl.TEXTURE_2D, key, value);

        const at = (name) => gl.getUniformLocation(program, name);
        const uniforms = { size: at('size'), time: at('time'), light: at('light'), weaves: at('weaves'), wipe: at('wipe') };
        gl.uniform3fv(at('base'), TONES[tone].base);
        gl.uniform3fv(at('sheen'), TONES[tone].sheen);
        gl.uniform2fv(at('shade'), TONES[tone].shade);

        const still = reducedMotion();
        const ironed = new Float32Array(COLS * ROWS).fill(still ? 0.75 : 0);
        const pixels = new Uint8Array(COLS * ROWS);
        const light = [0.3, 0.7];
        const aim = [0.3, 0.7];
        const bar = { x: -0.2 };
        const cloth = { from: shown.current, to: shown.current, wipe: 0 };
        let throwing = null;
        let last = null;
        let frame = 0;
        let time = 0;
        let previous = 0;
        let pressedTo = bar.x * COLS;

        const iron = (x, y) => {
            const aspect = el.clientWidth / el.clientHeight;
            const radius = 0.17;
            for (let r = 0; r < ROWS; r++)
                for (let c = 0; c < COLS; c++) {
                    const d = Math.hypot((c / COLS - x) * aspect, r / ROWS - y) / radius;
                    if (d < 1) ironed[r * COLS + c] = Math.max(ironed[r * COLS + c], Math.min(1, (1 - d) * 2.2));
                }
        };
        const onMove = (event) => {
            const box = el.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width;
            const y = 1 - (event.clientY - box.top) / box.height;
            const steps = last ? Math.min(12, Math.ceil(Math.hypot(x - last[0], y - last[1]) / 0.04)) : 1;
            for (let i = 1; i <= steps; i++) iron(last ? last[0] + ((x - last[0]) * i) / steps : x, last ? last[1] + ((y - last[1]) * i) / steps : y);
            last = [x, y];
            aim[0] = x;
            aim[1] = y;
        };
        const onLeave = () => (last = null);

        const draw = () => {
            for (let i = 0; i < pixels.length; i++) pixels[i] = ironed[i] * 255;
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, COLS, ROWS, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, pixels);
            gl.uniform1f(uniforms.time, time);
            gl.uniform2fv(uniforms.light, light);
            gl.uniform2f(uniforms.weaves, cloth.from, cloth.to);
            gl.uniform1f(uniforms.wipe, cloth.wipe);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        const tick = (now) => {
            const dt = Math.min(0.05, (now - previous) / 1000);
            previous = now;
            time += dt;
            const decay = Math.exp(-dt / 9); // Creases creep back, so there is always something to press.
            const edge = bar.x * COLS;
            for (let i = 0; i < ironed.length; i++) {
                ironed[i] *= decay;
                const column = i % COLS;
                const gap = edge - column;
                // Reaches back to the last frame's edge, so a slow frame cannot skip columns.
                if (gap > 0 && column > pressedTo - 14 && edge > pressedTo) ironed[i] = Math.max(ironed[i], Math.min(0.5, gap / 9));
            }
            pressedTo = edge;
            for (const i of [0, 1]) light[i] += (aim[i] - light[i]) * 0.05;
            draw();
            frame = requestAnimationFrame(tick);
        };
        change.current = (next) => {
            if (next === cloth.to) return;
            throwing?.cancel();
            Object.assign(cloth, { from: cloth.to, to: next, wipe: -0.3 });
            shown.current = next;
            const settle = () => {
                cloth.from = next;
                draw();
            };
            if (still) return settle();
            const reach = (el.clientWidth / el.clientHeight) * 0.9 + 0.75;
            throwing = animate(cloth, { wipe: reach, duration: 950, ease: 'inOut(2)', onComplete: settle });
        };
        const resize = () => {
            const scale = Math.min(devicePixelRatio, 1.5, 1920 / el.clientWidth);
            el.width = el.clientWidth * scale;
            el.height = el.clientHeight * scale;
            gl.viewport(0, 0, el.width, el.height);
            gl.uniform2f(uniforms.size, el.width, el.height);
            draw();
        };

        const sizes = new ResizeObserver(resize);
        sizes.observe(el);
        const seen = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (entry.isIntersecting && !still) {
                previous = performance.now();
                frame = requestAnimationFrame(tick);
            }
        });
        seen.observe(el);
        const sweep = press && !still && animate(bar, { x: 1.2, duration: 2300, delay: 350, ease: 'inOut(2)' });
        const surface = el.parentElement;
        if (!still) {
            surface.addEventListener('pointermove', onMove);
            surface.addEventListener('pointerleave', onLeave);
        }

        return () => {
            cancelAnimationFrame(frame);
            sizes.disconnect();
            seen.disconnect();
            if (sweep) sweep.cancel();
            throwing?.cancel();
            change.current = null;
            surface.removeEventListener('pointermove', onMove);
            surface.removeEventListener('pointerleave', onLeave);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        };
    }, []);

    return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />;
}

"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/math";
import { logotype } from "@/lib/shapes";
import styles from "./Glow.module.css";

const VERTEX = `attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

/* Out-of-focus light in the brand colours with the logo standing in front of it. The lightest tone
   is kept dark enough for cream text to stay readable on top. */
const FRAGMENT = `
precision highp float;
uniform vec2 size, mouse;
uniform float time;
uniform sampler2D logo;

const vec3 NAVY = vec3(0., .082, .125);
const vec3 MUSTARD = vec3(.82, .604, .165);

float shape(vec2 p) {
  vec2 q = p / vec2(1.25, .96) + .5;
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 0.;
  return texture2D(logo, q).a;
}

void main() {
  vec2 p = (gl_FragCoord.xy - size * .5) / size.y;
  p.y = -p.y;
  float narrow = min(1., size.x / size.y / 1.3);
  vec2 w = p + .16 * vec2(sin(p.y * 3.1 + time * .31), cos(p.x * 2.6 - time * .27));

  float a = exp(-2.6 * dot(w - vec2(.42 * sin(time * .17), -.12), w - vec2(.42 * sin(time * .17), -.12)));
  float b = exp(-5. * dot(w - mouse, w - mouse));
  float c = .5 + .5 * sin(w.x * 3.4 + w.y * 2.2 + time * .23);
  float light = clamp(a * .75 + b * .45 + c * .28 - .12, 0., 1.);

  // The logo, blurred by drifting samples: sharp in the middle, soft towards its edges.
  vec2 at = (p + (w - p) * .22) / narrow / 1.12;
  float m = 0., soft = 0.;
  for (int i = 0; i < 12; i++) {
    float g = float(i) * 2.4;
    vec2 d = vec2(cos(g), sin(g)) * sqrt(float(i) + .5);
    m += shape(at + d * .004);
    soft += shape(at + d * .03 + vec2(-.03, .03));
  }
  m /= 12.; soft /= 12.;

  vec3 col = mix(NAVY * .55, MUSTARD * .66, light * light * (3. - 2. * light));
  col = mix(col, NAVY * .8, m * .9);
  col += MUSTARD * .5 * max(0., soft - m) * (1. - m) * (.35 + light);
  col += MUSTARD * .55 * m * (1. - soft) * .8;
  // A little grain keeps the soft colours from showing steps.
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(time) * 60., vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(min(col, MUSTARD * .72) + (grain - .5) * .045, 1.);
}`;

/** The moving picture behind the first page. Without WebGL the CSS gradient behind it remains. */
export function Glow() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) {
      el.hidden = true;
      return;
    }
    const still = prefersReducedMotion();

    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      el.hidden = true;
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const picture = document.createElement("canvas");
    picture.width = picture.height = 256;
    const ctx = picture.getContext("2d")!;
    const [x, y, w, h] = logotype.box;
    ctx.scale(256 / w, 256 / h);
    ctx.translate(-x, -y);
    logotype.draw(ctx);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const size = gl.getUniformLocation(program, "size");
    const time = gl.getUniformLocation(program, "time");
    const mouse = gl.getUniformLocation(program, "mouse");
    const aim = [0.3, 0.15];
    const at = [...aim];
    let raf = 0;
    let visible = false;

    const draw = (now: number) => {
      raf = 0;
      at[0] += (aim[0] - at[0]) * 0.04;
      at[1] += (aim[1] - at[1]) * 0.04;
      gl.uniform2f(size, el.width, el.height);
      gl.uniform2f(mouse, at[0], at[1]);
      gl.uniform1f(time, still ? 4 : (now / 1000) % 3600);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !still) raf = requestAnimationFrame(draw);
    };
    const start = () => {
      raf ||= requestAnimationFrame(draw);
    };

    // It is blurred anyway, so half the pixels are enough.
    const resize = new ResizeObserver(() => {
      el.width = Math.max(1, Math.round(el.clientWidth * 0.6));
      el.height = Math.max(1, Math.round(el.clientHeight * 0.6));
      gl.viewport(0, 0, el.width, el.height);
      start();
    });
    resize.observe(el);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    view.observe(el);
    const onMove = (e: PointerEvent) => {
      aim[0] = (e.clientX - window.innerWidth / 2) / window.innerHeight;
      aim[1] = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      view.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className={styles.glow} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}

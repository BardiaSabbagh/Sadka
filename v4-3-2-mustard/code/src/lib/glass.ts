/**
 * Liquid glass: draws a photo as seen through a thin sheet of optical glass.
 *
 * The sheet is a height map: a rounded bevel along the edge plus very low, flowing waves across
 * the surface. Its slope bends the photo (refraction) and decides where the light is mirrored
 * (reflections), so both always agree. No blur and no white veil over the photo.
 *
 * One hidden WebGL canvas draws every card and the result is copied out, because browsers limit
 * how many WebGL canvases a page may have. Each card is drawn once per size, not on every frame.
 */

const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAGMENT = `
precision highp float;
uniform sampler2D photo;
uniform vec2 size;      // card, in CSS pixels
uniform vec2 photoSize;
uniform float scale;    // device pixels per CSS pixel
uniform float radius;
uniform float seed;

const float BEVEL = 19.;

float edge(vec2 p) {    // distance to the rounded border, positive inside
  vec2 q = abs(p - size * .5) - size * .5 + radius;
  return radius - length(max(q, 0.)) - min(max(q.x, q.y), 0.);
}

float waves(vec2 p) {   // smooth, never repeating in view; sines bent by other sines
  vec2 q = p / 150. + seed * 7.3;
  q += .55 * vec2(sin(q.y * 1.3 + seed), cos(q.x * 1.1 - seed));
  q += .30 * vec2(sin(q.y * 2.3 + 1.7), cos(q.x * 2.7 + .6));
  return sin(q.x * 1.2 + q.y * .7) + .5 * sin(q.y * 1.9 - q.x * .8 + 2.);
}

float height(vec2 p) {
  float t = 1. - clamp(edge(p) / BEVEL, 0., 1.);
  return 10. * sqrt(max(1. - t * t, 0.)) + 2.6 * waves(p);
}

vec3 look(vec2 p) {     // the photo, fitted like object-fit: cover
  vec2 uv = p / size - .5;
  float card = size.x / size.y, pic = photoSize.x / photoSize.y;
  uv *= card > pic ? vec2(1., pic / card) : vec2(card / pic, 1.);
  return texture2D(photo, uv + .5).rgb;
}

// What the glass mirrors: one large, soft, curved window and a faint second one.
float room(vec2 r) {
  float bow = dot(r, vec2(.80, .60)) + .9 * pow(dot(r, vec2(-.60, .80)), 2.);
  float window = smoothstep(.030, .052, bow) * (1. - smoothstep(.085, .125, bow));
  float second = smoothstep(.150, .160, bow) * (1. - smoothstep(.166, .185, bow));
  return window + .45 * second;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  float d = edge(p);
  vec2 e = vec2(.75, 0.);
  vec2 slope = vec2(height(p + e.xy) - height(p - e.xy), height(p + e.yx) - height(p - e.yx)) / 1.5;
  slope /= max(1., length(slope) / 2.2);
  vec3 n = normalize(vec3(-slope, 1.));

  // Refraction. The colours part by a hair, only where the glass is steep.
  // The flowing surface is nearly flat, so its own bend is strengthened to be just visible.
  vec2 flow = vec2(waves(p + e.xy) - waves(p - e.xy), waves(p + e.yx) - waves(p - e.yx)) / 1.5;
  vec2 bend = slope * 15. + flow * 260.;
  vec3 c = vec3(look(p + bend * .985).r, look(p + bend).g, look(p + bend * 1.015).b);

  // Thickness: a little light is lost where one looks through more glass.
  float rim = 1. - clamp(d / BEVEL, 0., 1.);
  c *= 1. - .20 * smoothstep(.35, 1., rim) * (.5 + .5 * dot(normalize(n.xy + 1e-4), vec2(.6, .8)));

  // Reflections, seen at a slight angle so they bend across the sheet.
  vec2 view = (p - size * .5) / max(size.x, size.y);
  vec2 r = n.xy * 1.6 + view * .34;
  float flat_ = 1. - smoothstep(.0, .55, rim);
  float light = .25 * room(r) * flat_ * (.45 + .55 * smoothstep(.5, -.5, view.y));

  // Light caught by the bevel: strong at the top left, its echo at the bottom right.
  vec2 away = normalize(n.xy + 1e-4);
  float facing = dot(away, normalize(vec2(-.55, -.83)));
  float caught = pow(max(facing, 0.), 3.) + .55 * pow(max(-facing, 0.), 4.);
  light += .34 * caught * smoothstep(.30, .62, rim) * (1. - smoothstep(.62, .95, rim));
  // The hairline where the polished edge ends.
  light += (.16 + .62 * caught) * smoothstep(0., .6, d) * (1. - smoothstep(.9, 2.2, d));

  c = 1. - (1. - c) * (1. - clamp(light, 0., .85) * vec3(1., .99, .965));
  gl_FragColor = vec4(c, 1.);
}`;

type Renderer = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  uniform: (name: string) => WebGLUniformLocation | null;
};

let shared: Renderer | null | undefined;

function createRenderer(): Renderer | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;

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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);

  return { gl, canvas, uniform: (name) => gl.getUniformLocation(program, name) };
}

/** Draws `photo` under glass into `target`. Returns false where WebGL is missing. */
export function drawGlass(
  target: HTMLCanvasElement,
  photo: HTMLImageElement,
  radius: number,
  seed: number,
): boolean {
  if (shared === undefined || shared?.gl.isContextLost()) shared = createRenderer();
  const out = target.getContext("2d");
  const width = target.clientWidth;
  const height = target.clientHeight;
  if (!shared || !out || !width || !height) return false;

  const { gl, canvas, uniform } = shared;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = target.width = Math.round(width * scale);
  canvas.height = target.height = Math.round(height * scale);
  gl.viewport(0, 0, canvas.width, canvas.height);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);

  gl.uniform2f(uniform("size"), width, height);
  gl.uniform2f(uniform("photoSize"), photo.naturalWidth, photo.naturalHeight);
  gl.uniform1f(uniform("scale"), scale);
  gl.uniform1f(uniform("radius"), radius);
  gl.uniform1f(uniform("seed"), seed);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  out.drawImage(canvas, 0, 0);
  gl.deleteTexture(texture);
  return true;
}

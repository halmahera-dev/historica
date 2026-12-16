const vert = `#version 300 es
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const frag = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uDpr, uDark, uEdge, uIntro;
uniform vec4 uTrail[32];
uniform float uAge[32];
out vec4 color;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + 1.0), f.x), f.y);
}
vec3 art(vec2 px){
  float top = uRes.y * 0.38;
  float boxH = uRes.y - top;
  vec2 size = vec2(16.0, 9.0) * max(uRes.x / 16.0, boxH / 9.0);
  vec2 origin = vec2((uRes.x - size.x) * 0.5, top + (boxH - size.y) * 0.9);
  return texture(uTex, clamp((px - origin) / size, 0.0, 1.0)).rgb;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;

  vec2 disp = vec2(0.0);
  float wet = 0.0;
  for (int i = 0; i < 32; i++) {
    float age = uAge[i];
    if (age > 5.0) continue;
    vec2 d = px - uTrail[i].xy;
    float f = exp(-dot(d, d) / 4200.0) * exp(-age * 0.85);
    disp += uTrail[i].zw * f * 0.6;
    wet += f * min(length(uTrail[i].zw) / 40.0, 1.0);
  }
  disp *= min(1.0, 130.0 / max(length(disp), 0.001));
  float comb = noise(px * 0.09) - 0.5;
  vec3 col = art(px - disp * (1.0 + comb * 0.7)) + comb * min(wet, 1.0) * 0.28;
  col = mix(col, vec3(dot(col, vec3(0.299, 0.587, 0.114))), 0.2 * uDark);

  float bristle = noise(vec2(px.x * 0.006, px.y * 0.16)) * 0.62 + noise(vec2(px.x * 0.022, px.y * 0.5)) * 0.38;
  float edge = uEdge + 50.0 * noise(vec2(px.x * 0.0035, 3.0));
  float dry = smoothstep(0.0, 170.0, px.y - edge + (bristle - 0.5) * 150.0);

  float band = floor((uRes.y - px.y + noise(vec2(px.x * 0.004, 7.0)) * 70.0) / 74.0);
  float x = mix(px.x / uRes.x, 1.0 - px.x / uRes.x, mod(band, 2.0));
  float lead = x * 0.85 + band * 0.19 + (bristle - 0.5) * 0.28;
  float painted = smoothstep(0.0, 0.06, uIntro * 1.05 - lead);

  float a = mix(0.85, 0.42, uDark) * dry * painted;
  color = vec4((col + (hash(px) - 0.5) / 255.0) * a, a);
}`;

function link(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) === true ? program : null;
}

function paintEdge(height: number): number {
  const anchor = document.querySelector("[data-horizon-anchor]");
  const bottom = anchor ? anchor.getBoundingClientRect().bottom + window.scrollY : height;
  return Math.min(bottom - 60, height - 180);
}

/** Paints `image` into `host` in brush strokes, and lets the pointer smear it. Returns a teardown. */
export function wetPaint(
  host: HTMLElement,
  image: HTMLImageElement,
  onFail: () => void,
): () => void {
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 size-full";
  const gl = canvas.getContext("webgl2", { antialias: false });
  const program = gl && link(gl);
  if (!gl || !program) {
    onFail();
    return () => {};
  }
  gl.useProgram(program);
  host.append(canvas);
  const u = (name: string) => gl.getUniformLocation(program, name);

  const trail = new Float32Array(32 * 4);
  const age = new Float32Array(32).fill(99);
  let next = 0;
  let from: { readonly x: number; readonly y: number } | null = null;
  let ready = false;
  let born = -1;
  let last = 0;
  let frame = 0;
  let width = 0;
  let height = 0;
  let edge = 0;

  const draw = (time: number): void => {
    frame = 0;
    const now = time / 1000;
    if (born < 0) born = now;
    const dt = Math.min(0.05, Math.max(0, now - last));
    last = now;
    let moving = now - born < 1 + height / 250;
    for (let i = 0; i < 32; i++) {
      const aged = (age[i] ?? 99) + dt;
      age[i] = aged;
      moving ||= aged < 5;
    }

    const dpr = Math.min(window.devicePixelRatio, 1.75);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u("uRes"), width, height);
    gl.uniform1f(u("uDpr"), dpr);
    gl.uniform1f(u("uDark"), document.documentElement.classList.contains("dark") ? 1 : 0);
    gl.uniform1f(u("uEdge"), edge);
    gl.uniform1f(u("uIntro"), now - born);
    gl.uniform4fv(u("uTrail"), trail);
    gl.uniform1fv(u("uAge"), age);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (moving) frame = requestAnimationFrame(draw);
  };

  const wake = (): void => {
    if (ready && frame === 0) frame = requestAnimationFrame(draw);
  };
  const measure = (): void => {
    width = host.clientWidth;
    height = host.clientHeight;
    edge = paintEdge(height);
    wake();
  };
  const onMove = (event: PointerEvent): void => {
    if (event.clientY < edge) {
      from = null;
      return;
    }
    const to = { x: event.clientX, y: event.clientY };
    if (!from) {
      from = to;
      return;
    }
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < 14) return;
    const scale = Math.min(1, 70 / length);
    trail.set([to.x, to.y, dx * scale, dy * scale], next * 4);
    age[next] = 0;
    next = (next + 1) % 32;
    from = to;
    wake();
  };

  const events = new AbortController();
  const { signal } = events;
  window.addEventListener("pointermove", onMove, { signal });
  window.addEventListener("resize", measure, { signal });
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      canvas.remove();
      onFail();
    },
    { signal },
  );
  const theme = new MutationObserver(wake);
  theme.observe(document.documentElement, { attributeFilter: ["class"] });
  void document.fonts.ready.then(measure);

  void image.decode().then(() => {
    if (signal.aborted) return;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    ready = true;
    measure();
  }, onFail);

  return () => {
    events.abort();
    theme.disconnect();
    cancelAnimationFrame(frame);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
}

// UNRUNG na web: o programa em WebAssembly desenha com WebGL2, toca com Web Audio e guarda no localStorage. Aqui fica so a ponte com o navegador.
const palco = document.getElementById('game');
const canvas = document.getElementById('c');
const safeEl = document.getElementById('safe');
const erroEl = document.getElementById('erro');
const cargaEl = document.getElementById('carga');
const PT = /^pt/i.test(navigator.language || '');
const diz = (en, pt) => (PT ? pt : en);

function falha(msg) {
  console.error(msg);
  cargaEl.hidden = true;
  erroEl.textContent = msg;
  erroEl.style.display = 'flex';
}

const gl = canvas.getContext('webgl2', {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
  preserveDrawingBuffer: false,
  powerPreference: 'high-performance',
});
if (!gl) {
  falha(diz('UNRUNG needs WebGL 2. Update your browser, or turn on hardware acceleration in its settings.', 'UNRUNG precisa do WebGL 2. Atualize o navegador ou ligue a aceleração por hardware nas configurações dele.'));
  throw new Error('Sem WebGL2');
}

// Habilita texturas HDR de ponto flutuante quando a placa suporta
const exts = [];
if (gl.getExtension('EXT_color_buffer_float')) exts.push('GL_EXT_color_buffer_float');
if (gl.getExtension('EXT_color_buffer_half_float')) exts.push('GL_EXT_color_buffer_half_float');

// Tabelas de handles WebGL2 (0 = null)
const shaders = [null];
const progs = [null];
const uniforms = [null];
const texs = [null];
const fbs = [null];
const vaos = [null];
const bufs = [null];

function guarda(tab, obj) {
  for (let i = 1; i < tab.length; i++) {
    if (tab[i] === null) { tab[i] = obj; return i; }
  }
  tab.push(obj);
  return tab.length - 1;
}

const dec = new TextDecoder('utf-8');
const enc = new TextEncoder();

let wasm = null;
let mem = null;

function u8() { return new Uint8Array(mem.buffer); }
function i32() { return new Int32Array(mem.buffer); }
function u32() { return new Uint32Array(mem.buffer); }
function f32() { return new Float32Array(mem.buffer); }

function leStr(ptr, len) {
  if (!ptr || !len) return '';
  return dec.decode(new Uint8Array(mem.buffer, ptr, len));
}

function leCStr(ptr) {
  if (!ptr) return '';
  const b = u8();
  let fim = ptr;
  while (b[fim] !== 0) fim++;
  return dec.decode(b.subarray(ptr, fim));
}

function escreveCStr(ptr, maxLen, str) {
  if (!ptr || maxLen <= 0) return 0;
  const bytes = enc.encode(str);
  const n = Math.min(bytes.length, maxLen - 1);
  const b = u8();
  b.set(bytes.subarray(0, n), ptr);
  b[ptr + n] = 0;
  return n;
}

function scratchCStr(str) {
  const ptr = wasm.scratch_ptr();
  escreveCStr(ptr, 512, str);
  return ptr;
}

function passaStr(str, fn) {
  const bytes = enc.encode(str);
  const ptr = bytes.length ? wasm.aloca(bytes.length) : 0;
  if (ptr) u8().set(bytes, ptr);
  try {
    return fn(ptr, bytes.length);
  } finally {
    if (ptr) wasm.libera(ptr, bytes.length);
  }
}

function tamTex(w, h, d, format, type) {
  const comps = format === gl.RED ? 1 : 4;
  const bpc = type === gl.UNSIGNED_BYTE ? 1 : (type === gl.HALF_FLOAT ? 2 : 4);
  return w * h * d * comps * bpc;
}

// Seletor de arquivo oculto para importar vigilia
const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = '.json,application/json';
fileInput.style.display = 'none';
document.body.appendChild(fileInput);
fileInput.addEventListener('change', async () => {
  const f = fileInput.files && fileInput.files[0];
  fileInput.value = '';
  if (!f || !wasm) return;
  try {
    const txt = await f.text();
    passaStr(txt, (p, n) => wasm.arquivo(p, n));
  } catch (e) {
    console.error('Erro lendo arquivo:', e);
  }
});

// Se a pagina hospedeira oferecer uma ponte propria de downloads, usa; senao cai no download comum via <a download>.
const temPonte = (() => { try { return typeof globalThis.claude?.use === 'function'; } catch { return false; } })();
const baixas = temPonte ? Promise.resolve().then(() => globalThis.claude.use('downloads')).then((d) => d || null, () => null) : null;
/** 0 = foi para os downloads, 1 = salvo, 2 = a pessoa desistiu, 3 = daqui nao se salva */
async function exporta(filename, data) {
  try {
    if (temPonte) {
      const d = await Promise.race([baixas, new Promise((r) => setTimeout(r, 3000, null))]);
      if (d) {
        await d.save({ filename, data });
        return 1;
      }
    }
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    return 0;
  } catch (e) {
    return e?.code === 'declined' ? 2 : 3;
  }
}

const env = {
  // ---- Logs, aparelho e localStorage
  web_log(ptr, len) {
    console.log(leStr(ptr, len));
  },
  web_guardado_le(kPtr, kLen, outPtr, cap) {
    try {
      const k = leStr(kPtr, kLen);
      const v = localStorage.getItem(k);
      if (v === null) return -1;
      const bytes = enc.encode(v);
      if (bytes.length <= cap) {
        u8().set(bytes, outPtr);
      }
      return bytes.length;
    } catch {
      return -1;
    }
  },
  web_guardado_grava(kPtr, kLen, vPtr, vLen) {
    try {
      localStorage.setItem(leStr(kPtr, kLen), leStr(vPtr, vLen));
      return 1;
    } catch {
      return 0;
    }
  },
  web_guardado_apaga(kPtr, kLen) {
    try {
      localStorage.removeItem(leStr(kPtr, kLen));
    } catch {}
  },
  web_sorte() { return Math.floor(Math.random() * 2147483646) + 1; },
  /** dias desde 1970 no relogio de quem joga */
  web_dias() { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); },
  web_tela_cheia() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => navigator.keyboard?.lock?.(['Escape'])).catch(() => {}); // com Esc preso, ele pausa o jogo em vez de sair da tela cheia
  },
  web_vibra(ptr, len) {
    if (!navigator.vibrate || !len) return;
    const pat = Array.from(new Uint32Array(mem.buffer, ptr, len));
    try { navigator.vibrate(pat); } catch {}
  },
  web_treme(padIdx, ms, grave, agudo) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const p = pads[padIdx];
    const act = p && p.vibrationActuator;
    if (act && act.playEffect) {
      act.playEffect('dual-rumble', {
        duration: ms,
        strongMagnitude: Math.max(0, Math.min(1, grave)),
        weakMagnitude: Math.max(0, Math.min(1, agudo)),
      }).catch(() => {});
    }
  },
  web_exporta(nomePtr, nomeLen, txtPtr, txtLen) {
    exporta(leStr(nomePtr, nomeLen), leStr(txtPtr, txtLen)).then((como) => wasm.exportou(como));
  },
  web_pede_arquivo() {
    fileInput.click();
  },

  // ---- WebGL2 (espelho exato de casca/src/gl.rs)
  CreateShader(t) { return guarda(shaders, gl.createShader(t)); },
  ShaderSource(s, n, p, l) {
    let src = '';
    const ptrs = u32();
    const lens = l ? i32() : null;
    for (let i = 0; i < n; i++) {
      const sp = ptrs[(p >> 2) + i];
      const sl = lens ? lens[(l >> 2) + i] : -1;
      src += sl >= 0 ? leStr(sp, sl) : leCStr(sp);
    }
    gl.shaderSource(shaders[s], src);
  },
  CompileShader(s) { gl.compileShader(shaders[s]); },
  GetShaderiv(s, p, v) {
    const val = gl.getShaderParameter(shaders[s], p);
    i32()[v >> 2] = typeof val === 'boolean' ? (val ? 1 : 0) : (val | 0);
  },
  GetShaderInfoLog(s, n, l, b) {
    const w = escreveCStr(b, n, gl.getShaderInfoLog(shaders[s]) || '');
    if (l) i32()[l >> 2] = w;
  },
  DeleteShader(s) { gl.deleteShader(shaders[s]); shaders[s] = null; },

  CreateProgram() { return guarda(progs, gl.createProgram()); },
  AttachShader(p, s) { gl.attachShader(progs[p], shaders[s]); },
  LinkProgram(p) { gl.linkProgram(progs[p]); },
  GetProgramiv(p, q, v) {
    const val = gl.getProgramParameter(progs[p], q);
    i32()[v >> 2] = typeof val === 'boolean' ? (val ? 1 : 0) : (val | 0);
  },
  GetProgramInfoLog(p, n, l, b) {
    const w = escreveCStr(b, n, gl.getProgramInfoLog(progs[p]) || '');
    if (l) i32()[l >> 2] = w;
  },
  UseProgram(p) { gl.useProgram(progs[p]); },

  GetActiveUniform(p, i, n, l, s, t, b) {
    const info = gl.getActiveUniform(progs[p], i);
    if (!info) return;
    const w = escreveCStr(b, n, info.name);
    if (l) i32()[l >> 2] = w;
    if (s) i32()[s >> 2] = info.size;
    if (t) u32()[t >> 2] = info.type;
  },
  GetUniformLocation(p, n) {
    const loc = gl.getUniformLocation(progs[p], leCStr(n));
    return loc === null ? -1 : guarda(uniforms, loc);
  },
  Uniform1i(l, a) { if (l >= 0) gl.uniform1i(uniforms[l], a); },
  Uniform1f(l, a) { if (l >= 0) gl.uniform1f(uniforms[l], a); },
  Uniform2f(l, a, b) { if (l >= 0) gl.uniform2f(uniforms[l], a, b); },
  Uniform2i(l, a, b) { if (l >= 0) gl.uniform2i(uniforms[l], a, b); },
  Uniform3f(l, a, b, c) { if (l >= 0) gl.uniform3f(uniforms[l], a, b, c); },
  Uniform4f(l, a, b, c, d) { if (l >= 0) gl.uniform4f(uniforms[l], a, b, c, d); },
  Uniform3fv(l, n, v) { if (l >= 0) gl.uniform3fv(uniforms[l], new Float32Array(mem.buffer, v, n * 3)); },
  Uniform4fv(l, n, v) { if (l >= 0) gl.uniform4fv(uniforms[l], new Float32Array(mem.buffer, v, n * 4)); },

  GenTextures(n, t) {
    const out = u32();
    for (let i = 0; i < n; i++) out[(t >> 2) + i] = guarda(texs, gl.createTexture());
  },
  DeleteTextures(n, t) {
    const inp = u32();
    for (let i = 0; i < n; i++) {
      const id = inp[(t >> 2) + i];
      if (id && texs[id]) { gl.deleteTexture(texs[id]); texs[id] = null; }
    }
  },
  BindTexture(a, t) { gl.bindTexture(a, texs[t] || null); },
  ActiveTexture(a) { gl.activeTexture(a); },
  TexParameteri(a, p, v) { gl.texParameteri(a, p, v); },
  PixelStorei(p, v) { gl.pixelStorei(p, v); },
  TexImage2D(a, l, i, w, h, b, f, t, p) {
    const dados = p ? new Uint8Array(mem.buffer, p, tamTex(w, h, 1, f, t)) : null;
    gl.texImage2D(a, l, i, w, h, b, f, t, dados);
  },
  TexSubImage2D(a, l, x, y, w, h, f, t, p) {
    const dados = p ? new Uint8Array(mem.buffer, p, tamTex(w, h, 1, f, t)) : null;
    gl.texSubImage2D(a, l, x, y, w, h, f, t, dados);
  },
  TexImage3D(a, l, i, w, h, d, b, f, t, p) {
    const dados = p ? new Uint8Array(mem.buffer, p, tamTex(w, h, d, f, t)) : null;
    gl.texImage3D(a, l, i, w, h, d, b, f, t, dados);
  },

  GenFramebuffers(n, f) {
    const out = u32();
    for (let i = 0; i < n; i++) out[(f >> 2) + i] = guarda(fbs, gl.createFramebuffer());
  },
  BindFramebuffer(a, f) { gl.bindFramebuffer(a, fbs[f] || null); },
  FramebufferTexture2D(a, c, t, x, l) { gl.framebufferTexture2D(a, c, t, texs[x] || null, l); },
  DrawBuffers(n, b) { gl.drawBuffers(Array.from(new Uint32Array(mem.buffer, b, n))); },
  CheckFramebufferStatus(a) { return gl.checkFramebufferStatus(a); },

  GenVertexArrays(n, a) {
    const out = u32();
    for (let i = 0; i < n; i++) out[(a >> 2) + i] = guarda(vaos, gl.createVertexArray());
  },
  BindVertexArray(a) { gl.bindVertexArray(vaos[a] || null); },
  GenBuffers(n, b) {
    const out = u32();
    for (let i = 0; i < n; i++) out[(b >> 2) + i] = guarda(bufs, gl.createBuffer());
  },
  BindBuffer(a, b) { gl.bindBuffer(a, bufs[b] || null); },
  BufferData(a, n, p, u) {
    gl.bufferData(a, p ? new Uint8Array(mem.buffer, p, n) : n, u);
  },
  EnableVertexAttribArray(l) { gl.enableVertexAttribArray(l); },
  VertexAttribPointer(l, n, t, z, s, p) { gl.vertexAttribPointer(l, n, t, z !== 0, s, p); },

  Viewport(x, y, w, h) { gl.viewport(x, y, w, h); },
  Enable(c) { gl.enable(c); },
  Disable(c) { gl.disable(c); },
  BlendFunc(a, b) { gl.blendFunc(a, b); },
  ClearColor(r, g, b, a) { gl.clearColor(r, g, b, a); },
  Clear(m) { gl.clear(m); },
  DrawArrays(m, a, n) { gl.drawArrays(m, a, n); },
  ReadPixels(x, y, w, h, f, t, p) {
    gl.readPixels(x, y, w, h, f, t, new Uint8Array(mem.buffer, p, tamTex(w, h, 1, f, t)));
  },
  GetString(n) { return scratchCStr(String(gl.getParameter(n) || '')); },
  GetStringi(n, i) { return scratchCStr(exts[i] || ''); },
  GetIntegerv(n, v) {
    if (n === 0x821D) { i32()[v >> 2] = exts.length; return; } // NUM_EXTENSIONS
    i32()[v >> 2] = gl.getParameter(n) | 0;
  },
  GetError() { return gl.getError(); },
  Finish() { gl.finish(); },
};

// ---- Som: numa linha propria (alto-falante.js); onde a pagina nao deixa, na linha do jogo
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
let audioPronto = false;
let audioPtr = 0;
const AUDIO_CAP = 2048;

if (AudioCtx) {
  try { audioCtx = new AudioCtx(); } catch {}
}

async function ligaAudio() {
  if (audioPronto || !wasm) return;
  audioPronto = true;
  try {
    if (!audioCtx && AudioCtx) audioCtx = new AudioCtx();
    if (!audioCtx) return;
    if (audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
    wasm.som_acorda();
    audioPtr = wasm.aloca(AUDIO_CAP * 2 * 4);

    let ligado = false;
    if (audioCtx.audioWorklet) {
      try { await audioCtx.audioWorklet.addModule(new URL('./alto-falante.js?v=d8e3e45c', import.meta.url)); ligado = true; } catch (e) { console.warn('UNRUNG som sem linha propria:', e); }
    }
    if (ligado) {
      const node = new AudioWorkletNode(audioCtx, 'unrung', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
      const envia = (frames) => {
        const n = Math.min(frames, AUDIO_CAP);
        wasm.som_puxa(audioPtr, n);
        const copia = new Float32Array(n * 2);
        copia.set(new Float32Array(mem.buffer, audioPtr, n * 2));
        node.port.postMessage(copia, [copia.buffer]);
      };
      node.port.onmessage = (e) => envia(e.data | 0);
      node.connect(audioCtx.destination);
      envia(2048);
    } else if (audioCtx.createScriptProcessor) {
      const node = audioCtx.createScriptProcessor(2048, 0, 2);
      node.onaudioprocess = (ev) => {
        const L = ev.outputBuffer.getChannelData(0);
        const R = ev.outputBuffer.getChannelData(1);
        const n = Math.min(L.length, AUDIO_CAP);
        wasm.som_puxa(audioPtr, n);
        const s = new Float32Array(mem.buffer, audioPtr, n * 2);
        for (let i = 0; i < n; i++) {
          L[i] = s[i * 2];
          R[i] = s[i * 2 + 1];
        }
      };
      node.connect(audioCtx.destination);
    }
  } catch (e) {
    console.warn('UNRUNG som nao iniciou:', e);
    audioPronto = false;
  }
}

function acordaAudio() {
  if (!audioPronto) {
    ligaAudio();
  } else if (audioCtx && audioCtx.state !== 'running') {
    audioCtx.resume().catch(() => {});
  }
}

// ---- Tela. No celular o jogo fica sempre deitado: com o aparelho em pe, a figura e desenhada virada, e funciona mesmo com a rotacao presa.
let modoTelefone = (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches) || /iPhone|iPod|Android/.test(navigator.userAgent);
const giraEl = document.getElementById('gira');
let virado = false, larguraPag = 1, dispensou = false;
giraEl.innerHTML = '<b>UNRUNG</b><i></i><p></p><p></p><span></span>';
giraEl.children[2].textContent = diz('Turn your phone on its side to play.', 'Vire o celular de lado para jogar.');
giraEl.children[3].textContent = diz('Is turning locked on your phone? Hold it on its side and touch here.', 'A rotação está travada? Segure o celular de lado e toque aqui.');
giraEl.children[4].textContent = diz('Play like this', 'Jogar assim');
giraEl.addEventListener('pointerup', (e) => { e.stopPropagation(); dispensou = true; giraEl.hidden = true; acordaAudio(); deita(); });

function ajustaTela() {
  if (!wasm) return;
  const d = document.documentElement, W = d.clientWidth || innerWidth, H = d.clientHeight || innerHeight, dpr = window.devicePixelRatio || 1;
  larguraPag = W;
  virado = modoTelefone && H > W;
  const w = virado ? H : W, h = virado ? W : H;
  palco.style.width = `${w}px`; palco.style.height = `${h}px`;
  palco.style.transform = virado ? `translate(${W}px,0) rotate(90deg)` : 'none';
  if (!virado) dispensou = false;
  giraEl.hidden = !virado || dispensou;
  const pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  const cs = getComputedStyle(safeEl), [T, R, B, L] = ['Top', 'Right', 'Bottom', 'Left'].map((k) => (parseFloat(cs[`padding${k}`]) || 0) * dpr);
  wasm.redimensiona(pw, ph, dpr, ...(virado ? [T, R, B, L] : [L, T, R, B]), modoTelefone ? 1 : 0);
}
/** Do lugar na pagina ao lugar no vidro do jogo, em pontos do aparelho. */
function noVidro(x, y) { const dpr = window.devicePixelRatio || 1; return virado ? [y * dpr, (larguraPag - x) * dpr] : [x * dpr, y * dpr]; }
let pediuTela = false;
/** No celular, ao soltar o primeiro toque: enche a tela e deita, onde o navegador deixa (iPhone e paginas embutidas nao deixam). Pede uma vez e nunca reclama. */
function deita() {
  if (pediuTela || !modoTelefone) return;
  pediuTela = true;
  const lie = () => { try { screen.orientation?.lock?.('landscape')?.catch(() => {}); } catch { /* aqui nao */ } };
  const el = document.documentElement;
  if (document.fullscreenElement || !el.requestFullscreen) lie();
  else el.requestFullscreen({ navigationUI: 'hide' }).then(lie, () => {});
}

// ---- Controles (Gamepad API, espelho de refs/jogo/src/core/pad.js)
const RAW_PS = { 0: 2, 1: 0, 2: 1, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 12: 16, 13: 17 };
const EM_LINUX = /linux|android/i.test(navigator.platform || '');
let semPad = false;

function padVendor(id) {
  const m = /vendor:\s*([0-9a-f]{3,4})\s+product:\s*([0-9a-f]{3,4})/i.exec(id)
    || /^\s*([0-9a-f]{3,4})-([0-9a-f]{3,4})(?:-|$)/i.exec(id);
  return m ? [m[1].padStart(4, '0').toLowerCase(), m[2].padStart(4, '0').toLowerCase()] : ['', ''];
}

function padFamily(id = '') {
  const [v] = padVendor(id), s = String(id);
  if (v === '054c') return 'ps';
  if (v === '045e') return 'xbox';
  if (v === '057e') return 'nin';
  if (/dual\s?shock|dual\s?sense|playstation|\bps[345]\b/i.test(s)) return 'ps';
  if (/xbox|xinput|x-box/i.test(s)) return 'xbox';
  if (/joy-?con|switch|nintendo|(^|[^a-z])pro controller/i.test(s)) return 'nin';
  if (/^\s*(?:[0-9a-f]{3,4}-[0-9a-f]{3,4}-)?wireless controller(?:\s+extended gamepad)?\s*(?:\(.*\))?\s*$/i.test(s) && !v) return 'ps';
  return 'gen';
}

function padHat(v) {
  const k = Math.round((v + 1) * 3.5);
  return !v || v < -1.05 || v > 1.05
    ? [0, 0, 0, 0]
    : [k === 7 || k < 2, k > 2 && k < 6, k > 4 && k < 8, k > 0 && k < 4];
}

function readPad(p) {
  const B = p.buttons || [], A = p.axes || [];
  const down = (b) => typeof b === 'number' ? b > 0.5 : !!(b && (b.pressed || b.value > 0.5));
  const raw = p.mapping !== 'standard' && !EM_LINUX && padFamily(p.id) === 'ps' && B.length >= 13;
  let on = 0;
  for (let i = 0; i < B.length; i++) {
    if (!down(B[i])) continue;
    const k = !raw ? i : (B.length >= 18 && i >= B.length - 4 ? i - B.length + 16 : (RAW_PS[i] ?? -1));
    if (k >= 0 && k < 28) on |= (1 << k);
  }
  if (raw && A.length > 9) {
    const h = padHat(A[9]);
    for (let i = 0; i < 4; i++) { if (h[i]) on |= (1 << (12 + i)); }
  }
  return { on: on >>> 0, x: A[0] || 0, y: A[1] || 0, rx: A[2] || 0, ry: raw ? (A[5] || 0) : (A[3] || 0) };
}

const padsVistos = new Set();

function leControles() {
  if (semPad || !navigator.getGamepads || !wasm) return;
  let lista;
  try { lista = navigator.getGamepads() || []; } catch { semPad = true; return; }
  wasm.controle_limpa();
  let tocou = false;
  for (let i = 0; i < lista.length; i++) {
    const p = lista[i];
    if (!p || p.connected === false) continue;
    const idx = typeof p.index === 'number' ? p.index : i;
    const chave = `${idx}:${p.id}`;
    if (!padsVistos.has(chave)) {
      padsVistos.add(chave);
      console.log(`UNRUNG controle detectado [${idx}]: ${p.id} (mapping=${p.mapping || 'raw'}, buttons=${p.buttons?.length}, axes=${p.axes?.length})`);
    }
    const r = readPad(p);
    if (r.on !== 0 || Math.abs(r.x) > 0.6 || Math.abs(r.y) > 0.6 || Math.abs(r.rx) > 0.6 || Math.abs(r.ry) > 0.6) {
      tocou = true;
    }
    passaStr(p.id || '', (ptr, len) => {
      wasm.controle(idx, ptr, len, r.on, r.x, r.y, r.rx, r.ry);
    });
  }
  if (tocou) acordaAudio();
}

// ---- A oficina: outras copias do programa (oficina.js) pintam as salas vizinhas e fazem os sons, para o jogo nunca esperar. Sem elas ele faz tudo sozinho.
const maos = [];
function abreOficina(modulo) {
  const n = (navigator.hardwareConcurrency || 2) > 3 ? 3 : 2; // uma pinta, as outras fazem sons
  let prontas = 0;
  const l = [];
  try {
    for (let i = 0; i < n; i++) {
      const w = new Worker(new URL('./oficina.js?v=d8e3e45c', import.meta.url));
      l.push(w);
      w.onerror = (e) => { e.preventDefault?.(); console.warn('UNRUNG oficina:', e.message); };
      w.onmessage = (e) => {
        if (e.data.nao) { console.warn('UNRUNG oficina:', e.data.nao); return; }
        if (e.data.pronta) { if (++prontas === n && wasm.lado_abre(n - 1) === n) for (const w of l) maos.push({ w, livre: true }); return; }
        const r = e.data.r;
        const p = r.length ? wasm.aloca(r.length) : 0;
        if (p) u8().set(r, p);
        wasm.lado_entrega(i, p, r.length);
        if (p) wasm.libera(p, r.length);
        maos[i].livre = true;
        reparte(i);
      };
      w.postMessage({ modulo });
    }
  } catch (e) { console.warn('UNRUNG sem oficina:', e); }
}
function reparte(i) {
  const m = maos[i];
  if (!m?.livre) return;
  const n = wasm.lado_pedido(i);
  if (!n) return;
  const b = new Uint8Array(mem.buffer, wasm.malote(), n).slice();
  m.livre = false;
  m.w.postMessage({ b }, [b.buffer]);
}

// ---- Arranque
const TAMANHO = 10339830; // bytes de unrung.wasm, posto por montar-web.sh
async function busca() {
  const resp = await fetch(new URL('./unrung.wasm?v=d8e3e45c', import.meta.url));
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  let ja = 0;
  const barra = cargaEl.querySelector('i');
  const conta = new TransformStream({ transform(p, c) { ja += p.length; if (TAMANHO) barra.style.width = `${Math.min(100, ja / TAMANHO * 100)}%`; c.enqueue(p); } });
  const r = new Response(resp.body.pipeThrough(conta), { headers: { 'content-type': 'application/wasm' } });
  return WebAssembly.compileStreaming ? WebAssembly.compileStreaming(r) : WebAssembly.compile(await r.arrayBuffer());
}
async function inicia() {
  let inst, modulo;
  try {
    modulo = await busca();
    inst = await WebAssembly.instantiate(modulo, { env });
  } catch (e) {
    falha(`${diz('UNRUNG could not start', 'O UNRUNG não conseguiu abrir')}: ${e.message}`);
    return;
  }

  wasm = inst.exports;
  mem = wasm.memory;

  const taxa = audioCtx ? audioCtx.sampleRate : 48000;
  const lang = navigator.language || 'en';
  const temFs = document.fullscreenEnabled ? 1 : 0;
  const ok = passaStr(lang, (p, n) => wasm.inicia(taxa, p, n, temFs, modoTelefone ? 1 : 0));
  if (!ok) {
    falha(diz('UNRUNG could not start.', 'O UNRUNG não conseguiu abrir.'));
    return;
  }

  ajustaTela();
  cargaEl.hidden = true;
  abreOficina(modulo);
  window.addEventListener('resize', ajustaTela);
  window.addEventListener('orientationchange', () => { ajustaTela(); setTimeout(ajustaTela, 250); });
  window.visualViewport?.addEventListener('resize', ajustaTela);
  for (const k of ['gesturestart', 'contextmenu', 'selectstart', 'dblclick']) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });
  let perdeu = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    perdeu = true;
    falha(diz('The picture was lost. Touch here to go on from your last prayer.', 'A imagem se perdeu. Toque aqui para continuar da sua última prece.'));
    erroEl.addEventListener('pointerup', () => location.reload());
  });
  let ratoT = performance.now();
  let cursorEscondido = false;
  function atualizaCursor(agora) {
    const esconde = !!document.fullscreenElement && (agora - ratoT) >= 2500;
    if (esconde !== cursorEscondido) {
      cursorEscondido = esconde;
      canvas.style.cursor = esconde ? 'none' : '';
    }
  }
  document.addEventListener('fullscreenchange', () => {
    wasm.tela_cheia_estado(document.fullscreenElement ? 1 : 0);
    atualizaCursor(performance.now());
    ajustaTela();
  });

  // Teclado
  window.addEventListener('keydown', (e) => {
    acordaAudio();
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyT' && !e.repeat) env.web_tela_cheia();
    const usada = passaStr(e.code, (p, n) => wasm.tecla(p, n, 1, e.repeat ? 1 : 0));
    if (usada) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    const usada = passaStr(e.code, (p, n) => wasm.tecla(p, n, 0, 0));
    if (usada) e.preventDefault();
  });

  // Controles (conectar/desconectar)
  window.addEventListener('gamepadconnected', (e) => {
    const p = e.gamepad;
    if (p) console.log(`UNRUNG controle conectado [${p.index}]: ${p.id} (mapping=${p.mapping || 'raw'}, buttons=${p.buttons?.length}, axes=${p.axes?.length})`);
    acordaAudio();
    leControles();
  });
  window.addEventListener('gamepaddisconnected', () => leControles());

  // Mouse
  canvas.addEventListener('mousemove', (e) => {
    ratoT = performance.now();
    atualizaCursor(ratoT);
    wasm.mouse(...noVidro(e.clientX, e.clientY), 0, ratoT);
  });
  canvas.addEventListener('mousedown', (e) => {
    canvas.focus({ preventScroll: true });
    acordaAudio();
    ratoT = performance.now();
    atualizaCursor(ratoT);
    wasm.mouse(...noVidro(e.clientX, e.clientY), 1, ratoT);
  });

  // Toque
  const enviaToque = (tipo, ev) => {
    if (!modoTelefone) {
      modoTelefone = true;
      ajustaTela();
    }
    acordaAudio();
    ev.preventDefault();
    if (tipo === 2) deita();
    const agora = performance.now();
    const quando = ev.timeStamp || agora;
    for (let i = 0; i < ev.changedTouches.length; i++) {
      const t = ev.changedTouches[i];
      const primeiro = (tipo === 0 && ev.touches.length === ev.changedTouches.length && i === 0) ? 1 : 0;
      wasm.toque(tipo, t.identifier, ...noVidro(t.clientX, t.clientY), primeiro, quando, agora);
    }
  };
  canvas.addEventListener('touchstart', (e) => enviaToque(0, e), { passive: false });
  canvas.addEventListener('touchmove', (e) => enviaToque(1, e), { passive: false });
  canvas.addEventListener('touchend', (e) => enviaToque(2, e), { passive: false });
  canvas.addEventListener('touchcancel', (e) => enviaToque(3, e), { passive: false });

  // Foco e visibilidade
  window.addEventListener('blur', () => wasm.foco(0));
  window.addEventListener('pagehide', () => wasm.foco(1));
  document.addEventListener('visibilitychange', () => {
    wasm.foco(document.hidden ? 1 : 2);
    if (audioCtx) {
      if (document.hidden) audioCtx.suspend().catch(() => {});
      else if (audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
    }
  });

  // Loop principal
  function passo(agora) {
    if (perdeu) return;
    try {
      atualizaCursor(agora);
      leControles();
      wasm.quadro(agora);
      for (let i = 0; i < maos.length; i++) reparte(i);
    } catch (e) {
      console.error('UNRUNG:', e);
      perdeu = true;
      falha(diz('Something broke. Touch here to go on from your last prayer.', 'Algo se quebrou. Toque aqui para continuar da sua última prece.'));
      erroEl.addEventListener('pointerup', () => location.reload());
      return;
    }
    requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
}

inicia();

// A outra copia do jogo: sem tela, sem som e sem guardados. Recebe um trabalho em bytes (pintar uma sala, fazer um som, ler uma fala) e devolve o resultado em bytes.
'use strict';
let w = null;
const nada = () => 0;
onmessage = async (e) => {
  if (e.data.modulo) {
    // o que ela nunca chama ainda precisa existir para o programa abrir
    const env = {};
    for (const i of WebAssembly.Module.imports(e.data.modulo)) env[i.name] = nada;
    env.web_log = (p, n) => console.warn('oficina:', new TextDecoder().decode(new Uint8Array(w.memory.buffer, p, n)));
    try { w = (await WebAssembly.instantiate(e.data.modulo, { env })).exports; postMessage({ pronta: 1 }); } catch (x) { postMessage({ nao: String(x) }); }
    return;
  }
  const b = e.data.b;
  try {
    const p = w.aloca(b.length);
    new Uint8Array(w.memory.buffer, p, b.length).set(b);
    const n = w.lado_faz(p, b.length);
    w.libera(p, b.length);
    const r = new Uint8Array(w.memory.buffer, w.malote(), n).slice();
    postMessage({ r }, [r.buffer]);
  } catch (x) { console.warn('oficina:', x); postMessage({ r: new Uint8Array(0) }); }
};

// Toca o que o jogo mistura. Guarda um pouco adiantado e pede mais quando baixa.
class Saida extends AudioWorkletProcessor {
  constructor() {
    super();
    this.N = 16384; this.l = new Float32Array(this.N); this.r = new Float32Array(this.N);
    this.le = 0; this.poe = 0; this.pediu = false;
    this.port.onmessage = (e) => {
      const d = e.data;
      for (let i = 0; i < d.length; i += 2) { this.l[this.poe] = d[i]; this.r[this.poe] = d[i + 1]; this.poe = (this.poe + 1) & (this.N - 1); }
      this.pediu = false;
    };
  }
  process(_, saidas) {
    const [L, R] = saidas[0], n = L.length, ha = (this.poe - this.le) & (this.N - 1);
    for (let i = 0; i < n; i++) {
      if (i < ha) { L[i] = this.l[this.le]; if (R) R[i] = this.r[this.le]; this.le = (this.le + 1) & (this.N - 1); } else { L[i] = 0; if (R) R[i] = 0; }
    }
    if (!this.pediu && ha - n < 3072) { this.pediu = true; this.port.postMessage(1024); }
    return true;
  }
}
registerProcessor('unrung', Saida);

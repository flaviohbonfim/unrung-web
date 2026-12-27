/* ==========================================================================
   UNRUNG — Official Website Script
   Vanilla JS, zero dependencies, offline-resilient.
   ========================================================================== */

const PUBLIC_REPO = 'flaviohbonfim/unrung-web';

const RELEASE_ASSETS = {
  windows: 'UNRUNG-windows-x64.exe',
  macos: 'UNRUNG-macos-arm64.zip',
  android: 'UNRUNG-android-arm64.apk'
};

const GALLERY_ITEMS = [
  { src: './img/print-claustro.png', key: '0' },
  { src: './img/print-chefe.png', key: '1' },
  { src: './img/print-vila.png', key: '2' },
  { src: './img/print-estrada.png', key: '3' },
  { src: './img/print-costa.png', key: '4' },
  { src: './img/print-mapa.png', key: '5' }
];

const I18N = {
  pt: {
    '_title': 'UNRUNG — A última hora da noite não acabou',
    '_desc': 'UNRUNG é um metroidvania gótico em pixel art procedural. Explore 192 salas, 17 regiões e 17 chefes na abadia de Carrowmere — jogue grátis no navegador ou baixe para Windows, macOS e Android.',
    'nav.story': 'A História',
    'nav.mechanics': 'Mecânicas',
    'nav.gallery': 'Galeria',
    'nav.download': 'Baixar',
    'nav.play': 'Jogar',
    'hero.eyebrow': 'Metroidvania Gótico em Pixel Art',
    'hero.subtitle': 'a última hora da noite não acabou',
    'hero.lead': 'Acorde no portão de Carrowmere com a corda vermelha do sino ao pescoço e uma lasca de sua língua nas mãos. Toque as Matinas uma última vez.',
    'hero.playCta': '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5-9-5.5z"/></svg><span>Jogar Agora no Navegador</span>',
    'hero.osDefault': 'Jogue direto no navegador ou escolha sua plataforma.',
    'hero.osWindows': 'Detectamos <strong>Windows</strong> — o download para PC está destacado acima.',
    'hero.osMacos': 'Detectamos <strong>macOS</strong> — o pacote para Apple Silicon está destacado acima.',
    'hero.osAndroid': 'Detectamos <strong>Android</strong> — o APK está destacado acima, ou jogue direto no navegador.',
    'hero.osIos': 'No <strong>iPhone / iPad</strong>, jogue direto no navegador com controles táteis ou gamepad.',
    'story.kicker': 'I · A Vigília',
    'story.title': 'A História',
    'story.desc': 'Uma abadia onde a madrugada parou no último instante — e tudo o que deveria ter descansado continua de pé.',
    'story.quote': '“Toquei o sino toda manhã por onze anos. Na última noite, o Sacerdote arrancou a língua do sino, e a manhã nunca mais veio.”',
    'story.p1': 'A abadia de <strong>Carrowmere</strong> segurava a noite tocando um único sino, as <em>Matinas</em>, ao fim de cada madrugada. Com medo de morrer, o Sacerdote Corvane arrancou o badalo. Desde então, a última hora da noite não acabou — e lá fora o mundo seguiu sem ela.',
    'story.p2': 'Você desperta ao portão como <strong>Maren Vael</strong>, a última sineira. Seu cachecol é a corda partida do sino, tingida de carmesim; sua espada é uma lasca do badalo, que ressoa a cada golpe. Ao lado da lanterna do <strong>Irmão Anselmo</strong>, porteiro da abadia, você atravessa corredores alagados, naves de vidro e fornos de cera para encerrar a hora.',
    'story.sig': 'Sem spoilers · Quatro grandes terras interligadas',
    'lands.1.num': 'Terra I',
    'lands.1.title': 'Carrowmere',
    'lands.1.desc': 'O Claustro sob a lua, a Cripta afogada, a Grande Nave de vitrais, a Casa das Velas e o Campanário varrido pela tempestade.',
    'lands.2.num': 'Terra II',
    'lands.2.title': 'Abaixo',
    'lands.2.desc': 'Sob a nona cova abre-se uma descida para a Vila Submersa, a Biblioteca Muda, o Jardim de Inverno e o segredo que segura a hora.',
    'lands.3.num': 'Terra III',
    'lands.3.title': 'A Estrada',
    'lands.3.desc': 'Para além do portão aberto, o caminho a oeste atravessa a Calçada de Sal, os Moinhos e a Cidade sem Relógios sob um dia inteiro.',
    'lands.4.num': 'Terra IV',
    'lands.4.title': 'A Costa',
    'lands.4.desc': 'A Pedreira Branca sob o sol a pino, as Grutas do Mar, o Pomar de Âmbar, o Observatório giratório e a última casa da rua.',
    'mech.kicker': 'II · Ofício e Lâmina',
    'mech.title': 'Maren &amp; Mecânicas',
    'mech.desc': 'Combate preciso de leitura e cadência, exploração não-linear e um vocabulário próprio de luz, cera e som.',
    'mech.candles.title': 'Velas &amp; Altares',
    'mech.candles.desc': 'Sua vida arde em Velas. Ajoelhe-se nos altares de prece para acender o caminho, viajar pelo mapa e escolher o tamanho da sua chama em três dificuldades: Vela Inteira, Meia Vela ou Toco de Vela.',
    'mech.echo.title': 'Eco',
    'mech.echo.desc': 'Cada golpe com a Lasca do Sino arranca Eco dos que permaneceram na hora. Gaste-o para reacender uma vela perdida ou entoar um Ofício — cada decisão pesa no ritmo do duelo.',
    'mech.relics.title': 'Lâminas &amp; Amuletos',
    'mech.relics.desc': 'Descubra 37 lâminas e amuletos escondidos entre criptas, torres e rotas secretas. Combine estilos de ataque, distância, velocidade e efeitos para moldar sua vigília.',
    'mech.offices.title': 'Os Cinco Ofícios',
    'mech.offices.desc': 'Magias batizadas com as horas de oração que abrem passagens e transformam o combate — e que, com a Página Dupla, podem ser ditas em pares num só fôlego.',
    'mech.office.prime': 'Prima · Chama',
    'mech.office.terce': 'Terça · Voz',
    'mech.office.lauds': 'Laudes · Luz',
    'mech.office.vespers': 'Vésperas · Lâmpada',
    'mech.office.compline': 'Completas · Silêncio',
    'mech.combat.title': 'Cera Dura, Cera Mole',
    'mech.combat.desc': 'Os 17 grandes inimigos não cedem a quem troca golpes às cegas. Leia o aviso carmesim, afaste-se com o Toque Veloz ou salte sobre o aço — e corte fundo enquanto a cera escorre aberta após o golpe.',
    'gallery.kicker': 'III · Capturas Reais',
    'gallery.title': 'Galeria de Prints',
    'gallery.desc': 'Pixel art nativo em 480×270 com iluminação dinâmica, sombras em tempo real e paletas exclusivas para cada bioma. Clique para ampliar.',
    'gallery.zoom': 'Ampliar',
    'gallery.0.title': 'O Claustro',
    'gallery.0.sub': 'Arcadas em ruínas, combate aéreo e luar sobre Carrowmere.',
    'gallery.1.title': 'O Coveiro',
    'gallery.1.sub': '17 grandes inimigos que exigem leitura, distância e precisão.',
    'gallery.2.title': 'A Vila Submersa',
    'gallery.2.sub': 'Telhados alagados e reflexos de lanternas sob a nona cova.',
    'gallery.3.title': 'Os Moinhos · A Estrada',
    'gallery.3.sub': 'O longo dia a oeste: céu aberto dourado, moinhos e trigais.',
    'gallery.4.title': 'O Pomar de Âmbar · A Costa',
    'gallery.4.sub': 'Entardecer âmbar, macieiras carregadas e o fim da estrada.',
    'gallery.5.title': 'O Mapa Vivo',
    'gallery.5.sub': '192 salas interligadas, atalhos e marcas em cera.',
    'stats.kicker': 'IV · A Medida da Noite',
    'stats.title': 'Destaques em Números',
    'stats.rooms.label': 'Salas',
    'stats.rooms.note': 'interconectadas',
    'stats.regions.label': 'Regiões',
    'stats.regions.note': 'com paletas próprias',
    'stats.bosses.label': 'Chefes',
    'stats.bosses.note': 'e modo Reencontros',
    'stats.items.label': 'Relíquias',
    'stats.items.note': 'lâminas e amuletos',
    'stats.audio.label': 'Sintetizado',
    'stats.audio.note': 'trilha e foley em tempo real',
    'stats.f1.title': 'Narração PT-BR &amp; EN',
    'stats.f1.desc': 'Textos completos em português e inglês com narração de voz opcional e legendas integradas.',
    'stats.f2.title': 'Controle, Teclado &amp; Toque',
    'stats.f2.desc': 'Suporte nativo a controles USB/Bluetooth, teclado configurável e botões táteis no celular.',
    'stats.f3.title': 'Leve, Offline &amp; Sem Anúncios',
    'stats.f3.desc': 'Escrito em Rust puro. Sem contas obrigatórias, sem telemetria e com saves portáteis em arquivo.',
    'dl.kicker': 'V · Comece sua Vigília',
    'dl.title': 'Jogar &amp; Baixar',
    'dl.desc': 'Escolha jogar instantaneamente no navegador ou baixar o executável nativo para o seu sistema.',
    'dl.recommended': 'Recomendado',
    'dl.web.title': 'Navegador (Web)',
    'dl.web.note': 'Sem instalação. Suas vigílias ficam salvas no navegador e podem ser exportadas ou importadas em arquivo <code>.json</code> a qualquer momento.',
    'dl.web.cta': 'Jogar Agora',
    'dl.windows.note': 'Executável único, sem instalador. Se o SmartScreen avisar por ser um jogo independente sem certificado pago, clique em <em>Mais informações → Executar assim mesmo</em>.',
    'dl.windows.cta': 'Baixar para Windows',
    'dl.macos.note': 'Instale via Homebrew (<code>brew install --cask flaviohbonfim/tap/unrung</code>) ou baixe o <code>.zip</code> e rode <code>xattr -cr UNRUNG.app</code> uma vez no Terminal.',
    'dl.macos.cta': 'Baixar para macOS',
    'dl.macos.copy_brew': 'Copiar brew',
    'dl.macos.copy': 'Copiar xattr',
    'dl.macos.copied': 'Copiado!',
    'dl.android.note': 'Baixe o APK e autorize a instalação de <em>fontes desconhecidas</em> no navegador ou gerenciador de arquivos. Jogue por toque ou controle Bluetooth.',
    'dl.android.cta': 'Baixar APK',
    'footer.motto': 'As velas se lembram de você.',
    'footer.credits': 'Um jogo idealizado por Flávio Henrique Bonfim · Arte, motor e áudio criados de forma procedural com inteligência artificial.',
    'footer.play': 'Jogar na Web',
    'footer.releases': 'Releases',
    'footer.issues': 'Reportar Bug / Issues',
    'footer.privacy': 'Privacidade'
  },
  en: {
    '_title': 'UNRUNG — The last hour of the night has not ended',
    '_desc': 'UNRUNG is a procedural gothic pixel-art metroidvania. Explore 192 rooms, 17 regions, and 17 bosses across the Abbey of Carrowmere — play free in your browser or download for Windows, macOS, and Android.',
    'nav.story': 'The Story',
    'nav.mechanics': 'Mechanics',
    'nav.gallery': 'Gallery',
    'nav.download': 'Download',
    'nav.play': 'Play',
    'hero.eyebrow': 'Gothic Pixel-Art Metroidvania',
    'hero.subtitle': 'the last hour of the night has not ended',
    'hero.lead': 'Wake at the gate of Carrowmere with the severed crimson bell-rope round your neck and a shard of its tongue in hand. Ring Matins once more.',
    'hero.playCta': '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5-9-5.5z"/></svg><span>Play Now in Browser</span>',
    'hero.osDefault': 'Play directly in your browser or choose your native platform.',
    'hero.osWindows': '<strong>Windows</strong> detected — the PC download is highlighted above.',
    'hero.osMacos': '<strong>macOS</strong> detected — the Apple Silicon build is highlighted above.',
    'hero.osAndroid': '<strong>Android</strong> detected — the APK is highlighted above, or play right in your browser.',
    'hero.osIos': 'On <strong>iPhone / iPad</strong>, play straight in the browser with touch or controller support.',
    'story.kicker': 'I · The Vigil',
    'story.title': 'The Story',
    'story.desc': 'An abbey where night stopped at its very last hour — and everything that should have rested still stands.',
    'story.quote': '“I rang the bell each morning for eleven years. On the last night the Abbot tore out its tongue, and the morning never came.”',
    'story.p1': 'The abbey of <strong>Carrowmere</strong> held back the night by ringing one bell, <em>Matins</em>, at the end of every dark. Afraid to die, Abbot Corvane tore out the bell’s tongue. Since then, the last hour of the night has not ended — while the outside world moved on.',
    'story.p2': 'You wake at the gate as <strong>Maren Vael</strong>, the last Bellwarden. Your scarf is the severed bell-rope, dyed crimson; your sword is a shard of the bell’s tongue that rings with every strike. Past <strong>Brother Anselm</strong>’s lantern at the gate, you cross flooded crypts, stained-glass naves, and pouring kilns to finish the hour.',
    'story.sig': 'Spoiler-free · Four interconnected lands',
    'lands.1.num': 'Land I',
    'lands.1.title': 'Carrowmere',
    'lands.1.desc': 'The moonlit Cloister, the drowned Undercroft, the Grand Nave, the wax-choked Chandlery, and the storm-swept Belfry.',
    'lands.2.num': 'Land II',
    'lands.2.title': 'Below',
    'lands.2.desc': 'Beneath the ninth grave, a stair descends to the Sunken Village, the Mute Library, the Winter Garden, and what holds the hour.',
    'lands.3.num': 'Land III',
    'lands.3.title': 'The Road',
    'lands.3.desc': 'Beyond the open gate, the road west crosses the Salt Causeway, the Windmills, and the Town Without Clocks through one long day.',
    'lands.4.num': 'Land IV',
    'lands.4.title': 'The Shore',
    'lands.4.desc': 'The White Quarry under a burning noon sun, the Sea Caves, the Amber Orchard, the turning Observatory, and the last house on the street.',
    'mech.kicker': 'II · Craft &amp; Blade',
    'mech.title': 'Maren &amp; Mechanics',
    'mech.desc': 'Deliberate combat built on reading tells, non-linear exploration, and a language of flame, wax, and sound.',
    'mech.candles.title': 'Candles &amp; Shrines',
    'mech.candles.desc': 'Your life burns as Candles. Kneel at prie-dieu shrines to light your path, fast-travel across the map, and choose your flame across three difficulties: Whole Candle, Half Candle, or Candle End.',
    'mech.echo.title': 'Echo',
    'mech.echo.desc': 'Every strike of the Tongue Shard draws Echo from those who lingered. Spend it to mend a snuffed candle or speak an Office — every choice shapes the rhythm of a fight.',
    'mech.relics.title': 'Blades &amp; Charms',
    'mech.relics.desc': 'Uncover 37 blades and charms hidden across crypts, rooftops, and secret walls. Pair attack tempo, reach, and passive effects to tailor your vigil.',
    'mech.offices.title': 'The Five Offices',
    'mech.offices.desc': 'Spells named after the hours of prayer that open hidden ways and turn the tide of battle — and with the Double Page, can be spoken in pairs in a single breath.',
    'mech.office.prime': 'Prime · Flame',
    'mech.office.terce': 'Terce · Voice',
    'mech.office.lauds': 'Lauds · Light',
    'mech.office.vespers': 'Vespers · Lamp',
    'mech.office.compline': 'Compline · Silence',
    'mech.combat.title': 'Hard Wax, Soft Wax',
    'mech.combat.desc': 'The 17 great foes punish reckless trading. Read the crimson tell, slip aside with Rushing Toll or vault the blow — then strike deep while the wax drips soft in recovery.',
    'gallery.kicker': 'III · In-Game Captures',
    'gallery.title': 'Screenshot Gallery',
    'gallery.desc': 'Native 480×270 pixel art with dynamic lighting, real-time shadows, and custom palettes for every biome. Click any shot to view fullscreen.',
    'gallery.zoom': 'Expand',
    'gallery.0.title': 'The Cloister',
    'gallery.0.sub': 'Ruined arcades, aerial combat, and cold moonlight over Carrowmere.',
    'gallery.1.title': 'The Sexton',
    'gallery.1.sub': '17 great foes demanding patience, spacing, and precision.',
    'gallery.2.title': 'The Sunken Village',
    'gallery.2.sub': 'Flooded rooftops and warm lantern reflections below the ninth grave.',
    'gallery.3.title': 'The Windmills · The Road',
    'gallery.3.sub': 'The long day west: golden skies, windmills, and open wheat fields.',
    'gallery.4.title': 'The Amber Orchard · The Shore',
    'gallery.4.sub': 'Amber dusk, laden apple trees, and the last stretch of the road.',
    'gallery.5.title': 'The Living Map',
    'gallery.5.sub': '192 interconnected rooms, shortcuts, and wax markers.',
    'stats.kicker': 'IV · The Measure of the Night',
    'stats.title': 'By the Numbers',
    'stats.rooms.label': 'Rooms',
    'stats.rooms.note': 'interconnected',
    'stats.regions.label': 'Regions',
    'stats.regions.note': 'each with its own palette',
    'stats.bosses.label': 'Bosses',
    'stats.bosses.note': 'plus Reunions boss rush',
    'stats.items.label': 'Relics',
    'stats.items.note': 'blades &amp; charms',
    'stats.audio.label': 'Synthesized',
    'stats.audio.note': 'live soundtrack &amp; foley',
    'stats.f1.title': 'PT-BR &amp; EN Narration',
    'stats.f1.desc': 'Full Portuguese and English localization with optional voice narration and built-in captions.',
    'stats.f2.title': 'Controller, Keyboard &amp; Touch',
    'stats.f2.desc': 'Native USB/Bluetooth gamepad support, rebindable keyboard controls, and touch play on mobile.',
    'stats.f3.title': 'Lightweight, Offline &amp; Ad-Free',
    'stats.f3.desc': 'Written in pure Rust. No accounts, no telemetry, and portable file-based saves.',
    'dl.kicker': 'V · Begin Your Vigil',
    'dl.title': 'Play &amp; Download',
    'dl.desc': 'Play instantly in your browser or download the standalone native build for your system.',
    'dl.recommended': 'Recommended',
    'dl.web.title': 'Browser (Web)',
    'dl.web.note': 'Zero installation. Your vigils are stored in the browser and can be exported or imported as a <code>.json</code> file anytime.',
    'dl.web.cta': 'Play Now',
    'dl.windows.note': 'Single portable executable, no installer. If Windows SmartScreen warns about an unsigned indie app, click <em>More info → Run anyway</em>.',
    'dl.windows.cta': 'Download for Windows',
    'dl.macos.note': 'Install via Homebrew (<code>brew install --cask flaviohbonfim/tap/unrung</code>) or download the <code>.zip</code> and run <code>xattr -cr UNRUNG.app</code> once in Terminal.',
    'dl.macos.cta': 'Download for macOS',
    'dl.macos.copy_brew': 'Copy brew',
    'dl.macos.copy': 'Copy xattr',
    'dl.macos.copied': 'Copied!',
    'dl.android.note': 'Download the APK and allow installation from <em>unknown sources</em> in your browser or file manager. Supports touch and Bluetooth controllers.',
    'dl.android.cta': 'Download APK',
    'footer.motto': 'The candles remember you.',
    'footer.credits': 'A game conceived by Flávio Henrique Bonfim · Procedural art, engine, and audio built with artificial intelligence.',
    'footer.play': 'Play on Web',
    'footer.releases': 'Releases',
    'footer.issues': 'Report Bug / Issues',
    'footer.privacy': 'Privacy'
  }
};

let currentLang = 'pt';
let detectedOS = 'other';
let lightboxIndex = 0;
let lastFocusedEl = null;

function detectInitialLang() {
  try {
    const saved = localStorage.getItem('unrung_site_lang');
    if (saved === 'pt' || saved === 'en') return saved;
  } catch (_) {}
  const navLang = (navigator.language || 'pt').toLowerCase();
  return navLang.startsWith('pt') ? 'pt' : 'en';
}

function detectOS() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const plat = (navigator.platform || '').toLowerCase();
  if (/android/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua) || (plat === 'macintel' && navigator.maxTouchPoints > 1)) return 'ios';
  if (/win/.test(plat) || /windows/.test(ua)) return 'windows';
  if (/mac/.test(plat) || /mac os/.test(ua)) return 'macos';
  return 'other';
}

function applyDownloadLinks() {
  const base = `https://github.com/${PUBLIC_REPO}/releases/latest/download/`;
  document.querySelectorAll('[data-download]').forEach((el) => {
    const key = el.getAttribute('data-download');
    if (RELEASE_ASSETS[key]) {
      el.setAttribute('href', base + RELEASE_ASSETS[key]);
    }
  });

  const relLink = document.getElementById('link-releases');
  const issLink = document.getElementById('link-issues');
  if (relLink) relLink.setAttribute('href', `https://github.com/${PUBLIC_REPO}/releases`);
  if (issLink) issLink.setAttribute('href', `https://github.com/${PUBLIC_REPO}/issues`);
}

function applyOSHighlight() {
  detectedOS = detectOS();
  const targetPlatform = (detectedOS === 'windows' || detectedOS === 'macos' || detectedOS === 'android')
    ? detectedOS
    : 'web';

  document.querySelectorAll('.hero-downloads [data-download]').forEach((btn) => {
    btn.classList.toggle('is-recommended', btn.getAttribute('data-download') === detectedOS);
  });

  document.querySelectorAll('.platform-card').forEach((card) => {
    card.classList.toggle('is-recommended', card.getAttribute('data-platform') === targetPlatform);
  });

  updateOSHint();
}

function updateOSHint() {
  const el = document.getElementById('os-hint-text');
  if (!el) return;
  const dict = I18N[currentLang];
  const map = {
    windows: 'hero.osWindows',
    macos: 'hero.osMacos',
    android: 'hero.osAndroid',
    ios: 'hero.osIos',
    other: 'hero.osDefault'
  };
  el.innerHTML = dict[map[detectedOS]] || dict['hero.osDefault'];
}

function setLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'pt';
  const dict = I18N[currentLang];

  document.documentElement.lang = currentLang === 'pt' ? 'pt-BR' : 'en';
  document.title = dict._title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', dict._desc);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === currentLang));
  });

  updateOSHint();

  // Refresh lightbox text if open
  const lb = document.getElementById('lightbox');
  if (lb && lb.classList.contains('is-open')) {
    renderLightbox(lightboxIndex);
  }

  try {
    localStorage.setItem('unrung_site_lang', currentLang);
  } catch (_) {}
}

/* ==========================================================================
   Lightbox
   ========================================================================== */
function renderLightbox(index) {
  lightboxIndex = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
  const item = GALLERY_ITEMS[lightboxIndex];
  const dict = I18N[currentLang];

  const img = document.getElementById('lightbox-img');
  const title = document.getElementById('lightbox-title');
  const desc = document.getElementById('lightbox-desc');
  const counter = document.getElementById('lightbox-counter');

  if (img) {
    img.src = item.src;
    img.alt = dict[`gallery.${item.key}.title`] || '';
  }
  if (title) title.textContent = dict[`gallery.${item.key}.title`] || '';
  if (desc) desc.textContent = dict[`gallery.${item.key}.sub`] || '';
  if (counter) counter.textContent = `${lightboxIndex + 1} / ${GALLERY_ITEMS.length}`;
}

function openLightbox(index) {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lastFocusedEl = document.activeElement;
  renderLightbox(index);
  lb.classList.add('is-open');
  lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const closeBtn = document.getElementById('lightbox-close');
  if (closeBtn) closeBtn.focus();
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb || !lb.classList.contains('is-open')) return;
  lb.classList.remove('is-open');
  lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
}

function initLightbox() {
  document.querySelectorAll('[data-lightbox-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-lightbox-index'), 10) || 0;
      openLightbox(idx);
    });
  });

  const lb = document.getElementById('lightbox');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => renderLightbox(lightboxIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderLightbox(lightboxIndex + 1));

  if (lb) {
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    let touchStartX = 0;
    lb.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        renderLightbox(lightboxIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  document.addEventListener('keydown', (e) => {
    if (!lb || !lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') renderLightbox(lightboxIndex - 1);
    else if (e.key === 'ArrowRight') renderLightbox(lightboxIndex + 1);
  });
}

/* ==========================================================================
   GitHub Releases Metadata (optional, graceful fallback)
   ========================================================================== */
function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

async function fetchReleaseMeta() {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), 5000) : null;

  try {
    const res = await fetch(`https://api.github.com/repos/${PUBLIC_REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller ? controller.signal : undefined
    });
    if (!res.ok) return;
    const data = await res.json();

    const pill = document.getElementById('release-version');
    if (pill && data.tag_name) {
      pill.textContent = data.tag_name;
    }

    if (Array.isArray(data.assets)) {
      Object.entries(RELEASE_ASSETS).forEach(([platform, filename]) => {
        const asset = data.assets.find((a) => a.name === filename);
        if (!asset) return;
        const sizeEl = document.querySelector(`[data-size="${platform}"]`);
        if (sizeEl && asset.size) {
          sizeEl.textContent = formatBytes(asset.size);
        }
      });
    }
  } catch (_) {
    // Offline, rate-limited, or before first release: silently keep static links
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

/* ==========================================================================
   Copy macOS xattr Command
   ========================================================================== */
function initCopyCommand() {
  const wire = (id, cmd, labelKey) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(cmd);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = cmd;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
      }
      const prev = I18N[currentLang][labelKey];
      btn.textContent = I18N[currentLang]['dl.macos.copied'];
      setTimeout(() => {
        btn.textContent = I18N[currentLang][labelKey] || prev;
      }, 1800);
    });
  };
  wire('copy-brew', 'brew install --cask flaviohbonfim/tap/unrung', 'dl.macos.copy_brew');
  wire('copy-xattr', 'xattr -cr UNRUNG.app', 'dl.macos.copy');
}

/* ==========================================================================
   Subtle Candle Ember Particles (Pixel-Snapped)
   ========================================================================== */
function initEmbers() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const canvas = document.getElementById('ember-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const COUNT = 34;
  const colors = ['#f2a65a', '#ffb43c', '#fff0a6', '#b8323c', '#cf9c7f'];
  const embers = [];

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
  }

  function spawn(randomY) {
    const isCrimson = Math.random() < 0.22;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 10 + Math.random() * 60,
      vy: 0.16 + Math.random() * 0.42,
      vx: (Math.random() - 0.5) * 0.2,
      drift: Math.random() * Math.PI * 2,
      size: Math.random() < 0.72 ? 2 : 3,
      alpha: 0.15 + Math.random() * 0.45,
      color: isCrimson ? '#b8323c' : colors[Math.floor(Math.random() * 3)]
    };
  }

  resize();
  for (let i = 0; i < COUNT; i++) embers.push(spawn(true));
  window.addEventListener('resize', resize, { passive: true });

  let rafId = 0;
  function tick(t) {
    if (!document.hidden) {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.y -= e.vy;
        e.x += e.vx + Math.sin(t * 0.0008 + e.drift) * 0.16;
        if (e.y < -12 || e.x < -12 || e.x > w + 12) {
          embers[i] = spawn(false);
          continue;
        }
        const flicker = 0.78 + 0.22 * Math.sin(t * 0.006 + e.drift * 3);
        ctx.globalAlpha = e.alpha * flicker;
        ctx.fillStyle = e.color;
        ctx.fillRect(Math.round(e.x), Math.round(e.y), e.size, e.size);
      }
      ctx.globalAlpha = 1;
    }
    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  });
}

/* ==========================================================================
   Scroll Reveal
   ========================================================================== */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

  els.forEach((el) => io.observe(el));
}

/* ==========================================================================
   Boot
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  applyDownloadLinks();
  applyOSHighlight();
  setLanguage(detectInitialLang());

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLanguage(btn.getAttribute('data-lang')));
  });

  initLightbox();
  initCopyCommand();
  initReveal();
  initEmbers();
  fetchReleaseMeta();
});

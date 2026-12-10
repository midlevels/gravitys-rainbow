import './style.css';
import { parts } from './data/parts';
import { characters } from './data/characters';
import { timeline } from './data/timeline';
import { subplots } from './data/subplots';
import { references } from './data/references';
import { oeuvre } from './data/oeuvre';
import { quotes } from './data/quotes';
import { locations, strands } from './data/locations';
import type { Location, StrandId } from './data/locations';
import { coastlines } from './data/coastlines';
import type { Entry } from './data/types';

type Route = 'overview' | 'plot' | 'atlas' | 'characters' | 'timeline' | 'subplots' | 'references' | 'oeuvre';
const routes: { id: Route; label: string; number: string }[] = [
  { id: 'overview', label: 'Overview', number: '01' },
  { id: 'plot', label: 'Plot', number: '02' },
  { id: 'atlas', label: 'Atlas', number: '03' },
  { id: 'characters', label: 'Characters', number: '04' },
  { id: 'timeline', label: 'Timeline', number: '05' },
  { id: 'subplots', label: 'Subplots', number: '06' },
  { id: 'references', label: 'References', number: '07' },
  { id: 'oeuvre', label: 'Oeuvre', number: '08' },
];

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Application root not found');

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
const normalized = (value: string): string => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const matches = (value: unknown, query: string): boolean => normalized(String(value)).includes(normalized(query.trim()));
let query = '';
let category = 'All';
let pendingTarget = '';
let quoteTimer: number | undefined;
let strandFilter: StrandId | 'all' = 'all';
let selectedLocation = 'london';
let selectedRoute: StrandId | null = null;
let mapZoom = 1;

const arc = `<svg class="arc-mark" viewBox="0 0 118 26" fill="none" aria-hidden="true"><path d="M1 24C31 24 37 2 59 2s28 22 58 22M59 0v7M2 19v7m114-7v7" stroke="currentColor"/><circle cx="59" cy="2" r="2" fill="currentColor"/></svg>`;
const arrow = `<span aria-hidden="true">↗</span>`;
const sprocket = `<span class="sprocket" aria-hidden="true">▪ ▪ ▪ ▪ ▪ ▪ ▪</span>`;

function currentRoute(): Route {
  const hash = location.hash.slice(1);
  return routes.some(route => route.id === hash) ? hash as Route : 'overview';
}

function shell(): void {
  app!.innerHTML = `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="header-top wrap">
        <a class="brand" href="#overview" aria-label="Gravity's Rainbow, overview">
          <span class="brand-symbol">G<span>✳</span>R</span>
          <span class="brand-name">THE GRAVITY’S RAINBOW<br><b>READER’S COMPANION</b></span>
        </a>
        <div class="header-center">AN INDEPENDENT FIELD GUIDE <span> / </span> EST. 1973</div>
        <div class="header-right"><span class="status-dot"></span> FIELD GUIDE NO. 001</div>
      </div>
      <div class="nav-border"><div class="nav-row wrap">
        <nav class="navigation" aria-label="Main navigation">
          ${routes.map(route => `<a href="#${route.id}" data-route="${route.id}">${route.label}</a>`).join('')}
        </nav>
        <div class="search-wrap"><label class="sr-only" for="site-search">Search the guide</label><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input id="site-search" type="search" placeholder="Search the archive" autocomplete="off"><kbd>/</kbd></div>
      </div></div>
    </header>
    <main id="main" class="wrap" tabindex="-1"></main>
    <footer class="site-footer"><div class="wrap footer-inner"><div><span class="footer-brand">G<span>✳</span>R</span><p>An independent companion to a novel that refuses to sit still.</p></div><div class="footer-meta">COMPILED FOR CURIOUS READERS<br>NO. 001 &nbsp; / &nbsp; THOMAS PYNCHON<br><span>AI build time: approximately 10 minutes.</span></div><a href="#overview">RETURN TO TOP ↑</a></div></footer>`;
  const input = document.querySelector<HTMLInputElement>('#site-search')!;
  input.addEventListener('input', () => {
    query = input.value;
    render();
  });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
      event.preventDefault();
      input.focus();
    }
    if (event.key === 'Escape' && document.activeElement === input) {
      input.value = '';
      query = '';
      input.blur();
      render();
    }
  });
}

function illustration(): string {
  return `<div class="illustration" aria-label="Technical illustration of a rocket and its parabolic trajectory">
    <div class="art-top"><span>FIG. 01 &nbsp; / &nbsp; THE ROCKET</span><span>TRAJECTORY STUDY</span></div>
    <svg viewBox="0 0 560 440" role="img" aria-label="A rocket above an arcing trajectory grid">
      <defs><pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="currentColor" stroke-width=".45" opacity=".23"/></pattern></defs>
      <rect x="30" y="16" width="500" height="390" fill="url(#grid)"/>
      <path d="M40 378C110 377 138 89 280 89s170 288 240 289" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 5" opacity=".8"/>
      <path d="M40 378C110 377 138 89 280 89s170 288 240 289" transform="translate(0 10)" fill="none" stroke="#b22222" stroke-width="1.5"/>
      <path d="M40 378H520M280 40v359" stroke="currentColor" stroke-width=".7" opacity=".45"/>
      <path d="M34 378h12m-6-6v12M514 378h12m-6-6v12M274 89h12m-6-6v12" stroke="#b22222" stroke-width="1.3"/>
      <g transform="translate(280 214) rotate(34)" stroke="currentColor" stroke-linejoin="round">
        <path d="M0-151C-17-130-21-99-21-69v128l-17 42v25l24-17h28l24 17v-25L21 59V-69C21-99 17-130 0-151Z" fill="var(--paper)" stroke-width="1.4"/>
        <path d="M-21-68h42M-21 59h42M-14 109V61M14 109V61M0-151v260M-21 14h42" fill="none" stroke-width=".7"/>
        <path d="M-21-68h21v82h-21zM0 14h21v45H0zM-14 61H0v48h-14z" fill="currentColor" opacity=".88" stroke="none"/>
        <path d="M-21-68H0v82h-21M0 14h21v45H0M-14 61H0v48h-14" fill="none" stroke-width=".7"/>
        <circle cy="-88" r="5" fill="var(--paper)" stroke-width=".8"/>
      </g>
      <g fill="currentColor" font-family="monospace" font-size="8" letter-spacing="1"><text x="34" y="397">LAUNCH</text><text x="466" y="397">IMPACT</text><text x="290" y="78">APOGEE</text><text x="39" y="35">52° 31′ N</text><text x="456" y="35">00 000</text></g>
      <g stroke="currentColor" stroke-width=".6" opacity=".55"><path d="M56 52h57M56 48v8M113 48v8M447 327h45M447 323v8M492 323v8"/></g>
    </svg>
    <div class="art-bottom"><span>A4 / V-2 &nbsp; · &nbsp; NOT TO SCALE</span><span>PLATE 001</span></div>
    <div class="art-stamp">ARCHIVE<br><strong>00000</strong><br>CLASSIFIED</div>
  </div>`;
}

function overview(): string {
  return `<section class="hero">
    <div class="hero-copy"><div class="eyebrow"><span class="red-square"></span> AN UNOFFICIAL READER’S GUIDE <span class="eyebrow-line"></span> VOL. 01 / 1973</div>
      <h1>Gravity’s<br><em>Rainbow</em><span class="title-period">.</span></h1>
      <div class="byline"><span>THOMAS PYNCHON</span><span class="byline-line"></span><span>A NOVEL</span></div>
      <p class="hero-intro">A field guide to the strange, sprawling world of Pynchon’s wartime masterpiece.</p>
      <p class="hero-description">Follow the rocket’s arc through the wreckage of history: a companion for navigating the people, places, plots, and paranoias of <em>Gravity’s Rainbow</em>.</p>
      <div class="hero-actions"><a class="button button-dark" href="#plot">ENTER THE DOSSIER <span>↗</span></a><a class="text-link" href="#overview-intro">BEGIN WITH THE BASICS <span>↓</span></a></div>
    </div>${illustration()}</section>
    <div class="hero-strip"><span>AN ENCYCLOPEDIC NOVEL IN FOUR PARTS</span><span>WAR &nbsp; / &nbsp; PARANOIA &nbsp; / &nbsp; THE ROCKET</span><span>READING TIME: A WHILE</span></div>
    <section class="intro-section" id="overview-intro" data-search-entry="The briefing"><div class="section-label"><span>01 / ORIENTATION</span>${arc}<span>A NOTE TO THE READER</span></div>
      <div class="intro-grid"><div><div class="kicker">THE BRIEFING</div><h2>A world in the<br><em>shadow of the rocket.</em></h2></div>
      <div class="intro-body"><p class="lead">It begins in wartime London, with a scream across the sky. It ends in a Los Angeles movie theater, with a rocket suspended above its audience.</p>
      <p>Published in 1973, <em>Gravity’s Rainbow</em> follows the uneasy passage from the V-2 Blitz to the unruly “Zone” of occupied Germany—and onward into the postwar world. It shared the 1974 National Book Award; the Pulitzer fiction jury recommended it, but the advisory board declined to award a fiction prize that year.</p>
      <p>Pynchon’s encyclopedic novel moves from lyric tragedy to slapstick songs, from scientific argument to second-person address. Its square section breaks invite a cinematic reading, like film sprocket holes, though their origin as a design choice is more complicated.</p>
      <a class="underlined-link" href="#plot">EXPLORE THE FOUR PARTS <span>→</span></a></div></div>
    </section>
    <section class="quotes-section" aria-labelledby="quotes-heading" aria-roledescription="carousel">
      <div class="section-label"><span>FROM THE NOVEL</span>${arc}<span>SELECTED PASSAGES</span></div>
      <div class="quotes-layout"><div><div class="kicker">WORDS FROM THE ARCHIVE</div><h2 id="quotes-heading">Notable <em>quotes.</em></h2></div>
        <div class="quote-carousel">
          <div class="quote-slides" aria-live="off">${quotes.map((quote, index) => `<figure class="quote-slide" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${quotes.length}" ${index ? 'hidden' : ''}><blockquote>“${escapeHtml(quote)}”</blockquote><figcaption>THOMAS PYNCHON <span>/</span> <cite>GRAVITY’S RAINBOW</cite></figcaption></figure>`).join('')}</div>
          <div class="quote-controls"><div class="quote-counter" aria-hidden="true"><span data-quote-current>01</span> <span>/</span> ${String(quotes.length).padStart(2, '0')}</div><div class="quote-buttons"><button type="button" data-quote-prev aria-label="Previous quote">←</button><button type="button" data-quote-next aria-label="Next quote">→</button><button type="button" class="quote-play" data-quote-play>PAUSE</button></div></div>
        </div>
      </div>
    </section>
    <section class="contents-section"><div class="section-heading"><div><div class="kicker">THE ARCHIVE / CONTENTS</div><h2>Find your way <em>through.</em></h2></div><p>A book this vast asks for more than a map.<br>Choose a point of entry.</p></div>
      <div class="contents-grid">
      ${[
        ['02', 'plot', 'The four parts', 'A route through the novel’s shifting terrain.', '21 / 8 / 32 / 12'],
        ['03', 'atlas', 'The atlas', 'Trace the rocket and its wanderers across Europe and beyond.', '12 LOCATIONS'],
        ['04', 'characters', 'The cast of characters', 'Meet the wanderers, watchers, and unlikely heroes.', '21 PERSONNEL FILES'],
        ['05', 'timeline', 'A chronology', 'History and fiction, plotted along the same arc.', '1904 → 1970s'],
        ['06', 'subplots', 'Stories within stories', 'The strange, luminous detours along the way.', '06 CASE FILES'],
        ['07', 'references', 'The reference index', 'Rockets, chemistry, cinema, and everything between.', '13 FIELD NOTES'],
        ['08', 'oeuvre', 'The wider orbit', 'This novel in the constellation of Pynchon’s work.', `${String(oeuvre.length).padStart(2, '0')} NOVELS`],
      ].map(([n, href, title, text, meta]) => `<a class="content-card" href="#${href}"><div class="card-top"><span>FILE ${n}</span>${arrow}</div><h3>${title}</h3><p>${text}</p><div class="card-meta">${meta}</div></a>`).join('')}</div>
    </section>
    <section class="themes-section"><div class="section-label"><span>02 / FIELD NOTES</span>${arc}<span>RECURRING SIGNALS</span></div><div class="themes-grid"><div><div class="kicker">WHAT TO LOOK FOR</div><h2>Everything is<br><em>connected. Maybe.</em></h2></div><div><p class="lead">The novel asks whether the patterns we find are evidence of design—or a way to make chance bearable.</p><div class="theme-list"><div><span>01</span><p><strong>Fate & chance</strong> Probability contests the promise of perfect control.</p></div><div><span>02</span><p><strong>The passed-over</strong> The Elect and the Preterite divide a world of power and exclusion.</p></div><div><span>03</span><p><strong>Machines & power</strong> Conditioning, cartels, and the rocket carry war into peacetime.</p></div></div></div></div></section>`;
}

const pageHead = (number: string, label: string, title: string, italic: string, description: string) => `<section class="page-head"><div class="eyebrow"><span class="red-square"></span> THE READER’S COMPANION <span class="eyebrow-line"></span> FILE ${number}</div><div class="page-head-grid"><div><div class="kicker">${label}</div><h1>${title}<br><em>${italic}</em><span class="title-period">.</span></h1></div><div><p>${description}</p><span class="spoiler">◆ &nbsp; SPOILERS THROUGHOUT</span></div></div></section>`;

function plot(): string {
  return `${pageHead('02', 'A STRUCTURAL BREAKDOWN', 'The four', 'parts', 'A guide to the book’s four movements, from the London Blitz to the last suspended instant. The novel’s 73 episodes are unnumbered; the notes below group key events by part rather than claiming exact episode boundaries.')}
    <div class="section-label"><span>THE FLIGHT PATH</span>${arc}<span>21 / 8 / 32 / 12 EPISODES</span></div>
    <div class="part-list">${parts.map(part => `<article class="part" data-search-entry="${escapeHtml(part.title)}"><div class="part-heading"><div class="part-number">${part.number}</div><div><div class="kicker">${part.period}</div><h2>${part.title}</h2><p>${part.description}</p></div><div class="part-count">${({ '01': '21', '02': '08', '03': '32', '04': '12' } as Record<string, string>)[part.number]}<span> EPISODES</span></div></div><div class="episode-list">${part.episodes.map((episode, index) => `<details class="episode" data-search-entry="${escapeHtml(episode.title)}"><summary><span class="episode-num">NOTE ${String(index + 1).padStart(2, '0')}</span><span>${episode.title}</span><span class="episode-place">${episode.place}</span><span class="plus">+</span></summary><div class="episode-body"><div class="kicker">${episode.date} &nbsp; / &nbsp; ${episode.place}</div><p>${episode.summary}</p></div></details>`).join('')}</div>${sprocket}</article>`).join('')}</div>`;
}

const mapWidth = 900;
const mercatorScale = mapWidth / (2 * Math.PI);
const mercatorY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * Math.PI / 360));
const mapTop = mercatorY(80);
const mapHeight = Math.ceil(mercatorScale * (mapTop - mercatorY(-60)));
let mapCenter: [number, number] = [mapWidth / 2, mapHeight / 2];

function projectCoordinates(lon: number, lat: number): [number, number] {
  return [(lon + 180) * mapWidth / 360, (mapTop - mercatorY(lat)) * mercatorScale];
}

function project(location: Location): [number, number] {
  return projectCoordinates(location.lon, location.lat);
}

function mapViewBox(): string {
  const viewWidth = mapWidth / mapZoom;
  const viewHeight = mapHeight / mapZoom;
  const x = Math.max(0, Math.min(mapWidth - viewWidth, mapCenter[0] - viewWidth / 2));
  const y = Math.max(0, Math.min(mapHeight - viewHeight, mapCenter[1] - viewHeight / 2));
  return `${x.toFixed(1)} ${y.toFixed(1)} ${viewWidth.toFixed(1)} ${viewHeight.toFixed(1)}`;
}

function setMapZoom(nextZoom: number, center?: [number, number]): void {
  mapZoom = Math.max(1, Math.min(4, nextZoom));
  if (mapZoom === 1) mapCenter = [mapWidth / 2, mapHeight / 2];
  else if (center) mapCenter = center;
}

const landPaths = coastlines.map(polygon => `<path d="${polygon.map(ring => ring.map(([lon, lat], index) => {
  const [x, y] = projectCoordinates(lon, lat);
  return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(' ') + 'Z').join(' ')}"/>`).join('');

function mapSvg(): string {
  const activeStrands = strandFilter === 'all' ? strands : strands.filter(strand => strand.id === strandFilter);
  const activeIds = strandFilter === 'all'
    ? new Set(locations.map(location => location.id))
    : new Set(activeStrands.flatMap(strand => strand.stops));
  const europeIds = new Set(['london', 'kent', 'white-visitation', 'riviera', 'harz', 'peenemunde', 'mittelwerk', 'potsdam', 'baltic', 'lueneburg']);
  const europeIndex = locations
    .filter(location => europeIds.has(location.id) && activeIds.has(location.id))
    .map((location, index) => ({ location, number: index + 1 }));
  const [viewX, viewY, viewWidth, viewHeight] = mapViewBox().split(' ').map(Number);
  const keyWidth = Math.min(230, Math.max(150, viewWidth - 20));
  const keyHeight = 155;
  const keyX = Math.max(viewX + 8, Math.min(viewX + viewWidth - keyWidth - 8, viewX + viewWidth - keyWidth - 8));
  const keyY = Math.max(viewY + 8, viewY + viewHeight - keyHeight - 8);
  const keyRows = europeIndex.map((entry, index) => {
    const column = index < 5 ? 0 : 1;
    const row = index % 5;
    const anchorX = keyX + 12 + column * (keyWidth - 24) / 2;
    const anchorY = keyY + 38 + row * 21;
    const [x, y] = project(entry.location);
    const rowLabelX = keyX + 18 + column * (keyWidth - 24) / 2;
    const rowLabelY = keyY + 42 + row * 21;
    return {
      ...entry,
      anchorX,
      anchorY,
      rowLabelX,
      rowLabelY,
    };
  });
  const longitudeLines = [-120, -60, 0, 60, 120].map(lon => {
    const [x] = projectCoordinates(lon, 0);
    return `<line x1="${x}" y1="0" x2="${x}" y2="${mapHeight}"/>`;
  }).join('');
  const latitudeLines = [-60, -30, 0, 30, 60].map(lat => {
    const [, y] = projectCoordinates(0, lat);
    return `<line x1="0" y1="${y}" x2="${mapWidth}" y2="${y}"/>`;
  }).join('');
  const routes = activeStrands.map(strand => {
    const points = strand.stops.map(id => project(locations.find(location => location.id === id)!).join(',')).join(' ');
    return `<polyline class="route-hit" points="${points}" data-route="${strand.id}" tabindex="0" role="button" aria-label="Open ${strand.name} route dossier"/><polyline class="route-line ${selectedRoute === strand.id ? 'selected' : ''}" points="${points}" stroke="${strand.color}" pointer-events="none"/>`;
  }).join('');
  const pins = locations.filter(location => activeIds.has(location.id)).map(location => {
    const [x, y] = project(location);
    const europeEntry = keyRows.find(entry => entry.location.id === location.id);
    if (europeEntry) {
      return `<g class="map-pin europe-pin ${selectedLocation === location.id && !selectedRoute ? 'selected' : ''}" transform="translate(${x} ${y})" data-location="${location.id}" role="button" tabindex="0" aria-label="Open ${location.name} dossier"><circle class="pin-halo" r="11"/><circle class="pin-dot" r="8"/><text class="pin-number" x="0" y="3">${europeEntry.number}</text></g>`;
    }
    return `<g class="map-pin ${selectedLocation === location.id && !selectedRoute ? 'selected' : ''}" transform="translate(${x} ${y})" data-location="${location.id}" role="button" tabindex="0" aria-label="Open ${location.name} dossier"><circle class="pin-halo" r="10"/><circle class="pin-dot" r="4"/><text x="8" y="-8">${location.name.toUpperCase()}</text></g>`;
  }).join('');
  const keyLeaders = keyRows.map(entry => {
    const [x, y] = project(entry.location);
    return `<polyline class="europe-key-leader" points="${x.toFixed(1)},${y.toFixed(1)} ${entry.anchorX.toFixed(1)},${entry.anchorY.toFixed(1)}"/>`;
  }).join('');
  const keyEntries = keyRows.map(entry =>
    `<g class="europe-key-row" data-location="${entry.location.id}" role="button" tabindex="0" aria-label="Open ${entry.location.name} dossier"><text x="${entry.rowLabelX}" y="${entry.rowLabelY}"><tspan class="europe-key-number">${String(entry.number).padStart(2, '0')}</tspan> ${entry.location.name.toUpperCase()}</text></g>`
  ).join('');
  const europeKey = europeIndex.length ? `<g class="europe-key" transform="translate(${keyX} ${keyY})"><rect width="${keyWidth}" height="${keyHeight}" rx="2"/><text class="europe-key-title" x="12" y="20">EUROPEAN LOCATIONS</text><text class="europe-key-subtitle" x="12" y="32">NUMBERED KEY</text></g><g class="europe-key-leaders">${keyLeaders}</g><g>${keyEntries}</g>` : '';
  return `<svg class="world-map" viewBox="${mapViewBox()}" role="group" aria-label="Mercator world map of the novel’s routes. Select a route or location for its dossier.">
    <rect width="${mapWidth}" height="${mapHeight}" class="map-water"/><g class="graticule">${longitudeLines}${latitudeLines}</g>
    <g class="land" fill-rule="evenodd">${landPaths}</g>
    <g class="map-labels"><text x="55" y="350">PACIFIC OCEAN</text><text x="320" y="370">ATLANTIC OCEAN</text><text x="620" y="420">INDIAN OCEAN</text><text x="16" y="${mapHeight - 12}">PLATE I. / MERCATOR PROJECTION</text><text x="763" y="${mapHeight - 12}">80°N — 60°S</text></g>
    <g>${routes}</g><g>${pins}</g>${europeKey}</svg>`;
}

function dossier(): string {
  if (selectedRoute) {
    const strand = strands.find(entry => entry.id === selectedRoute)!;
    const stops = strand.stops.map(id => locations.find(location => location.id === id)!);
    return `<span class="dossier-kicker">ROUTE DOSSIER / ${strand.shortName.toUpperCase()}</span><h3>${strand.name}</h3><p>${strand.description}</p><dl><div><dt>ITINERARY</dt><dd>${stops.map(location => location.name).join(' → ')}</dd></div><div><dt>READING THE MAP</dt><dd>These lines connect thematic locations; they are not exact travel itineraries. Select a pin for a place dossier.</dd></div></dl><details class="route-context"><summary>Part, history &amp; people at each stop <span class="plus">+</span></summary>${stops.map(location => `<div class="route-stop"><strong>${location.name}</strong><p><b>In the novel:</b> ${location.parts}<br><b>Context:</b> ${location.event}<br><b>Key figures:</b> ${location.characters}</p></div>`).join('')}</details>`;
  }
  const location = locations.find(entry => entry.id === selectedLocation)!;
  return `<span class="dossier-kicker">PLACE DOSSIER / ${location.region.toUpperCase()}</span><h3>${location.name}</h3><p>${location.description}</p><dl><div><dt>IN THE NOVEL</dt><dd>${location.parts}</dd></div><div><dt>HISTORICAL CONTEXT</dt><dd>${location.event}</dd></div><div><dt>KEY FIGURES</dt><dd>${location.characters}</dd></div><div><dt>COORDINATES</dt><dd>${Math.abs(location.lat).toFixed(2)}° ${location.lat >= 0 ? 'N' : 'S'} / ${Math.abs(location.lon).toFixed(2)}° ${location.lon >= 0 ? 'E' : 'W'}${location.coordinateNote ? ` <span class="coordinate-note">(${location.coordinateNote})</span>` : ''}</dd></div></dl>`;
}

function atlas(): string {
  return `${pageHead('03', 'THE GEOGRAPHY', 'An atlas of', 'the rocket', 'Trace the novel’s routes through wartime Europe, occupied Germany, the wider world, and the postwar present.')}
    <div class="section-label"><span>THE FLIGHT MAP</span>${arc}<span>${locations.length} LOCATIONS / ${strands.length} ROUTES</span></div>
    <div class="atlas-toolbar"><div><span class="filter-label">FILTER THE EXPEDITION</span><div class="strand-filters"><button type="button" class="filter-button ${strandFilter === 'all' ? 'active' : ''}" data-strand="all" aria-pressed="${strandFilter === 'all'}">All routes</button>${strands.map(strand => `<button type="button" class="filter-button ${strandFilter === strand.id ? 'active' : ''}" data-strand="${strand.id}" aria-pressed="${strandFilter === strand.id}"><span style="--strand-color:${strand.color}"></span>${strand.shortName}</button>`).join('')}</div></div><div class="map-count">${locations.length} LOCATIONS <span>/</span> ${strands.length} ROUTES</div></div>
    <div class="map-frame"><div class="map-header"><span>THE KNOWN WORLD &amp; THE ZONE</span><div class="map-zoom-controls" aria-label="Map zoom controls"><button type="button" data-map-zoom="out" aria-label="Zoom out" ${mapZoom <= 1 ? 'disabled' : ''}>−</button><output aria-live="polite">${Math.round(mapZoom * 100)}%</output><button type="button" data-map-zoom="in" aria-label="Zoom in" ${mapZoom >= 4 ? 'disabled' : ''}>+</button><button type="button" class="map-reset" data-map-zoom="reset">RESET</button></div></div>${mapSvg()}<div class="map-caption"><span>SELECT A PIN OR ROUTE TO EXPLORE</span><span>✳ &nbsp; AN ATLAS OF APPROXIMATIONS</span></div></div>
    <div class="atlas-bottom"><div class="atlas-intro"><span class="kicker">FIELD NOTES / 01</span><h2>A world in <em>the rocket’s shadow.</em></h2><p>London, the Riviera, the German Zone, and Los Angeles are joined less by an exact itinerary than by pursuit, war, and the systems that make trajectories legible.</p><p>The map uses a Mercator projection, cropped at 80°N and 60°S. Coastlines are from <a class="source-link" href="https://www.naturalearthdata.com/">Natural Earth</a>.</p></div><aside class="dossier" aria-live="polite">${dossier()}</aside></div>`;
}

function filters(values: string[], label: string): string {
  return `<div class="filter-bar"><span class="filter-label">${label} /</span><div class="filter-options">${['All', ...values].map(value => `<button type="button" class="filter ${category === value ? 'active' : ''}" data-filter="${escapeHtml(value)}" aria-pressed="${category === value}">${escapeHtml(value)}</button>`).join('')}</div></div>`;
}

function entryCards(entries: Entry[], type: 'character' | 'reference' | 'subplot' | 'book'): string {
  if (!entries.length) return `<div class="empty-state">No entries match this filter. Try another category.</div>`;
  return `<div class="entry-grid ${type}-grid">${entries.map((entry, index) => `<article class="entry-card" data-search-entry="${escapeHtml(entry.title)}"><div class="entry-top"><span>${escapeHtml(entry.category)}</span><span>${String(index + 1).padStart(2, '0')} / ${String(entries.length).padStart(2, '0')}</span></div><h2>${escapeHtml(entry.title)}</h2><p class="entry-description">${escapeHtml(entry.description)}</p><p>${escapeHtml(entry.detail)}</p>${entry.related ? `<div class="entry-related"><span>CONNECTIONS</span>${escapeHtml(entry.related)}</div>` : ''}</article>`).join('')}</div>`;
}

function charactersPage(): string {
  const categories = [...new Set(characters.map(entry => entry.category))];
  return `${pageHead('03', 'PERSONNEL FILES', 'A cast of', 'characters', 'Spies, scientists, soldiers, lovers, and a lightbulb. Follow the people caught in the systems of the novel—and the connections between them.')}
    ${filters(categories, 'AFFILIATION')}${entryCards(characters.filter(entry => category === 'All' || entry.category === category), 'character')}`;
}

function timelinePage(): string {
  const eras = [...new Set(timeline.map(event => event.era))];
  const events = timeline.filter(event => category === 'All' || event.era === category);
  return `${pageHead('04', 'A CHRONOLOGY', 'History in', 'an arc', 'The novel’s time is anything but linear. These historical anchors and fictional events trace one possible path through its overlapping pasts and futures.')}
    ${filters(eras, 'PERIOD')}<div class="timeline-key"><span><i></i> HISTORICAL EVENT</span><span><i></i> IN THE NOVEL</span></div><div class="timeline">${events.map(event => `<article class="timeline-event ${event.kind === 'Novel' ? 'timeline-novel' : ''}" data-search-entry="${escapeHtml(event.title)}"><div class="timeline-date">${escapeHtml(event.date)}</div><div class="timeline-node"></div><div class="timeline-content"><div class="kicker">${escapeHtml(event.kind)} / ${escapeHtml(event.era)}</div><h2>${escapeHtml(event.title)}</h2><p>${escapeHtml(event.description)}</p></div></article>`).join('')}</div>`;
}

function subplotsPage(): string {
  return `${pageHead('05', 'STORIES WITHIN STORIES', 'The beautiful', 'detours', 'The novel continually leaves its central pursuit for other lives and other histories. These set-pieces are not digressions so much as alternate routes through its central questions.')}
    <div class="section-label"><span>SELECTED CASE FILES</span>${arc}<span>06 ENTRIES</span></div>${entryCards(subplots, 'subplot')}`;
}

function referencesPage(): string {
  const categories = [...new Set(references.map(entry => entry.category))];
  return `${pageHead('06', 'A FIELD GLOSSARY', 'A world of', 'references', 'A working vocabulary for the book’s scientific, historical, and cultural allusions. Real history and fictional inventions are identified separately.')}
    ${filters(categories, 'DOMAIN')}${entryCards(references.filter(entry => category === 'All' || entry.category === category), 'reference')}`;
}

function oeuvrePage(): string {
  return `${pageHead('07', 'THE WIDER ORBIT', 'A novelist’s', 'constellation', 'Gravity’s Rainbow is a central gravitational mass in Pynchon’s career: a culmination of early concerns and a point of reference for the historical and domestic fiction that follows.')}
    <div class="essay"><div class="kicker">A CRITICAL NOTE / 1973 & BEYOND</div><div><p class="lead">The rocket’s arc is also an arc through Pynchon’s fiction: from the disordered signs of the early novels to the long histories and intimate communities of the later work.</p><p><em>V.</em> and <em>The Crying of Lot 49</em> turn pursuit, entropy, and paranoia into narrative engines. <em>Gravity’s Rainbow</em> expands those concerns across a global war, dissolving its protagonist into a multitude of intersecting systems and voices.</p><p>Read alongside <em>Mason & Dixon</em> and <em>Against the Day</em>, it forms a loose historical triptych: eighteenth-century surveying and turn-of-the-century empire give way to the technological order of the mid-twentieth century. Later novels such as <em>Vineland</em>, <em>Inherent Vice</em>, and <em>Bleeding Edge</em> retain the suspicion of systems while often finding warmer, more domestic forms of endurance. <em>Shadow Ticket</em> returns to detective fiction and the rise of fascism in the interwar years.</p></div></div><div class="section-label"><span>COMPARATIVE MATRIX</span>${arc}<span>${String(oeuvre.length).padStart(2, '0')} NOVELS</span></div><div class="matrix-wrap"><table class="matrix"><thead><tr><th scope="col">WORK / PERIOD</th><th scope="col">CENTRAL CONCERN</th><th scope="col">IN RELATION TO THE ROCKET</th></tr></thead><tbody>${oeuvre.map(entry => `<tr data-search-entry="${escapeHtml(entry.title)}"><th scope="row"><em>${escapeHtml(entry.title)}</em><span>${escapeHtml(entry.category)}</span></th><td>${escapeHtml(entry.description)}</td><td>${escapeHtml(entry.detail)}</td></tr>`).join('')}</tbody></table></div>`;
}

function searchResults(): string {
  const groups: { title: string; route: Route; entries: { title: string; description: string; text: string }[] }[] = [
    { title: 'The four parts', route: 'plot', entries: parts.flatMap(part => [{ title: part.title, description: part.description, text: `${part.title} ${part.period} ${part.description}` }, ...part.episodes.map(e => ({ title: e.title, description: e.summary, text: `${e.title} ${e.place} ${e.date} ${e.summary}` }))]) },
    { title: 'Atlas', route: 'atlas', entries: locations.map(location => ({ title: location.name, description: location.description, text: `${location.name} ${location.region} ${location.parts} ${location.event} ${location.characters} ${location.description}` })) },
    ...([{ title: 'Characters', route: 'characters', data: characters }, { title: 'Subplots', route: 'subplots', data: subplots }, { title: 'References', route: 'references', data: references }, { title: 'Oeuvre', route: 'oeuvre', data: oeuvre }] as const).map(group => ({ title: group.title, route: group.route, entries: group.data.map(e => ({ title: e.title, description: e.description, text: `${e.title} ${e.category} ${e.description} ${e.detail} ${e.related ?? ''}` })) })),
    { title: 'Timeline', route: 'timeline', entries: timeline.map(e => ({ title: e.title, description: e.description, text: `${e.title} ${e.date} ${e.era} ${e.kind} ${e.description}` })) },
    { title: 'Overview', route: 'overview', entries: [{ title: 'The briefing', description: 'Publication, the novel’s form, and its central themes.', text: '1973 National Book Award Pulitzer controversy London Zone Los Angeles film sprockets determinism chance preterite elect paranoia conditioning cartel' }] },
  ];
  const results = groups.map(group => ({ ...group, entries: group.entries.filter(entry => matches(entry.text, query)) })).filter(group => group.entries.length);
  const count = results.reduce((sum, group) => sum + group.entries.length, 0);
  return `<section class="search-results"><div class="kicker" role="status">ARCHIVE SEARCH / ${count} ${count === 1 ? 'RESULT' : 'RESULTS'}</div><h1>Searching for <em>“${escapeHtml(query.trim())}”</em></h1><p>Select a result to open its entry. Clear the search to return to the guide.</p>${results.length ? results.map(group => `<section class="search-group"><div class="section-label"><span>${group.title.toUpperCase()}</span><a href="#${group.route}" data-search-link>VIEW SECTION →</a></div>${group.entries.map(entry => `<a class="search-result" href="#${group.route}" data-search-link data-target="${escapeHtml(entry.title)}"><span><strong>${escapeHtml(entry.title)}</strong><small>${escapeHtml(entry.description)}</small></span><span>↗</span></a>`).join('')}</section>`).join('') : '<div class="empty-state">No matching entries found. Try a name, place, or idea.</div>'}</section>`;
}

function render(): void {
  window.clearInterval(quoteTimer);
  quoteTimer = undefined;
  const route = currentRoute();
  document.querySelectorAll<HTMLAnchorElement>('[data-route]').forEach(link => {
    if (link.dataset.route === route && !query.trim()) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const main = document.querySelector<HTMLElement>('#main')!;
  const pages: Record<Route, () => string> = { overview, plot, atlas, characters: charactersPage, timeline: timelinePage, subplots: subplotsPage, references: referencesPage, oeuvre: oeuvrePage };
  main.innerHTML = query.trim() ? searchResults() : pages[route]();
  const carousel = main.querySelector<HTMLElement>('.quote-carousel');
  if (carousel) setupQuotes(carousel);
  main.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter ?? 'All';
    render();
    [...main.querySelectorAll<HTMLButtonElement>('[data-filter]')].find(filter => filter.dataset.filter === category)?.focus();
  }));
  main.querySelectorAll<HTMLButtonElement>('[data-strand]').forEach(button => button.addEventListener('click', () => {
    strandFilter = (button.dataset.strand === 'all' ? 'all' : button.dataset.strand as StrandId);
    selectedRoute = null;
    render();
  }));
  main.querySelectorAll<HTMLButtonElement>('[data-map-zoom]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.mapZoom;
    if (action === 'in') setMapZoom(mapZoom * 1.5);
    else if (action === 'out') setMapZoom(mapZoom / 1.5);
    else setMapZoom(1);
    render();
  }));
  const worldMap = main.querySelector<SVGSVGElement>('.world-map');
  worldMap?.addEventListener('wheel', event => {
    event.preventDefault();
    const rect = worldMap.getBoundingClientRect();
    const [viewX, viewY, viewWidth, viewHeight] = mapViewBox().split(' ').map(Number);
    const cursorX = viewX + ((event.clientX - rect.left) / rect.width) * viewWidth;
    const cursorY = viewY + ((event.clientY - rect.top) / rect.height) * viewHeight;
    setMapZoom(mapZoom * (event.deltaY < 0 ? 1.25 : 0.8), [cursorX, cursorY]);
    render();
  }, { passive: false });
  main.querySelectorAll<SVGGElement>('[data-location]').forEach(pin => pin.addEventListener('click', () => {
    selectedLocation = pin.dataset.location ?? selectedLocation;
    selectedRoute = null;
    const place = locations.find(location => location.id === selectedLocation);
    if (place) setMapZoom(Math.max(2.25, mapZoom), project(place));
    render();
  }));
  main.querySelectorAll<SVGPolylineElement>('[data-route]').forEach(route => route.addEventListener('click', () => {
    selectedRoute = route.dataset.route as StrandId;
    strandFilter = selectedRoute;
    const strand = strands.find(entry => entry.id === selectedRoute);
    if (strand) {
      const points = strand.stops.map(id => project(locations.find(location => location.id === id)!));
      const center = points.reduce<[number, number]>((sum, point) => [sum[0] + point[0], sum[1] + point[1]], [0, 0]);
      setMapZoom(1.5, [center[0] / points.length, center[1] / points.length]);
    }
    render();
  }));
  main.querySelectorAll<SVGElement>('[data-location], [data-route]').forEach(control => control.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      control.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  }));
  main.querySelectorAll<HTMLAnchorElement>('[data-search-link]').forEach(link => link.addEventListener('click', () => {
    query = '';
    document.querySelector<HTMLInputElement>('#site-search')!.value = '';
    category = 'All';
    pendingTarget = link.dataset.target ?? '';
    const place = locations.find(entry => entry.name === pendingTarget);
    if (place && link.hash === '#atlas') {
      selectedLocation = place.id;
      selectedRoute = null;
      strandFilter = 'all';
      setMapZoom(2.25, project(place));
    }
    if (link.hash === location.hash) {
      render();
      revealTarget();
    }
  }));
}

function setupQuotes(carousel: HTMLElement): void {
  const slides = [...carousel.querySelectorAll<HTMLElement>('.quote-slide')];
  const slideContainer = carousel.querySelector<HTMLElement>('.quote-slides')!;
  const counter = carousel.querySelector<HTMLElement>('[data-quote-current]')!;
  const play = carousel.querySelector<HTMLButtonElement>('[data-quote-play]')!;
  let current = 0;

  const stop = (): void => {
    window.clearInterval(quoteTimer);
    quoteTimer = undefined;
    play.textContent = 'PLAY';
    play.setAttribute('aria-label', 'Play quote slideshow');
  };
  const show = (index: number, announce: boolean): void => {
    current = (index + slides.length) % slides.length;
    slideContainer.setAttribute('aria-live', announce ? 'polite' : 'off');
    slides.forEach((slide, slideIndex) => { slide.hidden = slideIndex !== current; });
    counter.textContent = String(current + 1).padStart(2, '0');
  };
  const start = (): void => {
    window.clearInterval(quoteTimer);
    quoteTimer = window.setInterval(() => {
      if (!document.hidden) show(current + 1, false);
    }, 8000);
    play.textContent = 'PAUSE';
    play.setAttribute('aria-label', 'Pause quote slideshow');
  };

  carousel.querySelector<HTMLButtonElement>('[data-quote-prev]')!.addEventListener('click', () => { stop(); show(current - 1, true); });
  carousel.querySelector<HTMLButtonElement>('[data-quote-next]')!.addEventListener('click', () => { stop(); show(current + 1, true); });
  play.addEventListener('click', () => { if (quoteTimer === undefined) start(); else stop(); });
  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('focusin', stop);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) stop();
  else start();
}

function revealTarget(): void {
  if (!pendingTarget) return;
  const target = [...document.querySelectorAll<HTMLElement>('[data-search-entry]')].find(element => element.dataset.searchEntry === pendingTarget);
  pendingTarget = '';
  if (target instanceof HTMLDetailsElement) target.open = true;
  target?.scrollIntoView({ block: 'center' });
}

shell();
render();
window.addEventListener('hashchange', () => {
  if (location.hash === '#main' || location.hash === '#overview-intro') return;
  query = '';
  document.querySelector<HTMLInputElement>('#site-search')!.value = '';
  category = 'All';
  render();
  if (pendingTarget) revealTarget();
  else window.scrollTo({ top: 0, behavior: 'instant' });
});

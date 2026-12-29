/* The manifest remains the source of truth for availability and route counts. */
const ART = {
  barcelona: 'amber', budapest: 'lavender', copenhagen: 'mint', dublin: 'peach',
  krakow: 'peach', london: 'lavender', madrid: 'amber', munich: 'mint',
  paris: 'mint', porto: 'peach', prague: 'lavender', rome: 'amber',
  stockholm: 'lavender', antwerp: 'peach', amsterdam: 'mint', florence: 'amber'
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function cityCard(city) {
  const live = city.status === 'live';
  const art = Object.hasOwn(ART, city.slug);
  const theme = art ? ART[city.slug] : 'mint';
  const tag = live ? 'a' : 'article';
  const href = live ? ` href="city.html?city=${encodeURIComponent(city.slug)}"` : '';
  const status = live ? 'Available now' : 'Coming soon';
  return `<${tag} class="city-card ${live ? 'is-live' : 'is-soon'} theme-${theme}"${href}>
    <div class="city-art${art ? '' : ' art-fallback'}" aria-hidden="true">${art ? `<img src="city-art/${encodeURIComponent(city.slug)}.webp" alt="" width="358" height="267" ${live ? 'fetchpriority="high"' : 'loading="lazy"'}>` : ''}</div>
    <div class="city-card-body">
      <div class="city-card-top"><span class="city-card-country">${esc(city.country)}</span><span class="city-status"><span aria-hidden="true"></span>${status}</span></div>
      <h3 class="city-card-name">${esc(city.name)}</h3>
      ${live ? `<p class="city-card-stats">${esc(city.loops)} routes · ${esc(city.sights)} sights</p><span class="city-action">Explore the city <span aria-hidden="true">↗</span></span>` : ''}
    </div>
  </${tag}>`;
}

async function main() {
  const response = await fetch('cities.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('City data unavailable');
  const cities = await response.json();
  const live = cities.filter(c => c.status === 'live');
  const upcoming = cities.filter(c => c.status !== 'live');
  const section = (label, items, className) => items.length
    ? `<section class="city-section ${className}"><header class="section-header"><h2>${label}</h2><span>${items.length} ${items.length === 1 ? 'city' : 'cities'}</span></header><div class="gallery-grid">${items.map(cityCard).join('')}</div></section>` : '';
  document.getElementById('galleryGrid').innerHTML =
    section('Ready to explore', live, 'live-section') +
    section('In the works', upcoming, 'upcoming-section');
}

main().catch(err => {
  document.getElementById('galleryGrid').textContent = 'Could not load cities. Please try again.';
  console.error(err);
});

import { drivers } from './duel-data.mjs';
import { winShare } from './metric.mjs';

const field = Object.values(drivers);
const controls = document.querySelectorAll('[data-mode]');
const plot = document.querySelector('#plot');
const percent = (wins, starts) => winShare(wins, starts).toFixed(2) + '%';

function compare(mode) {
  const share = mode === 'share';
  const limit = share ? 100 : Math.ceil(Math.max(...field.map(d => d.wins)) / 20) * 20;
  controls.forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
  plot.innerHTML = field.map(({name, starts, wins}) => {
    const value = share ? winShare(wins, starts) : wins;
    return `<div class="lane">
      <div><b>${name}</b><p>${wins} wins / ${starts} starts</p></div>
      <strong>${share ? percent(wins, starts) : wins}</strong>
      <div class="track" aria-hidden="true"><i style="width:${value / limit * 100}%"></i></div>
    </div>`;
  }).join('') + '<div class="axis">' + [0,1,2,3,4].map(i =>
    `<span>${limit * i / 4}${share ? '%' : ''}</span>`).join('') + '</div>';
  document.querySelector('figcaption').textContent = share
    ? 'Both tracks represent 100% of a driver’s starts. Fangio’s share includes two shared wins.'
    : 'Both tracks use the same win count scale. Hamilton had more than seven times as many starts.';
}
controls.forEach(button => button.onclick = () => compare(button.dataset.mode));
compare('share');

for (const driver of field) {
  const group = document.createElement('div');
  group.className = 'driver';
  group.innerHTML = `<h3>${driver.name}</h3><div class="years"></div><output></output>`;
  const years = group.querySelector('.years');
  for (const [year, ids] of Object.entries(driver.seasons)) {
    const wins = ids.filter(id => driver.winIds.includes(id)).length;
    const shared = ids.filter(id => driver.sharedIds.includes(id)).length;
    const label = `${year} · ${wins} wins from ${ids.length} starts · ${percent(wins, ids.length)}${shared ? ' · 1 shared win' : ''}`;
    const button = document.createElement('button');
    button.setAttribute('aria-label', label);
    button.innerHTML = ids.map(id => {
      const kind = driver.sharedIds.includes(id) ? 'shared' : driver.winIds.includes(id) ? 'win' : '';
      return `<i class="${kind}"></i>`;
    }).join('') + `<span>${year}</span>`;
    button.onclick = () => {
      for (const item of years.children) item.setAttribute('aria-pressed', item === button);
      group.querySelector('output').textContent = label;
    };
    years.append(button);
    if (year === '1951' || year === '2014') button.click();
    else button.setAttribute('aria-pressed', 'false');
  }
  document.querySelector('#history').append(group);
}

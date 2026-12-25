// The two small tools on the question pages. They work without the internet and send nothing.
(() => {
  const $ = id => document.getElementById(id);
  const race = $('race');
  if (race) {
    const form = race.querySelector('form'), cells = race.querySelectorAll('tbody td'), rows = [1.05, 1.06, 1.07, 1.08];
    const clock = t => { t = Math.round(t); return `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
    const read = id => /^\d{0,2}$/.test($(id).value.trim()) ? Number($(id).value) : NaN;
    const work = () => {
      const time = read('h') * 3600 + read('m') * 60 + read('s'), from = Number($('from').value), to = Number($('to').value);
      const name = id => $(id).selectedOptions[0].text, pace = time / from;
      const ok = pace >= 130 && pace <= 1200 && read('m') < 60 && read('s') < 60 && to > from;
      cells.forEach((cell, i) => { cell.textContent = ok ? clock(time * (to / from) ** rows[i]) : ''; });
      $('says').textContent = to <= from ? 'Pick a race ahead that is longer than the one you ran.' : ok ? `${name('from')} in ${clock(time)}, turned into a ${name('to').toLowerCase().replace('10k', '10K')}.` : 'Check the time. Use numbers, with minutes and seconds under 60.';
      $('long').hidden = !(ok && to > 40);
    };
    form.hidden = false;
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', work);
  }
  const sets = $('sets');
  if (sets) {
    const show = () => {
      const n = Number(sets.value), hours = Math.min(72, 24 + 4 * n), out = $('restout');
      out.querySelector('.big').textContent = `${hours} hours`;
      out.lastChild.textContent = `after ${n} ${n === 1 ? 'set' : 'sets'}`;
      sets.setAttribute('aria-valuetext', `${n} ${n === 1 ? 'set' : 'sets'}, ${hours} hours`);
      $('lit').style.opacity = 0.25 + 0.75 * (hours - 28) / 44;
    };
    sets.hidden = false; document.querySelector('label[for=sets]').hidden = false;
    sets.addEventListener('input', show); show();
  }
})();

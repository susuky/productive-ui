const key = 'lantern-rail-v1';
const route = document.querySelector('#route');
const favorites = document.querySelector('#favorites');
const body = document.querySelector('tbody');

async function openTimetable() {
  const saved = localStorage.getItem(key);
  const timetable = saved ? JSON.parse(saved) : await fetch('timetable.json').then(r => r.json());

  function stop(cell, station, stamp, platform) {
    const time = document.createElement('time');
    time.dateTime = stamp;
    time.textContent = stamp.slice(5).replace('T', ' ');
    cell.append(station, document.createElement('br'), time, ' · Platform ' + platform);
  }

  function render() {
    body.replaceChildren();
    for (const train of timetable.services) {
      const saved = timetable.favorites.includes(train.id);
      if (route.value && train.from !== route.value) continue;
      if (favorites.checked && !saved) continue;
      const row = body.insertRow();
      row.insertCell().textContent = train.id + ' · ' + train.name;
      stop(row.insertCell(), train.from, train.departure, train.departurePlatform);
      stop(row.insertCell(), train.to, train.arrival, train.arrivalPlatform);
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Favorite';
      button.setAttribute('aria-label', 'Favorite ' + train.id);
      button.setAttribute('aria-pressed', saved);
      button.addEventListener('click', () => {
        if (saved) timetable.favorites = timetable.favorites.filter(id => id !== train.id);
        else timetable.favorites.push(train.id);
        localStorage.setItem(key, JSON.stringify(timetable));
        render();
        const next = body.querySelector('[aria-label="Favorite ' + train.id + '"]');
        (next || favorites).focus();
      });
      row.insertCell().append(button);
      row.insertCell().textContent = train.note;
    }
    document.querySelector('[role="status"]').textContent = body.rows.length ? '' : 'No trains match.';
  }

  route.addEventListener('change', render);
  favorites.addEventListener('change', render);
  document.querySelector('#download').addEventListener('click', () => {
    const file = new Blob([JSON.stringify(timetable, null, 2)], {type: 'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'lantern-rail.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  render();
}

openTimetable();

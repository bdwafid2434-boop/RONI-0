// Medical Centers Directory — renders the center price directory.
(function () {
  const centers = [];
  (window.CENTER_DATA || []).forEach(group => {
    group.centers.forEach(([name, prices]) => {
      centers.push({ city: group.city, country: group.country, name: name, prices: prices });
    });
  });
  centers.forEach((c, i) => { c.sn = i + 1; });

  function fillSelect(id, values, allLabel) {
    const select = document.getElementById(id);
    select.innerHTML = `<option value="">${allLabel}</option>` +
      values.map(v => `<option>${v}</option>`).join('');
  }

  window.renderCenters = function () {
    const city = document.getElementById('mcCity').value;
    const country = document.getElementById('mcCountry').value;
    const q = document.getElementById('mcSearch').value.trim().toLowerCase();

    const rows = centers.filter(c =>
      (!city || c.city === city) &&
      (!country || c.country === country) &&
      (!q || c.name.toLowerCase().includes(q)));

    document.getElementById('mcRows').innerHTML = rows.map(c => `<tr>
      <td>${c.sn}</td>
      <td>${esc(c.city)}</td>
      <td>${esc(c.country)}</td>
      <td class="center-name">${esc(c.name)}</td>
      ${c.prices.map((p, i) => `<td><span class="stage-chip">S${i + 1} <b>${p}</b></span></td>`).join('')}
    </tr>`).join('') ||
      '<tr><td colspan="19" style="text-align:center;padding:30px">No centers found</td></tr>';

    document.getElementById('mcCount').textContent =
      rows.length + ' of ' + centers.length + ' centers';
  };

  // app.js loads after this file and provides esc(), so render once all scripts ran.
  document.addEventListener('DOMContentLoaded', function () {
    const cities = [...new Set(centers.map(c => c.city))].sort();
    const countries = [...new Set(centers.map(c => c.country))].sort();
    fillSelect('mcCity', cities, 'All Cities');
    fillSelect('mcCountry', countries, 'All Countries');
    window.renderCenters();
  });
})();

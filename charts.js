(function () {
  const instances = { balance: null, dues: null };

  function isDark() {
    const root = document.documentElement;
    if (root.classList.contains('dark2')) return true;
    return root.classList.contains('dark') &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function getThemeColors() {
    const css = getComputedStyle(document.documentElement);
    const dark = isDark();
    return {
      card: css.getPropertyValue('--card').trim() || (dark ? '#1f2125' : '#f1f1e8'),
      mut: css.getPropertyValue('--mut').trim() || (dark ? '#a5a9b0' : '#686a69'),
      line: css.getPropertyValue('--line').trim() || (dark ? '#34373d' : '#d4d4c8'),
      red: css.getPropertyValue('--red').trim() || (dark ? '#d9989b' : '#C4133F'),
      bar: css.getPropertyValue('--bar').trim() || (dark ? '#141518' : '#202938'),
      green: css.getPropertyValue('--green').trim() || (dark ? '#6fcf9f' : '#197a4b'),
      gold: css.getPropertyValue('--gold').trim() || '#D4AF63',
      fillTop: dark ? 'rgba(217,152,155,0.20)' : 'rgba(196,19,63,0.14)',
      fillBottom: dark ? 'rgba(217,152,155,0.01)' : 'rgba(196,19,63,0.01)',
      track: dark ? '#34373d' : '#d4d4c8',
      font: "'Source Sans 3', system-ui, sans-serif"
    };
  }

  function render({ tx, members, paid, t, rp, rpShort, formatDate }) {
    const balEl = document.getElementById('balanceChart');
    const duesEl = document.getElementById('duesChart');
    if (!balEl || !duesEl) return;

    const balSum = tx.reduce((s, x) => s + (Number(x.value) || 0), 0);
    const paidCount = members.filter(paid).length;
    const totalMembers = members.length;
    const pendingCount = Math.max(0, totalMembers - paidCount);
    const pct = totalMembers ? Math.round((paidCount / totalMembers) * 100) : 0;

    document.getElementById('trendPill').textContent = (balSum < 0 ? '−' : '') + rp(balSum);
    document.getElementById('duesPct').textContent = pct + '%';
    document.getElementById('duesRatio').textContent = `${paidCount} / ${totalMembers}`;
    document.getElementById('legendPaidVal').textContent = `${paidCount} ${t('membersUnit')}`;
    document.getElementById('legendPendingVal').textContent = `${pendingCount} ${t('membersUnit')}`;

    if (typeof Chart === 'undefined') return;
    const c = getThemeColors();
    const sorted = [...tx].sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.no || 0) - (b.no || 0));

    const daily = {};
    let running = 0;
    sorted.forEach(x => {
      if (x.date) {
        running += Number(x.value) || 0;
        daily[x.date] = running;
      }
    });
    const dEntries = Object.entries(daily).slice(-12);
    let balLabels = [];
    let balData = [];
    if (dEntries.length === 0) {
      balLabels = [t('startLabel')];
      balData = [0];
    } else if (dEntries.length === 1) {
      balLabels = [t('startLabel'), formatDate(dEntries[0][0]).replace(/ \d{4}$/, '')];
      balData = [0, dEntries[0][1]];
    } else {
      balLabels = dEntries.map(([d]) => formatDate(d).replace(/ \d{4}$/, ''));
      balData = dEntries.map(([, v]) => v);
    }

    const balCtx = balEl.getContext('2d');
    const grad = balCtx.createLinearGradient(0, 0, 0, 200);
    grad.addColorStop(0, c.fillTop);
    grad.addColorStop(1, c.fillBottom);

    if (instances.balance) instances.balance.destroy();
    instances.balance = new Chart(balCtx, {
      type: 'line',
      data: {
        labels: balLabels,
        datasets: [{
          label: t('balance'),
          data: balData,
          borderColor: c.red,
          borderWidth: 2.5,
          backgroundColor: grad,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: c.gold,
          pointBorderColor: c.card,
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: c.bar,
            borderColor: 'rgba(212,175,99,0.50)',
            borderWidth: 1,
            titleColor: c.gold,
            bodyColor: '#fff',
            padding: 10,
            cornerRadius: 6,
            callbacks: { label: ctx => ' ' + (ctx.parsed.y < 0 ? '−' : '') + rp(ctx.parsed.y) }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: c.mut, font: { family: c.font, size: 11 } }
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: c.line },
            ticks: { color: c.mut, font: { family: c.font, size: 11 }, callback: v => rpShort(v) }
          }
        }
      }
    });

    const dData = totalMembers > 0 ? [paidCount, pendingCount] : [0, 1];
    const dColors = totalMembers > 0 ? [c.green, c.track] : [c.track, c.track];

    if (instances.dues) instances.dues.destroy();
    instances.dues = new Chart(duesEl.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: [t('legendPaid'), t('legendPending')],
        datasets: [{ data: dData, backgroundColor: dColors, borderWidth: 0, hoverOffset: 4 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '76%',
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: totalMembers > 0,
            backgroundColor: c.bar,
            borderColor: 'rgba(212,175,99,0.50)',
            borderWidth: 1,
            titleColor: c.gold,
            bodyColor: '#fff',
            padding: 8,
            cornerRadius: 6
          }
        }
      }
    });
  }

  window.SFCCharts = { render };
})();

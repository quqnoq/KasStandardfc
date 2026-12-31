// Standard FC Treasury Charts (Chart.js)
(function () {
  const instances = { balance: null, dues: null };

  function getThemeColors() {
    const css = getComputedStyle(document.documentElement);
    return {
      mut: css.getPropertyValue('--mut').trim() || '#666b73',
      line: css.getPropertyValue('--line').trim() || '#e3e4e8',
      ink: css.getPropertyValue('--ink').trim() || '#23262b',
      green: '#197a4b',
      gold: '#D4AF63',
      track: document.documentElement.classList.contains('dark2') ? '#34373d' : '#e5e7eb',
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

    // 1) Balance Trend (area line chart)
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
    grad.addColorStop(0, 'rgba(212,175,99,0.40)');
    grad.addColorStop(1, 'rgba(212,175,99,0.03)');

    if (instances.balance) instances.balance.destroy();
    instances.balance = new Chart(balCtx, {
      type: 'line',
      data: {
        labels: balLabels,
        datasets: [{
          label: t('balance'),
          data: balData,
          borderColor: c.ink,
          borderWidth: 2.5,
          backgroundColor: grad,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: c.gold,
          pointBorderColor: '#fff',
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
            backgroundColor: '#1f2937',
            titleColor: c.gold,
            bodyColor: '#fff',
            padding: 10,
            cornerRadius: 6,
            callbacks: { label: ctx => (ctx.parsed.y < 0 ? '−' : '') + rp(ctx.parsed.y) }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: c.mut, font: { family: c.font, size: 11 } } },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: c.line },
            ticks: { color: c.mut, font: { family: c.font, size: 11 }, callback: v => rpShort(v) }
          }
        }
      }
    });

    // 2) Dues Paid Progress (donut chart)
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
          tooltip: { enabled: totalMembers > 0, backgroundColor: '#1f2937', padding: 8, cornerRadius: 6 }
        }
      }
    });
  }

  window.SFCCharts = { render };
})();

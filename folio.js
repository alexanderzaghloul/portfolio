(() => {
  const projectList = document.querySelector('.project-list');
  if (projectList) {
    const filters = [...document.querySelectorAll('[data-filter]')];
    const rows = [...projectList.querySelectorAll('[data-category]')];
    const count = document.querySelector('#result-count');
    for (const filter of filters) {
      filter.addEventListener('click', () => {
        for (const item of filters) item.setAttribute('aria-pressed', String(item === filter));
        const selected = filter.dataset.filter;
        let visible = 0;
        for (const row of rows) {
          row.hidden = selected !== 'all' && row.dataset.category !== selected;
          if (!row.hidden) visible++;
        }
        count.textContent = visible + (visible === 1 ? ' project' : ' projects');
      });
    }
  }

  const account = document.querySelector('#account-example');
  if (account) {
    const examples = {
      receivables: {
        title: 'An invoice is 32 days past due.',
        lines: [['Invoice', 'AR-104'], ['Remittance', 'Received, unmatched'], ['Next action', 'Reconcile cash posting']]
      },
      provider: {
        title: 'A provider payment missed its timing target.',
        lines: [['Payment', 'PMT-028'], ['Source record', 'Approval date missing'], ['Next action', 'Review the payment file']]
      }
    };
    const switches = [...document.querySelectorAll('[data-account]')];
    for (const option of switches) {
      option.addEventListener('click', () => {
        for (const item of switches) item.setAttribute('aria-pressed', String(item === option));
        const sample = examples[option.dataset.account];
        account.querySelector('.spec-title').textContent = sample.title;
        const rows = account.querySelectorAll('.specrows > div');
        sample.lines.forEach(([label, value], position) => {
          rows[position].querySelector('dt').textContent = label;
          rows[position].querySelector('dd').textContent = value;
        });
      });
    }
  }

  const model = document.querySelector('.model');
  if (model) {
    const inputs = ['price', 'quantity', 'unitcost'].map(id => document.getElementById(id));
    const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    function recalculate() {
      const [priceChange, quantityChange, costChange] = inputs.map(input => {
        const change = Number(input.value);
        document.getElementById(input.id + '-value').textContent = (change > 0 ? '+' : '') + change + '%';
        input.setAttribute('aria-valuetext', change + ' percent change');
        return change;
      });
      const units = 100 + quantityChange;
      const priceCents = 1000 + 10 * priceChange;
      const costCents = 600 + 6 * costChange;
      const unitContribution = priceCents - costCents;
      const revenue = priceCents * units / 100;
      const cost = costCents * units / 100;
      const contribution = unitContribution * units / 100;
      const requiredUnits = Math.ceil(40000 / unitContribution);
      document.querySelector('#calc-revenue').textContent = money.format(revenue);
      document.querySelector('#calc-cost').textContent = money.format(cost);
      document.querySelector('#calc-contribution').textContent = money.format(contribution);
      const marginPercent = (100 * unitContribution / priceCents).toFixed(1) + '%';
      document.querySelector('#calc-margin').textContent = marginPercent;
      document.querySelector('#margin-fill').style.width = marginPercent;
      document.querySelector('#calc-summary').textContent = 'At these unit economics, ' + requiredUnits + ' units preserve the base contribution of $400.';
    }
    for (const input of inputs) input.addEventListener('input', recalculate);
    document.querySelector('#stress').addEventListener('click', () => {
      inputs[0].value = '0';
      inputs[1].value = '0';
      inputs[2].value = '10';
      recalculate();
    });
    document.querySelector('#pricing-case').addEventListener('click', () => {
      inputs[0].value = '5';
      inputs[1].value = '-15';
      inputs[2].value = '0';
      recalculate();
    });
    document.querySelector('#reset').addEventListener('click', () => {
      for (const input of inputs) input.value = '0';
      recalculate();
    });
    recalculate();
  }
})();

(() => {
  const box = document.querySelector('.coverage-box');
  if (!box) return;
  const measures = [...box.querySelectorAll('[data-measure]')];
  const windows = [
    { name: 'morning', expected: 24, matched: 18 },
    { name: 'afternoon', expected: 10, matched: 8 }
  ];
  const largestWindow = Math.max(...windows.map(shift => shift.expected));
  for (const choice of measures) {
    choice.addEventListener('click', () => {
      const share = choice.dataset.measure === 'share';
      for (const option of measures) option.setAttribute('aria-pressed', String(option === choice));
      for (const shift of windows) {
        const basis = share ? shift.expected : largestWindow;
        const percent = 100 * shift.matched / basis;
        document.getElementById(shift.name + '-bar').style.width = percent + '%';
        document.getElementById(shift.name + '-amount').textContent = share
          ? Math.round(percent) + '%'
          : shift.matched + ' of ' + shift.expected;
      }
      document.getElementById('coverage-caption').textContent = share
        ? 'The afternoon has higher coverage, 80% versus 75%, despite contributing fewer matched windows.'
        : 'More matched windows were available in the morning. The bars use the same 24-window scale.';
    });
  }
})();

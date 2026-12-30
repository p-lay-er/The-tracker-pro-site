(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const rupee = n => '₹' + n.toLocaleString('en-IN');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const SVG = 'http://www.w3.org/2000/svg';

  // Builds an element. Text always goes in as text, never as HTML.
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    Object.entries(props || {}).forEach(([key, value]) => {
      if (key === 'class') node.className = value;
      else if (key === 'on') Object.entries(value).forEach(([type, fn]) => node.addEventListener(type, fn));
      else if (value !== false && value != null) node.setAttribute(key, value === true ? '' : value);
    });
    node.append(...children.filter(child => child != null));
    return node;
  }
  // Line icons on a 24 by 24 grid, all drawn with the same stroke (styles.css).
  const icons = {
    food: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 1.5-3.5 4.5-3.5 9H17',
    groceries: 'M4 10h16l-1.6 9H5.6ZM9 10l3-6 3 6M10 13.5v2M14 13.5v2',
    transport: 'M5 16v-4l2-5h10l2 5v4ZM5 12h14M7.5 16v2.5M16.5 16v2.5',
    bills: 'M13 3 5 13.5h6L10 21l9-11h-6Z',
    shopping: 'M5.5 8h13l-1 12h-11ZM9 10V7a3 3 0 0 1 6 0v3',
    subscriptions: 'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4',
    transfer: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
    Overview: 'M4 11 12 4l8 7v9h-5v-6H9v6H4Z',
    Activity: 'M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5',
    Cards: 'M3.5 6h17v12h-17ZM3.5 10h17M7 14.5h3',
    Insights: 'M11 4a8.5 8.5 0 1 0 9 9h-9ZM15 3.5V9h5.5A7 7 0 0 0 15 3.5Z'
  };
  function icon(name) {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    return svg;
  }
  const press = (buttons, chosen) => buttons.forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));

  /* ---------- iOS or Android ---------- */
  // Elements marked data-for="ios" or data-for="android" are shown or hidden in styles.css.
  const root = document.documentElement;
  const isAndroid = () => root.dataset.os === 'android';
  const matchesOS = node => !node.dataset.for || node.dataset.for === root.dataset.os;
  const osListeners = [];

  function setUpOS() {
    const buttons = [...$('osToggle').children];
    const mark = () => press(buttons, buttons.find(b => b.dataset.osChoice === root.dataset.os));
    function choose(os) {
      if (os === root.dataset.os) return;
      // Sections change height, so keep the one being read where it is.
      const section = [...document.querySelectorAll('main section')].find(s => s.getBoundingClientRect().bottom > 100);
      const top = section && section.getBoundingClientRect().top;
      root.dataset.os = os;
      try { localStorage.setItem('tt-site-os', os); } catch (e) { /* not saved */ }
      mark();
      osListeners.forEach(update => update());
      if (section && scrollY > 0) scrollBy({ top: section.getBoundingClientRect().top - top, behavior: 'instant' });
    }
    buttons.forEach(button => button.addEventListener('click', () => choose(button.dataset.osChoice)));
    // Links that switch the app as they jump, such as "TT for Android is available now".
    document.querySelectorAll('[data-set-os]').forEach(link => link.addEventListener('click', () => choose(link.dataset.setOs)));
    mark();
  }

  /* ---------- Sample phone ---------- */
  function setUpPhone() {
    const data = window.TT_SAMPLE;
    const panel = $('phonePanel');
    const tabs = ['Overview', 'Activity', 'Cards', 'Insights'];
    let current = 'Overview';
    let hidden = false;
    // The unverified payment: 'waiting', 'reading' (mail open), 'approved' or 'rejected'.
    let pending = 'waiting';

    // Hiding amounts and budgets are Pro features, which the Android app doesn't have.
    const money = n => hidden && !isAndroid() ? '₹••••' : rupee(n);
    const list = () => pending === 'approved' ? [data.pending, ...data.transactions] : data.transactions;
    const signed = t => t.kind === 'expense' ? t.amount : t.kind === 'refund' ? -t.amount : 0;
    const sum = items => items.reduce((total, t) => total + signed(t), 0);

    function tinted(className, category) {
      const node = el('span', { class: className, 'aria-hidden': 'true' });
      node.style.setProperty('--c', category.color);
      return node;
    }
    function row(t) {
      const category = data.categories[t.category];
      const badge = tinted('badge', category);
      badge.append(icon(category.icon));
      const sign = t.kind === 'refund' ? '+' : '';
      return el('div', { class: 'prow' }, badge,
        el('div', {}, el('b', {}, t.title), el('small', {}, `${category.name} · ${data.accounts[t.account]}`)),
        el('span', { class: 'amount ' + t.kind }, sign + money(t.amount)));
    }
    const action = (label, fn, extra) => el('button', { type: 'button', class: 'approve' + (extra || ''), on: { click: fn } }, label);

    function needsApproval() {
      const item = data.pending;
      if (pending === 'approved') return el('p', { id: 'pendingDone', tabindex: '-1' }, 'Zomato approved and added to your spending.');
      if (pending === 'rejected') return el('p', { id: 'pendingDone', tabindex: '-1' }, 'Zomato was left out. It doesn’t count as spending.');
      const summary = el('div', {}, el('b', {}, `Zomato, ${money(item.amount)}`), el('small', {}, 'Sender not verified'));
      if (pending === 'waiting') {
        return el('div', { class: 'prow' }, summary,
          el('button', { id: 'readMail', type: 'button', class: 'approve', 'aria-expanded': 'false', on: { click: () => decide('reading', 'mailOpen') } }, 'Read the mail'));
      }
      const [before, amount, after] = item.mail;
      return el('div', { id: 'mailOpen', class: 'mail-open', tabindex: '-1', role: 'group', 'aria-label': 'The Zomato mail' },
        el('div', { class: 'prow' }, summary),
        el('p', { class: 'sender' }, el('strong', {}, item.sender), 'This address is not a known bank'),
        el('p', { class: 'mail-text' }, before + (hidden && !isAndroid() ? '••••' : amount) + after),
        el('div', { class: 'mail-actions' },
          action('Approve', () => decide('approved', 'pendingDone')),
          action('Not a transaction', () => decide('rejected', 'pendingDone'), ' plain'),
          action('Hide the mail', () => decide('waiting', 'readMail'), ' plain')));
    }
    // Redraws, then moves focus to what replaced the pressed button and keeps it in view.
    function decide(next, focusId) {
      pending = next;
      render();
      const target = $(focusId);
      target.focus({ preventScroll: true });
      const box = target.getBoundingClientRect();
      const view = panel.getBoundingClientRect();
      if (box.bottom > view.bottom) panel.scrollTop += Math.min(box.bottom - view.bottom + 12, box.top - view.top - 8);
    }

    const screens = {
      Overview() {
        const total = sum(list());
        const allowance = Math.floor((data.budget - total) / data.daysLeft);
        return [
          el('div', { class: 'pcard hero-total' }, el('span', {}, 'December spend'), el('strong', {}, money(total)),
            isAndroid() ? null : el('small', {}, `Daily allowance ${money(allowance)}`)),
          el('div', { class: 'pcard needs' }, el('h3', {}, 'Needs you'), needsApproval(),
            el('div', { class: 'prow' }, el('div', {}, el('b', {}, data.blocked.title), el('small', {}, 'Blocked, not spent')),
              el('span', { class: 'amount transfer' }, money(data.blocked.amount)))),
          el('div', { class: 'pcard' }, el('h3', {}, 'Recent'), ...list().slice(0, 3).map(row))
        ];
      },
      Activity: () => [el('div', { class: 'pcard' }, ...list().map(row))],
      Cards() {
        const onCard = sum(list().filter(t => t.account === 'card'));
        const bar = el('progress', { max: data.milestoneTarget, value: onCard, 'aria-label': 'Milestone progress' });
        return [
          el('div', { class: 'pcard' }, el('h3', {}, 'Rewards Card ••0000'), el('p', {}, 'Cycle: 15th to 14th'),
            el('div', { class: 'prow' }, el('div', {}, el('b', {}, 'Spent this month')), el('span', { class: 'amount' }, money(onCard)))),
          el('div', { class: 'pcard' }, el('h3', {}, 'Monthly milestone'), bar,
            el('p', {}, `${money(data.milestoneTarget - onCard)} to go of ${money(data.milestoneTarget)}`)),
          el('div', { class: 'pcard' }, el('h3', {}, 'Savings ••0000'), el('p', {}, 'Spent this month: ' +
            money(sum(list().filter(t => t.account === 'bank')))), el('p', {}, 'Debit card ••0000 linked'))
        ];
      },
      Insights() {
        const totals = {};
        list().filter(t => t.kind !== 'transfer').forEach(t => { totals[t.category] = (totals[t.category] || 0) + signed(t); });
        const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]);
        const all = sum(list());
        const svg = document.createElementNS(SVG, 'svg');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('class', 'donut');
        svg.setAttribute('aria-hidden', 'true');
        const round = 2 * Math.PI * 40;
        let start = 0;
        rows.forEach(([key, value]) => {
          const arc = document.createElementNS(SVG, 'circle');
          const length = value / all * round;
          arc.style.setProperty('--c', data.categories[key].color);
          const attrs = { cx: 50, cy: 50, r: 40,
            'stroke-dasharray': `${Math.max(length - 1.5, .5)} ${round}`, 'stroke-dashoffset': -start };
          Object.entries(attrs).forEach(([name, v]) => arc.setAttribute(name, v));
          svg.append(arc);
          start += length;
        });
        return [el('div', { class: 'pcard' }, el('h3', {}, 'Spending by category'), svg,
          ...rows.map(([key, value]) => {
            const dot = tinted('dot', data.categories[key]);
            return el('div', { class: 'prow' }, dot, el('div', {}, data.categories[key].name),
              el('span', { class: 'amount' }, money(value)));
          }))];
      }
    };

    function render() {
      panel.replaceChildren(el('h2', { class: 'phone-title' }, current), ...screens[current]());
      panel.setAttribute('aria-labelledby', 'tab' + current);
      tabButtons.forEach(b => {
        const on = b.id === 'tab' + current;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
    }
    function show(name) { current = name; render(); panel.scrollTop = 0; }

    const tabButtons = tabs.map(name => el('button', { type: 'button', role: 'tab', id: 'tab' + name,
      'aria-controls': 'phonePanel', on: { click: () => show(name) } }, el('span', { class: 'pill' }, icon(name)), name));
    $('phoneTabs').append(...tabButtons);
    $('phoneTabs').addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = (tabs.indexOf(current) + step + tabs.length) % tabs.length;
      show(tabs[next]);
      tabButtons[next].focus();
    });
    $('hideAmounts').addEventListener('click', () => {
      hidden = !hidden;
      $('hideAmounts').setAttribute('aria-pressed', String(hidden));
      render();
    });
    osListeners.push(render);
    render();
  }

  /* ---------- Email reader ---------- */
  function setUpReader() {
    const bank = ['Your Bank', 'alerts@your-bank.example'];
    // Body text: plain strings, or [text] for the parts TT picks out.
    const samples = [
      { label: 'UPI payment', from: bank, subject: 'You made a UPI payment',
        body: [['Rs. 480.00'], ' has been ', ['debited'], ' from account ', ['XX0000'], ' to ', ['SWIGGY'], ' by ', ['UPI'], ' on 09-12-26.'],
        tone: 'good', verdict: 'Added to your spending',
        facts: [['Amount', '₹480'], ['Merchant', 'Swiggy'], ['Category', 'Food & Dining'], ['Paid by', 'UPI, Savings ••0000']],
        effect: 'Monthly spend goes up by ₹480.' },
      { label: 'Refund', from: bank, subject: 'Refund credited to your card',
        body: ['A ', ['refund'], ' of ', ['Rs. 220.00'], ' from ', ['BLINKIT'], ' has been ', ['credited'], ' to your card ', ['XX0000'], ' on 09-12-26.'],
        tone: 'good', verdict: 'Matched to your Blinkit order',
        facts: [['Refund', '₹220'], ['Original purchase', '₹1,260'], ['You really spent', '₹1,040']],
        effect: 'Monthly spend goes down by ₹220.' },
      { label: 'One-time code', from: bank, subject: 'Your one-time password',
        body: ['000000 is your ', ['OTP'], ' for a payment of Rs. 2,499.00. ', ['Do not share'], ' it with anyone.'],
        tone: '', verdict: 'Ignored',
        facts: [['Why', 'It’s a code, not a payment'], ['Saved', 'Nothing']],
        effect: 'It’s dropped from memory straight away.' },
      { label: 'Fake alert', from: ['Your Bank', 'alerts@your-bank-secure.example'], markAddress: true, subject: 'Rs. 9,999 debited from your account',
        body: ['Rs. 9,999.00 has been debited from account XX0000. If this wasn’t you, click here now.'],
        tone: 'hold', verdict: 'Held for your approval',
        facts: [['Why', 'Sender not verified'], ['Amount claimed', '₹9,999']],
        effect: 'Your totals don’t change unless you approve it.' },
      { label: 'IPO block', from: bank, subject: 'Funds blocked for your IPO application',
        body: [['Rs. 14,820.00'], ' has been ', ['blocked'], ' in account ', ['XX0000'], ' towards your ', ['IPO'], ' application.'],
        tone: 'good', verdict: 'Moved to Blocked Funds',
        facts: [['Blocked', '₹14,820'], ['Counted as spending', 'No']],
        effect: 'Blocked means money held for your share application. It becomes spending only if shares are allotted and the money leaves.' }
    ];
    let timers = [];

    function play(sample, button, instant) {
      timers.forEach(clearTimeout);
      timers = [];
      press(buttons, button);
      const piece = part => typeof part === 'string' ? part : el('mark', {}, part[0]);
      $('mailFrom').textContent = sample.from[0];
      $('mailAddress').replaceChildren(sample.markAddress ? el('mark', {}, sample.from[1]) : sample.from[1]);
      $('mailSubject').textContent = sample.subject;
      $('mailBody').replaceChildren(...sample.body.map(piece));

      const marks = [...$('mail').querySelectorAll('mark')];
      const showResult = () => {
        $('result').style.minHeight = '';
        $('result').replaceChildren(
          el('p', { class: 'verdict ' + sample.tone }, sample.verdict),
          el('dl', {}, ...sample.facts.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))),
          el('p', { class: 'effect' }, sample.effect));
      };

      if (instant || reduced.matches) {
        marks.forEach(m => m.classList.add('lit'));
        showResult();
        return;
      }
      // Hold the panel's height while it reads, so the page doesn't jump.
      $('result').style.minHeight = `${$('result').offsetHeight}px`;
      $('result').replaceChildren(el('p', { class: 'verdict' }, 'Reading…'));
      marks.forEach((m, i) => timers.push(setTimeout(() => m.classList.add('lit'), 250 + i * 220)));
      timers.push(setTimeout(showResult, 450 + marks.length * 220));
    }

    const buttons = samples.map(sample => {
      const button = el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, sample.label);
      button.addEventListener('click', () => play(sample, button));
      return button;
    });
    $('emailPicker').append(...buttons);
    play(samples[0], buttons[0], true);
  }

  /* ---------- Bank search ---------- */
  function setUpBanks() {
    const clean = text => text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const small = new Set(['of', 'and', 'the']);
    const banks = window.TT_BANKS.map(bank => {
      const words = clean(bank.name).split(' ');
      const initials = [words.map(w => w[0]).join(''), words.filter(w => !small.has(w)).map(w => w[0]).join('')];
      return { ...bank, text: clean(`${bank.name} ${bank.short}`), initials };
    });
    const limit = 8;

    function render() {
      const query = clean(String($('bankSearch').value));
      const terms = query.split(' ').filter(Boolean);
      const found = !query ? banks.filter(b => b.template)
        : banks.filter(b => terms.every(t => b.text.includes(t)) || b.initials.includes(query))
          .sort((a, b) => b.initials.includes(query) - a.initials.includes(query));
      $('bankClear').hidden = !query || found.length > 0;
      $('bankCount').textContent = !query ? 'Banks with an exact format'
        : !found.length ? 'Not on the list by that name. TT also recognises any address ending in .bank.in, and you can add an address yourself.'
          : found.length > limit ? `${found.length} matches, showing the first ${limit}` : `${found.length} ${found.length === 1 ? 'match' : 'matches'}`;
      // Before a search the names can run together on phones; results keep a row and a label each.
      $('bankList').classList.toggle('defaults', !query);
      $('bankList').replaceChildren(...found.slice(0, limit).map(b => el('li', {}, b.name,
        el('span', { class: b.template ? 'exact' : '' }, b.template ? 'Exact format' : 'Recognised sender'))));
    }
    $('bankSearch').addEventListener('input', render);
    $('bankClear').addEventListener('click', () => {
      $('bankSearch').value = '';
      render();
      $('bankSearch').focus();
    });
    render();
  }

  /* ---------- Totals ---------- */
  function setUpTotals() {
    const switches = ['evTransfer', 'evBill', 'evRefund'].map($);
    function render() {
      const [transfer, bill, refund] = switches.map(s => s.checked);
      const naive = 18400 + (transfer ? 10000 : 0) + (bill ? 12500 : 0);
      const ours = 18400 - (refund ? 1200 : 0);
      $('naiveTotal').textContent = rupee(naive);
      $('ttTotal').textContent = rupee(ours);
      $('naiveBar').value = naive;
      $('ttBar').value = ours;
      $('totalsGap').textContent = naive === ours ? 'Both agree, until something ordinary happens.'
        : `That’s ${rupee(naive - ours)} you never spent.`;
    }
    switches.forEach(s => s.addEventListener('change', render));
    render();
  }

  /* ---------- Recordings ---------- */
  function setUpClips() {
    const video = $('clip');
    const items = [...$('clipList').children];
    const allButtons = [...$('clipList').querySelectorAll('button')];
    const base = () => isAndroid() ? 'assets/clips/android' : 'assets/clips';
    const toggle = $('clipPlay');
    const progress = $('clipProgress');
    // With JavaScript the controls sit below the frame, so nothing covers the recording.
    video.controls = false;
    const mark = () => { toggle.textContent = video.paused ? 'Play' : 'Pause'; };
    const track = () => { progress.value = video.duration ? video.currentTime / video.duration : 0; };
    ['play', 'pause', 'ended', 'emptied'].forEach(type => video.addEventListener(type, mark));
    ['timeupdate', 'emptied'].forEach(type => video.addEventListener(type, track));
    // A browser may refuse to start a video by itself; the Play button still works.
    const play = () => video.play().catch(() => {});

    function select(button, shouldPlay) {
      press(allButtons, button);
      const folder = base();
      video.src = `${folder}/${button.dataset.clip}.mp4`;
      video.poster = `${folder}/${button.dataset.clip}.webp`;
      video.setAttribute('width', isAndroid() ? '576' : '590');
      video.setAttribute('height', '1280');
      video.setAttribute('aria-label', button.querySelector('strong').textContent);
      if (shouldPlay) {
        button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced.matches ? 'auto' : 'smooth' });
        play();
      }
    }

    function syncOS() {
      const first = items.find(item => matchesOS(item))?.querySelector('button');
      if (first) select(first, false);
    }

    toggle.addEventListener('click', () => { if (video.paused) play(); else video.pause(); });
    allButtons.forEach(button => button.addEventListener('click', () => select(button, true)));
    osListeners.push(syncOS);
    syncOS();

    let started = false;
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { video.pause(); return; }
      if (started || reduced.matches) return;
      started = true;
      play();
    }, { threshold: .6 }).observe(video);
  }

  /* ---------- Screenshots ---------- */
  function setUpShots() {
    const items = [...$('shots').children];
    const box = $('lightbox');
    let index = 0;
    const visible = () => items.filter(matchesOS);

    osListeners.push(() => { $('shots').scrollLeft = 0; });
    function show(next) {
      const list = visible();
      index = (next + list.length) % list.length;
      const image = list[index].querySelector('img');
      $('lightboxImage').src = image.src;
      $('lightboxImage').alt = image.alt;
      $('lightboxCaption').textContent = list[index].querySelector('span').textContent;
    }
    items.forEach(item => item.querySelector('a').addEventListener('click', event => {
      event.preventDefault();
      show(visible().indexOf(item));
      box.showModal();
    }));
    $('lightboxPrev').addEventListener('click', () => show(index - 1));
    $('lightboxNext').addEventListener('click', () => show(index + 1));
    $('lightboxClose').addEventListener('click', () => box.close());
    box.addEventListener('click', event => { if (event.target === box) box.close(); });
    box.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') show(index - 1);
      if (event.key === 'ArrowRight') show(index + 1);
    });
  }

  /* ---------- Data map ---------- */
  function setUpDataMap() {
    document.querySelectorAll('[data-link]').forEach(link => {
      const input = link.querySelector('input');
      const text = link.querySelector('[data-on]');
      const render = () => {
        link.classList.toggle('on', input.checked);
        text.textContent = input.checked ? text.dataset.on : text.dataset.off;
      };
      input.addEventListener('change', render);
      render();
    });
  }

  /* ---------- Google Forms ---------- */
  function openForm(slot, form, title, answers) {
    const link = new URL(form.url);
    link.searchParams.set('usp', 'pp_url');
    Object.entries(answers).forEach(([key, value]) => link.searchParams.set(key, value));
    if (window.TT_CONFIG.formMode === 'tab') {
      window.open(link.href, '_blank', 'noopener,noreferrer');
      return;
    }
    const embed = new URL(link);
    embed.searchParams.set('embedded', 'true');
    slot.replaceChildren(
      el('iframe', { src: embed.href, title, referrerpolicy: 'no-referrer',
        sandbox: 'allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox' }),
      el('p', { class: 'note' }, 'Form not loading? ',
        el('a', { href: link.href, target: '_blank', rel: 'noopener noreferrer' }, 'Open it in a new tab'), '.'));
    slot.hidden = false;
    slot.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'auto' : 'smooth' });
  }

  function setUpPrice() {
    const form = window.TT_CONFIG.priceForm;
    const limits = { Monthly: { max: 999, slider: 995, step: 5, unit: 'a month' }, Annual: { max: 9999, slider: 9950, step: 50, unit: 'a year' } };
    const cycles = [...document.querySelectorAll('[data-cycle]')];
    const amount = $('priceAmount');
    const slider = $('priceSlider');
    let cycle = 'Monthly';

    // Whole rupees only: "-5", "1e5" and "9.5" are all rejected.
    function price() {
      const text = amount.value.trim();
      const value = /^\d{1,4}$/.test(text) ? Number(text) : 0;
      return value >= 1 && value <= limits[cycle].max ? value : null;
    }
    function render() {
      const value = price();
      $('priceContinue').disabled = value === null;
      $('priceUnit').textContent = limits[cycle].unit;
      $('priceHint').textContent = value !== null ? `You’d pay ${rupee(value)} ${limits[cycle].unit}.`
        : amount.value.trim() ? `Enter a whole number from 1 to ${limits[cycle].max.toLocaleString('en-IN')}.` : 'Choose a price to continue.';
    }
    function clearForm() { $('priceForm').hidden = true; $('priceForm').replaceChildren(); }

    slider.addEventListener('input', () => { amount.value = Number(slider.value) ? slider.value : ''; clearForm(); render(); });
    amount.addEventListener('input', () => { slider.value = price() || 0; clearForm(); render(); });
    amount.addEventListener('keydown', event => { if (event.key === 'Enter') $('priceContinue').click(); });
    cycles.forEach(button => button.addEventListener('click', () => {
      if (button.dataset.cycle === cycle) return;
      cycle = button.dataset.cycle;
      press(cycles, button);
      slider.max = limits[cycle].slider;
      slider.step = limits[cycle].step;
      slider.value = 0;
      amount.value = '';
      clearForm();
      render();
    }));
    $('priceContinue').addEventListener('click', () => {
      const value = price();
      if (value === null) return;
      openForm($('priceForm'), form, 'TT Pro price survey', { [form.cycleField]: cycle, [form.priceField]: String(value) });
    });
    // Browsers can restore old values on reload; start clean.
    amount.value = '';
    slider.value = 0;
    render();
  }

  function setUpLaunch() {
    $('launchOpen').addEventListener('click', () => openForm($('launchForm'), window.TT_CONFIG.launchForm, 'Launch email sign-up', {}));
  }

  /* ---------- Features ---------- */
  // Phones start with the descriptions folded away; wider screens always show them.
  function setUpFeatures() {
    const narrow = matchMedia('(max-width: 40rem)');
    const items = [...document.querySelectorAll('.features details')];
    const sync = () => items.forEach(item => {
      item.open = !narrow.matches;
      item.firstElementChild.tabIndex = narrow.matches ? 0 : -1;
    });
    narrow.addEventListener('change', sync);
    sync();
  }

  [setUpFeatures, setUpOS, setUpPhone, setUpReader, setUpBanks, setUpTotals, setUpClips, setUpShots, setUpDataMap, setUpPrice, setUpLaunch].forEach(start => start());
})();

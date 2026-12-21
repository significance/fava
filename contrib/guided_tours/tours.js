function element(tag, text = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function action(label, run) {
  const button = element("button", label);
  button.type = "button";
  button.onclick = run;
  return button;
}

function reports(frame) {
  const $ = (selector) => [...frame.contentDocument.querySelectorAll(selector)];
  const P = { p: 0 };
  const tx = (n) => n.textContent.trim();
  const seen = (n) => !!n && n.getClientRects().length > 0;
  const side = (t) => $("aside a").find((a) => tx(a) === t && seen(a));
  // A sidebar group, found by one of its links (older Fava versions hide other lists in the sidebar).
  const group = (t) => {
    const a = side(t);
    return a && a.closest("ul");
  };
  const top = (node) => {
    let n = node;
    let o = n;
    while (n) {
      if (n.tagName === "OL") {
        o = n;
      }
      n = n.parentElement;
    }
    return o;
  };
  const tree = (t) => {
    const a = $("article ol a").find((a) => tx(a) === t);
    return a && top(a);
  };
  const row = (t) => {
    const a = $("article ol a").find((a) => tx(a) === t);
    return a && a.closest("p");
  };
  const btn = (t) => $("article button").find((b) => tx(b) === t);
  const big = () =>
    $("article ol").sort((a, b) => b.offsetHeight - a.offsetHeight)[0];
  // The journal with its postings shown (clicks the "Postings" toggle once if needed).
  const story = () => {
    const b = btn("Postings");
    if (b && !$(".journal .postings").some((n) => n.offsetHeight)) {
      if (!P.p) {
        P.p = 1;
        b.click();
      }
      return null;
    }
    return big();
  };
  const inp = (p) => $("header input").find((i) => i.placeholder.startsWith(p));
  const Y = "?time=2027";
  const q = encodeURIComponent(
    "SELECT payee, sum(position) WHERE account = 'Income:Frescoes' AND year = 2027 GROUP BY payee ORDER BY payee",
  );
  // ---------- the stops: [page, how to find the target, title, text, concept] ----------
  const S = [
    [
      `income_statement/${Y}`,
      () => group("Income Statement"),
      "The menu",
      "Every page here is a different view of one list of transactions. Nothing is typed twice. The top group holds the main reports, and we will visit each one.",
      "Concept: books of account. Record once, report many ways.",
    ],
    [
      `income_statement/${Y}`,
      () => inp("Time"),
      "The Time box",
      "It is set to 2027, so you see one year only. Accounts always cover a stated period, so that one year can be compared fairly with the next. Type 2026 to switch, or clear it for everything.",
      "Concept: the accounting period.",
    ],
    [
      `income_statement/${Y}`,
      () => tree("Income"),
      "Income",
      "£67,100 of frescoes finished in 2027. Not cash received: finished. Deposits do not count until the work is done, and the Count is included in full even though he never paid it all.",
      "Concept: accruals. Income is recorded when earned, not when paid.",
    ],
    [
      `income_statement/${Y}`,
      () => tree("Expenses"),
      "Expenses",
      "What it cost to earn that income. Look for Depreciation: the scaffolding was paid for in April, but only one third of its cost is charged to this year, because it will last three.",
      "Concept: matching. Costs belong to the years they help.",
    ],
    [
      `income_statement/${Y}`,
      () => row("Net Profit"),
      "Net Profit",
      "Income less expenses: 67,100 − 50,282 = £16,818. Dividends are not in here. They are a share-out of profit afterwards, not a cost of making it.",
      "Concept: profit is not cash, and dividends are not expenses.",
    ],
    [
      `balance_sheet/${Y}`,
      () => tree("Assets"),
      "Balance Sheet: what we have",
      "The Income Statement covered a year. This is a single moment, 31 December 2027. There is £22,165 at bank, and scaffolding at £2,400: its cost less the part already used up.",
      "Concept: assets, shown at net book value.",
    ],
    [
      `balance_sheet/${Y}`,
      () => tree("Liabilities"),
      "What we owe",
      "£3,382 to the Doge, and £5,000 to San Marco. The deposit is a debt because we owe them a fresco. If we never painted it, we would have to give the money back.",
      "Concept: liabilities and deferred income.",
    ],
    [
      `balance_sheet/${Y}`,
      () => tree("Equity"),
      "What is left for the owners",
      "£16,183 belongs to Luca and Leo. It always works: 24,565 of assets = 8,382 owed + 16,183 of equity. That is why it is called a balance sheet.",
      "Concept: the accounting equation. Assets = liabilities + equity.",
    ],
    [
      `trial_balance/${Y}`,
      () => tree("Assets"),
      "Trial Balance",
      "Every account and its balance in one list, before it is arranged into reports. Accountants start here. If each debit has an equal credit, the whole list nets to zero.",
      "Concept: the trial balance proves the arithmetic, not the judgement.",
    ],
    [
      `journal/${Y}&filter=%23vanesio`,
      story,
      "The Journal: one story",
      "The diary of everything that happened. The #vanesio filter shows the Count from deposit to write-off; read it from the bottom up. Every entry has at least two lines, and they sum to zero.",
      "Concept: double entry. Every debit has a credit.",
    ],
    [
      "journal/?time=2027-01-01",
      big,
      "Green rows: the checks",
      "This is the Journal on New Year's Day. Each green row is a check: on this date, the account must hold exactly this much. Green means it agreed. A mistake would turn it red.",
      "Concept: reconciliation. Compare the books with the bank.",
    ],
    [
      `account/Assets:Bank/${Y}`,
      () => $("article svg")[0],
      "One account: the Bank",
      "Click any blue account name to land on a page like this. The line is cash through the year, and below it is every movement with a running balance. Spikes are customers paying; drops are wages.",
      "Concept: the ledger account. This is what you match to a bank statement.",
    ],
    [
      `query/?query_string=${q}`,
      () => $("article table")[0] || $("article ol")[0],
      "Query: ask your own question",
      "Here: how much did we bill each customer in 2027? Amounts are negative because income is a credit. After materials, the Count looked our best payer per hour of painting. After his bad debt, he was the worst.",
      "Concept: analysis. Totals hide stories; questions find them.",
    ],
    [
      "holdings/",
      () => group("Holdings"),
      "The second group",
      "You can mostly ignore these. Holdings and Commodities are for investments. Documents stores receipts and invoices beside the entries, which an auditor would love. Statistics counts what is in the file.",
      "Concept: supporting evidence. Every entry should have a paper behind it.",
    ],
    [
      "editor/",
      () => $("article .cm-editor").find(seen) || side("Editor"),
      "The Editor: the source",
      "The real books: one text file, where everything you have seen begins. This practice copy is read-only. In your own books, saving a change updates the reports.",
      "Concept: the audit trail. Who changed what, and can you undo it?",
    ],
    [
      `balance_sheet/${Y}`,
      null,
      "That is the whole house",
      "Three pages carry most of the weight. The Journal says what happened. The Income Statement says whether it made money. The Balance Sheet says where that leaves you. Everything else is a closer look.",
      "Read them in that order and you can read any set of books.",
    ],
  ];
  return S.map(([path, find, title, text, note]) => ({
    path,
    find,
    title,
    text,
    note,
    stage: "reports",
  }));
}

function place(box, spot, target) {
  const b = target.getBoundingClientRect();
  const left = Math.max(2, b.left - 5);
  const top = Math.max(2, b.top - 5);
  const right = Math.min(innerWidth - 2, b.right + 5);
  const bottom = Math.min(innerHeight - 2, b.bottom + 5);
  if (bottom <= top || right <= left) {
    return;
  }
  Object.assign(spot.style, {
    left: `${left}px`,
    top: `${top}px`,
    width: `${right - left}px`,
    height: `${bottom - top}px`,
  });
  spot.hidden = false;
  const w = box.offsetWidth,
    h = box.offsetHeight;
  const overlap = ([x, y]) =>
    Math.max(0, Math.min(x + w, right) - Math.max(x, left)) *
    Math.max(0, Math.min(y + h, bottom) - Math.max(y, top));
  const corners = [
    [innerWidth - w - 24, innerHeight - h - 24],
    [180, innerHeight - h - 24],
    [innerWidth - w - 24, 60],
    [180, 60],
  ];
  const [x, y] = corners
    .filter(([x]) => x + w <= innerWidth)
    .sort((a, b) => overlap(a) - overlap(b))[0];
  box.style.left = `${Math.max(0, x)}px`;
  box.style.top = `${Math.max(0, y)}px`;
  box.style.right = box.style.bottom = "auto";
}

const fireworks = (parent) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { stop() {}, end() {} };
  }
  const c = document.createElement("canvas"),
    g = c.getContext("2d"),
    inks = [
      "--warning",
      "--button-background",
      "--link-color",
      "--text-color",
    ].map((key) => getComputedStyle(parent).getPropertyValue(key).trim());
  c.id = "fava-eth-sky";
  c.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none";
  c.width = innerWidth;
  c.height = innerHeight;
  parent.prepend(c);
  let sparks = [],
    launching = true,
    live = true,
    next = 0,
    last = performance.now();
  const burst = () => {
    const x = c.width * (0.18 + Math.random() * 0.7),
      y = c.height * (0.12 + Math.random() * 0.38),
      ink = inks[Math.floor(Math.random() * inks.length)],
      v = 110 + Math.random() * 90;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2,
        k = v * (i % 2 ? 1 : 0.55);
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * k,
        vy: Math.sin(a) * k,
        life: 1,
        ink,
      });
    }
  };
  const frame = (now) => {
    if (!live) {
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (launching && now > next) {
      burst();
      next = now + 450 + Math.random() * 500;
    }
    g.clearRect(0, 0, c.width, c.height);
    sparks = sparks.filter((p) => {
      p.life -= dt / 1.9;
      return p.life > 0;
    });
    for (const p of sparks) {
      p.vx *= 1 - dt;
      p.vy = p.vy * (1 - dt) + 60 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      g.globalAlpha = Math.min(1, p.life * 1.6);
      g.fillStyle = p.ink;
      g.beginPath();
      g.arc(p.x, p.y, 1 + 2.4 * p.life, 0, 7);
      g.fill();
    }
    if (!launching && !sparks.length) {
      live = false;
      c.remove();
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return {
    stop() {
      launching = false;
    },
    end() {
      live = false;
      c.remove();
    },
  };
};

function play(name, createSteps) {
  const dialog = element("dialog");
  dialog.className = "studio-tour";
  dialog.setAttribute("aria-label", name);
  const frame = element("iframe");
  frame.title = "Read-only practice ledger";
  frame.sandbox = "allow-scripts allow-same-origin";
  const steps = createSteps(frame);
  const spot = element("div");
  spot.className = "spotlight";
  spot.hidden = true;
  const box = element("section");
  box.setAttribute("aria-label", "Guided tour");
  box.classList.toggle("typing", Boolean(steps[0].code));
  const label = element("small");
  const heading = element("h2");
  heading.setAttribute("aria-live", "polite");
  const body = element("p");
  const note = element("blockquote");
  const figures = element("strong");
  const controls = element("footer");
  box.append(label, heading, body, note, figures, controls);
  dialog.append(frame, spot, box);
  document.body.append(dialog);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0,
    paused = false,
    started = false,
    remaining = 0,
    target;
  let sky;
  let hidden = steps[0].code?.length ?? 0;
  const back = action("Back", () => show(index - 1));
  function setPaused(value, compact = false) {
    paused = value;
    if (paused) {
      sky?.end();
    }
    pause.textContent = paused ? "Resume" : "Pause";
    hide.textContent = compact ? "Show" : "Hide";
    box.classList.toggle("compact", compact);
    spot.hidden = true;
    if (compact) {
      box.removeAttribute("style");
    }
  }
  const pause = action("Pause", () => {
    setPaused(!paused);
    if (!paused) {
      load();
    }
  });
  const hide = action("Hide", () => {
    setPaused(true, !box.classList.contains("compact"));
  });
  const next = action("Next", () => show(index + 1));
  const close = action("Close", () => dialog.close());
  const restore = action("Put the editor back", () => dialog.close());

  function load() {
    const { path, stage } = steps[index];
    const url = new URL(
      `${stage}/el-tempo-xe-danaro-fresco-painting-ltd/${path}`,
      import.meta.url,
    );
    if (steps[index].code) {
      url.searchParams.set("hidden", String(steps[index].code.length));
    }
    target = null;
    if (frame.contentWindow.location.href !== url.href) {
      frame.contentWindow.location.replace(url);
    }
  }

  function show(n) {
    if (n < 0 || n >= steps.length) {
      return;
    }
    sky?.end();
    index = n;
    started = true;
    setPaused(false);
    box.removeAttribute("style");
    spot.hidden = true;
    const step = steps[n];
    hidden = reduced ? 0 : (step.code?.length ?? 0);
    if (step.stage === "thalers-9" && !reduced) {
      sky = fireworks(dialog);
    }
    label.textContent = `${name} · ${n + 1} of ${steps.length}`;
    heading.textContent = step.title;
    body.textContent = step.text;
    note.textContent = step.note;
    note.hidden = !step.note;
    figures.textContent = step.figures ?? "";
    back.disabled = n === 0;
    controls.replaceChildren(
      back,
      pause,
      hide,
      ...(n === steps.length - 1 ? (step.code ? [restore] : []) : [next]),
      close,
    );
    remaining = 3000 + step.text.split(" ").length * 280;
    load();
  }
  const timer = setInterval(() => {
    if (!started || paused) {
      return;
    }
    const step = steps[index];
    const doc = frame.contentDocument;
    if (!doc?.querySelector("aside")) {
      return;
    }
    if (step.code) {
      if (
        !doc.URL.includes(`/${step.stage}/`) ||
        !doc.querySelector(".cm-editor")
      ) {
        return;
      }
      const win = frame.contentWindow;
      hidden = Math.max(0, hidden - 18);
      doc.dispatchEvent(
        new win.CustomEvent("practice-reveal", { detail: hidden }),
      );
      if (hidden) {
        return;
      }
      if (remaining <= 0) {
        sky?.stop();
      }
    }
    if (step.find) {
      if (!target?.isConnected) {
        target = step.find();
        target?.scrollIntoView({ block: "nearest" });
      }
      if (target) {
        place(box, spot, target);
      }
    }
    remaining -= 100;
    if (!reduced && index < steps.length - 1 && remaining <= 0) {
      show(index + 1);
    }
  }, 100);
  dialog.onclose = () => {
    sky?.end();
    clearInterval(timer);
    dialog.remove();
  };
  dialog.showModal();
  load();
  label.textContent = name;
  heading.textContent = "Ready when you are";
  body.textContent = `${steps.length} stops in a read-only copy of the studio. Pause to read or hide the card to explore. Resume returns to the same stop.`;
  note.textContent =
    "Close to return to your own books exactly where you left them.";
  controls.append(
    action("Start", () => show(0)),
    close,
  );
}

const cards = await fetch(new URL("cards", import.meta.url)).then((response) =>
  response.json(),
);
const tours = {
  reports: ["Tour the reports", reports],
  replay: ["Replay 2027", () => cards.replay],
  thalers: ["The Contessa’s thalers", () => cards.thalers],
};
function launch(id) {
  const tour = tours[id];
  if (tour && !document.querySelector(".studio-tour")) {
    if (cards[id]?.length === 0) {
      window.alert(
        "This lesson requires the original studio closing balances.",
      );
      return;
    }
    play(...tour);
  }
}
function menus() {
  for (const container of document.querySelectorAll("aside,.help-sidebar")) {
    if (container.querySelector(".studio-menu")) {
      continue;
    }
    const menu = element("details");
    menu.className = "studio-menu";
    menu.open = container.matches(".help-sidebar");
    menu.append(element("summary", "Guided tours"));
    for (const [id, [name]] of Object.entries(tours)) {
      const button = action(name, () => launch(id));
      button.className = "link";
      menu.append(button);
    }
    container.append(menu);
  }
}
new MutationObserver(menus).observe(document.body, {
  childList: true,
  subtree: true,
});
menus();
const url = new URL(location.href);
const id = url.searchParams.get("launch");
if (id && Object.hasOwn(tours, id)) {
  url.searchParams.delete("launch");
  history.replaceState(history.state, "", url);
  launch(id);
}

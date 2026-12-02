/* =========================================================
   MoneyVerse — Interactive Economics & Banking Logic
   ========================================================= */

// Helper: Format Indian Rupees
const formatINR = (num) => "₹" + Math.round(num).toLocaleString("en-IN");

/* ---------- 1. Theme & Grade Mode Switcher ---------- */
const themeToggle = document.getElementById("themeToggle");
const htmlEl = document.documentElement;

themeToggle.addEventListener("click", () => {
  const isDark = htmlEl.getAttribute("data-theme") === "dark";
  htmlEl.setAttribute("data-theme", isDark ? "light" : "dark");
  themeToggle.textContent = isDark ? "🌙" : "☀️";
});

const gradeBtns = document.querySelectorAll(".grade-btn");
const gradeElements = document.querySelectorAll("[data-grades]");

gradeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    gradeBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const selected = btn.dataset.grade;

    gradeElements.forEach((el) => {
      const allowed = el.dataset.grades.split(" ");
      el.classList.toggle("hidden", selected !== "all" && !allowed.includes(selected));
    });
  });
});

/* ---------- 2. Evolution of Money Timeline ---------- */
const eraData = {
  barter: {
    title: "🌾 Barter System (Pre-Currency Era)",
    desc: "Direct exchange of goods for goods without any common medium of exchange.",
    pros: "Simple in tiny self-sufficient communities; requires no issuing authority.",
    cons: "Requires Double Coincidence of Wants, lacks a common measure of value, and goods are hard to store or divide."
  },
  metallic: {
    title: "🪙 Metallic Coins (Gold, Silver & Copper)",
    desc: "Standardized coins stamped by rulers with intrinsic metallic value.",
    pros: "Durable, divisible, portable in small amounts, and universally trusted.",
    cons: "Heavy for large-value trade, scarce metal supply, and vulnerable to debasement."
  },
  paper: {
    title: "💵 Paper Currency (Fiat Money)",
    desc: "Currency notes backed by government law (Legal Tender) rather than precious metals.",
    pros: "Lightweight, easy to print and transport, and allows flexible monetary policy.",
    cons: "Over-issuance can trigger inflation; physical notes can wear out or be counterfeited."
  },
  bank: {
    title: "🏦 Bank Money (Demand Deposits & Cheques)",
    desc: "Money held in bank accounts transferable via cheques, drafts, and debit cards.",
    pros: "Safe from theft, earns interest, and enables commercial banks to create credit.",
    cons: "Requires banking infrastructure and trust in financial institutions."
  },
  digital: {
    title: "📱 Digital Money (UPI & RBI e₹ CBDC)",
    desc: "Instant electronic transfers through UPI and central bank-issued Digital Rupee (e₹).",
    pros: "24/7 instant settlement, zero/low transaction cost, transparent, and promotes financial inclusion.",
    cons: "Requires internet/smartphone access and strong cybersecurity awareness."
  }
};

const eraDisplay = document.getElementById("eraDisplay");
const timelineNodes = document.querySelectorAll(".timeline-node");

function renderEra(key) {
  const era = eraData[key];
  eraDisplay.innerHTML = `
    <h3>${era.title}</h3>
    <p>${era.desc}</p>
    <div class="era-meta">
      <div class="era-box"><strong>✅ Key Advantage:</strong><p>${era.pros}</p></div>
      <div class="era-box"><strong>⚠️ Key Limitation:</strong><p>${era.cons}</p></div>
    </div>
  `;
}

timelineNodes.forEach((node) => {
  node.addEventListener("click", () => {
    timelineNodes.forEach((n) => n.classList.remove("active"));
    node.classList.add("active");
    renderEra(node.dataset.era);
  });
});
renderEra("barter");

/* ---------- 3. Flip Cards & M1-M4 Money Supply ---------- */
document.querySelectorAll(".flip-card").forEach((card) => {
  card.addEventListener("click", () => card.classList.toggle("flipped"));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      card.classList.toggle("flipped");
    }
  });
});

const supplyData = {
  M1: {
    label: "Narrow Money (Most Liquid)",
    formula: "M1 = C (Currency with Public) + DD (Demand Deposits with Banks) + OD (Other Deposits with RBI)",
    note: "Directly usable for day-to-day transactions. Highest liquidity among all measures."
  },
  M2: {
    label: "Narrow Money + Post Office Savings",
    formula: "M2 = M1 + Savings Deposits with Post Office Savings Banks",
    note: "Slightly broader than M1, capturing household savings held in post offices."
  },
  M3: {
    label: "Broad Money (Most Widely Used by RBI)",
    formula: "M3 = M1 + Net Time Deposits (Fixed Deposits) with Commercial Banks",
    note: "Known as Aggregate Monetary Resources; primary indicator tracked for macroeconomic policy."
  },
  M4: {
    label: "Broadest Measure (Least Liquid)",
    formula: "M4 = M3 + Total Deposits with Post Office Savings Organizations (excluding NSC)",
    note: "Includes all bank and post office deposits; lowest overall liquidity."
  }
};

const supplyContent = document.getElementById("supplyContent");
const supplyBtns = document.querySelectorAll(".supply-btn");

function renderSupply(measure) {
  const item = supplyData[measure];
  supplyContent.innerHTML = `
    <strong>${measure} — ${item.label}</strong>
    <div class="supply-formula">${item.formula}</div>
    <p>${item.note}</p>
  `;
}

supplyBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    supplyBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderSupply(btn.dataset.measure);
  });
});
renderSupply("M1");

/* ---------- 4. Credit Creation Simulator ---------- */
const depositSlider = document.getElementById("initialDeposit");
const lrrSlider = document.getElementById("lrrSlider");
const depositVal = document.getElementById("depositVal");
const lrrVal = document.getElementById("lrrVal");
const multiplierOut = document.getElementById("multiplierOut");
const totalDepositsOut = document.getElementById("totalDepositsOut");
const totalLoansOut = document.getElementById("totalLoansOut");
const creditTableBody = document.getElementById("creditTableBody");

const creditCtx = document.getElementById("creditChart").getContext("2d");
const creditChart = new Chart(creditCtx, {
  type: "bar",
  data: {
    labels: [],
    datasets: [
      { label: "Deposits (₹)", data: [], backgroundColor: "#2563eb", borderRadius: 6 },
      { label: "Loans (₹)", data: [], backgroundColor: "#10b981", borderRadius: 6 }
    ]
  },
  options: {
    responsive: true,
    scales: { y: { beginAtZero: true } }
  }
});

function updateCreditSim() {
  const initial = Number(depositSlider.value);
  const lrr = Number(lrrSlider.value) / 100;
  const multiplier = 1 / lrr;
  const totalDeposits = initial * multiplier;
  const totalLoans = totalDeposits - initial;

  depositVal.textContent = formatINR(initial);
  lrrVal.textContent = `${lrrSlider.value}%`;
  multiplierOut.textContent = `${multiplier.toFixed(2)}x`;
  totalDepositsOut.textContent = formatINR(totalDeposits);
  totalLoansOut.textContent = formatINR(totalLoans);

  const labels = [];
  const depositsArr = [];
  const loansArr = [];
  let rowsHTML = "";
  let currentDeposit = initial;

  for (let round = 1; round <= 6; round++) {
    const reserve = currentDeposit * lrr;
    const loan = currentDeposit - reserve;
    labels.push(`Round ${round}`);
    depositsArr.push(Math.round(currentDeposit));
    loansArr.push(Math.round(loan));

    rowsHTML += `
      <tr>
        <td>Round ${round}</td>
        <td>${formatINR(currentDeposit)}</td>
        <td>${formatINR(reserve)}</td>
        <td>${formatINR(loan)}</td>
      </tr>
    `;
    currentDeposit = loan;
  }

  rowsHTML += `
    <tr class="total-row">
      <td>Total (All Rounds)</td>
      <td>${formatINR(totalDeposits)}</td>
      <td>${formatINR(initial)}</td>
      <td>${formatINR(totalLoans)}</td>
    </tr>
  `;

  creditTableBody.innerHTML = rowsHTML;
  creditChart.data.labels = labels;
  creditChart.data.datasets[0].data = depositsArr;
  creditChart.data.datasets[1].data = loansArr;
  creditChart.update();
}

depositSlider.addEventListener("input", updateCreditSim);
lrrSlider.addEventListener("input", updateCreditSim);
updateCreditSim();

/* ---------- 5. RBI Monetary Policy Control Room ---------- */
const repoSlider = document.getElementById("repoSlider");
const crrSlider = document.getElementById("crrSlider");
const slrSlider = document.getElementById("slrSlider");
const omoSelect = document.getElementById("omoSelect");
const repoVal = document.getElementById("repoVal");
const crrVal = document.getElementById("crrVal");
const slrVal = document.getElementById("slrVal");
const gaugeNeedle = document.getElementById("gaugeNeedle");
const rbiStatus = document.getElementById("rbiStatus");

function updateRBI() {
  const repo = Number(repoSlider.value);
  const crr = Number(crrSlider.value);
  const slr = Number(slrSlider.value);
  const omo = omoSelect.value;

  repoVal.textContent = `${repo.toFixed(2)}%`;
  crrVal.textContent = `${crr.toFixed(1)}%`;
  slrVal.textContent = `${slr.toFixed(1)}%`;

  // Higher rates tighten liquidity (shift left toward slowdown); lower rates expand liquidity (shift right toward inflation)
  let score = (6.5 - repo) * 14 + (4.5 - crr) * 6 + (18 - slr) * 2.5;
  if (omo === "buy") score += 18;
  if (omo === "sell") score -= 18;

  const angle = Math.max(-75, Math.min(75, score));
  gaugeNeedle.setAttribute("transform", `rotate(${angle}, 130, 130)`);

  let stance, detail;
  if (angle < -22) {
    stance = "❄️ Contractionary Policy (Tight Liquidity)";
    detail = "High policy rates and reserves reduce money supply. Borrowing becomes costlier, helping curb inflation, though short-term growth may slow.";
  } else if (angle > 22) {
    stance = "🔥 Expansionary Policy (High Liquidity)";
    detail = "Low policy rates and liquidity injection encourage loans and investment, boosting GDP growth—but watch out for demand-pull inflation!";
  } else {
    stance = "✅ Balanced / Neutral Stance";
    detail = "Money supply and credit flow are well aligned with steady economic growth and target inflation (4% ± 2%).";
  }

  rbiStatus.innerHTML = `<strong>${stance}</strong><p style="margin-top:0.4rem;">${detail}</p>`;
}

[repoSlider, crrSlider, slrSlider, omoSelect].forEach((el) =>
  el.addEventListener("input", updateRBI)
);

document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const preset = btn.dataset.preset;
    if (preset === "neutral") {
      repoSlider.value = 6.5;
      crrSlider.value = 4.5;
      slrSlider.value = 18;
      omoSelect.value = "neutral";
    } else if (preset === "inflation") {
      repoSlider.value = 8.5;
      crrSlider.value = 7.0;
      slrSlider.value = 21;
      omoSelect.value = "sell";
    } else if (preset === "recession") {
      repoSlider.value = 4.0;
      crrSlider.value = 3.0;
      slrSlider.value = 15;
      omoSelect.value = "buy";
    }
    updateRBI();
  });
});
updateRBI();

/* ---------- 6. Financial Literacy Calculators ---------- */
const ciPrincipal = document.getElementById("ciPrincipal");
const ciRate = document.getElementById("ciRate");
const ciYears = document.getElementById("ciYears");
const siTotal = document.getElementById("siTotal");
const ciTotal = document.getElementById("ciTotal");

const interestCtx = document.getElementById("interestChart").getContext("2d");
const interestChart = new Chart(interestCtx, {
  type: "line",
  data: {
    labels: [],
    datasets: [
      { label: "Simple Interest", data: [], borderColor: "#0ea5e9", tension: 0.2 },
      { label: "Compound Interest", data: [], borderColor: "#10b981", tension: 0.3 }
    ]
  },
  options: { responsive: true }
});

function updateInterestCalc() {
  const P = Math.max(0, Number(ciPrincipal.value));
  const r = Math.max(0, Number(ciRate.value)) / 100;
  const t = Math.max(1, Math.min(30, Number(ciYears.value)));

  const labels = [];
  const siSeries = [];
  const ciSeries = [];

  for (let yr = 0; yr <= t; yr++) {
    labels.push(`Yr ${yr}`);
    siSeries.push(Math.round(P * (1 + r * yr)));
    ciSeries.push(Math.round(P * Math.pow(1 + r, yr)));
  }

  siTotal.textContent = formatINR(siSeries[siSeries.length - 1]);
  ciTotal.textContent = formatINR(ciSeries[ciSeries.length - 1]);

  interestChart.data.labels = labels;
  interestChart.data.datasets[0].data = siSeries;
  interestChart.data.datasets[1].data = ciSeries;
  interestChart.update();
}

[ciPrincipal, ciRate, ciYears].forEach((el) => el.addEventListener("input", updateInterestCalc));
updateInterestCalc();

// Formal vs Informal Credit Comparison
const loanAmt = document.getElementById("loanAmt");
const formalRate = document.getElementById("formalRate");
const informalRate = document.getElementById("informalRate");
const creditComparison = document.getElementById("creditComparison");

function updateCreditCompare() {
  const amt = Math.max(0, Number(loanAmt.value));
  const fInt = (amt * Number(formalRate.value)) / 100;
  const iInt = (amt * Number(informalRate.value)) / 100;
  const maxInt = Math.max(fInt, iInt, 1);

  creditComparison.innerHTML = `
    <div class="bar-item">
      <div class="bar-label">
        <span>🏦 Formal Sector (Bank @ ${formalRate.value}%)</span>
        <span>${formatINR(fInt)} / yr</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill formal" style="width:${(fInt / maxInt) * 100}%"></div>
      </div>
    </div>
    <div class="bar-item">
      <div class="bar-label">
        <span>💸 Informal Sector (Moneylender @ ${informalRate.value}%)</span>
        <span>${formatINR(iInt)} / yr</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill informal" style="width:${(iInt / maxInt) * 100}%"></div>
      </div>
    </div>
    <div class="formula-box">
      Annual Savings with Formal Credit: <strong>${formatINR(Math.max(0, iInt - fInt))}</strong>
    </div>
  `;
}

[loanAmt, formalRate, informalRate].forEach((el) =>
  el.addEventListener("input", updateCreditCompare)
);
updateCreditCompare();

/* ---------- 7. Interactive Concept Quiz ---------- */
const quizBank = [
  {
    grade: "10",
    q: "What major problem of the barter system does money solve?",
    options: [
      "Lack of bank branches",
      "Double coincidence of wants",
      "High interest rates",
      "Foreign exchange fluctuations"
    ],
    answer: 1,
    explanation: "Money acts as a medium of exchange, removing the need for both parties to want each other's exact goods."
  },
  {
    grade: "10",
    q: "Which institution supervises the functioning of formal sources of loans in India?",
    options: ["SEBI", "NITI Aayog", "Reserve Bank of India (RBI)", "NABARD only"],
    answer: 2,
    explanation: "The RBI monitors banks to ensure they maintain cash balances and lend to small borrowers as well as big businesses."
  },
  {
    grade: "10",
    q: "What is collateral in a loan agreement?",
    options: [
      "Monthly interest paid to a bank",
      "An asset pledged by the borrower as security until the loan is repaid",
      "A government subsidy",
      "A type of digital wallet"
    ],
    answer: 1,
    explanation: "Collateral (such as land, house, or deposits) protects the lender if the borrower fails to repay."
  },
  {
    grade: "12",
    q: "If the Legal Reserve Ratio (LRR) is 25%, what is the value of the Money Multiplier?",
    options: ["2.5", "4", "5", "25"],
    answer: 1,
    explanation: "Money Multiplier = 1 / LRR = 1 / 0.25 = 4."
  },
  {
    grade: "12",
    q: "To control high inflation, the RBI should:",
    options: [
      "Decrease the Repo Rate",
      "Buy government securities in the open market",
      "Increase the Repo Rate and CRR",
      "Reduce Margin Requirements"
    ],
    answer: 2,
    explanation: "Raising Repo Rate and CRR reduces commercial banks' lending capacity, curbing excess demand and inflation."
  },
  {
    grade: "12",
    q: "Which measure of money supply is known as 'Broad Money' in India?",
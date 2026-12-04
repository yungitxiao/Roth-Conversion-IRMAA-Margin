const form = document.querySelector("#irmaaForm");
const moneyInputs = Array.from(document.querySelectorAll(".money-input"));

const irmaaSchedules = {
  "2026": {
    label: "Official 2026 Brackets",
    tiers: [
      { name: "Tier 0 (Standard)", singleMax: 109000, marriedMax: 218000, mfsMax: 109000, annualPerPerson: 0 },
      { name: "Tier 1", singleMax: 137000, marriedMax: 274000, mfsMax: 391000, annualPerPerson: 1150.80 },
      { name: "Tier 2", singleMax: 171000, marriedMax: 342000, mfsMax: 391000, annualPerPerson: 2893.20 },
      { name: "Tier 3", singleMax: 205000, marriedMax: 410000, mfsMax: 391000, annualPerPerson: 4635.60 },
      { name: "Tier 4", singleMax: 500000, marriedMax: 750000, mfsMax: 391000, annualPerPerson: 6376.80 },
      { name: "Tier 5 (Top)", singleMax: Infinity, marriedMax: Infinity, mfsMax: Infinity, annualPerPerson: 6956.40 }
    ]
  },
  "2027": {
    label: "Official 2027 Brackets",
    tiers: [
      { name: "Tier 0 (Standard)", singleMax: 112000, marriedMax: 224000, mfsMax: 112000, annualPerPerson: 0 },
      { name: "Tier 1", singleMax: 141000, marriedMax: 282000, mfsMax: 388000, annualPerPerson: 1189.20 },
      { name: "Tier 2", singleMax: 177000, marriedMax: 354000, mfsMax: 388000, annualPerPerson: 2989.20 },
      { name: "Tier 3", singleMax: 212000, marriedMax: 424000, mfsMax: 388000, annualPerPerson: 4788.00 },
      { name: "Tier 4", singleMax: 500000, marriedMax: 750000, mfsMax: 388000, annualPerPerson: 6586.80 },
      { name: "Tier 5 (Top)", singleMax: Infinity, marriedMax: Infinity, mfsMax: Infinity, annualPerPerson: 7185.60 }
    ]
  },
  "2028": {
    label: "Projected 2028 (~2.7% CPI)",
    tiers: [
      { name: "Tier 0 (Standard)", singleMax: 115000, marriedMax: 230000, mfsMax: 115000, annualPerPerson: 0 },
      { name: "Tier 1", singleMax: 145000, marriedMax: 290000, mfsMax: 395000, annualPerPerson: 1221.60 },
      { name: "Tier 2", singleMax: 181000, marriedMax: 362000, mfsMax: 395000, annualPerPerson: 3070.80 },
      { name: "Tier 3", singleMax: 217000, marriedMax: 434000, mfsMax: 395000, annualPerPerson: 4918.80 },
      { name: "Tier 4", singleMax: 510000, marriedMax: 765000, mfsMax: 395000, annualPerPerson: 6766.80 },
      { name: "Tier 5 (Top)", singleMax: Infinity, marriedMax: Infinity, mfsMax: Infinity, annualPerPerson: 7381.20 }
    ]
  }
};

function money(value) {
  const sign = value < 0 ? "-" : "";
  return sign + new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(Math.round(Math.abs(value || 0)));
}

function moneyExact(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value || 0);
}

function formatPlainNumber(value) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0
  }).format(Math.round(value || 0));
}

function cleanMoneyInput(input) {
  const raw = input.value.replace(/[^\d]/g, "");
  input.value = raw === "" ? "" : formatPlainNumber(Number(raw));
}

function numberValue(formData, key) {
  const value = Number(String(formData.get(key)).replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function calcTaxableSocialSecurity(grossSs, otherProvisionalIncome, filingStatus) {
  if (grossSs <= 0) return 0;
  const combinedIncome = otherProvisionalIncome + 0.5 * grossSs;

  if (filingStatus === "mfs") {
    return Math.min(0.85 * grossSs, 0.85 * combinedIncome);
  }

  const base1 = filingStatus === "married" ? 32000 : 25000;
  const base2 = filingStatus === "married" ? 44000 : 34000;

  if (combinedIncome <= base1) return 0;
  if (combinedIncome <= base2) {
    return Math.min(0.5 * grossSs, 0.5 * (combinedIncome - base1));
  }

  const tier1Max = filingStatus === "married" ? 6000 : 4500;
  const taxable = 0.85 * (combinedIncome - base2) + Math.min(tier1Max, 0.5 * grossSs);
  return Math.min(0.85 * grossSs, taxable);
}

function getTierLimit(tier, filingStatus) {
  if (filingStatus === "married") return tier.marriedMax;
  if (filingStatus === "mfs") return tier.mfsMax;
  return tier.singleMax;
}

function findTierIndex(magi, tiers, filingStatus) {
  for (let i = 0; i < tiers.length; i++) {
    if (magi <= getTierLimit(tiers[i], filingStatus)) {
      return i;
    }
  }
  return tiers.length - 1;
}
function getInputs() {
  const fd = new FormData(form);
  return {
    filingStatus: fd.get("filingStatus"),
    spousesOnMedicare: Number(fd.get("spousesOnMedicare")) || 1,
    benchmarkYear: fd.get("benchmarkYear"),
    safetyBuffer: numberValue(fd, "safetyBuffer"),
    grossSocialSecurity: numberValue(fd, "grossSocialSecurity"),
    rmdAndPension: numberValue(fd, "rmdAndPension"),
    investmentIncome: numberValue(fd, "investmentIncome"),
    taxExemptInterest: numberValue(fd, "taxExemptInterest"),
    otherAgi: numberValue(fd, "otherAgi"),
    plannedConversion: numberValue(fd, "plannedConversion")
  };
}

function calculate(inputs) {
  const schedule = irmaaSchedules[inputs.benchmarkYear] || irmaaSchedules["2028"];
  const tiers = schedule.tiers;
  const activeSpouses = inputs.filingStatus === "married" ? inputs.spousesOnMedicare : 1;
  const nonSsOtherMagi = inputs.rmdAndPension + inputs.investmentIncome + inputs.taxExemptInterest + inputs.otherAgi;

  const taxableSsWithConversion = calcTaxableSocialSecurity(
    inputs.grossSocialSecurity,
    nonSsOtherMagi + inputs.plannedConversion,
    inputs.filingStatus
  );

  const taxableSsBaseline = calcTaxableSocialSecurity(
    inputs.grossSocialSecurity,
    nonSsOtherMagi,
    inputs.filingStatus
  );
  const baselineMagi = taxableSsBaseline + nonSsOtherMagi;

  const baseTierIdx = findTierIndex(baselineMagi, tiers, inputs.filingStatus);
  const baseTier = tiers[baseTierIdx];
  const rawCeiling = getTierLimit(baseTier, inputs.filingStatus);
  const effectiveCeiling = Number.isFinite(rawCeiling)
    ? Math.max(0, rawCeiling - inputs.safetyBuffer)
    : Infinity;

  const maxTaxableSs = calcTaxableSocialSecurity(
    inputs.grossSocialSecurity,
    Math.max(nonSsOtherMagi, effectiveCeiling - 0.85 * inputs.grossSocialSecurity),
    inputs.filingStatus
  );
  const magiFloorForMaxConv = maxTaxableSs + nonSsOtherMagi;
  const maxSafeConversion = Number.isFinite(effectiveCeiling)
    ? Math.max(0, effectiveCeiling - magiFloorForMaxConv)
    : Infinity;

  const totalMagi = taxableSsWithConversion + nonSsOtherMagi + inputs.plannedConversion;
  const finalTierIdx = findTierIndex(totalMagi, tiers, inputs.filingStatus);
  const finalTier = tiers[finalTierIdx];

  const remainingMargin = Number.isFinite(effectiveCeiling)
    ? effectiveCeiling - totalMagi
    : Infinity;

  const annualSurcharge = finalTier.annualPerPerson * activeSpouses;
  const baseSurcharge = baseTier.annualPerPerson * activeSpouses;
  const addedSurcharge = Math.max(0, annualSurcharge - baseSurcharge);

  return {
    schedule,
    tiers,
    activeSpouses,
    taxableSsWithConversion,
    nonSsOtherMagi,
    baselineMagi,
    baseTierIdx,
    baseTier,
    rawCeiling,
    effectiveCeiling,
    maxSafeConversion,
    totalMagi,
    finalTierIdx,
    finalTier,
    remainingMargin,
    annualSurcharge,
    addedSurcharge
  };
}

function render() {
  const inputs = getInputs();
  const r = calculate(inputs);

  document.querySelector("#benchmarkBadge").textContent = r.schedule.label;
  document.querySelector("#tableYearLabel").textContent = r.schedule.label;
  document.querySelector("#baseTierName").textContent = r.baseTier.name;
  document.querySelector("#targetCeilingTier").textContent = r.baseTier.name;

  document.querySelector("#maxSafeConversion").textContent =
    Number.isFinite(r.maxSafeConversion) ? money(r.maxSafeConversion) : "Unlimited";

  document.querySelector("#remainingMargin").textContent =
    Number.isFinite(r.remainingMargin) ? money(r.remainingMargin) : "Unlimited";

  document.querySelector("#annualSurcharge").textContent = moneyExact(r.annualSurcharge);
  document.querySelector("#taxableSsOut").textContent = money(r.taxableSsWithConversion);
  document.querySelector("#otherMagiOut").textContent = money(r.nonSsOtherMagi);
  document.querySelector("#baselineMagiOut").textContent = money(r.baselineMagi);
  document.querySelector("#plannedConvOut").textContent = money(inputs.plannedConversion);
  document.querySelector("#totalMagiOut").textContent = money(r.totalMagi);
  document.querySelector("#targetCeilingOut").textContent =
    Number.isFinite(r.rawCeiling) ? money(r.rawCeiling) : "No upper limit";
  document.querySelector("#effectiveCeilingOut").textContent =
    Number.isFinite(r.effectiveCeiling) ? money(r.effectiveCeiling) : "No upper limit";

  const statusCard = document.querySelector("#statusCard");
  const statusLabel = document.querySelector("#statusLabel");
  statusCard.classList.remove("status-warn", "status-danger");

  if (r.finalTierIdx > r.baseTierIdx) {
    statusCard.classList.add("status-danger");
    statusLabel.textContent = "CLIFF CROSSED - JUMPS TO " + r.finalTier.name.toUpperCase() + " (+" + moneyExact(r.addedSurcharge) + "/YR)";
  } else if (Number.isFinite(r.remainingMargin) && r.remainingMargin < 0) {
    statusCard.classList.add("status-warn");
    statusLabel.textContent = "INSIDE SAFETY BUFFER - WITHIN " + money(inputs.safetyBuffer) + " OF CLIFF";
  } else {
    statusLabel.textContent = "SAFE - STAYS IN " + r.baseTier.name.toUpperCase();
  }

  const tbody = document.querySelector("#tierTableBody");
  tbody.innerHTML = "";
  r.tiers.forEach((tier, idx) => {
    const limit = getTierLimit(tier, inputs.filingStatus);
    const prevLimit = idx === 0 ? 0 : getTierLimit(r.tiers[idx - 1], inputs.filingStatus);
    const rangeText = idx === 0
      ? "Up to " + money(limit)
      : Number.isFinite(limit)
        ? money(prevLimit + 1) + " - " + money(limit)
        : "Over " + money(prevLimit);

    const tr = document.createElement("tr");
    if (idx === r.finalTierIdx) tr.classList.add("active-tier-row");

    const cells = [
      { text: tier.name, cls: "" },
      { text: rangeText, cls: "" },
      { text: moneyExact(tier.annualPerPerson), cls: "num" },
      { text: moneyExact(tier.annualPerPerson * r.activeSpouses), cls: "num" }
    ];
    cells.forEach((c) => {
      const td = document.createElement("td");
      td.textContent = c.text;
      if (c.cls) td.className = c.cls;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  const note = document.querySelector("#advisorNote");
  if (r.finalTierIdx > r.baseTierIdx) {
    const overBy = r.totalMagi - r.rawCeiling;
    note.textContent = "Your planned conversion puts projected 2026 MAGI " + money(overBy) + " over the " + r.baseTier.name + " ceiling, triggering " + moneyExact(r.addedSurcharge) + "/year in extra 2028 Medicare premiums (" + r.activeSpouses + " spouse" + (r.activeSpouses > 1 ? "s" : "") + "). Reducing your conversion to " + money(r.maxSafeConversion) + " keeps you safely below the cliff with your " + money(inputs.safetyBuffer) + " cushion.";
  } else {
    note.textContent = "Your planned conversion keeps projected 2026 MAGI " + money(r.rawCeiling - r.totalMagi) + " below the " + r.baseTier.name + " hard cliff (including your " + money(inputs.safetyBuffer) + " safety cushion). Tip: Switch the benchmark dropdown to Official 2027 Brackets if you want a conservative inflation-free floor.";
  }
}

moneyInputs.forEach((input) => {
  cleanMoneyInput(input);
  input.addEventListener("input", () => {
    cleanMoneyInput(input);
    render();
  });
});

form.addEventListener("input", (e) => {
  if (!e.target.classList.contains("money-input")) render();
});
form.addEventListener("change", render);

render();

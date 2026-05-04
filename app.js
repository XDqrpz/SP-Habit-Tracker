const DAILY_WASTE_LB = 4.9;
const STORAGE_KEY = "spHabitCalculatorWeek";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const actions = [
  {
    id: "walk-bike",
    category: "transport",
    icon: "bike",
    mark: "T",
    title: "Replace driving with walking or biking",
    description: "Enter miles you walked or biked instead of driving.",
    fields: [{ key: "miles", label: "Miles replaced", type: "number", value: 5, min: 0, step: 0.1 }],
    calc: ({ miles }) => ({ co2: miles * 0.866, waste: 0, water: miles * 0.7 })
  },
  {
    id: "transit",
    category: "transport",
    icon: "bus",
    mark: "T",
    title: "Take bus or train instead of driving",
    description: "Public transit still has emissions, so this counts the average savings compared with solo driving.",
    fields: [{ key: "miles", label: "Miles switched to transit", type: "number", value: 10, min: 0, step: 0.1 }],
    calc: ({ miles }) => ({ co2: miles * 0.52, waste: 0, water: 0 })
  },
  {
    id: "carpool",
    category: "transport",
    icon: "car",
    mark: "T",
    title: "Carpool instead of driving alone",
    description: "Share a ride and divide the trip emissions between people.",
    fields: [
      { key: "miles", label: "Trip miles", type: "number", value: 12, min: 0, step: 0.1 },
      { key: "people", label: "People in the car", type: "number", value: 2, min: 2, step: 1 }
    ],
    calc: ({ miles, people }) => ({ co2: miles * 0.866 * (1 - 1 / Math.max(people, 2)), waste: 0, water: 0 })
  },
  {
    id: "flight",
    category: "transport",
    icon: "plane",
    mark: "T",
    title: "Skip or replace a flight",
    description: "Estimate the climate benefit of avoiding air travel.",
    fields: [{ key: "miles", label: "Flight miles avoided", type: "number", value: 500, min: 0, step: 10 }],
    calc: ({ miles }) => ({ co2: miles * 0.44, waste: 0, water: 0 })
  },
  {
    id: "beef-chicken",
    category: "food",
    icon: "drumstick",
    mark: "F",
    title: "Switch red meat to chicken",
    description: "Use this for meals where beef was replaced with white meat.",
    fields: [{ key: "servings", label: "Servings switched", type: "number", value: 3, min: 0, step: 1 }],
    calc: ({ servings }) => ({ co2: servings * 5.7, waste: 0, water: servings * 180 })
  },
  {
    id: "meat-plant",
    category: "food",
    icon: "leaf",
    mark: "F",
    title: "Choose a plant-based meal",
    description: "Counts a meal where meat was replaced with beans, grains, tofu, or vegetables.",
    fields: [{ key: "servings", label: "Meals switched", type: "number", value: 4, min: 0, step: 1 }],
    calc: ({ servings }) => ({ co2: servings * 4.1, waste: 0, water: servings * 140 })
  },
  {
    id: "food-waste",
    category: "food",
    icon: "apple",
    mark: "F",
    title: "Prevent food waste",
    description: "For leftovers eaten, food donated, or groceries saved before spoiling.",
    fields: [{ key: "pounds", label: "Pounds of food saved", type: "number", value: 2, min: 0, step: 0.1 }],
    calc: ({ pounds }) => ({ co2: pounds * 2.55, waste: pounds, water: pounds * 25 })
  },
  {
    id: "led",
    category: "home",
    icon: "bulb",
    mark: "H",
    title: "Switch bulbs to LEDs",
    description: "Estimate savings for replacing incandescent bulbs with LEDs for one month.",
    fields: [
      { key: "bulbs", label: "Bulbs switched", type: "number", value: 4, min: 0, step: 1 },
      { key: "hours", label: "Hours used per day", type: "number", value: 3, min: 0, step: 0.5 }
    ],
    calc: ({ bulbs, hours }) => ({ co2: bulbs * hours * 30 * 0.049, waste: 0, water: bulbs * hours * 0.18 })
  },
  {
    id: "thermostat",
    category: "home",
    icon: "thermostat",
    mark: "H",
    title: "Adjust the thermostat",
    description: "Lower heat or raise air conditioning so the system runs less.",
    fields: [
      { key: "degrees", label: "Degrees adjusted", type: "number", value: 2, min: 0, step: 1 },
      { key: "days", label: "Days kept up", type: "number", value: 7, min: 0, step: 1 }
    ],
    calc: ({ degrees, days }) => ({ co2: degrees * days * 1.6, waste: 0, water: 0 })
  },
  {
    id: "cold-laundry",
    category: "home",
    icon: "washer",
    mark: "H",
    title: "Wash clothes with cold water",
    description: "Most of a washer's energy goes into heating water.",
    fields: [{ key: "loads", label: "Laundry loads", type: "number", value: 3, min: 0, step: 1 }],
    calc: ({ loads }) => ({ co2: loads * 1.6, waste: 0, water: 0 })
  },
  {
    id: "line-dry",
    category: "home",
    icon: "shirt",
    mark: "H",
    title: "Air-dry laundry",
    description: "Skip the dryer for racks, hangers, or a clothesline.",
    fields: [{ key: "loads", label: "Loads air-dried", type: "number", value: 2, min: 0, step: 1 }],
    calc: ({ loads }) => ({ co2: loads * 3.3, waste: 0, water: 0 })
  },
  {
    id: "short-shower",
    category: "home",
    icon: "shower",
    mark: "H",
    title: "Take shorter showers",
    description: "Shorter hot showers save water and the energy used to heat it.",
    fields: [
      { key: "minutes", label: "Minutes cut per shower", type: "number", value: 5, min: 0, step: 1 },
      { key: "showers", label: "Number of showers", type: "number", value: 7, min: 0, step: 1 }
    ],
    calc: ({ minutes, showers }) => {
      const gallons = minutes * showers * 2.1;
      return { co2: gallons * 0.045, waste: 0, water: gallons };
    }
  },
  {
    id: "renewable",
    category: "home",
    icon: "bolt",
    mark: "H",
    title: "Use renewable electricity",
    description: "Enter electricity shifted to solar, wind, or a clean power plan.",
    fields: [{ key: "kwh", label: "kWh shifted", type: "number", value: 50, min: 0, step: 1 }],
    calc: ({ kwh }) => ({ co2: kwh * 0.82, waste: 0, water: kwh * 0.4 })
  },
  {
    id: "aluminum",
    category: "waste",
    icon: "can",
    mark: "W",
    title: "Recycle aluminum cans",
    description: "Aluminum has a large recycling benefit because making new aluminum is energy intensive.",
    fields: [{ key: "pounds", label: "Pounds recycled", type: "number", value: 1, min: 0, step: 0.1 }],
    calc: ({ pounds }) => ({ co2: pounds * 10.1, waste: pounds, water: 0 })
  },
  {
    id: "paper-cardboard",
    category: "waste",
    icon: "paper",
    mark: "W",
    title: "Recycle paper or cardboard",
    description: "Use this for clean cardboard, office paper, newspaper, or mixed paper.",
    fields: [{ key: "pounds", label: "Pounds recycled", type: "number", value: 5, min: 0, step: 0.1 }],
    calc: ({ pounds }) => ({ co2: pounds * 1.4, waste: pounds, water: pounds * 3 })
  },
  {
    id: "plastic",
    category: "waste",
    icon: "bottle",
    mark: "W",
    title: "Avoid single-use plastic",
    description: "Reusable bottles, bags, containers, and wrappers avoided.",
    fields: [{ key: "items", label: "Plastic items avoided", type: "number", value: 10, min: 0, step: 1 }],
    calc: ({ items }) => ({ co2: items * 0.22, waste: items * 0.025, water: items * 0.2 })
  },
  {
    id: "compost",
    category: "waste",
    icon: "compost",
    mark: "W",
    title: "Compost food scraps",
    description: "For food scraps or yard waste sent to compost instead of landfill.",
    fields: [{ key: "pounds", label: "Pounds composted", type: "number", value: 3, min: 0, step: 0.1 }],
    calc: ({ pounds }) => ({ co2: pounds * 0.42, waste: pounds, water: 0 })
  },
  {
    id: "secondhand",
    category: "shopping",
    icon: "hanger",
    mark: "S",
    title: "Buy clothing secondhand",
    description: "Counts avoided new clothing production.",
    fields: [{ key: "items", label: "Clothing items", type: "number", value: 2, min: 0, step: 1 }],
    calc: ({ items }) => ({ co2: items * 13.2, waste: items * 0.7, water: items * 700 })
  },
  {
    id: "repair",
    category: "shopping",
    icon: "wrench",
    mark: "S",
    title: "Repair instead of replacing",
    description: "Use for electronics, small appliances, shoes, backpacks, or furniture.",
    fields: [
      {
        key: "type",
        label: "Item type",
        type: "select",
        value: "small",
        options: [
          { value: "small", label: "Small item" },
          { value: "electronics", label: "Electronics" },
          { value: "furniture", label: "Furniture" }
        ]
      },
      { key: "items", label: "Items repaired", type: "number", value: 1, min: 0, step: 1 }
    ],
    calc: ({ type, items }) => {
      const factors = { small: 7, electronics: 80, furniture: 55 };
      const waste = { small: 1, electronics: 4, furniture: 20 };
      return { co2: items * factors[type], waste: items * waste[type], water: 0 };
    }
  }
];

const cards = document.querySelector("#cards");
let weekState = loadWeekState();
let activeDay = weekState.activeDay || DAYS[0];
let state = weekState.days[activeDay];
let activeFilter = "all";

function emptyWeekState() {
  const today = DAYS[(new Date().getDay() + 6) % 7];
  return {
    activeDay: today,
    days: DAYS.reduce((days, day) => {
      days[day] = {};
      return days;
    }, {})
  };
}

function loadWeekState() {
  const fallback = emptyWeekState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !saved.days) return fallback;
    DAYS.forEach((day) => {
      saved.days[day] = saved.days[day] || {};
    });
    saved.activeDay = DAYS.includes(saved.activeDay) ? saved.activeDay : DAYS[0];
    return saved;
  } catch {
    return fallback;
  }
}

function saveWeekState() {
  weekState.activeDay = activeDay;
  weekState.days[activeDay] = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(weekState));
  } catch {
    // The calculator still works for the current visit if browser storage is unavailable.
  }
}

function fmt(value, digits = 1) {
  if (!Number.isFinite(value)) return "0";
  const rounded = Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);
  return rounded.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function iconSvg(name) {
  const icons = {
    bike: '<circle cx="7" cy="18" r="4"></circle><circle cx="19" cy="18" r="4"></circle><path d="M7 18l4-8h4l4 8M11 10l3 8M13 10l-3-3M15 10l3-2"></path>',
    bus: '<rect x="5" y="5" width="14" height="14" rx="2"></rect><path d="M8 9h8M8 13h8"></path><circle cx="9" cy="19" r="1"></circle><circle cx="17" cy="19" r="1"></circle>',
    car: '<path d="M4 15h2l2-5h8l2 5h2"></path><path d="M6 15v4h12v-4"></path><circle cx="8" cy="19" r="1.5"></circle><circle cx="16" cy="19" r="1.5"></circle>',
    plane: '<path d="M3 12l18-7-7 18-3-8-8-3z"></path><path d="M11 15l4-4"></path>',
    drumstick: '<path d="M8 13c-2-3 0-7 4-8 4-1 8 2 7 6-1 4-5 6-8 4"></path><path d="M8 13l-4 4"></path><path d="M4 17c-2 0-2 3 0 3 0 2 3 2 3 0l3-3"></path>',
    leaf: '<path d="M20 4c-8 1-14 5-15 14 8 1 13-3 15-14z"></path><path d="M5 18c4-5 8-8 15-14"></path>',
    apple: '<path d="M12 8c-4-3-8 1-7 6 1 5 4 8 7 6 3 2 6-1 7-6 1-5-3-9-7-6z"></path><path d="M12 8c0-3 2-4 4-4"></path>',
    bulb: '<path d="M8 10a4 4 0 118 0c0 3-2 4-2 6h-4c0-2-2-3-2-6z"></path><path d="M10 19h4M10 22h4"></path>',
    thermostat: '<path d="M10 14V5a3 3 0 016 0v9a5 5 0 11-6 0z"></path><path d="M13 7v9"></path>',
    washer: '<rect x="5" y="4" width="14" height="18" rx="2"></rect><circle cx="12" cy="14" r="5"></circle><path d="M8 7h2M13 7h3"></path>',
    shirt: '<path d="M8 5l4 2 4-2 4 4-3 3-1-1v10H8V11l-1 1-3-3 4-4z"></path>',
    shower: '<path d="M7 7a5 5 0 0110 0"></path><path d="M17 7h3v3"></path><path d="M8 13v1M12 13v1M16 13v1M8 18v1M12 18v1M16 18v1"></path>',
    bolt: '<path d="M13 2L5 14h6l-1 8 9-13h-6l1-7z"></path>',
    can: '<ellipse cx="12" cy="5" rx="6" ry="2"></ellipse><path d="M6 5v14c0 1 3 2 6 2s6-1 6-2V5"></path><path d="M6 12c0 1 3 2 6 2s6-1 6-2"></path>',
    paper: '<path d="M6 3h9l3 3v15H6V3z"></path><path d="M15 3v4h4M9 11h6M9 15h6"></path>',
    bottle: '<path d="M10 3h4v4l2 3v10c0 1-1 2-2 2h-4c-1 0-2-1-2-2V10l2-3V3z"></path><path d="M10 7h4M8 14h8"></path>',
    compost: '<path d="M4 17c5 4 13 3 16-4"></path><path d="M6 14c3-6 9-8 14-7-1 6-5 10-12 10"></path><path d="M6 14l6-1"></path>',
    hanger: '<path d="M12 8a2 2 0 10-2-2"></path><path d="M12 8v2L4 17h16l-8-7"></path>',
    wrench: '<path d="M15 5a5 5 0 006 6l-9 9a3 3 0 01-4-4l9-9z"></path><circle cx="9" cy="18" r="1"></circle>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.leaf}</svg>`;
}

function fieldValue(action, key, sourceState = state) {
  const saved = sourceState[action.id]?.[key];
  const field = action.fields.find((item) => item.key === key);
  return saved ?? field.value;
}

function readValues(action, sourceState = state) {
  const values = {};
  action.fields.forEach((field) => {
    const raw = fieldValue(action, field.key, sourceState);
    values[field.key] = field.type === "select" ? raw : Math.max(0, Number(raw) || 0);
  });
  return values;
}

function resultFor(action, sourceState = state) {
  const checked = sourceState[action.id]?.checked;
  if (!checked) return { co2: 0, waste: 0, water: 0 };
  const result = action.calc(readValues(action, sourceState));
  return {
    co2: Math.max(0, result.co2 || 0),
    waste: Math.max(0, result.waste || 0),
    water: Math.max(0, result.water || 0)
  };
}

function totals(sourceState = state) {
  return actions.reduce(
    (sum, action) => {
      const result = resultFor(action, sourceState);
      sum.co2 += result.co2;
      sum.waste += result.waste;
      sum.water += result.water;
      return sum;
    },
    { co2: 0, waste: 0, water: 0 }
  );
}

function weeklyTotals() {
  return DAYS.reduce(
    (sum, day) => {
      const result = totals(weekState.days[day]);
      sum.co2 += result.co2;
      sum.waste += result.waste;
      sum.water += result.water;
      return sum;
    },
    { co2: 0, waste: 0, water: 0 }
  );
}

function wastePercent(waste) {
  return Math.min(999, (waste / DAILY_WASTE_LB) * 100);
}

function renderCards() {
  cards.innerHTML = actions
    .map((action) => {
      const isChecked = Boolean(state[action.id]?.checked);
      const result = resultFor(action);
      const fields = action.fields
        .map((field) => {
          const value = fieldValue(action, field.key);
          if (field.type === "select") {
            const options = field.options
              .map((option) => `<option value="${option.value}" ${option.value === value ? "selected" : ""}>${option.label}</option>`)
              .join("");
            return `
              <div class="field">
                <label for="${action.id}-${field.key}">${field.label}</label>
                <select id="${action.id}-${field.key}" data-action="${action.id}" data-key="${field.key}">${options}</select>
              </div>
            `;
          }
          return `
            <div class="field">
              <label for="${action.id}-${field.key}">${field.label}</label>
              <input id="${action.id}-${field.key}" type="${field.type}" value="${value}" min="${field.min}" step="${field.step}" data-action="${action.id}" data-key="${field.key}" />
            </div>
          `;
        })
        .join("");

      return `
        <article class="choice-card ${isChecked ? "active" : ""}" data-category="${action.category}">
          <div class="card-head">
            <div class="category-mark" aria-hidden="true">${iconSvg(action.icon)}</div>
            <div>
              <div class="card-title-row">
                <h3>${action.title}</h3>
                <label class="toggle" aria-label="Select ${action.title}">
                  <input type="checkbox" data-action="${action.id}" ${isChecked ? "checked" : ""} />
                  <span></span>
                </label>
              </div>
            </div>
          </div>
          <div class="fields">${fields}</div>
          <div class="mini-result" aria-label="Estimated impact for ${action.title}">
            <div><strong>${fmt(result.co2)}</strong><span>lb CO2e</span></div>
            <div><strong>${fmt(result.waste)}</strong><span>lb waste</span></div>
            <div><strong>${fmt(result.water, 0)}</strong><span>gal water</span></div>
          </div>
        </article>
      `;
    })
    .join("");
}

function updateTotals() {
  const total = totals();
  const weekly = weeklyTotals();
  const percent = wastePercent(total.waste);
  document.querySelector("#headerCo2").textContent = fmt(total.co2, 0);
  document.querySelector("#quickCo2").textContent = fmt(total.co2, 0);
  document.querySelector("#quickWaste").textContent = fmt(total.waste);
  document.querySelector("#quickWater").textContent = fmt(total.water, 0);
  document.querySelector("#sidePercent").textContent = `${fmt(percent, 0)}%`;
  document.querySelector("#sideCo2").textContent = `${fmt(total.co2)} lb`;
  document.querySelector("#sideWaste").textContent = `${fmt(total.waste)} lb`;
  document.querySelector("#sideWater").textContent = `${fmt(total.water, 0)} gal`;
  document.querySelector("#sideDayLabel").textContent = `${activeDay} so far`;
  document.querySelector("#weeklySideCo2").textContent = `${fmt(weekly.co2)} lb`;
  document.querySelector("#weeklySideWaste").textContent = `${fmt(weekly.waste)} lb`;
  document.querySelector("#weeklySideWater").textContent = `${fmt(weekly.water, 0)} gal`;
}

function renderAll() {
  renderDayTabs();
  renderCards();
  applyFilter();
  updateTotals();
}

function renderDayTabs() {
  const dayTabs = document.querySelector("#dayTabs");
  dayTabs.innerHTML = DAYS.map(
    (day) => `<button class="day-tab ${day === activeDay ? "active" : ""}" data-day="${day}">${day.slice(0, 3)}</button>`
  ).join("");
}

function applyFilter() {
  document.querySelectorAll(".choice-card").forEach((card) => {
    card.hidden = activeFilter !== "all" && card.dataset.category !== activeFilter;
  });
}

cards.addEventListener("change", (event) => {
  const actionId = event.target.dataset.action;
  if (!actionId) return;
  state[actionId] = state[actionId] || {};

  if (event.target.type === "checkbox") {
    state[actionId].checked = event.target.checked;
  } else {
    state[actionId][event.target.dataset.key] = event.target.value;
    state[actionId].checked = true;
  }

  saveWeekState();
  renderAll();
});

cards.addEventListener("input", (event) => {
  const actionId = event.target.dataset.action;
  if (!actionId || event.target.tagName === "SELECT") return;
  state[actionId] = state[actionId] || {};
  state[actionId][event.target.dataset.key] = event.target.value;
  state[actionId].checked = true;
  saveWeekState();
  updateTotals();

  const card = event.target.closest(".choice-card");
  if (card) {
    card.classList.add("active");
    const action = actions.find((item) => item.id === actionId);
    const result = resultFor(action);
    const spots = card.querySelectorAll(".mini-result strong");
    spots[0].textContent = fmt(result.co2);
    spots[1].textContent = fmt(result.waste);
    spots[2].textContent = fmt(result.water, 0);
    const checkbox = card.querySelector('input[type="checkbox"]');
    checkbox.checked = true;
  }
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    applyFilter();
  });
});

document.querySelector("#dayTabs").addEventListener("click", (event) => {
  const day = event.target.dataset.day;
  if (!day || day === activeDay) return;

  saveWeekState();
  document.body.classList.add("day-changing");
  setTimeout(() => {
    activeDay = day;
    state = weekState.days[activeDay];
    saveWeekState();
    renderAll();
    document.body.classList.remove("day-changing");
  }, 180);
});

function openSummary() {
  const total = totals();
  const weekly = weeklyTotals();
  document.querySelector("#modalCo2").textContent = fmt(total.co2);
  document.querySelector("#modalWastePercent").textContent = `${fmt(wastePercent(total.waste), 0)}%`;
  document.querySelector("#modalWaste").textContent = fmt(total.waste);
  document.querySelector("#modalWater").textContent = fmt(total.water, 0);
  document.querySelector("#modalWeeklyCo2").textContent = fmt(weekly.co2);
  document.querySelector("#modalWeeklyWaste").textContent = fmt(weekly.waste);
  document.querySelector("#modalWeeklyWater").textContent = fmt(weekly.water, 0);

  const selected = actions.filter((action) => state[action.id]?.checked);
  const list = document.querySelector("#selectedList");
  list.innerHTML =
    selected.length === 0
      ? `<li><span>No choices selected yet. Try checking a few cards first.</span><strong>0 lb</strong></li>`
      : selected
          .map((action) => {
            const result = resultFor(action);
            return `<li><span>${action.title}</span><strong>${fmt(result.co2)} lb CO2e</strong></li>`;
          })
          .join("");

  document.querySelector("#summaryDialog").showModal();
}

document.querySelector("#continueBtn").addEventListener("click", openSummary);
document.querySelector("#closeDialog").addEventListener("click", () => document.querySelector("#summaryDialog").close());

renderAll();

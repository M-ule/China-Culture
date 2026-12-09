// Heroes of History Wiki → Allied Cultures → Quests. Step numbers follow the wiki.
const RESOURCE_QUEST_GROUPS = [
  ["이벤트 시작",[["raw-1-complete",null,{"오수전":1000}]]],
  ["쌀 농장",[["raw-2-complete",null,{"오수전":2000}]]],
  ["비단 생산",[["raw-3-complete",null,{"오수전":5000}]]],
  ["노동력",[["raw-4-2",2,{"오수전":1000}],["raw-4-3",3,{"오수전":2500}],["raw-4-complete",null,{"쌀 농장":300,"누에 숲":300}]]],
  ["위대함을 향한 길",[["raw-5-1",1,{"오수전":5000}],["raw-5-2",2,{"쌀 농장":500}],["raw-5-3",3,{"누에 숲":750}],["raw-5-4",4,{"오수전":5000}],["raw-5-5",5,{"쌀 농장":1500}],["raw-5-complete",null,{"오수전":150000}]]],
  ["마지막 고비",[["raw-7-1",1,{"오수전":10000}],["raw-7-2",2,{"고령토 채석장":7500}],["raw-7-3",3,{"쌀 농장":5000}],["raw-7-4",4,{"오수전":25000}],["raw-7-5",5,{"고령토 채석장":15000}],["raw-7-6",6,{"쌀 농장":8000}],["raw-7-7",7,{"오수전":75000}]]],
  ["목표가 눈앞에",[["raw-8-1",1,{"쌀 농장":1000}],["raw-8-2",2,{"고령토 채석장":3000}],["raw-8-3",3,{"쌀 농장":2500}]]],
  ["불가사의 1단계",[["raw-9-3",3,{"오수전":2000}],["raw-9-4",4,{"오수전":4000}]]],
  ["불가사의 2단계",[["raw-10-1",1,{"오수전":7000}],["raw-10-2",2,{"오수전":10000}],["raw-10-3",3,{"오수전":15000}]]],
  ["불가사의 3단계",[["raw-11-1",1,{"오수전":20000}],["raw-11-2",2,{"오수전":25000}],["raw-11-3",3,{"오수전":35000}],["raw-11-4",4,{"오수전":90000}]]]
];
const RESOURCE_QUEST_LABELS = {"쌀 농장":"쌀","누에 숲":"누에고치","고령토 채석장":"고령토"};
const RESOURCE_QUEST_CURRENCY = "오수전";

const RESOURCE_QUEST_ITEMS = Object.fromEntries(
  RESOURCE_QUEST_GROUPS.flatMap(([, entries]) => entries.map(([id, , items]) => [id, items]))
);

function normalizeResourceQuests(saved) {
  return Object.fromEntries(Object.keys(RESOURCE_QUEST_ITEMS)
    .filter(id => saved?.[id] === true).map(id => [id, true]));
}

function resourceQuestTotals(selected) {
  const totals = {};
  for (const [id, checked] of Object.entries(selected || {})) {
    if (checked !== true || !Object.hasOwn(RESOURCE_QUEST_ITEMS, id)) continue;
    for (const [name, amount] of Object.entries(RESOURCE_QUEST_ITEMS[id])) {
      totals[name] = (totals[name] || 0) + amount;
    }
  }
  return totals;
}

const RESOURCE_QUEST_AREAS = {"base":["쌀 농장","누에 숲","고령토 채석장"]};

function renderResourceQuests(selected, available = true, sharedRewards = []) {
  const entries = RESOURCE_QUEST_GROUPS.flatMap(([group, rows]) => rows.map(([id, step, items]) => [
    id, step === null ? group : group + ' · ' + step, items, selected?.[id] === true,
  ])).concat(sharedRewards);
  for (const panel of document.querySelectorAll('[data-resource-quest-area]')) {
    const area = panel.dataset.resourceQuestArea;
    const names = area === 'currency' ? [RESOURCE_QUEST_CURRENCY] : RESOURCE_QUEST_AREAS[area];
    const rows = entries.flatMap(([id, title, items, checked]) => {
      const amounts = Object.entries(items).filter(([name]) => names.includes(name));
      return amounts.length ? [[id, title, amounts, checked]] : [];
    });
    panel.hidden = !available || rows.length === 0;
    if (panel.hidden) continue;

    const options = panel.querySelector('.quest-reward-options');
    if (!options.hasChildNodes()) {
      options.innerHTML = rows.map(([id, title, amounts]) =>
        '<label><input type="checkbox" data-resource-quest="' + id + '">' +
        '<span><strong>' + title + '</strong><small>' + formatResourceQuestItems(amounts) + '</small></span></label>'
      ).join('');
    }
    const selections = new Map(rows.map(([id, , , checked]) => [id, checked]));
    for (const input of options.querySelectorAll('input')) {
      input.checked = selections.get(input.dataset.resourceQuest) === true;
    }
    const status = panel.querySelector('.resource-quest-totals');
    if (status) {
      const total = rows.reduce((sum, [, , amounts, checked]) => sum + (checked ? amounts[0][1] : 0), 0);
      status.textContent = total ? '선택 합계 · ' + formatResourceQuestItems([[RESOURCE_QUEST_CURRENCY, total]]) : '';
      status.hidden = !total;
    }
  }
}

function formatResourceQuestItems(items) {
  return items.map(([name, amount]) =>
    (RESOURCE_QUEST_LABELS[name] || name) + ' +' + amount.toLocaleString('ko-KR')
  ).join(' · ');
}

function bindResourceQuests(onChange, onSharedChange = onChange) {
  for (const panel of document.querySelectorAll('[data-resource-quest-area]')) {
    panel.addEventListener('change', event => {
      const id = event.target.dataset.resourceQuest;
      if (!id) return;
      if (Object.hasOwn(RESOURCE_QUEST_ITEMS, id)) onChange(id, event.target.checked);
      else onSharedChange(id, event.target.checked);
    });
  }
}

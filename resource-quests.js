// Heroes of History Wiki → Allied Cultures → Quests. Step numbers follow the wiki.
const RESOURCE_QUEST_GROUPS = [
  ["이벤트 시작",[["raw-1-1","개별 퀘스트 1",{"오수전":30}],["raw-1-2","개별 퀘스트 2",{"오수전":50}],["raw-1-3","개별 퀘스트 3",{"오수전":100}],["raw-1-complete","묶음 완료",{"오수전":1000}]]],
  ["쌀 농장",[["raw-2-1","개별 퀘스트 1",{"오수전":100}],["raw-2-2","개별 퀘스트 2",{"오수전":200}],["raw-2-3","개별 퀘스트 3",{"오수전":350}],["raw-2-complete","묶음 완료",{"오수전":2000}]]],
  ["비단 생산",[["raw-3-1","개별 퀘스트 1",{"오수전":200}],["raw-3-2","개별 퀘스트 2",{"오수전":200}],["raw-3-3","개별 퀘스트 3",{"누에 숲":40}],["raw-3-4","개별 퀘스트 4",{"오수전":500}],["raw-3-5","개별 퀘스트 5",{"쌀 농장":250}],["raw-3-6","개별 퀘스트 6",{"누에 숲":250}],["raw-3-complete","묶음 완료",{"오수전":5000}]]],
  ["노동력",[["raw-4-1","개별 퀘스트 1",{"오수전":500}],["raw-4-2","개별 퀘스트 2",{"오수전":1000}],["raw-4-3","개별 퀘스트 3",{"오수전":2500}],["raw-4-complete","묶음 완료",{"쌀 농장":300,"누에 숲":300}]]],
  ["위대함을 향한 길",[["raw-5-1","개별 퀘스트 1",{"오수전":5000}],["raw-5-2","개별 퀘스트 2",{"쌀 농장":500}],["raw-5-3","개별 퀘스트 3",{"누에 숲":750}],["raw-5-4","개별 퀘스트 4",{"오수전":5000}],["raw-5-5","개별 퀘스트 5",{"쌀 농장":1500}],["raw-5-complete","묶음 완료",{"오수전":150000}]]],
  ["쑹산 넘기",[["raw-6-1","개별 퀘스트 1",{"쌀 농장":200}],["raw-6-2","개별 퀘스트 2",{"누에 숲":400}],["raw-6-3","개별 퀘스트 3",{"쌀 농장":250}]]],
  ["마지막 고비",[["raw-7-1","개별 퀘스트 1",{"오수전":10000}],["raw-7-2","개별 퀘스트 2",{"고령토 채석장":7500}],["raw-7-3","개별 퀘스트 3",{"쌀 농장":5000}],["raw-7-4","개별 퀘스트 4",{"오수전":25000}],["raw-7-5","개별 퀘스트 5",{"고령토 채석장":15000}],["raw-7-6","개별 퀘스트 6",{"쌀 농장":8000}],["raw-7-7","개별 퀘스트 7",{"오수전":75000}]]],
  ["목표가 눈앞에",[["raw-8-1","개별 퀘스트 1",{"쌀 농장":1000}],["raw-8-2","개별 퀘스트 2",{"고령토 채석장":3000}],["raw-8-3","개별 퀘스트 3",{"쌀 농장":2500}]]],
  ["불가사의 1단계",[["raw-9-1","개별 퀘스트 1",{"오수전":200}],["raw-9-2","개별 퀘스트 2",{"오수전":500}],["raw-9-3","개별 퀘스트 3",{"오수전":2000}],["raw-9-4","개별 퀘스트 4",{"오수전":4000}]]],
  ["불가사의 2단계",[["raw-10-1","개별 퀘스트 1",{"오수전":7000}],["raw-10-2","개별 퀘스트 2",{"오수전":10000}],["raw-10-3","개별 퀘스트 3",{"오수전":15000}]]],
  ["불가사의 3단계",[["raw-11-1","개별 퀘스트 1",{"오수전":20000}],["raw-11-2","개별 퀘스트 2",{"오수전":25000}],["raw-11-3","개별 퀘스트 3",{"오수전":35000}],["raw-11-4","개별 퀘스트 4",{"오수전":90000}]]]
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

function renderResourceQuests(selected, available = true, sharedCurrency = []) {
  const totals = resourceQuestTotals(selected);
  const entries = RESOURCE_QUEST_GROUPS.flatMap(([group, rows]) => rows.map(([id, step, items]) => [
    id, step === '묶음 완료' ? group + ' 보상' : group + ' · ' + step, items, selected?.[id] === true,
  ]));
  const panels = [
    ['resourceQuestPanel', entries, Object.entries(totals).filter(([name]) => name !== RESOURCE_QUEST_CURRENCY),
      name => name !== RESOURCE_QUEST_CURRENCY],
    ['currencyQuestPanel', entries.concat(sharedCurrency.map(([id, title, items, checked]) => [id, title+' 보상', items, checked])),
      [[RESOURCE_QUEST_CURRENCY, (totals[RESOURCE_QUEST_CURRENCY] || 0) + sharedCurrency.reduce((sum, [, , items, checked]) =>
        sum + (checked ? items[RESOURCE_QUEST_CURRENCY] : 0), 0)]].filter(([, amount]) => amount > 0),
      name => name === RESOURCE_QUEST_CURRENCY],
  ];
  for (const [panelId, candidates, selectedItems, includes] of panels) {
    const panel = document.getElementById(panelId);
    panel.hidden = !available;
    if (!available) continue;
    const options = panel.querySelector('.quest-reward-options');
    const rows = candidates.flatMap(([id, title, items, checked]) => {
      const amounts = Object.entries(items).filter(([name]) => includes(name));
      return amounts.length ? [[id, title, amounts, checked]] : [];
    });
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
    status.textContent = selectedItems.length ? '선택한 보상 · ' + formatResourceQuestItems(selectedItems) : '';
    status.hidden = !selectedItems.length;
  }
}

function formatResourceQuestItems(items) {
  return items.map(([name, amount]) =>
    (RESOURCE_QUEST_LABELS[name] || name) + ' +' + amount.toLocaleString('ko-KR')
  ).join(' · ');
}

function bindResourceQuests(onChange, onSharedChange = onChange) {
  for (const panelId of ['resourceQuestPanel', 'currencyQuestPanel']) {
    document.getElementById(panelId).addEventListener('change', event => {
      const id = event.target.dataset.resourceQuest;
      if (!id) return;
      if (Object.hasOwn(RESOURCE_QUEST_ITEMS, id)) onChange(id, event.target.checked);
      else if (panelId === 'currencyQuestPanel') onSharedChange(id, event.target.checked);
    });
  }
}

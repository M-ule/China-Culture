// Heroes of History Wiki → Allied Cultures → Quests. Step numbers follow the wiki.
const RESOURCE_QUEST_GROUPS = [
  ["마지막 고비",[["raw-7-2",2,{"고령토 채석장":7500}],["raw-7-3",3,{"쌀 농장":5000}],["raw-7-5",5,{"고령토 채석장":15000}],["raw-7-6",6,{"쌀 농장":8000}]]]
];
const RESOURCE_QUEST_LABELS = {"쌀 농장":"쌀","누에 숲":"누에고치","고령토 채석장":"고령토"};
const RESOURCE_QUEST_CURRENCY = "오수전";

// Completion requirements paraphrased from https://heroesofhistory.wiki/allied-cultures#quests
const QUEST_CONDITIONS = {
  "raw-7-2": "남쪽 고령토 구역을 열고 Lv.4 고령토 채석장 1개를 보유하세요.",
  "raw-7-3": "Lv.4 점토 가공소 1개 및 Lv.4 도자기 작업장 1개 보유.",
  "raw-7-5": "중국 기술 20개를 연구하고 Lv.5 건물 5개를 보유하세요.",
  "raw-7-6": "중국 기술 22개를 연구하고 Lv.6 건물 10개를 보유하세요.",
  "silk-250": "‘전담 노동력’을 연구하고 남쪽 누에 숲 구역을 여세요.",
  "silk-500": "남쪽 다리의 공사를 3단계까지 완료하세요.",
  "porc-1000": "전체 7단계를 완료하세요. 마지막 단계에서는 중국 기술 25개를 연구하고 Lv.6 건물 18개를 보유해야 합니다.",
  "silk-2000": "동쪽 다리의 공사를 3단계까지 완료하세요.",
};

function questRewardOption(id, title, amounts, checkboxMarkup) {
  const condition = QUEST_CONDITIONS[id];
  const escape = value => value.replace(/[&"<>]/g, char => ({'&':'&amp;', '"':'&quot;', '<':'&lt;', '>':'&gt;'}[char]));
  const help = condition
    ? '<button type="button" class="info-tip" aria-label="' + escape(title + ' 완료 조건') +
      '" data-tip="' + escape(condition) + '">i</button>'
    : '';
  return '<div class="quest-reward-option"><label>' + checkboxMarkup + '<span><strong>' +
    escape(title) + '</strong><small>' + escape(amounts) + '</small></span></label>' + help + '</div>';
}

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
        questRewardOption(id, title, formatResourceQuestItems(amounts),
          '<input type="checkbox" data-resource-quest="' + id + '">')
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

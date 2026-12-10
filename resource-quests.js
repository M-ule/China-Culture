// Heroes of History Wiki → Allied Cultures → Quests. Step numbers follow the wiki.
const RESOURCE_QUEST_GROUPS = [
  ["마지막 고비",[["raw-7-2",2,{"고령토 채석장":7500}],["raw-7-3",3,{"쌀 농장":5000}],["raw-7-5",5,{"고령토 채석장":15000}],["raw-7-6",6,{"쌀 농장":8000}]]]
];
const RESOURCE_QUEST_LABELS = {"쌀 농장":"쌀","누에 숲":"누에고치","고령토 채석장":"고령토"};
const RESOURCE_QUEST_CURRENCY = "오수전";

// Completion requirements paraphrased from https://heroesofhistory.wiki/allied-cultures#quests
const QUEST_CONDITIONS = {
  "raw-7-2": "남쪽 고령토 구역 해금 및 Lv.4 고령토 채석장 1개 보유.",
  "raw-7-3": "Lv.4 점토 가공소 1개 및 Lv.4 도자기 작업장 1개 보유.",
  "raw-7-5": "중국 기술 20개 연구 완료 및 Lv.5 건물 5개 보유.",
  "raw-7-6": "중국 기술 22개 연구 완료 및 Lv.6 건물 10개 보유.",
  "silk-250": "‘전담 노동력’ 연구 완료 및 남쪽 누에 숲 구역 해금.",
  "silk-500": "남쪽 다리 공사 3단계 모두 완료.",
  "porc-1000": "전체 7단계 완료. 마지막 단계 조건은 중국 기술 25개 연구 완료 및 Lv.6 건물 18개 보유.",
  "silk-2000": "동쪽 다리 공사 3단계 모두 완료.",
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

// Heroes of History Wiki → Allied Cultures → Quests, in displayed order.
const CITY_QUEST_EVENT_TITLES = {"만리장성": "유산의 수호자", "병마용": "전사들의 축제", "자금성": "빛의 축제"};

function cityQuestlines(wonder) {
  if (!Object.hasOwn(CITY_QUEST_EVENT_TITLES, wonder)) return [];

  const wonderStage = level => wonder + " Lv." + level + " 달성.";
  return [
    [CITY_QUEST_EVENT_TITLES[wonder], [
      ["‘중국의 부상’ 연구 완료.", {"오수전": 30}],
      ["Lv.1 소형 주택 4채 보유 및 Lv.1 중형 주택 1채 보유.", {"오수전": 50}],
      ["오수전 20 수집.", {"오수전": 100}],
    ], {"오수전": 1000}],
    ["쌀 농장", [
      ["‘먹과 붓’ 연구 완료.", {"오수전": 100}],
      ["Lv.1 쌀 농장 2개 보유 또는 Lv.1 호화 쌀 농장 1개 보유.", {"오수전": 200}],
      ["쌀 5개 수집.", {"오수전": 350}],
    ], {"오수전": 2000}],
    ["비단 생산", [
      ["누에 숲 구역 해금.", {"오수전": 200}],
      ["‘양잠’ 연구 완료.", {"오수전": 200}],
      ["누에고치 5개 수집 및 Lv.2 누에 숲 1개 보유.", {"누에고치": 40}],
      ["Lv.1 실 가공소 1개 보유 및 비단실 5개 수집.", {"오수전": 500}],
      ["‘비단 제조’ 연구 완료 및 Lv.1 비단 작업장 1개 보유.", {"쌀": 250}],
      ["비단 3개 수집.", {"누에고치": 250}],
    ], {"오수전": 5000}],
    ["노동력", [
      ["‘판축 주택’ 연구 완료 및 영토 3칸 확보.", {"오수전": 500}],
      ["Lv.2 소형 주택 6채 보유 또는 Lv.2 호화 주택 2채 보유.", {"오수전": 1000}],
      ["오수전 200 수집 및 영토 4칸 확보.", {"오수전": 2500}],
    ], {"쌀": 300, "누에고치": 300}],
    ["위대함을 향한 길", [
      ["중국 기술 7개 연구 완료 및 Lv.2 건물 8개 보유.", {"오수전": 5000}],
      ["서쪽 누에 숲 구역 해금 및 Lv.2 누에 숲 2개 보유.", {"쌀": 500}],
      ["중국 기술 9개 연구 완료.", {"누에고치": 750}],
      ["Lv.2 비단 작업장 2개 보유 및 Lv.2 쌀 농장 2개 보유.", {"오수전": 5000}],
      ["중국 기술 11개 연구 완료 및 Lv.3 건물 12개 보유.", {"쌀": 1500}],
      ["‘전담 노동력’ 연구 완료 및 남쪽 누에 숲 구역 해금.", {"비단": 250}],
    ], {"오수전": 150000}],
    ["쑹산 건너기", [
      ["남쪽 다리 공사 1단계까지 완료.", {"쌀": 200}],
      ["남쪽 다리 공사 2단계까지 완료.", {"누에고치": 400}],
      ["남쪽 다리 공사 3단계까지 완료.", {"쌀": 250}],
    ], {"비단": 500}],
    ["마지막 고비", [
      ["Lv.4 비단 작업장 2개 보유 및 ‘도자기 생산’ 연구 완료.", {"오수전": 10000}],
      ["남쪽 고령토 구역 해금 및 Lv.4 고령토 채석장 1개 보유.", {"고령토": 7500}],
      ["Lv.4 점토 가공소 1개 보유 및 Lv.4 도자기 작업장 1개 보유.", {"쌀": 5000}],
      ["도자기 300개 수집 및 Lv.4 건물 15개 보유.", {"오수전": 25000}],
      ["중국 기술 20개 연구 완료 및 Lv.5 건물 5개 보유.", {"고령토": 15000}],
      ["중국 기술 22개 연구 완료 및 Lv.6 건물 10개 보유.", {"쌀": 8000}],
      ["중국 기술 25개 연구 완료 및 Lv.6 건물 18개 보유.", {"오수전": 75000}],
    ], {"도자기": 1000}],
    ["목표가 눈앞에", [
      ["동쪽 다리 공사 1단계까지 완료.", {"쌀": 1000}],
      ["동쪽 다리 공사 2단계까지 완료.", {"고령토": 3000}],
      ["동쪽 다리 공사 3단계까지 완료.", {"쌀": 2500}],
    ], {"비단": 2000}],
    ["불가사의 1단계", [
      [wonderStage(1), {"오수전": 200}],
      [wonderStage(3), {"오수전": 500}],
      [wonderStage(5), {"오수전": 2000}],
      [wonderStage(10), {"오수전": 4000}],
    ], {"중국 반물질": 2}],
    ["불가사의 2단계", [
      [wonderStage(15), {"오수전": 7000}],
      [wonderStage(20), {"오수전": 10000}],
      [wonderStage(25), {"오수전": 15000}],
    ], wonder === "자금성" ? null : {"중국 반물질": 2}],
    ["불가사의 3단계", [
      [wonderStage(30), {"오수전": 20000}],
      [wonderStage(35), {"오수전": 25000}],
      [wonderStage(40), {"오수전": 35000}],
      [wonderStage(45), {"오수전": 90000}],
      [wonderStage(50), {"전설 반물질 조각": 1}],
    ], {"중국 반물질": 15}],
  ];
}

function renderCityQuestlines(wonder, onToggle) {
  const groups = document.getElementById('cityQuestGroups');
  if (groups.dataset.wonder === wonder) return;
  groups.dataset.wonder = wonder;

  const questlines = cityQuestlines(wonder);
  document.getElementById('cityQuestContext').textContent = questlines.length
    ? wonder + ' · 위키 순서. 묶음 완료 보상은 해당 묶음의 모든 퀘스트 완료 시 지급.'
    : wonder + ' · 위키에서 완료 조건과 보상 미확인.';
  const format = reward => formatResourceQuestItems(Object.entries(reward));
  const escape = value => value.replace(/[&<>]/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[char]));

  groups.replaceChildren();
  for (const [index, [title, steps, completion]] of questlines.entries()) {
    const group = document.createElement('details');
    group.className = 'city-quest-group';
    const rows = steps.map(([condition, reward]) =>
      '<li><div class="city-quest-step"><span>' + escape(condition) +
      '</span><strong>' + escape(format(reward)) + '</strong></div></li>'
    ).join('');
    group.innerHTML = '<summary>' + (index + 1) + '. ' + escape(title) + '</summary>' +
      '<ol class="city-quest-steps">' + rows + '</ol>' +
      '<p class="city-quest-completion"><span>묶음 완료 보상</span><strong>' +
      (completion ? escape(format(completion)) : '위키에서 미확인') + '</strong></p>';
    if (onToggle) group.addEventListener('toggle', onToggle);
    groups.append(group);
  }
}

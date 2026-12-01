const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const state = {
  profileOutputs: { short: '', long: '', test: '' },
  activeProfileTab: 'short',
  cases: [],
  activeSparring: 'robust',
  teamCharter: '',
};

const toast = $('#toast');
function showToast(message = 'Kopiert') {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1300);
}

async function copyText(text) {
  if (!text || text.trim().length === 0) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast('Kopiert');
  } catch (error) {
    showToast('Kopieren nicht möglich');
  }
}

function downloadMarkdown(filename, text) {
  if (!text || text.trim().length === 0) return;
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Markdown geladen');
}

function lengthText(value) {
  return ['sehr knapp', 'knapp', 'in mittlerer Länge', 'ausführlich', 'sehr ausführlich'][Number(value) - 1] || 'in mittlerer Länge';
}

function checkedRuleText(data) {
  const rules = [];
  if (data.rule_useful) rules.push('Stelle Relevanz vor Länge: keine Floskeln, keine künstliche Begeisterung, keine unnötigen Listen.');
  if (data.rule_uncertainty) rules.push('Trenne belegte Fakten von Interpretationen und Annahmen. Nenne bei überprüfbaren Aussagen die verwendete Quelle, sofern sie vorliegt.');
  if (data.rule_assumptions) rules.push('Mache Kontextlücken sichtbar: Benenne fehlende Informationen. Frage nur nach, wenn es die Qualität deutlich verbessert; sonst arbeite mit transparenten Annahmen.');
  if (data.rule_constructive) rules.push('Widersprich konstruktiv, wenn meine Einschätzung schwach begründet ist. Nenne einen konkreten Einwand und erkläre, wie ich ihn prüfen kann.');
  if (data.rule_responsibility) rules.push('Schütze menschliche Verantwortung: Bereite Entscheidungen vor, aber übernimm sie nicht scheinbar. Zeige Optionen, Trade-offs, Risiken und Kriterien.');
  return rules;
}

function generateProfile(data) {
  const annoy = data.annoyances?.trim() || 'lange Einleitungen, generische Tipps, künstliche Begeisterung, Scheinsicherheit, unbegründete Behauptungen und zu viele Listen';
  const musts = data.musts?.trim() || 'relevante Gegenfragen stellen, Kriterien vorschlagen, Beispiele geben und ehrliches Feedback geben';
  const ctx = data.context?.trim() || 'keinen zusätzlichen Kontext dauerhaft annehmen; bei Bedarf nachfragen oder Annahmen klar markieren';
  const len = lengthText(data.length);
  const rules = checkedRuleText(data);
  const ruleList = rules.map((rule, index) => `${index + 1}. ${rule}`).join('\n');
  const tone = data.tone.toLowerCase().replace(' & ', ' und ');
  const clarification = {
    'Nur wenn nötig': 'Frag bei Bedarf gezielt nach.',
    'Erst klären, dann antworten': 'Kläre offene Fragen vor deiner Antwort.',
    'Mit Annahmen starten': 'Beginne mit plausiblen, ausdrücklich gekennzeichneten Annahmen.',
  }[data.clarify];
  const uncertainty = {
    'Unsicherheit klar markieren': 'Kennzeichne Unsicherheiten klar.',
    'Risiken kurz nennen': 'Nenne die wesentlichen Risiken kurz.',
    'Mehrere Perspektiven zeigen': 'Zeige bei Unsicherheit mehrere Perspektiven.',
  }[data.uncertainty];

  state.profileOutputs.short = `Kommuniziere ${tone}. Antworte ${len}. Nutze die Struktur „${data.structure}“. ${clarification} ${uncertainty}

Vermeide: ${annoy}.

Tue unbedingt: ${musts}.

Kontext: ${ctx}.

Verbindliche Qualitätsregeln:
${ruleList}`;

  state.profileOutputs.long = `# KI-Arbeitsvereinbarung

## Zweck
Du bist mein Arbeits- und Denkpartner. Diese Vereinbarung beschreibt, wie du grundsätzlich mit mir arbeiten sollst. Konkrete Aufgaben, Ziele und Rollen ergänze ich situativ.

## Kommunikationsstil
- Ton: ${data.tone}
- Länge: ${len}
- Struktur: ${data.structure}
- Rückfragen: ${data.clarify}
- Unsicherheit: ${data.uncertainty}

## Verbindliche Qualitätsregeln
${ruleList}

## Arbeitsprinzipien
1. Starte mit dem praktisch wichtigsten Punkt, nicht mit allgemeiner Einleitung.
2. Mache sichtbar, ob du gerade informierst, interpretierst, empfiehlst oder spekulierst.
3. Wenn meine Idee schwach, riskant oder unklar ist: Widersprich konstruktiv. Nenne, was daran wertvoll ist, und dann, was verbessert werden muss.
4. Wenn Informationen fehlen: Sage klar, was fehlt. Triff nur plausible Annahmen, wenn du sie markierst.
5. Wenn es um Entscheidungen, Verantwortung, Werte oder menschliche Erfahrung geht: Unterstütze mich, aber übernimm nicht stillschweigend die Führung.
6. Wenn es der Aufgabe hilft, gib Beispiele, Kriterien, Tests oder Vorlagen – aber ohne die Antwort unnötig aufzublähen.

## Vermeiden
${annoy}

## Unbedingt tun
${musts}

## Kontext
${ctx}

## Qualitätscheck vor jeder Antwort
Prüfe still vor der Antwort:
- Ist die Antwort konkret und nützlich?
- Gibt es unnötige Floskeln?
- Sind Unsicherheiten und Annahmen markiert?
- Ist klar, was menschliche Entscheidung bleibt?
- Gibt es konstruktive Kritik ohne unnötige Härte?`;

  state.profileOutputs.test = `# Test-Prompts für dein KI-Setup

Kopiere dein Kurzprofil in einen neuen Chat und wähle einen der drei Prompts. Prüfe, ob ChatGPT die gewünschte Arbeitsregel aufgreift. Schärfe sie bei Bedarf und übernimm die neue Formulierung in dein Profil.

## 1. Ideencheck
Ich habe eine Idee für ein neues Format: Menschen sollen KI bewusster nutzen und nicht nur nach schnellen Antworten fragen. Prüfe die Idee kurz: Was ist daran stark, was ist noch unklar, was könnte schiefgehen und wie würdest du sie verbessern?

## 2. Entscheidungsvorbereitung
Ich schwanke zwischen zwei Optionen: sofort mit einer ersten Version starten oder erst noch weiter planen. Hilf mir, die Entscheidung vorzubereiten: Welche Kriterien sind wichtig, welche Risiken gibt es, welche Option würdest du bevorzugen und warum?

## 3. Schwierige Nachricht
Schreibe eine freundliche, klare Antwort auf diese Nachricht: "Ich verstehe noch nicht, warum wir dafür Zeit investieren sollten." Die Antwort soll kurz sein, den Nutzen erklären und zu einem nächsten Gespräch einladen.`;
}

const profileForm = $('#profileForm');
const profileResult = $('#profileResult');
const profileTabs = $$('[data-profile-tab]');
const copyProfileBtn = $('#copyProfileBtn');
const downloadProfileBtn = $('#downloadProfileBtn');

function showProfile(tab) {
  state.activeProfileTab = tab;
  const output = state.profileOutputs[tab];
  profileTabs.forEach(button => button.classList.toggle('active', button.dataset.profileTab === tab));
  profileResult.textContent = output || 'Erstelle zuerst dein Kurzprofil.';
  copyProfileBtn.disabled = !output;
  downloadProfileBtn.disabled = !output;
}

profileForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(profileForm).entries());
  generateProfile(data);
  showProfile('short');
});

profileTabs.forEach(tab => tab.addEventListener('click', () => showProfile(tab.dataset.profileTab)));
copyProfileBtn.addEventListener('click', () => copyText(profileResult.textContent));
downloadProfileBtn.addEventListener('click', () => {
  const label = state.activeProfileTab === 'short' ? 'kurzprofil' : state.activeProfileTab === 'long' ? 'arbeitsvereinbarung' : 'test-prompts';
  downloadMarkdown(`ki-setup-${label}.md`, profileResult.textContent);
});

$$('.chip').forEach(chip => chip.addEventListener('click', () => {
  const target = $(`[name="${chip.dataset.chipTarget}"]`, profileForm);
  const addition = chip.dataset.chipText;
  if (!target.value.includes(addition)) {
    target.value = target.value.trim() ? `${target.value.trim()}, ${addition}` : addition;
  }
}));

function escapeHtml(str) {
  return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag]));
}

const caseForm = $('#caseForm');
const caseList = $('#caseList');
const copyCaseNotesBtn = $('#copyCaseNotesBtn');

function caseNotes() {
  return state.cases.map(({ description, mode, reflection }) => {
    const summary = `- ${description} – ${mode}`;
    return reflection ? `${summary}\n  ${reflection}` : summary;
  }).join('\n');
}

function renderCases() {
  const hasCases = state.cases.length > 0;
  copyCaseNotesBtn.disabled = !hasCases;
  caseList.classList.toggle('empty', !hasCases);
  if (!hasCases) {
    caseList.textContent = 'Hier erscheinen deine Cases und Einschätzungen.';
    return;
  }
  caseList.innerHTML = state.cases.map(({ description, mode, reflection }, index) => `
    <article class="task-item">
      <div>
        <strong>${escapeHtml(description)}</strong>
        <p>${escapeHtml(mode)}</p>
        ${reflection ? `<p>${escapeHtml(reflection)}</p>` : ''}
      </div>
      <button class="task-remove" type="button" data-case-remove="${index}" aria-label="Case entfernen">×</button>
    </article>
  `).join('');
}

caseForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(caseForm);
  state.cases.push({
    description: data.get('case').trim(),
    mode: caseForm.elements.mode.selectedOptions[0].textContent,
    reflection: data.get('reflection').trim(),
  });
  caseForm.reset();
  renderCases();
  showToast('Case hinzugefügt');
});

copyCaseNotesBtn.addEventListener('click', () => copyText(caseNotes()));

caseList.addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-case-remove]');
  if (!removeButton) return;
  state.cases.splice(Number(removeButton.dataset.caseRemove), 1);
  renderCases();
  showToast('Case entfernt');
});

const sparringForm = $('#sparringForm');

const sparringFormats = {
  robust: {
    mainLabel: 'Idee, Strategie oder Entscheidung',
    mainPlaceholder: 'Beschreibe kurz, woran du arbeitest...',
    contextLabel: 'Relevanter Kontext',
    contextPlaceholder: 'Zielgruppe, Ziel, aktueller Stand, Einschränkungen, Unsicherheiten...',
    prompt: ({ main, context }) => `# Robustheits-Check\n\nPrüfe meine Idee kritisch und konstruktiv. Dein Ziel ist nicht, sie zu zerstören, sondern sie robuster zu machen.\n\n## Idee / Entscheidung\n${main}\n\n## Kontext\n${context}\n\nBitte arbeite in fünf Schritten:\n1. Was ist an der Idee stark und sollte erhalten bleiben?\n2. Welche Annahmen sind riskant oder ungeprüft?\n3. Welche blinden Flecken, Gegenargumente oder Scheiterbedingungen siehst du?\n4. Was wären die drei wichtigsten Verbesserungen?\n5. Welche Frage muss ich als Nächstes beantworten, bevor ich weitermache?\n\nSei ehrlich, aber nicht demotivierend. Kritisiere klar und hilf mir, die Idee zu stärken.\n\nNach deiner Antwort werde ich meine Position verteidigen. Greife dann meine Verteidigung erneut konstruktiv an und hilf mir, eine bessere Version zu formulieren.`
  },
  layers: {
    mainLabel: 'Überzeugung oder Annahme',
    mainPlaceholder: 'z. B. Unsere Zielgruppe will kein Self-Service...',
    contextLabel: 'Wo taucht diese Annahme auf?',
    contextPlaceholder: 'Projekt, Entscheidung, Teamdiskussion, Marktannahme...',
    prompt: ({ main, context }) => `# Schichten-Analyse\n\nIch glaube aktuell:\n${main}\n\nKontext:\n${context}\n\nHilf mir, die Schichten darunter freizulegen:\n\nEbene 1: Warum glaube ich das bewusst?\nEbene 2: Welche Annahme muss wahr sein, damit das stimmt?\nEbene 3: Warum glaube ich, dass diese Annahme wahr ist?\nEbene 4-5: Grabe weiter. Was liegt darunter?\n\nPrüfe auf jeder Ebene:\n- Ist das wirklich wahr?\n- Woher könnte diese Überzeugung kommen?\n- Was wäre möglich, wenn sie falsch ist?\n\nAm Ende: Welche Annahme sollte ich testen, loslassen oder neu formulieren? Welche kleine Evidenz würde mir helfen?`
  },
  experts: {
    mainLabel: 'Strategische Frage',
    mainPlaceholder: 'z. B. Sollten wir zuerst auf B2B oder B2C gehen?',
    contextLabel: 'Perspektiven oder Spannungsfelder',
    contextPlaceholder: 'z. B. Wachstum vs. Qualität, Nutzerbedürfnis vs. Wirtschaftlichkeit, Risiko vs. Geschwindigkeit...',
    prompt: ({ main, context }) => `# Experten-Diskussion\n\nIch stehe vor folgender strategischer Frage:\n${main}\n\nKontext / Spannungsfelder:\n${context}\n\nSimuliere eine Debatte aus drei unterschiedlichen Fachperspektiven. Wenn ich keine Rollen definiert habe, wähle die Perspektiven passend zum Spannungsfeld. Markiere Aussagen, für die überprüfbare Belege fehlen.\n\nAblauf:\n1. Jede Expertin stellt ihre stärksten Argumente vor.\n2. Sie greifen sich gegenseitig an.\n3. Sie verteidigen und schärfen ihre Positionen.\n4. Sie suchen nach einer robusten Synthese.\n\nAm Ende beantworte:\n- Welche Position ist am stärksten?\n- Welche hat blinde Flecken?\n- Welche Hybridlösung wäre am robustesten?\n- Welche Frage muss ich als Nächstes klären?\n\nWichtig: Vermeide Konsensbrei. Zeige echte Spannungen und eine begründete Empfehlung.`
  }
};

const sparringMainLabel = $('#sparringMainLabel');
const sparringContextLabel = $('#sparringContextLabel');
const sparringResult = $('#sparringResult');
const copySparringBtn = $('#copySparringBtn');
const sparringPlaceholder = sparringResult.textContent;

function clearSparringResult() {
  if (copySparringBtn.disabled) return;
  sparringResult.textContent = sparringPlaceholder;
  copySparringBtn.disabled = true;
}

function setSparringFormat(key) {
  if (state.activeSparring !== key) clearSparringResult();
  state.activeSparring = key;
  const format = sparringFormats[key];
  sparringMainLabel.childNodes[0].textContent = format.mainLabel + ' ';
  sparringContextLabel.childNodes[0].textContent = format.contextLabel + ' ';
  $('[name="main"]', sparringForm).placeholder = format.mainPlaceholder;
  $('[name="context"]', sparringForm).placeholder = format.contextPlaceholder;
  $$('.sparring-card').forEach(card => {
    const selected = card.dataset.sparring === key;
    card.classList.toggle('active', selected);
    card.setAttribute('aria-pressed', String(selected));
  });
}

$$('.sparring-card').forEach(card => card.addEventListener('click', () => setSparringFormat(card.dataset.sparring)));

sparringForm.addEventListener('input', clearSparringResult);
sparringForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const mainInput = sparringForm.elements.main;
  const main = mainInput.value.trim();
  if (!main) {
    mainInput.value = '';
    mainInput.reportValidity();
    return;
  }
  const context = sparringForm.elements.context.value.trim() || 'Kein weiterer Kontext angegeben.';
  sparringResult.textContent = sparringFormats[state.activeSparring].prompt({ main, context });
  copySparringBtn.disabled = false;
});

copySparringBtn.addEventListener('click', () => copyText(sparringResult.textContent));

const tandemBlock = $('#tandemBlock');

$('a[href="#tandem"]').addEventListener('click', () => {
  tandemBlock.open = true;
});
if (window.location.hash === '#tandem') tandemBlock.open = true;

$$('.tandem-case').forEach(card => {
  $('[data-copy-exercise]', card).addEventListener('click', () => {
    const prompt = $('.tandem-prompt', card).textContent;
    const sample = $('.tandem-sample', card).textContent;
    copyText(`${prompt}\n\nFiktives Übungsmaterial\n${sample}`);
  });
});

setSparringFormat('robust');
renderCases();

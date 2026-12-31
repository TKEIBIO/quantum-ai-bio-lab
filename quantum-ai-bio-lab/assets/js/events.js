(async () => {
  const all = await loadJSON("data/events.json");
  const labels = {international:["국제학회","International conference"],conference:["학술행사","Conference"],talk:["발표","Talk"],collaboration:["국제협력","Global collaboration"]};
  const statuses = {confirmed:["공개 확인","Publicly confirmed"],programme:["공식 프로그램","Official programme"],record:["세부 정보 확인 중","Details pending"],upcoming:["확정 예정","Confirmed upcoming"]};
  const t = (v) => v[IS_EN ? 1 : 0];
  const card = (e) => `<article class="event-card"><div class="event-top"><time datetime="${esc(e.date)}">${esc(e.date)}</time><span class="event-kind">${esc(t(labels[e.kind]||["활동","Activity"]))}</span></div><h3>${esc(e.title)}</h3><div class="event-location">${esc(e.place)}</div><p class="event-role">${esc(e.role)}</p><p class="event-summary">${esc(e.summary)}</p><div class="event-bottom"><span class="event-status">${esc(t(statuses[e.status]||["기록","Record"]))}</span>${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.source)} ↗</a>` : `<span class="event-source">${esc(e.source)}</span>`}</div>${e.secondary ? `<a class="event-extra" href="${esc(e.secondary)}" target="_blank" rel="noopener">${IS_EN ? "Media coverage" : "언론 보도"} ↗</a>` : ""}</article>`;
  const list = (all || []).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const root = document.getElementById("activities-grid");
  if (root) {
    const filters = document.getElementById("activity-filters");
    const draw = (k) => { root.innerHTML = list.filter(e=>e.status!=="upcoming" && (k==="all" || e.scope===k)).map(card).join("") || `<p class="empty">${IS_EN?"No matching activities.":"해당 활동 기록이 없습니다."}</p>`; };
    filterBar(filters, [["all",IS_EN?"All activities":"전체 활동"],["pi",IS_EN?"PI presentations":"책임연구자 발표"],["lab",IS_EN?"Lab milestones":"기관 협력"]], "all", draw); draw("all");
  }
  const upcoming = document.getElementById("upcoming-grid");
  if (upcoming) upcoming.innerHTML = list.filter(e=>e.status==="upcoming").sort((a,b)=>a.date.localeCompare(b.date)).map(card).join("") || `<p class="note">${IS_EN?"Additional verified events will be added as they become available.":"더 확인된 일정은 공개 가능한 범위에서 추가됩니다."}</p>`;
  const preview = document.getElementById("activity-preview");
  if (preview) preview.innerHTML = list.filter(e=>e.status!=="upcoming").slice(0,3).map(card).join("");
})();
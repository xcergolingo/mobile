(() => {
  const library = document.querySelector("#demos");
  const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (library) {
    const filters = Array.from(library.querySelectorAll("[data-filter]"));
    const cards = Array.from(library.querySelectorAll("[data-topic]"));
    const query = library.querySelector("#demo-search");
    const result = library.querySelector("#demo-count");
    const empty = library.querySelector(".empty-state");
    let topic = "all";
    function update() {
      const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean);
      let visible = 0;
      for (const card of cards) {
        const matchesTopic = topic === "all" || card.dataset.topic === topic;
        const searchable = normalize(card.textContent);
        card.hidden = !(matchesTopic && terms.every((word) => searchable.includes(word)));
        if (!card.hidden) visible += 1;
      }
      result.textContent = visible === 1 ? "1 demo" : `${visible} demos`;
      empty.hidden = visible !== 0;
    }
    for (const filter of filters) {
      filter.addEventListener("click", () => {
        topic = filter.dataset.filter;
        for (const option of filters) option.setAttribute("aria-pressed", String(option === filter));
        update();
      });
    }
    query.addEventListener("input", update);
    update();
  }

  const dialog = document.querySelector("#demo-dialog");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const player = dialog.querySelector("video");
  const title = dialog.querySelector("#demo-title");
  const description = dialog.querySelector("#demo-description");
  const close = dialog.querySelector("button");
  let lastLink;
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const link = event.target.closest("a[data-demo]");
    if (!link) return;
    event.preventDefault();
    lastLink = link;
    title.textContent = link.dataset.demo;
    description.textContent = link.dataset.description || "";
    player.src = link.href;
    const track = player.querySelector("track");
    if (track) track.remove();
    if (link.dataset.captions) {
      const captions = document.createElement("track");
      captions.kind = "captions";
      captions.srclang = "en";
      captions.label = "English";
      captions.src = link.dataset.captions;
      player.append(captions);
    }
    dialog.showModal();
    player.play().catch(() => {});
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
    if (lastLink) lastLink.focus();
  });
})();

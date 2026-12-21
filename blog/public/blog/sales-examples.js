// The article renders the first conversation and the whole YAML without JavaScript.
const chat = document.querySelector("[data-sales-chat]");
if (chat) {
  const controls = chat.querySelector(".story-prompts");
  controls.hidden = false;
  controls.addEventListener("click", (event) => {
    const button = event.target.closest("[data-prompt]");
    if (!button) return;
    for (const choice of controls.querySelectorAll("button")) {
      choice.setAttribute("aria-pressed", String(choice === button));
    }
    for (const answer of chat.querySelectorAll("[data-answer]")) {
      answer.hidden = answer.dataset.answer !== button.dataset.prompt;
    }
  });
}

const model = document.querySelector("[data-sales-model]");
if (model) {
  const expand = model.querySelector("[data-expand-yaml]");
  const panel = model.querySelector("pre");
  expand.hidden = false;
  expand.addEventListener("click", () => {
    const open = panel.classList.toggle("is-expanded");
    expand.setAttribute("aria-expanded", String(open));
    expand.textContent = open ? "Collapse YAML" : "Show all lines";
    if (!open) {
      panel.scrollTop = 0;
      panel.scrollIntoView({ block: "center" });
    }
  });
  const copy = model.querySelector("[data-copy-yaml]");
  const code = model.querySelector("code");
  let timer;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = "Selected · Copy manually";
    }
    timer = setTimeout(() => { copy.textContent = "Copy YAML"; }, 3200);
  });
}

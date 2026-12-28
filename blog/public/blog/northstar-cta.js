for (const card of document.querySelectorAll('.northstar-cta')) {
  const button = card.querySelector('[data-copy-prompt]');
  const prompt = card.querySelector('.northstar-prompt');
  const status = card.querySelector('[role="status"]');
  const launcher = card.querySelector('[data-harness-launch]');
  if (launcher) {
    const platform = navigator.userAgentData?.platform || navigator.platform || '';
    // Safari on iPad can report MacIntel in desktop browsing mode.
    if (/^mac/i.test(platform) && !navigator.userAgentData?.mobile && !(navigator.maxTouchPoints > 1)) {
      launcher.href = 'dsh://open';
      launcher.textContent = 'Open DeepSeek Harness on Mac';
    }
  }
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(prompt.textContent);
      status.textContent = status.dataset.copied;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(prompt);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = status.dataset.selected;
    }
  });
}

export function showPanel(root, html, { wide = false } = {}) {
  root.innerHTML = `<div class="panel-backdrop"><section class="panel ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</section></div>`;
  return root.querySelector('.panel');
}

export function closePanel(root) {
  root.innerHTML = '';
}

export function panelHead(eyebrow, title, intro) {
  return `
    <div class="panel-head">
      <div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2><p>${intro}</p></div>
      <button class="panel-close" type="button" data-close aria-label="Close panel">×</button>
    </div>`;
}

export function bindPanelClose(root, onClose) {
  root.querySelector('[data-close]')?.addEventListener('click', onClose);
  root.querySelector('.panel-backdrop')?.addEventListener('click', (event) => {
    if (event.target.classList.contains('panel-backdrop')) onClose();
  });
}

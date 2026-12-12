// Shared page behaviour: mobile menu and footnotes
(() => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('menu-nav');
  if (toggle && nav) toggle.addEventListener('click', () => {
    const open = nav.hasAttribute('aria-expanded');
    nav.toggleAttribute('aria-expanded', !open);
    toggle.toggleAttribute('aria-expanded', !open);
    document.body.classList.toggle('fixed', !open);
  });
  const box = document.getElementById('footnote');
  if (!box) return;
  document.querySelectorAll('.footnote--button').forEach(b => b.addEventListener('click', () => {
    box.querySelectorAll('[data-note-text]').forEach(p => p.hidden = p.dataset.noteText !== b.dataset.note);
    box.classList.toggle('open');
  }));
  box.querySelector('.footnote--count').addEventListener('click', () => box.classList.remove('open'));
})();

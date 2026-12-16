// Keep the request visible and editable, and preserve notes the visitor already wrote.
const request = document.querySelector('#message');
const choice = document.querySelector('#chosen-model');
const options = document.querySelector('.extra');
function showSelection() {
  const lines = request.value.split('\n').filter(line => /^(希望機種：|同時見積もり：)/.test(line));
  choice.textContent = lines.join('\n');
  choice.hidden = !lines.length;
}
document.querySelectorAll('[data-model], #office-link').forEach(link => {
  link.addEventListener('click', () => {
    const model = link.dataset.model;
    const prefix = model ? '希望機種：' : '同時見積もり：';
    const lines = request.value.split('\n').filter(line => !line.startsWith(prefix));
    const line = prefix + (model || 'オフィスの通信サービスも相談希望');
    request.value = [line, lines.join('\n')].filter(Boolean).join('\n');
    options.open = true;
    showSelection();
  });
});
request.addEventListener('input', showSelection);
window.addEventListener('pageshow', showSelection);

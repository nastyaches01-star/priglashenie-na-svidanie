const steps = document.querySelectorAll('.step');
const noButton = document.getElementById('noButton');
const answerArea = document.getElementById('answerArea');
const dateInput = document.getElementById('date');

dateInput.min = new Date().toISOString().split('T')[0];

function showStep(number) {
  steps.forEach((step) => step.classList.toggle('active', step.dataset.step === String(number)));
}

function moveNoButton() {
  const area = answerArea.getBoundingClientRect();
  const button = noButton.getBoundingClientRect();
  const padding = 8;
  const maxX = Math.max(0, area.width - button.width - padding * 2);
  const maxY = 105;
  const x = Math.round((Math.random() - .5) * maxX * 1.8);
  const y = Math.round((Math.random() - .5) * maxY * 1.4);
  noButton.style.transform = `translate(${x}px, ${y}px)`;
}

noButton.addEventListener('mouseenter', moveNoButton);
noButton.addEventListener('touchstart', (event) => { event.preventDefault(); moveNoButton(); }, { passive: false });
document.getElementById('yesButton').addEventListener('click', () => showStep(2));

document.getElementById('dateForm').addEventListener('submit', (event) => {
  event.preventDefault();
  showStep(3);
});

document.getElementById('ideaForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const selectedDate = new Date(`${dateInput.value}T${document.getElementById('time').value}`);
  const formatted = new Intl.DateTimeFormat('ru-RU', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' }).format(selectedDate);
  const idea = document.getElementById('idea').value.trim();
  const sendButton = document.getElementById('sendButton');
  sendButton.disabled = true;
  sendButton.textContent = 'Отправляем…';

  document.getElementById('summary').innerHTML = `<strong>${formatted}</strong><br>${idea.replace(/[&<>'"]/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#039;', '"':'&quot;' })[char])}`;
  showStep(4);

  // Отправка — необязательное дополнение: приглашение работает и без Telegram.
  try {
    if (!window.TELEGRAM_ENDPOINT || window.TELEGRAM_ENDPOINT.includes('PASTE_')) {
      return;
    }
    await fetch(window.TELEGRAM_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams({ date: dateInput.value, time: document.getElementById('time').value, idea })
    });
  } catch (error) {
    // Не мешаем пользователю увидеть финальную страницу, если сеть недоступна.
  }
});

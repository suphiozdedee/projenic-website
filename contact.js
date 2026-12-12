(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const value = (name) => String(fields.get(name) || '').trim();
    const message = [
      'Merhaba, projenic sitesi üzerinden yazıyorum.',
      `Ad Soyad: ${value('name')}`,
      `Telefon: ${value('phone')}`,
      `E-posta: ${value('email') || '-'}`,
      `Proje notu: ${value('notes') || '-'}`,
    ].join('\n');
    const url = new URL('https://wa.me/905512047851');
    url.searchParams.set('text', message);
    window.location.assign(url.toString());
  });

  form.querySelector('button[type="submit"]').disabled = false;
})();

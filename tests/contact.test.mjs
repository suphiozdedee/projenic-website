import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../contact.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
function setup(valid = true) {
  let handler, destination;
  const button = { disabled: true };
  const fields = { name: 'Deniz Örnek', phone: '+90 551 204 78 51', email: 'deniz@example.test', notes: 'Stand: 60 m²\nLED & depo? #1' };
  const form = {
    reportValidity: () => valid,
    querySelector: () => button,
    addEventListener(type, callback) { if (type === 'submit') handler = callback; },
  };
  vm.runInNewContext(source, {
    document: { getElementById: () => form },
    FormData: class { get(key) { return fields[key]; } },
    URL,
    window: { location: { assign(url) { destination = url; } } },
  });
  return { fields, button, submit: () => handler({ preventDefault() {} }), destination: () => destination };
}
test('form opens an encoded WhatsApp draft containing every contact field', () => {
  const app = setup();
  assert.equal(app.button.disabled, false);
  app.submit();
  const url = new URL(app.destination());
  assert.equal(url.origin + url.pathname, 'https://wa.me/905512047851');
  for (const value of Object.values(app.fields)) assert.ok(url.searchParams.get('text').includes(value));
});
test('invalid input cannot navigate or discard the form', () => {
  const app = setup(false);
  app.submit();
  assert.equal(app.destination(), undefined);
});
test('disabled initial submit and noscript fallback prevent silent GET submission', () => {
  assert.match(html, /<button[^>]*type="submit"[^>]*disabled/);
  assert.match(html, /<noscript>/);
  assert.match(html, /<script src="contact.js" defer>/);
  for (const field of ['name', 'phone', 'email', 'notes']) assert.match(html, new RegExp(`name="${field}"`));
});

test('unavailable repository photos have readable placeholders instead of broken URLs', () => {
  assert.doesNotMatch(html, /assets\/images\//);
  assert.equal((html.match(/class="image-placeholder" role="img" aria-label=/g) || []).length, 5);
});

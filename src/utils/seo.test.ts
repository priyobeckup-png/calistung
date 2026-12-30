import assert from 'node:assert/strict';
import test from 'node:test';
import { getSeoForPath, resolveCanonicalUrl } from './seo.ts';

test('getSeoForPath returns tailored metadata for core routes and noindex for private pages', () => {
  const home = getSeoForPath('/');
  assert.ok(home.title.includes('CALISTUNG'));
  assert.ok(home.description.length >= 100 && home.description.length <= 165);

  const membaca = getSeoForPath('/membaca/');
  assert.ok(membaca.title.includes('Membaca'));

  const detail = getSeoForPath('/toko/worksheet-digital-ceria');
  assert.ok(detail.title.includes('Detail Produk'));

  const admin = getSeoForPath('/admin');
  assert.equal(admin.robots, 'noindex, nofollow');

  const parent = getSeoForPath('/orang-tua');
  assert.equal(parent.robots, 'noindex, nofollow');
});

test('resolveCanonicalUrl normalizes trailing slashes cleanly', () => {
  assert.equal(resolveCanonicalUrl('https://calistung.id/', '/'), 'https://calistung.id/');
  assert.equal(resolveCanonicalUrl('https://calistung.id/', '/belajar/'), 'https://calistung.id/belajar');
  assert.equal(resolveCanonicalUrl('https://calistung.id', 'toko'), 'https://calistung.id/toko');
});

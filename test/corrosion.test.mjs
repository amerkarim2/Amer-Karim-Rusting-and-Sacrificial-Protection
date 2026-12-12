import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import C from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('zinc protects iron and the cell is 0.32 V', () => {
  const p = C.pair('iron', 'zinc');
  assert.equal(p.corrodingMetal, 'الزنك');
  assert.equal(p.protectedMetal, 'الحديد');
  assert.ok(near(p.emf, 0.32, 1e-12));
});

test('the order of the arguments does not change the verdict', () => {
  const a = C.pair('zinc', 'iron');
  const b = C.pair('iron', 'zinc');
  assert.equal(a.corrodingMetal, b.corrodingMetal);
  assert.ok(near(a.emf, b.emf, 1e-12));
});

test('copper against iron reverses it: the iron corrodes', () => {
  const p = C.pair('iron', 'copper');
  assert.equal(p.corrodingMetal, 'الحديد');
  assert.equal(p.protectedMetal, 'النحاس');
  assert.ok(near(p.emf, 0.78, 1e-12));
});

test('magnesium protects iron better than zinc does', () => {
  assert.ok(C.pair('iron', 'magnesium').emf > C.pair('iron', 'zinc').emf);
});

test('tin on iron is the case where the coating makes it worse', () => {
  assert.equal(C.pair('iron', 'tin').corrodingMetal, 'الحديد');
});

test('one microamp per square centimetre eats about 11 micrometres of iron a year', () => {
  const r = C.rate('iron', 1);
  assert.ok(near(r.thicknessPerYearUm, 11.6, 0.3));
  assert.ok(near(r.massPerCm2PerYearG, 0.00913, 0.0005));
});

test('the rate scales with the current density', () => {
  assert.ok(near(C.rate('iron', 2).thicknessPerYearUm / C.rate('iron', 1).thicknessPerYearUm, 2, 1e-12));
});

test('zinc loses more thickness than iron at the same current', () => {
  assert.ok(C.rate('zinc', 1).thicknessPerYearUm > C.rate('iron', 1).thicknessPerYearUm);
});

test('a 20 micrometre coating at that rate lasts under two years', () => {
  const l = C.coatingLife('iron', 1, 20);
  assert.ok(near(l.years, 1.72, 0.05));
  assert.ok(near(l.months, 20.6, 0.6));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => C.metal('gold'), /المعدن لازم يكون من القائمة/);
  assert.throws(() => C.pair('iron', 'iron'), /اختار معدنين مختلفين/);
  assert.throws(() => C.rate('iron', 0), /كثافة تيار التآكل لازم تكون أكبر من صفر/);
  assert.throws(() => C.coatingLife('iron', 1, 0), /سماكة الطلاء لازم تكون أكبر من صفر/);
});

test('the eight metals are listed with their potentials', () => {
  const names = C.metals().map((m) => m.nameAr);
  assert.equal(names.length, 8);
  assert.ok(names.includes('الحديد'));
  assert.equal(C.metal('copper').potential, 0.34);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Corrosion);
  assert.equal(sandbox.Corrosion.pair('iron', 'zinc').corrodingMetal, 'الزنك');
});

test('the page loads the same library and carries no potentials of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Corrosion.pair', 'Corrosion.rate', 'Corrosion.coatingLife'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/-2\.37|-0\.76|-0\.44/.test(pageSource), 'the page must not carry the potentials itself');
});

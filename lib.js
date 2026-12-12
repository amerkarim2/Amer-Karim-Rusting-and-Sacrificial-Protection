/*
 * Rusting and sacrificial protection: which metal of a pair gives up its electrons,
 * how much metal a corrosion current eats in a year, and how long a coating lasts.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Corrosion = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var F = 96485;
  var YEAR = 365.25 * 24 * 3600;

  /* Standard electrode potentials in volts. The more negative the value, the more the metal
     wants to give up electrons, and the more it protects the other one. */
  var METALS = {
    magnesium: { nameAr: 'الماغنسيوم', symbol: 'Mg', potential: -2.37, molarMass: 24.31, electrons: 2, density: 1.74 },
    aluminium: { nameAr: 'الألومنيوم', symbol: 'Al', potential: -1.66, molarMass: 26.98, electrons: 3, density: 2.70 },
    zinc: { nameAr: 'الزنك', symbol: 'Zn', potential: -0.76, molarMass: 65.38, electrons: 2, density: 7.14 },
    iron: { nameAr: 'الحديد', symbol: 'Fe', potential: -0.44, molarMass: 55.85, electrons: 2, density: 7.87 },
    tin: { nameAr: 'القصدير', symbol: 'Sn', potential: -0.14, molarMass: 118.71, electrons: 2, density: 7.31 },
    lead: { nameAr: 'الرصاص', symbol: 'Pb', potential: -0.13, molarMass: 207.2, electrons: 2, density: 11.34 },
    copper: { nameAr: 'النحاس', symbol: 'Cu', potential: 0.34, molarMass: 63.55, electrons: 2, density: 8.96 },
    silver: { nameAr: 'الفضة', symbol: 'Ag', potential: 0.80, molarMass: 107.87, electrons: 1, density: 10.49 }
  };

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function metal(key) {
    var m = METALS[key];
    if (!m) fail('المعدن لازم يكون من القائمة');
    return { key: key, nameAr: m.nameAr, symbol: m.symbol, potential: m.potential, molarMass: m.molarMass, electrons: m.electrons, density: m.density };
  }

  function list() {
    return Object.keys(METALS).map(function (k) {
      return { key: k, nameAr: METALS[k].nameAr, symbol: METALS[k].symbol, potential: METALS[k].potential };
    });
  }

  /* In a pair, the more negative metal is the one that corrodes and so protects the other. */
  function pair(keyA, keyB) {
    var a = metal(keyA);
    var b = metal(keyB);
    if (a.key === b.key) fail('اختار معدنين مختلفين');
    var anode = a.potential <= b.potential ? a : b;
    var cathode = anode === a ? b : a;
    return {
      anode: anode,
      cathode: cathode,
      emf: cathode.potential - anode.potential,
      protectedMetal: cathode.nameAr,
      corrodingMetal: anode.nameAr,
      protects: true
    };
  }

  /* Faraday again, this time eating metal: a current density in microamps per square centimetre
     over a year, turned into grams lost per square centimetre and a thickness lost. */
  function rate(key, microAmpsPerCm2) {
    var m = metal(key);
    var i = positive(microAmpsPerCm2, 'كثافة تيار التآكل لازم تكون أكبر من صفر');
    var amps = i * 1e-6;
    var chargePerYear = amps * YEAR;
    var molesElectrons = chargePerYear / F;
    var moles = molesElectrons / m.electrons;
    var massPerCm2 = moles * m.molarMass;
    var thicknessCm = massPerCm2 / m.density;
    return {
      chargePerYearC: chargePerYear,
      massPerCm2PerYearG: massPerCm2,
      thicknessPerYearCm: thicknessCm,
      thicknessPerYearUm: thicknessCm * 1e4,
      metal: m.nameAr
    };
  }

  /* How long a coating of a given thickness survives at that rate. */
  function coatingLife(key, microAmpsPerCm2, thicknessUm) {
    var r = rate(key, microAmpsPerCm2);
    var t = positive(thicknessUm, 'سماكة الطلاء لازم تكون أكبر من صفر');
    var years = t / r.thicknessPerYearUm;
    return { years: years, months: years * 12, rate: r };
  }

  return { F: F, YEAR: YEAR, metals: list, metal: metal, pair: pair, rate: rate, coatingLife: coatingLife };
});

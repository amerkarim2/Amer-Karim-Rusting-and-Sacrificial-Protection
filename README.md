# Amer Karim · Rusting and Sacrificial Protection

Which metal of a pair gives up its electrons, how much metal a corrosion current eats in a year, and how long a coating survives. In Arabic.

**Live:** https://amerkarim2.github.io/Amer-Karim-Rusting-and-Sacrificial-Protection/

## What it does

1. **The pair.** The more negative standard electrode potential is the anode and corrodes, so zinc protects iron with a 0.32 V cell and magnesium protects it better. Copper against iron reverses the verdict, and tin on iron is the case where the coating makes things worse once it is scratched, which is the point of the whole topic.
2. **The metal lost.** A corrosion current density in microamps per square centimetre, put through Faraday over a year: one microamp eats 11.6 µm of iron a year, 9.13 mg per square centimetre, and zinc loses more thickness at the same current because it is lighter and gives two electrons for 65 g.
3. **The life of a coating.** The coating thickness divided by the thickness lost each year: a 20 µm coat at that rate is under two years, which is why real galvanising is thicker.
4. **The table.** The eight metals in order of potential, built from the same data the calculation reads.

Two of the same metal, a corrosion current of zero, a coating of zero and a metal that is not in the list are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Corrosion.pair('iron', 'zinc')      // zinc corrodes, iron protected, 0.32 V
Corrosion.rate('iron', 1)           // 11.6 µm and 9.13 mg per cm² per year
Corrosion.coatingLife('iron', 1, 20).years  // about 1.7
```

## Tests

```bash
npm test
```

Thirteen tests with the built-in `node:test` runner: zinc protecting iron at 0.32 V, the argument order not changing the verdict, copper reversing it, magnesium beating zinc, tin on iron, the 11.6 µm a year with its mass, the rate scaling with current, zinc losing more thickness than iron, the 1.7 year coating, four refusals with their Arabic messages, the eight metals, the library in a bare `vm` context, and the page loading that same library without carrying the potentials itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim

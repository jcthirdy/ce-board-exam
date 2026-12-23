// Builds practice items from formulas, so the key is always computed from the same numbers as the question.
// The hand-written questions in questions.js are used first; these fill each subject up to the exam count.
// Each set (A, B, C) uses its own fixed random seed, so a set is the same for every reviewee.
const G = 9.81, rad = d => d * Math.PI / 180;
function seeded(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (lo, hi, step = 1) => Number((lo + step * Math.floor(next() * (Math.floor((hi - lo) / step + 1e-9) + 1))).toFixed(6));
}

// Each template returns [question, answer, unit, decimals, common wrong answers, solution].
const TEMPLATES = {
  "Structural": [
    r => { const w = r(4, 30), L = r(4, 12), v = w * L * L / 8; return [`Maximum moment of a ${L} m simple beam carrying ${w} kN/m over the whole span?`, v, "kN·m", 2, [w * L * L / 12, w * L * L / 2, w * L / 2], `M = wL²/8 = ${w} × ${L}² / 8`]; },
    r => { const w = r(4, 30), L = r(4, 12); return [`Maximum shear in a ${L} m simple beam carrying ${w} kN/m over the whole span?`, w * L / 2, "kN", 2, [w * L, w * L / 4, w * L * L / 8], `V = wL/2 = ${w} × ${L} / 2`]; },
    r => { const P = r(10, 120, 5), L = r(4, 12); return [`Maximum moment of a ${L} m simple beam with a ${P} kN load at midspan?`, P * L / 4, "kN·m", 2, [P * L / 8, P * L / 2, P * L], `M = PL/4 = ${P} × ${L} / 4`]; },
    r => { const L = r(6, 12), a = r(1, L - 1), P = r(10, 90, 5); return [`A ${L} m simple beam carries ${P} kN at ${a} m from the left support. Left reaction?`, P * (L - a) / L, "kN", 2, [P * a / L, P / 2, P], `R = P(L − a)/L = ${P} × ${L - a} / ${L}`]; },
    r => { const L = r(6, 12), a = r(1, L - 1), P = r(10, 90, 5), b = L - a; return [`A ${L} m simple beam carries ${P} kN at ${a} m from one support. Maximum moment?`, P * a * b / L, "kN·m", 2, [P * L / 4, P * a, P * b], `M = Pab/L = ${P} × ${a} × ${b} / ${L}`]; },
    r => { const P = r(5, 60, 5), L = r(2, 6, 0.5); return [`Fixed-end moment of a ${L} m cantilever with a ${P} kN load at the free end?`, P * L, "kN·m", 2, [P * L / 2, P * L / 4, P * L * 2], `M = PL = ${P} × ${L}`]; },
    r => { const w = r(3, 20), L = r(2, 6, 0.5); return [`Fixed-end moment of a ${L} m cantilever carrying ${w} kN/m over its whole length?`, w * L * L / 2, "kN·m", 2, [w * L * L / 8, w * L * L, w * L], `M = wL²/2 = ${w} × ${L}² / 2`]; },
    r => { const w = r(6, 36), L = r(4, 10); return [`A ${L} m fixed-ended beam carries ${w} kN/m over the whole span. Moment at each end?`, w * L * L / 12, "kN·m", 2, [w * L * L / 8, w * L * L / 24, w * L * L / 2], `M = wL²/12 = ${w} × ${L}² / 12`]; },
    r => { const P = r(16, 120, 8), L = r(4, 10); return [`A ${L} m fixed-ended beam has a ${P} kN load at midspan. Moment at each end?`, P * L / 8, "kN·m", 2, [P * L / 4, P * L / 12, P * L / 2], `M = PL/8 = ${P} × ${L} / 8`]; },
    r => { const P = r(50, 400, 10), A = r(1000, 5000, 250); return [`Axial stress from a ${P} kN load on a ${A} mm² section?`, P * 1000 / A, "MPa", 2, [P * 100 / A, P * 10000 / A, A / P], `σ = P/A = ${P * 1000} N / ${A} mm²`]; },
    r => { const P = r(20, 200, 10), L = r(1, 5, 0.5), A = r(400, 2000, 100); return [`A ${L} m steel bar with A = ${A} mm² and E = 200 GPa carries ${P} kN in tension. Elongation?`, P * 1000 * L * 1000 / (A * 200000), "mm", 3, [P * L / A, P * 1000 * L * 1000 / (A * 20000), P * 1000 * L * 100 / (A * 200000)], `δ = PL/AE`]; },
    r => { const b = r(100, 300, 25), h = r(200, 500, 25); return [`Section modulus of a ${b} mm × ${h} mm rectangle (width × depth), strong axis?`, b * h * h / 6 / 1e6, "×10⁶ mm³", 3, [b * h * h / 12 / 1e6, b * h * h / 3 / 1e6, h * b * b / 6 / 1e6], `S = bh²/6`]; },
    r => { const b = r(100, 300, 20), h = r(200, 500, 20); return [`Centroidal moment of inertia of a ${b} mm wide, ${h} mm deep rectangle (horizontal axis)?`, b * h ** 3 / 12 / 1e6, "×10⁶ mm⁴", 2, [b * h ** 3 / 3 / 1e6, b * h ** 3 / 36 / 1e6, h * b ** 3 / 12 / 1e6], `I = bh³/12`]; },
    r => { const b = r(100, 250, 25), h = r(200, 450, 25), M = r(10, 120, 5); return [`A ${b} mm × ${h} mm (width × depth) beam resists ${M} kN·m. Maximum bending stress?`, 6 * M * 1e6 / (b * h * h), "MPa", 2, [12 * M * 1e6 / (b * h * h), M * 1e6 / (b * h * h), 6 * M * 1e6 / (h * b * b)], `f = 6M/(bh²)`]; },
    r => { const b = r(100, 250, 25), h = r(200, 450, 25), V = r(20, 200, 10); return [`A ${b} mm × ${h} mm rectangular beam has a shear of ${V} kN. Maximum shear stress?`, 1.5 * V * 1000 / (b * h), "MPa", 3, [V * 1000 / (b * h), 2 * V * 1000 / (b * h), 1.5 * V * 100 / (b * h)], `τ = 1.5V/A`]; },
    r => { const w = r(4, 20), L = r(4, 8), EI = r(10000, 40000, 2500); return [`Midspan deflection of a ${L} m simple beam with ${w} kN/m and EI = ${EI} kN·m²?`, 5 * w * L ** 4 / (384 * EI) * 1000, "mm", 2, [w * L ** 4 / (8 * EI) * 1000, w * L ** 4 / (384 * EI) * 1000, 5 * w * L ** 3 / (384 * EI) * 1000], `δ = 5wL⁴/(384EI)`]; },
    r => { const P = r(5, 40, 5), L = r(2, 5, 0.5), EI = r(8000, 30000, 2000); return [`Tip deflection of a ${L} m cantilever with ${P} kN at the free end and EI = ${EI} kN·m²?`, P * L ** 3 / (3 * EI) * 1000, "mm", 2, [P * L ** 3 / (48 * EI) * 1000, P * L ** 3 / (8 * EI) * 1000, P * L ** 2 / (2 * EI) * 1000], `δ = PL³/(3EI)`]; },
    r => { const L = r(3, 8, 0.5), EI = r(2000, 12000, 500); return [`Euler buckling load of a ${L} m pinned-pinned column with EI = ${EI} kN·m²?`, Math.PI ** 2 * EI / L ** 2, "kN", 1, [Math.PI ** 2 * EI / (4 * L ** 2), 4 * Math.PI ** 2 * EI / L ** 2, Math.PI * EI / L ** 2], `Pcr = π²EI/L²`]; },
    r => { const T = r(1, 20), d = r(50, 150, 10); return [`Maximum shear stress in a ${d} mm solid shaft carrying a torque of ${T} kN·m?`, 16 * T * 1e6 / (Math.PI * d ** 3), "MPa", 2, [32 * T * 1e6 / (Math.PI * d ** 3), 8 * T * 1e6 / (Math.PI * d ** 3), 16 * T * 1e6 / d ** 3], `τ = 16T/(πd³)`]; },
    r => { const w = r(8, 32, 4), L = r(4, 10); return [`A ${L} m propped cantilever carries ${w} kN/m over the whole span. Reaction at the prop?`, 3 * w * L / 8, "kN", 2, [5 * w * L / 8, w * L / 2, w * L / 8], `R = 3wL/8`]; },
    r => { const p = r(0.5, 3, 0.25), D = r(400, 1500, 100), t = r(6, 16, 2); return [`Hoop stress in a thin pipe: pressure ${p} MPa, diameter ${D} mm, thickness ${t} mm?`, p * D / (2 * t), "MPa", 2, [p * D / (4 * t), p * D / t, p * D / (2 * t * t)], `σ = pD/2t`]; },
    r => { const dT = r(10, 60, 1); return [`A steel bar is fully restrained and warmed by ${dT}°C (E = 200 GPa, α = 11.7×10⁻⁶/°C). Thermal stress?`, 200000 * 11.7e-6 * dT, "MPa", 2, [100000 * 11.7e-6 * dT, 200000 * 11.7e-6, 400000 * 11.7e-6 * dT], `σ = EαΔT`]; }
  ],
  "Math & Surveying": [
    r => { const s = r(0.4, 2.5, 0.05), C = r(0, 0.3, 0.3); return [`Level stadia sight: K = 100, C = ${C} m, rod intercept ${s.toFixed(2)} m. Distance?`, 100 * s + C, "m", 2, [10 * s + C, 100 * s + C + 1, 100 * s - 1], `D = Ks + C`]; },
    r => { const bm = r(50, 250, 5), bs = r(0.5, 3, 0.005), fs = r(0.5, 3, 0.005); return [`BM elevation ${bm} m, backsight ${bs.toFixed(3)} m, foresight ${fs.toFixed(3)} m. Elevation of the new point?`, bm + bs - fs, "m", 3, [bm - bs + fs, bm + bs + fs, bm + bs], `Elev = BM + BS − FS`]; },
    r => { const d = r(100, 600, 20), e = r(-0.05, 0.05, 0.01) || 0.02, t = 30 + e; return [`A line measured ${d} m with a 30 m tape that is actually ${t.toFixed(2)} m long. True distance?`, d * t / 30, "m", 2, [d * 30 / t, d + e, d - e], `True = measured × actual / nominal`]; },
    r => { const K = r(0.5, 5, 0.25); return [`Combined curvature and refraction correction for a ${K} km sight?`, 0.0675 * K * K, "m", 3, [0.0785 * K * K, 0.0675 * K, 0.011 * K * K], `h = 0.0675K²`]; },
    r => { const R = r(100, 500, 25), I = r(20, 80, 2); return [`Simple curve with R = ${R} m and I = ${I}°. Tangent distance?`, R * Math.tan(rad(I / 2)), "m", 2, [R * Math.tan(rad(I)), R * Math.sin(rad(I / 2)), 2 * R * Math.sin(rad(I / 2))], `T = R tan(I/2)`]; },
    r => { const R = r(100, 500, 25), I = r(20, 80, 2); return [`Simple curve with R = ${R} m and I = ${I}°. Length of curve?`, R * rad(I), "m", 2, [R * rad(I / 2), 2 * R * Math.sin(rad(I / 2)), R * Math.tan(rad(I))], `L = R × I (radians)`]; },
    r => { const R = r(100, 500, 25), I = r(20, 80, 2); return [`Simple curve with R = ${R} m and I = ${I}°. Long chord?`, 2 * R * Math.sin(rad(I / 2)), "m", 2, [R * Math.sin(rad(I / 2)), R * rad(I), 2 * R * Math.tan(rad(I / 2))], `LC = 2R sin(I/2)`]; },
    r => { const R = r(100, 500, 25), I = r(30, 80, 2); return [`Simple curve with R = ${R} m and I = ${I}°. External distance?`, R * (1 / Math.cos(rad(I / 2)) - 1), "m", 2, [R * (1 - Math.cos(rad(I / 2))), R * Math.tan(rad(I / 2)), R / Math.cos(rad(I / 2))], `E = R[sec(I/2) − 1]`]; },
    r => { const V = r(40, 100, 5), e = r(0.04, 0.1, 0.01), f = r(0.12, 0.17, 0.01); return [`Minimum curve radius for V = ${V} km/h, e = ${e.toFixed(2)}, f = ${f.toFixed(2)}?`, V * V / (127 * (e + f)), "m", 2, [V * V / (127 * f), V * V / (127 * e), V / (127 * (e + f))], `R = V²/[127(e + f)]`]; },
    r => { const run = r(80, 600, 20), rise = r(2, 24, 1); return [`A road rises ${rise} m over a horizontal distance of ${run} m. Grade?`, rise / run * 100, "%", 2, [run / rise, rise / run * 10, rise / run * 1000], `Grade = rise/run × 100`]; },
    r => { const S = r(20, 120, 5), a = r(5, 35, 1); return [`A ${S} m slope distance is measured at a ${a}° vertical angle. Horizontal distance?`, S * Math.cos(rad(a)), "m", 2, [S * Math.sin(rad(a)), S / Math.cos(rad(a)), S * Math.tan(rad(a))], `H = S cos θ`]; },
    r => { const a = r(20, 90, 5), b = r(20, 90, 5), C = r(30, 120, 5); return [`A triangular lot has sides ${a} m and ${b} m with an included angle of ${C}°. Area?`, 0.5 * a * b * Math.sin(rad(C)), "m²", 2, [a * b * Math.sin(rad(C)), 0.5 * a * b, 0.5 * a * b * Math.abs(Math.cos(rad(C)))], `A = ½ab sin C`]; },
    r => { const k = r(15, 80, 1), v = r(20, 90, 5); return [`Density ${k} veh/km and space mean speed ${v} km/h. Traffic flow?`, k * v, "veh/h", 0, [v / k, k + v, k * v / 2], `q = k × v`]; },
    r => { const a = r(2, 8), m = a + r(1, 6), b = m + r(2, 12); return [`PERT times: optimistic ${a}, most likely ${m}, pessimistic ${b} days. Expected time?`, (a + 4 * m + b) / 6, "days", 2, [(a + m + b) / 3, m, (a + b) / 2], `te = (a + 4m + b)/6`]; },
    r => { const a = r(2, 8), b = a + r(3, 24); return [`PERT activity: optimistic ${a} days, pessimistic ${b} days. Variance?`, ((b - a) / 6) ** 2, "days²", 2, [(b - a) / 6, ((b - a) / 3) ** 2, (b - a) ** 2 / 6], `σ² = [(b − a)/6]²`]; },
    r => { const k = r(2, 9), n = r(2, 4), x = r(1, 5); return [`Derivative of ${k}x^${n} at x = ${x}?`, k * n * x ** (n - 1), "", 0, [k * x ** n, k * x ** (n - 1), n * x ** (n - 1)], `d/dx = ${k * n}x^${n - 1}`]; },
    r => { const k = r(2, 12), b = r(2, 9); return [`Integral of ${k}x dx from 0 to ${b}?`, k * b * b / 2, "", 1, [k * b * b, k * b, b * b / 2], `${k}x²/2 from 0 to ${b}`]; },
    r => { const P = r(10000, 200000, 5000), i = r(4, 12), n = r(2, 8); return [`₱${P} is invested at ${i}% compounded yearly for ${n} years. Future amount?`, P * (1 + i / 100) ** n, "pesos", 2, [P * (1 + i * n / 100), P * (1 + i / 100) ** (n - 1), P * (1 + i / 100) ** (n + 1)], `F = P(1 + i)ⁿ`]; },
    r => { const C = r(200000, 900000, 50000), S = r(20000, 150000, 10000), n = r(5, 15); return [`Equipment costs ₱${C}, salvage ₱${S}, life ${n} years. Straight-line yearly depreciation?`, (C - S) / n, "pesos", 2, [C / n, (C + S) / n, (C - S) / (n + 1)], `d = (C − S)/n`]; },
    r => { const a = r(1, 20), d = r(2, 9), n = r(8, 30); return [`Sum of the first ${n} terms of an arithmetic series with first term ${a} and difference ${d}?`, n / 2 * (2 * a + (n - 1) * d), "", 0, [a + (n - 1) * d, n * (2 * a + (n - 1) * d), n / 2 * (2 * a + n * d)], `S = n/2 [2a + (n − 1)d]`]; },
    r => { const V = r(30, 100, 5), f = r(0.3, 0.4, 0.01); return [`Braking distance on a level road: V = ${V} km/h, f = ${f.toFixed(2)}?`, V * V / (254 * f), "m", 2, [V * V / (127 * f), V / (254 * f), V * V * f / 254], `d = V²/(254f)`]; },
    r => { const q = r(300, 600, 10), V = r(Math.ceil(q * 2.8), q * 4 - 20, 10); return [`Hourly volume ${V} veh and peak 15-minute volume ${q} veh. Peak hour factor?`, V / (4 * q), "", 3, [4 * q / V, V / (q * 12), q / V], `PHF = V/(4 × V15)`]; },
    r => { const A1 = r(5, 60), A2 = r(5, 60), L = r(10, 50, 5); return [`End areas ${A1} m² and ${A2} m² are ${L} m apart. Volume by average end area?`, (A1 + A2) / 2 * L, "m³", 1, [(A1 + A2) * L, A1 * A2 / 2, (A1 + A2) / 3 * L], `V = (A1 + A2)L/2`]; }
  ],
  "Hydraulics & Geotech": [
    r => { const h = r(2, 40, 0.5); return [`Gauge pressure ${h} m below the surface of fresh water?`, G * h, "kPa", 2, [h, G * h / 2, G * h + 101.3], `p = γh = 9.81 × ${h}`]; },
    r => { const b = r(1, 5, 0.5), h = r(1, 6, 0.5); return [`A vertical gate ${b} m wide and ${h} m high has its top at the water surface. Total force?`, G * b * h * h / 2, "kN", 2, [G * b * h * h, G * b * h, G * b * h * h / 3], `F = γh̄A = 9.81 × ${h}/2 × ${b} × ${h}`]; },
    r => { const D = r(100, 600, 50), V = r(0.5, 4, 0.25); return [`Water flows full at ${V} m/s in a ${D} mm pipe. Discharge?`, Math.PI * (D / 1000) ** 2 / 4 * V, "m³/s", 4, [Math.PI * (D / 1000) ** 2 * V, Math.PI * (D / 1000) / 4 * V, (D / 1000) ** 2 * V], `Q = AV`]; },
    r => { const D = r(150, 600, 50), Q = r(0.02, 0.5, 0.01); return [`A ${D} mm pipe flowing full carries ${Q.toFixed(2)} m³/s. Mean velocity?`, Q / (Math.PI * (D / 1000) ** 2 / 4), "m/s", 2, [Q / (Math.PI * (D / 1000) ** 2), Q / (D / 1000) ** 2, Q * (Math.PI * (D / 1000) ** 2 / 4)], `V = Q/A`]; },
    r => { const h = r(1, 20, 0.5); return [`Ideal velocity from an orifice under a ${h} m head?`, Math.sqrt(2 * G * h), "m/s", 2, [Math.sqrt(G * h), 2 * G * h, Math.sqrt(2 * h)], `v = √(2gh)`]; },
    r => { const Vol = r(0.2, 8, 0.1); return [`Buoyant force on a ${Vol.toFixed(1)} m³ object fully submerged in fresh water?`, G * Vol, "kN", 2, [Vol, G * Vol / 2, 2 * G * Vol], `F = γV`]; },
    r => { const Q = r(0.05, 1, 0.05), H = r(5, 60); return [`Water power for Q = ${Q.toFixed(2)} m³/s under a ${H} m head?`, G * Q * H, "kW", 2, [Q * H, G * Q * H / 2, G * H / Q], `P = γQH`]; },
    r => { const b = r(1, 8, 0.5), y = r(0.4, 3, 0.2); return [`Hydraulic radius of a rectangular channel ${b} m wide flowing ${y.toFixed(1)} m deep?`, b * y / (b + 2 * y), "m", 3, [b * y / (2 * b + 2 * y), y, b * y / (b + y)], `R = A/P = by/(b + 2y)`]; },
    r => { const n = r(0.011, 0.025, 0.001), R = r(0.2, 1.5, 0.1), S = r(0.0005, 0.005, 0.0005); return [`Manning velocity for n = ${n.toFixed(3)}, R = ${R.toFixed(1)} m and S = ${S.toFixed(4)}?`, R ** (2 / 3) * Math.sqrt(S) / n, "m/s", 3, [R ** 0.5 * Math.sqrt(S) / n, R ** (2 / 3) * S / n, R * Math.sqrt(S) / n], `V = (1/n)R^(2/3)S^(1/2)`]; },
    r => { const e = r(0.35, 1.2, 0.01); return [`A soil has a void ratio of ${e.toFixed(2)}. Porosity?`, e / (1 + e), "", 3, [e, e / (1 - Math.min(e, 0.9)), 1 / (1 + e)], `n = e/(1 + e)`]; },
    r => { const Gs = r(2.6, 2.75, 0.01), w = r(10, 40); return [`Saturated soil with Gs = ${Gs.toFixed(2)} and water content ${w}%. Void ratio?`, w / 100 * Gs, "", 3, [w / 100, Gs / (1 + w / 100), w / 100 / Gs], `Se = wGs with S = 1`]; },
    r => { const g = r(16, 21, 0.1), w = r(6, 25); return [`Moist unit weight ${g.toFixed(1)} kN/m³ at ${w}% water content. Dry unit weight?`, g / (1 + w / 100), "kN/m³", 2, [g * (1 - w / 100), g * (1 + w / 100), g], `γd = γ/(1 + w)`]; },
    r => { const gs = r(17, 22, 0.5), z = r(2, 15, 0.5); return [`Water table at the surface and γsat = ${gs} kN/m³. Effective stress at ${z} m depth?`, (gs - G) * z, "kPa", 2, [gs * z, G * z, (gs + G) * z], `σ' = (γsat − γw)z`]; },
    r => { const phi = r(20, 40), s = Math.sin(rad(phi)); return [`Rankine active earth pressure coefficient for φ = ${phi}° (level backfill)?`, (1 - s) / (1 + s), "", 3, [(1 + s) / (1 - s), 1 - s, s], `Ka = (1 − sin φ)/(1 + sin φ)`]; },
    r => { const phi = r(20, 40), s = Math.sin(rad(phi)); return [`Rankine passive earth pressure coefficient for φ = ${phi}° (level backfill)?`, (1 + s) / (1 - s), "", 3, [(1 - s) / (1 + s), 1 + s, 1 / (1 - s)], `Kp = (1 + sin φ)/(1 − sin φ)`]; },
    r => { const PL = r(12, 30), LL = PL + r(5, 35); return [`Liquid limit ${LL} and plastic limit ${PL}. Plasticity index?`, LL - PL, "", 0, [LL + PL, PL, LL], `PI = LL − PL`]; },
    r => { const max = r(17, 21, 0.1), field = max - r(0.3, 2.5, 0.1); return [`Field dry unit weight ${field.toFixed(1)} and maximum ${max.toFixed(1)} kN/m³. Relative compaction?`, field / max * 100, "%", 1, [max / field * 100, (max - field) / max * 100, field / max * 90], `RC = γd field / γd max × 100`]; },
    r => { const k = r(1, 9), i = r(0.1, 0.9, 0.1), A = r(5, 50, 5); return [`Seepage with k = ${k}×10⁻⁵ m/s, i = ${i.toFixed(1)} and A = ${A} m². Flow?`, k * i * A, "×10⁻⁵ m³/s", 2, [k * A / i, k * i, k * i * A / 2], `q = kiA`]; },
    r => { const phi = r(28, 38, 2), g = r(16, 20, 0.5), H = r(3, 8, 0.5), s = Math.sin(rad(phi)), Ka = (1 - s) / (1 + s); return [`Active force per metre on a ${H} m smooth wall: γ = ${g} kN/m³, φ = ${phi}°, dry level backfill?`, 0.5 * Ka * g * H * H, "kN/m", 2, [Ka * g * H * H, Ka * g * H, 0.5 * g * H * H], `Pa = ½KaγH²`]; },
    r => { const V = r(0.5, 6, 0.25), y = r(0.3, 2.5, 0.1); return [`Froude number for a velocity of ${V} m/s and depth ${y.toFixed(1)} m in a rectangular channel?`, V / Math.sqrt(G * y), "", 3, [V / (G * y), V * V / (G * y * 2), V / Math.sqrt(y)], `Fr = V/√(gy)`]; },
    r => { const q = r(0.5, 8, 0.25); return [`Critical depth for a unit discharge of ${q} m²/s?`, (q * q / G) ** (1 / 3), "m", 3, [Math.sqrt(q * q / G), q / G, (q / G) ** (1 / 3)], `yc = (q²/g)^(1/3)`]; }
  ]
};
const COUNTS = { "Structural": 75, "Math & Surveying": 75, "Hydraulics & Geotech": 50 };

function choicesFor(answer, unit, decimals, wrongs) {
  const show = v => v.toFixed(decimals) + (unit === "%" ? "%" : unit ? " " + unit : "");
  const list = [show(answer)];
  for (const v of [...wrongs, answer * 1.1, answer * 0.9, answer * 1.25, answer * 0.75, answer * 2, answer + 1, answer + 2]) {
    if (list.length === 4) break;
    if (Number.isFinite(v) && v >= 0 && !list.includes(show(v))) list.push(show(v));
  }
  return list;
}

// Returns every item of one set: the hand-written ones first, then generated ones up to COUNTS.
function buildSet(name, handWritten) {
  const items = handWritten.filter(q => (q[4] || "A") === name);
  const seen = new Set(items.map(q => q[1]));
  Object.entries(COUNTS).forEach(([subject, count], s) => {
    const r = seeded(1000 * (name.charCodeAt(0)) + s), list = TEMPLATES[subject];
    let have = items.filter(q => q[0] === subject).length;
    for (let i = 0; have < count && i < count * 50; i++) {
      const [raw, answer, unit, decimals, wrongs, why] = list[i % list.length](r);
      const text = raw.replace(/\b([Aa]) (?=(8|11|18|8\d)\b)/g, "$1n ");
      if (seen.has(text)) continue;
      const choices = choicesFor(answer, unit, decimals, wrongs);
      seen.add(text);
      items.push([subject, text, choices, why + " = " + choices[0], name]);
      have++;
    }
  });
  return items;
}

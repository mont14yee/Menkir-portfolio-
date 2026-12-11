# Dossier Markdown Verification Fixture

This fixture exercises **every supported syntax element**, *including italic emphasis*, `inline_code_with_$ignored`, and [external specification links](https://katex.org/docs/supported.html). Escaped text like `<script>alert("xss")</script>` and raw currency ($50 and $60) must render safely as plain text[^1].

---

## 1. Governing Equations & Math Support

Inline energy balance $\eta_{\text{sys}} = \frac{P_{\text{out}}}{P_{\text{in}}} \le 1 - \frac{T_c}{T_h}$ renders inside prose, alongside block equations[^2]:

$$
\sigma_{\text{axial}} = \frac{N}{A_g} + \frac{M_y \cdot z}{I_y}, \qquad \phi_n = 0.90
$$

> Engineering assumptions should remain explicitly traceable from field instrumentation back to governing code clauses.

### 1.1 Nested Lists with Math & Links

* Primary structural checks for floating array moorings:
  1. Static catenary tension $T_0 = w \cdot h_{\text{cat}}$ under 50-year storm surge.
  2. Fatigue cumulative damage ratio $D = \sum \frac{n_i}{N_i} < 0.10$ per [DNV-RP-F204](https://www.dnv.com/).
* Secondary geotechnical considerations:
  * Anchor uplift capacity verification[^1].
  * Scour protection sizing around pile sleeves.

1. Establish baseline load combinations.
2. Run sensitivity sweep across $\Delta T \in [10\,\text{K}, 45\,\text{K}]$.
   * Verify convergence within $10^{-5}$ residual tolerance.

---

## 2. Basis & Parametric Table

| Parameter | Formula / Expression | Design Value | Status |
| :--- | :---: | :---: | :--- |
| Peak Yield Stress | $f_{y,d} = \frac{f_y}{\gamma_{M0}}$ | **355 MPa** | `sourced`[^1] |
| Hydrodynamic Drag | $F_d = \frac{1}{2}\rho C_d A \|u\| u$ | $C_d = 1.05$ | `derived`[^2] |
| Target Availability | $\text{MTBF} / (\text{MTBF} + \text{MTTR})$ | *99.4%* | `verify` |

---

### 2.1 Embedded Figure & Media Tokens

Known figure token (`sample-chart`) should render below:

[[figure:sample-chart]]

Unknown figure token (`missing-figure`) below must render nothing:

[[figure:missing-figure]]

#### 2.1.1 Video Overview Placeholder

[VIDEO_PLAYER]

```ts
// Code fence should not confuse heading extraction (# not a heading)
export const safetyFactor = (demand: number, capacity: number) => capacity / demand;
```

[^1]: Eurocode 3: Design of steel structures — Part 1-1: General rules and rules for buildings (EN 1993-1-1).
[^2]: DNV-RP-C205: Environmental Conditions and Environmental Loads — Hydrodynamic coefficients and mooring analysis.

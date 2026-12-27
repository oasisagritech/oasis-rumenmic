# RumenMic: 3D-printable parts

Halter microphone housing with strap slots. Two housings (left and right) for small I2S microphone boards, sewn or strapped to the halter. Smooth all edges; a person must check fit and skin daily.

**Status:** CAD available: drafted in OpenSCAD and rendered to STL. Not sliced, printed or fit-checked.

Source: `rumenmic.scad` (OpenSCAD 2021.01 or later). Board and sensor sizes are nominal: measure yours and edit the source before printing.

| File | Size X × Y × Z (mm) | Solid volume, before (cm³) | Revision 3 (cm³) | Saved |
|---|---|---|---|---|
| `stl/shell-left.stl` | 52 × 26 × 12 | 7.1 | 6.6 | 7% |
| `stl/shell-right.stl` | 52 × 26 × 12 | 7.1 | 6.6 | 7% |
| `stl/lid-left.stl` | 34 × 26 × 3.5 | 2.1 | 1.6 | 22% |
| `stl/lid-right.stl` | 34 × 26 × 3.5 | 2.1 | 1.6 | 22% |
| **All** | | 18.4 | 16.4 | 11% |

**Revision 3 (2026-12-18).** Shell and lid: 8 mm plan corners (was 6), softened top and bed edges and strap tabs; the lid's locating plug is a 2.4 mm ring instead of a solid block. Hole sizes and positions, seats, fits and overall sizes are unchanged (checked with `parts_check.json` and the shared checker); about 11% less plastic overall. Status is unchanged: CAD only, not sliced or printed.

## Printing

- Stage 1, bench and demo: PLA+, indoors only. It softens at about 55–60 °C: never outdoors or in a barn, and never left in a parked vehicle or closed trunk in a warm climate.
- Stage 2, field trial, once the geometry is settled: ASA for sun and barns, or PETG for shade. Set `material_profile` to `ASA_FIELD` or `PETG_FIELD` and export again; the STL files are `PLA_BENCH`.
- Guide: https://oasisagritech.org/designs/print-guide/

3D view: https://oasisagritech.org/designs/rumenmic/

Licence: CERN-OHL-P-2.0 (hardware).

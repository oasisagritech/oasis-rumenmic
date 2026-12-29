# RumenMic

**Prototype (TRL 2)**. This is the stage shown on [oasisagritech.org](https://oasisagritech.org/products/rumenmic/).

An offline acoustic observation lab for cattle, Egyptian buffalo, goats, camels, horses and sheep. Open index.html in a recent desktop browser with lab.js alongside it. [Live explorer](https://oasisagritech.org/products/rumenmic/).

## First bench session

1. Play the eight-second synthetic example. Switch channels and compare the pulse frequency in each spectrogram. Mark an observation, switch to Horses, and confirm that chewing cud disappears from the choices. Export the CSV.
2. On the Pi 5, copy this directory and open the same page in Chromium. No installation or cloud account is required for replay. Physical-board verification is pending.
3. Record stereo WAV on a reference recorder and save the camera feed locally. Use unique filenames. Make a marker visible and audible at both ends. Bring short matched excerpts into the explorer (audio up to 64 MiB). Enter the video timestamp of the audio start. Check the end marker for drift and re-align shorter excerpts if needed.
4. Enter measured temperature and relative humidity at each observation, then export. These fields currently use manual input. The log stays in browser memory until exported. Keep the original files and CSV together.
5. For the planned one-hour bench run, log dropouts, recoveries, start/end offsets and available disk space on the Pi. Record continuously on external equipment and review excerpts. The explorer does not yet automate acquisition.

A [virtual bench](sim/README.md) runs this explorer in Node: keep excerpts to 30 s or less when you look for short sounds, because longer clips leave gaps between the spectrogram's columns.

## Farm pilot

Use an adjustable mount outside animal reach. Observe feeding and resting periods. Keep an animal ID only when identification is clear. Mark uncertain and overlapping sources. Record fan and machinery conditions. Have one reviewer label visible behaviour and another independently label audio before comparing timestamps. Report results separately per species and behaviour on held-out animals or sessions, alongside unscorable time. Breathing counts can be obtained from visible-breath timestamps during continuously observed intervals. Record exposure and visibility separately. Field validation and automatic detection are pending.

## Hardware budget

Power and a recordable camera feed are assumed. Planning targets before tax and shipping are about US$720 for the Pi setup. See BOM.csv for sourcing. The paired I²S prototype requires board-specific wiring and audio-driver verification. Start with card-recorded stereo WAV for a reference independent of host drivers.

## 3D-printable parts

OpenSCAD source and STL files are in [`hardware/3d/`](hardware/3d/). [Turn them in 3D](https://oasisagritech.org/designs/rumenmic/). CAD only: not yet sliced, printed or fit-checked.

## Cite

Haddad H. (2026). RumenMic v0.2.0 [Software]. Oasis Agritech. https://doi.org/10.5281/zenodo.24847317

This DOI always resolves to the latest archived version.

## Use of AI

Much of this repository (code, designs and documentation) was produced with generative AI tools, including Anthropic's Claude, OpenAI Codex and Google Gemini, under the direction of the author. Check anything here before you rely on it. See [AI-USE.md](.github/AI-USE.md) and [how generative AI was used](https://oasisagritech.org/pricing/#ai).

[`okh.toml`](okh.toml) lists where the parts list, build instructions and design files are, in the machine-readable Open Know-How format, so that open hardware search engines and reviewers (for example under DIN SPEC 3105) can find them.

## License

- Software: MIT, see [LICENSE](LICENSE).
- Hardware design (the parts list, [BOM.csv](BOM.csv)): CERN Open Hardware Licence Version 2, Permissive (CERN-OHL-P-2.0), see [LICENSE-HARDWARE.txt](LICENSE-HARDWARE.txt).
- Documentation (this README and the other written guides, protocols and data sheets): Creative Commons Attribution 4.0 (CC BY 4.0), see [LICENSE-DOCS.txt](LICENSE-DOCS.txt).

The [`LICENSES/`](LICENSES/) folder and [`REUSE.toml`](REUSE.toml) record which licence covers each file, in the machine-readable [REUSE](https://reuse.software/) format. Security problems: see [SECURITY.md](.github/SECURITY.md). Contributions: see [CONTRIBUTING.md](.github/CONTRIBUTING.md).


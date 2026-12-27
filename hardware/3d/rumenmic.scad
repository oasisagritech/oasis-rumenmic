// RumenMic: halter microphone housing with strap slots (revision 3: rounded, softer, lighter parts)
// CAD drafted and rendered to STL. Not sliced or printed. Licence: CERN-OHL-P-2.0.
// Two housings (left and right) for small I2S microphone boards, sewn or strapped to the halter. Smooth all edges; a person must check fit and skin daily.
// Revision 3 (2026-12-18): board pocket, sound port, strap slots, cable notch and lid fit are unchanged;
// checked with parts_check.json.
include <oasis_lib.scad>
part = "all";  // "all" or one of: shell-left, shell-right, lid-left, lid-right
shell_r = 8;    // plan corner radius of shell and lid (was 6): softer against the skin, less plastic
module strap_tab(x) {                  // 10 x 20 x 3 tab, softened, with the 16 mm strap slot
  translate([x, 3, 0]) rbox_soft(10, 20, 3, 2, top=0.8);
}
module mic_shell() {
  difference() {
    union() { rbox_soft(34, 26, 12, shell_r, top=2); for (x=[-9, 33]) strap_tab(x); }
    translate([6, 4, 3]) cube([22, 18, 12]);                 // I2S breakout pocket, measure
    translate([17, 13, -1]) cylinder(d=4, h=6);              // sound port
    for (x=[-6, 36]) translate([x, 5, -1]) cube([4, 16, 6]); // 16 mm strap
    translate([27, 10, 6]) cube([10, 6, 10]);
  }
}
// Lid: same outline as the shell; the locating plug is a 2.4 mm ring instead of a solid block.
module mic_lid() {
  rbox_soft(34, 26, 1.6, shell_r, ch=0.4, top=0.5);
  translate([6.3, 4.3, 1.5]) difference() { cube([21.4, 17.4, 2]); translate([2.4, 2.4, -1]) cube([16.6, 12.6, 4]); }
}

mat_scale() if (part == "shell-left") mic_shell();
mat_scale() if (part == "shell-right") mic_shell();
mat_scale() if (part == "lid-left") mic_lid();
mat_scale() if (part == "lid-right") mic_lid();
mat_scale() if (part == "all") {
  translate([10, 0, 0]) mic_shell();
  translate([70, 0, 0]) mic_shell();
  translate([10, 40, 0]) mic_lid();
  translate([70, 40, 0]) mic_lid();
}

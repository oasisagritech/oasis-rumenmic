// RumenMic: halter microphone housing with strap slots
// CAD drafted and rendered to STL. Not sliced or printed. Licence: CERN-OHL-P-2.0.
// Two housings (left and right) for small I2S microphone boards, sewn or strapped to the halter. Smooth all edges; a person must check fit and skin daily.
include <oasis_lib.scad>
part = "all";  // "all" or one of: shell-left, shell-right, lid-left, lid-right
module mic_shell() {
  difference() {
    union() { rbox(34, 26, 12, 6); for (x=[-9, 33]) translate([x, 3, 0]) rbox(10, 20, 3, 2); }
    translate([6, 4, 3]) cube([22, 18, 12]);                 // I2S breakout pocket, measure
    translate([17, 13, -1]) cylinder(d=4, h=6);              // sound port
    for (x=[-6, 36]) translate([x, 5, -1]) cube([4, 16, 6]); // 16 mm strap
    translate([27, 10, 6]) cube([10, 6, 10]);
  }
}
module mic_lid() { rbox(34, 26, 1.6, 6); translate([6.3, 4.3, 1.5]) cube([21.4, 17.4, 2]); }

if (part == "shell-left") mic_shell();
if (part == "shell-right") mic_shell();
if (part == "lid-left") mic_lid();
if (part == "lid-right") mic_lid();
if (part == "all") {
  translate([10, 0, 0]) mic_shell();
  translate([70, 0, 0]) mic_shell();
  translate([10, 40, 0]) mic_lid();
  translate([70, 40, 0]) mic_lid();
}

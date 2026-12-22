// Folding Through Light: a corner of basswood and pine, the programme set out on it room by room,
// a house pushed out of its precedent section, the two routes through it, then one flat
// street wall folding into the face of the building until it is lit from inside.
// Plan and section positions are read off the first floor plan, the roof plan and the long section.
import * as THREE from "three";
import { V, clamp, ease, mix, rng, settle, smooth, track } from "./studio.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Pole, add, box, figure, grain, lerpV, mat, prism, wire } from "./parts.js";
import { Kit, TONES, within, building, bus, car, chalk, crop, lamp, planter, sheet, shelterStop, signal, terrain, tree } from "./whitesite.js";
import CRAIG from "./site-craig.json";

const X = (x) => (x - 1040) / 78.6, Z = (y) => (y - 760) / 78.6; // plan pixels to tens of feet
const at = ([x, y], ft = 0) => V(X(x), ft / 10, Z(y));
const plan = (list) => list.map(([x, y]) => [X(x), Z(y)]);

// The corners of the face. Each one starts on a flat street wall (s along the street, feet up), is
// pushed in or out by the first fold (dx, ds), and ends where the night rendering and the three
// plans agree it stands: [s, flat height, dx, ds, end in plan, end height, raised height].
const FACE = {
  M0: [1168, 0, 0, 0, [985, 1190], 0], P2: [1100, 0, 62, -26, [1108, 1145], 0], A: [1034, 0, -26, 0, [1214, 1049], 24.3, 22], P3: [905, 0, 62, -26, [1180, 903], 0], P4: [836, 0, 0, 0, [1112, 770], 0], P5: [766, 0, 62, -26, [1140, 704], 0], P6: [690, 0, 0, 0, [1126, 612], 0],
  K1: [1067, 0, 18, -13, [1180, 1078], 16.9, 11], K3: [970, 0, 18, -13, [1190, 945], 6.2, 11],
  H0: [1168, 29, 0, 0, [1000, 1178], 52.2], H1: [1100, 29, 62, -26, [1180, 1111], 49.4], H2: [1034, 29, -26, 0, [1212, 1025], 42.7], H3: [970, 29, 18, -13, [1176, 987], 42], H4: [905, 29, 62, -26, [1246, 869], 32.8], N1: [836, 29, 0, 0, [1150, 809], 22.7], N2: [766, 29, 62, -26, [1160, 694], 13.1], N3: [690, 29, 0, 0, [1140, 617], 9.7],
  a0: [672, 26, 0, 0, [1122, 783], 24.7], a1: [636, 26, 54, 24, [1126, 692], 28.8], b1: [596, 26, 0, 0, [1150, 678], 30.6], c1: [558, 26, 54, 24, [1169, 654], 31.1], d1: [518, 26, 0, 0, [1150, 606], 32.5], e1: [478, 26, 54, 24, [1198, 579], 30.6], f0: [438, 26, 0, 0, [1150, 527], 32.8], g0: [392, 26, 54, 24, [1160, 508], 34.6], h0: [338, 26, 0, 0, [1115, 431], 36.2], i0: [292, 26, 54, 24, [1182, 370], 34.2], j0: [250, 26, 0, 0, [1088, 262], 36],
  a0b: [672, 0, 0, 0, [1120, 778], 14.8, 10], a1b: [636, 0, 54, 24, [1124, 669], 14.3, 11], b1b: [596, 0, 0, 0, [1126, 623], 11.3, 11], c1b: [558, 0, 54, 24, [1150, 616], 11.5, 11], d1b: [518, 0, 0, 0, [1130, 585], 12.2, 9], e1b: [478, 0, 54, 24, [1158, 579], 9.1, 6], f0b: [438, 0, 0, 0, [1143, 500], 0], g0b: [392, 0, 54, 24, [1153, 382], 0], h0b: [338, 0, 0, 0, [1118, 322], 0], i0b: [292, 0, 54, 24, [1140, 300], 0], j0b: [250, 0, 0, 0, [1090, 245], 0]
};
// Panels between them: two corners along the foot, two along the head.
const SCREENS = ["R0 M0 H0 S0", "M0 P2 H1 H0", "P2 K1 H1 H1", "K1 A H2 H1", "A K3 H3 H2", "K3 P3 H4 H3", "P3 P4 N1 H4", "P4 P5 N2 N1", "P5 P6 N3 N2"];
const RIBS = ["a0b a1b a1 a0", "b1b c1b c1 b1", "c1b d1b d1 c1", "d1b e1b e1 d1", "g0b h0b h0 g0", "h0b i0b i0 h0", "i0b j0b j0 i0"];
const PANES = ["a1b b1b b1 a1", "e1b f0b f0 e1", "f0b g0b g0 f0"];
const BARS = "R0-S0 S0-H0 R0-M0 M0-H0 P2-K1 K1-H1 A-H2 K3-H3 P3-H4 P4-N1 P5-N2 P6-N3 H0-H1 H1-H2 H2-H3 H3-H4 H4-N1 N1-N2 N2-N3 K1-A A-K3 K3-P3 M0-P2 P3-P4 P4-P5 P5-P6".split(" ").map((q) => q.split("-"));
const TRIMS = "a1b-a1 b1b-b1 e1b-e1 f0b-f0 g0b-g0 a1-b1 e1-f0 f0-g0 f0b-g0b".split(" ").map((q) => q.split("-"));
// The house, as sections read from the long section: [plan y along the building, feet up].
// OUT and LINE are the shell and its liner once they fit the site; every point has a partner in the
// selected precedent study (STUDY_OUT, STUDY_LINE, in pixels of that drawing), so one turns into the other.
const OUT = [[303, 0.35], [303, 20], [330, 21.8], [360, 22.6], [414, 22.6], [434, 31.8], [484, 29.8], [537, 35.6], [624, 37.6], [638, 39.8], [653, 40.7], [653, 26.8], [653, 22.8], [628, 20.8], [628, 12.2], [618, 12.2], [585, 11], [558, 9.4], [505, 4.2], [466, 0.35], [384, 0.35]];
const STUDY_OUT = [[1162, 898], [1075, 554], [1010, 542], [945, 530], [817, 507], [750, 545], [685, 568], [521, 698], [435, 716], [265, 642], [62, 718], [85, 810], [100, 870], [115, 930], [142, 1029], [240, 1018], [364, 1028], [455, 1118], [634, 1144], [718, 1088], [940, 1030]];
const BALCONY = [[638, 27.4], [638, 26], [614, 26], [614, 24.4], [592, 24.4], [592, 22.8], [572, 22.8], [572, 20.9], [557, 20.9], [557, 17.9], [579, 18.6], [620, 20.4]];
const RAKE = [[583, 12], [559, 12], [559, 10.2], [536, 10.2], [536, 8], [512, 8], [512, 5.7], [488, 5.7], [488, 3.4], [465, 3.4], [465, 1.2], [441, 1.2], [441, 0.6]];
const LINE = [[312, 2.2], [312, 19.2], [332, 20.7], [361, 21.4], [418, 21.4], [437, 30.3], [485, 28.5], [538, 34.4], [626, 36.4], [640, 38.6], [645, 38.9], [645, 27.4], ...BALCONY, [620, 14.1], [583, 14.1], ...RAKE, [420, 0.6], [420, 2.2], [366, 2.2]];
const STUDY_LINE = [[1050, 866], [1013, 642], [950, 644], [880, 647], [800, 650], [770, 650], [725, 652], [552, 818], [464, 825], [280, 698], [142, 736], [150, 770], ...BALCONY.map((_, i) => [153 + i * 3.4, 782 + i * 13]), [196, 947], [340, 947], ...RAKE.map((_, i) => [345 + Math.floor((i + 1) / 2) * 24, 950 + Math.floor(i / 2) * 15]), [517, 1046], [604, 966], [800, 955]];
// The other studies, as they stand on the sheet: shell, then liner.
const STUDIES = [
  [[[22, 1348], [22, 1246], [91, 1129], [176, 1108], [438, 1108], [438, 1341], [176, 1344]], [[95, 1336], [95, 1259], [143, 1259], [210, 1156], [413, 1154], [413, 1296], [398, 1296], [398, 1303], [382, 1303], [382, 1311], [364, 1311], [364, 1319], [347, 1319], [347, 1327], [330, 1327], [330, 1336]]],
  [[[35, 898], [35, 683], [180, 748], [226, 695], [300, 722], [396, 726], [396, 822], [360, 832], [246, 840], [226, 848], [195, 887], [180, 898]], [[80, 856], [83, 785], [72, 736], [173, 772], [221, 716], [353, 732], [350, 778], [337, 778], [337, 795], [318, 795], [318, 802], [300, 802], [300, 810], [280, 810], [280, 818], [248, 818], [248, 826], [181, 864]]],
  null,
  [[[1327, 1216], [1455, 1212], [1529, 1242], [1566, 1242], [1633, 1197], [1743, 1197], [1743, 1360], [1676, 1379], [1633, 1379], [1601, 1405], [1529, 1405], [1490, 1375], [1327, 1373]], [[1349, 1236], [1455, 1236], [1529, 1268], [1566, 1268], [1633, 1211], [1705, 1211], [1705, 1321], [1633, 1321], [1566, 1358], [1530, 1348], [1530, 1343], [1500, 1343], [1500, 1338], [1470, 1338], [1470, 1333], [1356, 1335], [1356, 1292], [1349, 1292]]],
  [[[664, 809], [664, 682], [836, 682], [935, 654], [1044, 654], [1044, 783], [935, 783], [856, 811]], [[692, 719], [833, 721], [907, 693], [989, 693], [989, 778], [907, 778], [832, 805], [798, 805], [798, 796], [778, 796], [778, 787], [757, 787], [757, 778], [735, 778], [735, 768], [713, 768], [713, 759], [692, 759]]]
];
const ROOF = [...OUT.slice(1, 11), [653, 39.3], [645, 38.9], ...LINE.slice(1, 10).reverse()], STAGE_WALL = [[303, 2.2], [303, 20], [312, 19.2], [312, 2.2]];
const FLOOR_1 = [[303, 0.35], [466, 0.35], [505, 4.2], [512, 4.9], [512, 5.7], ...RAKE.slice(7), [420, 0.6], [420, 2.2], [303, 2.2]], FLOOR_2 = [[512, 4.9], [558, 9.4], [585, 11], [618, 12.2], [628, 12.2], [628, 14.1], [583, 14.1], ...RAKE.slice(0, 6)];
const GALLERY = [[557, 17.9], [579, 18.6], [628, 20.8], [653, 22.8], [653, 27.4], ...BALCONY.slice(0, 9)];
const REAR = [[620, 14.1], [628, 14.1], [628, 20.8], [620, 20.4]], REAR_UP = [[645, 27.4], [653, 27.4], [653, 39.3], [645, 38.9]];
const LOUNGE = [[653, 40.7], [660, 41], [701, 42], [812, 38], [811, 36.9], [701, 40.9], [660, 39.9], [653, 39.5]], WEDGE = [[653, 22.8], [692, 25.8], [692, 25.95], [653, 25.95]];
// The folded roof that covers the stage end and the backstage corridor.
const FOLDS = [[512, 33.4], [482, 36.4], [424, 37.8], [372, 31.4], [330, 38.2], [274, 36.2]];
const SKEW = 17; // cross walls run parallel to the neighbour on the north, not square to the street
const westX = (y) => 750 + (y - 414) * 0.278, eastX = (y) => 1080 + (y - 414) * 0.02;
// A place in the house: y along its section, u from the west wall (0) to the street side (1).
const across = (y, u) => { const p = mix(y + SKEW, y - SKEW, u); return [mix(westX(y + SKEW), eastX(y - SKEW), u), p]; };
const uAt = (y, x) => { const a = westX(y + SKEW), b = eastX(y - SKEW); return (x - a) / (b - a); };
const treadAt = (y) => (y < 420 ? 2.2 : y < 441 ? 0.6 : y < 465 ? 1.2 : y < 488 ? 3.4 : y < 512 ? 5.7 : y < 536 ? 8 : y < 559 ? 10.2 : y < 583 ? 12 : 14.1);
const heightAt = (line, y) => { for (let i = 0; i + 1 < line.length; i += 1) { const [a, h] = line[i], [b, k] = line[i + 1]; if (b > a && y >= a && y <= b) return mix(h, k, (y - a) / (b - a)); } return line[line.length - 1][1]; };
const CEILING = LINE.slice(1, 11), UNDER = [[303, 0.35], [466, 0.35], [505, 4.2], [558, 9.4], [585, 11], [618, 12.2], [660, 12.2]];

const f2 = (list) => list.map(([x, y, ...r]) => [x - 15, y + 2, ...r]); // the second floor plan sits a little to the right on its sheet
const BACK = [[248, 333], [712, 290], [750, 487], [690, 512], [590, 510], [550, 540], [530, 515], [487, 508], [447, 548], [450, 578], [272, 597]];
const CELLAR = [[250, 335], [820, 283], [846, 543], [452, 576], [274, 595]];
const HOUSE_LOT = [[722, 322], [1080, 288], [1088, 500], [820, 528], [762, 486]], FRONT_LOT = [[830, 664], [1118, 636], [1130, 686], [1104, 762], [1160, 905], [1140, 1000], [1090, 1104], [1040, 1106], [984, 1160], [842, 782]];
const LOT = [[248, 333], [1088, 242], [1135, 268], [1140, 310], [1150, 360], [1140, 500], [1126, 628], [1140, 686], [1108, 762], [1172, 903], [1150, 1000], [1095, 1105], [1040, 1106], [984, 1166], [835, 772], [800, 640], [745, 487], [690, 512], [590, 510], [550, 540], [487, 508], [447, 548], [450, 578], [272, 597]];
// Floors, off the plans. The ground floor runs on as a passage under the raked seating; the second has the
// opening over the cafe and the landing of the street stair; the roof is open where the second stair comes up.
const DECK1 = [[866, 782], [988, 1154], [1040, 1106], [1088, 1104], [1140, 1000], [1160, 905], [1102, 765], [1130, 686], [1118, 632], [1104, 628], [1104, 453], [1092, 453], [776, 490], [826, 650]];
const DECK2 = [[866, 782], [988, 1154], [1040, 1126], [1086, 1104], [1150, 1080], [1184, 992], [1184, 942], [1148, 942], [1138, 905], [1124, 860], [1099, 797], [1106, 740], [1108, 616], [826, 650]], VOID = f2([[995, 805], [1058, 789], [1097, 907], [1042, 934], [1026, 884]]);
const DECK3 = [[866, 782], [988, 1154], [1040, 1126], [1086, 1104], [1100, 1010], [1104, 900], [1104, 681], [834, 717]], HATCH = [[900, 743], [934, 741], [938, 784], [986, 782], [992, 797], [900, 824]];
const HALL = (y) => [[1092, y], [1104, y], [1104, 300], [1082, 262], [718, 294], [722, 316], [1082, 282], [1092, 290]], LINK = [[690, 512], [750, 487], [806, 628], [770, 622], [748, 560]];
// Rooms, off the program diagram and the plans: [level, outline, colour].
const LIFT_F = [[274, 528], [358, 521], [364, 585], [280, 592]], WC_B = [[367, 519], [438, 513], [446, 573], [372, 579]], EGRESS = [[254, 337], [392, 325], [398, 392], [261, 402]];
const LIFT_P = [[838, 692], [896, 688], [904, 744], [846, 750]];
const LAUNDRY = [[404, 325], [465, 319], [478, 452], [350, 463], [345, 404], [404, 398]], DRESSING = [[472, 319], [664, 301], [680, 446], [486, 464]];
const MULTI = f2([[422, 322], [600, 306], [612, 452], [364, 474], [359, 402], [422, 396]]), OFFICE = f2([[607, 306], [679, 299], [692, 444], [619, 450]]);
const TOILET_1 = [[850, 756], [908, 751], [914, 791], [944, 806], [970, 878], [896, 904]], COATS = [[898, 910], [973, 884], [984, 911], [944, 947], [916, 958]], CAFE = [[918, 963], [946, 952], [990, 913], [978, 850], [1010, 858], [1025, 936], [985, 966], [968, 1004], [944, 1034]];
const TOILET_2 = [[868, 776], [886, 814], [897, 838], [950, 820], [976, 899], [906, 922]], CONTROL = [[850, 602], [1022, 584], [1024, 610], [852, 626]];
const ROOMS = [
  [0, EGRESS, "stair"], [0, LIFT_F, "stair"], [0, WC_B, "wet"], [0, [[404, 325], [556, 311], [570, 446], [350, 466], [345, 404], [404, 398]], "work"], [0, [[562, 310], [640, 303], [654, 438], [576, 445]], "work"], [0, [[646, 302], [814, 287], [838, 540], [672, 555]], "dark"],
  [1, EGRESS, "stair"], [1, LIFT_F, "stair"], [1, WC_B, "wet"], [1, LAUNDRY, "work"], [1, DRESSING, "work"], [1, LIFT_P, "stair"], [1, TOILET_1, "wet"], [1, COATS, "front"], [1, CAFE, "cafe"],
  [2, EGRESS, "stair"], [2, LIFT_F, "stair"], [2, WC_B, "wet"], [2, MULTI, "dark"], [2, OFFICE, "work"], [2, LIFT_P, "stair"], [2, TOILET_2, "wet"], [3, LIFT_P, "stair"]
];
// Walls on each floor, once only, with the doors that people use: [from, to].
const RING = BACK.map((p, i) => [p, BACK[(i + 1) % BACK.length]]).filter((_, i) => i !== 1);
const CORE = [[[261, 405], [401, 394]], [[395, 322], [401, 394]], [[273, 525], [361, 517]], [[361, 517], [367, 588]], [[364, 516], [441, 510]]], SHAFT_P = LIFT_P.map((p, i) => [p, LIFT_P[(i + 1) % 4]]);
const WALLS = {
  0: [...CELLAR.map((p, i) => [p, CELLAR[(i + 1) % 5]]), ...CORE, [[342, 402], [347, 469]], [[347, 469], [658, 441]], [[559, 308], [573, 449]], [[643, 300], [668, 560]]],
  1: [...RING, ...CORE, [[342, 402], [347, 466]], [[347, 466], [684, 449]], [[469, 316], [482, 455]], [[668, 296], [684, 449]], [[840, 780], [984, 1160]], ...SHAFT_P, [[912, 752], [918, 789]], [[918, 789], [948, 804]], [[948, 804], [988, 912]], [[894, 907], [972, 881]], [[988, 912], [946, 950]]],
  2: [...RING, ...CORE, [[344, 402], [349, 477]], [[349, 477], [697, 448]], [[588, 302], [602, 456]], [[667, 295], [682, 448]], [[840, 780], [984, 1160]], ...SHAFT_P, [[887, 817], [897, 842]], [[897, 842], [953, 823]], [[953, 823], [980, 902]], [[899, 928], [980, 902]]]
};
const DOORS = { 0: [[640, 443], [470, 458], [654, 420]], 1: [[256, 452], [630, 510], [600, 455], [470, 456], [917, 770], [902, 715], [664, 452], [310, 521], [788, 591]], 2: [[575, 459], [660, 451], [892, 830], [902, 715], [310, 521], [720, 500]], 3: [] };
// The two stairs the public climbs, [plan x, plan y, feet up].
const STAIR_1 = [[1032, 760, 0.4], [1062, 766, 2.6], [1100, 815, 6], [1146, 862, 9.6], [1165, 905, 12], [1166, 942, 14.1]], STAIR_2 = [[966, 1010, 14.1], [934, 972, 16], [958, 950, 16.4], [992, 935, 16.7], [999, 887, 17.6], [974, 812, 19.4], [944, 804, 21.2], [917, 786, 23.3], [917, 748, 26.9]];

// Seconds. The face keeps its own clock, SHIFT behind.
const SHIFT = 24, FLAT = 1196, CUT = 1036;
export const T = { dig: 5.9, cellar: 6.6, zones: 7.4, first: 7.9, house: 8.5, second: 9.2, roof: 9.9, walls: 11.4, cards: 14.4, pick: 16.6, push: 18.7, hold: 19.8, close: 20.6, lower: 21.3, lounge: 22.4, lift: 23.3, apart: 23.7, flow: 24.5, join: 30.0, cut: 31.6, shut: 35.0, face: 36, end: 50.5 };
const APART = [0, 0, 1.9, 3.9], apart = (t) => ease(t, T.apart, T.apart + 1.3) - ease(t, T.join, T.join + 1.3);
export const theatreView = track([
  [0, 64, 34, 19, 0.2, 1.2, 0, 24, 0.05, 2, 0],
  [3.4, 48, 27, 15, 0.4, 1.4, 0, 24, 0.05, 2, 0],
  [5.2, 20, 34, 16.5, -1.4, 1.0, -0.2, 24, 0.04, 2, 0],
  [7.4, -38, 43, 13.6, -3.0, 0.5, -0.9, 24, 0.03, 1, 0],
  [10.6, -44, 37, 12.6, -3.2, 1.0, -0.9, 24, 0.03, 1, 0],
  [12.8, -30, 40, 12.6, -3.0, 0.8, -0.8, 24, 0.03, 1, 0],
  [15.2, 70, 10, 13.2, -0.8, 4.4, -0.9, 24, 0.03, 1, 0],
  [16.8, 78, 8, 12.0, -1.0, 4.8, -1.2, 24, 0.03, 1, 0],
  [18.7, 70, 11, 10.4, -1.8, 5.0, -2.6, 24, 0.03, 1, 0],
  [20.3, 58, 15, 9.8, -1.8, 4.8, -2.4, 24, 0.03, 1, 0],
  [22.2, 40, 24, 12.6, -2.0, 2.4, -1.4, 24, 0.03, 1, 0],
  [24.9, -34, 37, 14.4, -2.8, 2.7, -0.7, 22, 0.015, 0, 0],
  [29.4, -47, 35, 13.4, -2.9, 2.6, -0.7, 22, 0.015, 0, 0],
  [32.0, 74, 8, 9.0, -1.0, 1.7, -0.4, 20, 0.02, 0, 0],
  [34.8, 85, 5, 7.3, -1.0, 1.4, -0.6, 20, 0.02, 0, 0],
  [36.6, 70, 20, 10.4, 0.2, 2.2, -0.8, 24, 0.05, 1.5, 0],
  [38.2, 76, 17, 9.6, 0.6, 1.9, -0.6, 24, 0.05, 1.5, 0],
  [40.0, 82, 8, 8.4, 0.8, 2.1, -0.6, 26, 0.05, 1.5, 0],
  [42.4, 64, 5.5, 8.0, 1.0, 2.4, -0.25, 30, 0.04, 1.5, 0],
  [43.4, 62, 5.5, 8.0, 1.0, 2.4, -0.25, 30, 0.04, 1.5, 0],
  // From here the lens and the place are those of the night rendering, solved from eleven shared corners.
  [46.6, 77.08, 4.85, 9.801, 0.667, -0.175, 1.4517, 62.16, 0, 0, 0.37],
  [50.5, 77.08, 4.85, 9.801, 0.667, -0.175, 1.4517, 62.16, 0, 0, 0.37]
]);
const floorTop = [-13, 0.4, 14.1, 26.9];
// Points that carry a label in the titled film: [from, to, text, where, side].
export const THEATRE_LABELS = [
  [8.6, 11.2, ["Back of house", "后台"], () => at([252, 470], 13), "left"], [9.4, 11.2, ["House", "观众厅"], () => at([890, 400], 37)], [8.9, 11.2, ["Front of house", "前台区"], () => at([930, 1040], 0), "left"],
  [25.2, 29.8, ["Floor 1", "一层"], () => at([272, 597], 1), "left"], [25.2, 29.8, ["Floor 2", "二层"], (t) => at([272, 597], 15 + apart(t) * APART[2] * 10), "left"], [25.2, 29.8, ["Roof", "屋顶"], (t) => at([834, 717], 28 + apart(t) * APART[3] * 10), "left"],
  [32.9, 34.8, ["Lobby", "大堂"], () => at([CUT, 1120], 5), "left"], [32.9, 34.8, ["Roof activity space", "屋顶活动空间"], () => at([CUT, 980], 34)], [32.9, 34.8, ["Audience chamber", "观众厅"], () => at([CUT, 530], 42)], [32.9, 34.8, ["Stage", "舞台"], () => at([CUT, 290], 10), "right"]
];
class Sheet extends THREE.Mesh { // a board or a piece of mesh between two fold lines
  constructor(material, thick) { const g = new THREE.BufferGeometry(); const n = thick ? 36 : 6; g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2)); super(g, material); this.thick = thick; this.frustumCulled = false; this.castShadow = this.receiveShadow = true; }
  set(a, b, c, d) { // a b along the foot, d c along the head
    const n = V().crossVectors(V().subVectors(b, a), V().subVectors(d, a)).normalize(), u = (c.distanceToSquared(d) > 1e-6 ? V().subVectors(c, d) : V().subVectors(b, a)).normalize(), v = V().crossVectors(n, u), p = this.geometry.attributes.position, t = this.geometry.attributes.uv; let i = 0;
    const put = (...q) => q.forEach((w) => { p.setXYZ(i, w.x, w.y, w.z); const s = V().subVectors(w, d); t.setXY(i, s.dot(u), s.dot(v)); i += 1; });
    const o = n.clone().multiplyScalar(-this.thick), A = a.clone().add(o), B = b.clone().add(o), C = c.clone().add(o), D = d.clone().add(o);
    put(a, b, c, a, c, d); if (this.thick) put(C, B, A, D, C, A, a, A, B, a, B, b, b, B, C, b, C, c, c, C, D, c, D, d, d, D, A, d, A, a);
    p.needsUpdate = t.needsUpdate = true; this.geometry.computeVertexNormals();
  }
}

function pine(seed) {
  const top = grain("#e3c391", "#a5702f", { seed, figure: 9, lines: 200, repeat: [0.22, 0.16] });
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1024; const c = canvas.getContext("2d"), r = rng(seed); c.fillStyle = "#e6c896"; c.fillRect(0, 0, 1024, 1024);
  for (let i = 1; i < 60; i += 1) { const R = i * 24 + (r() - 0.5) * 7; c.strokeStyle = "#a8743a"; c.globalAlpha = 0.28 + r() * 0.3; c.lineWidth = 4 + r() * 6; c.beginPath(); for (let a = 0; a <= 6.4; a += 0.06) c.lineTo(420 + Math.cos(a) * (R + Math.sin(a * 5 + seed) * 5), 1180 + Math.sin(a) * (R * 0.92 + Math.sin(a * 3) * 8)); c.stroke(); }
  c.globalAlpha = 1; for (let i = 0; i < 2600; i += 1) { c.globalAlpha = r() * 0.12; c.fillStyle = "#7d5223"; c.fillRect(r() * 1024, r() * 1024, 1, 4 + r() * 10); }
  const end = new THREE.CanvasTexture(canvas); end.wrapS = end.wrapT = THREE.RepeatWrapping; end.repeat.set(0.115, 0.115); end.colorSpace = THREE.SRGBColorSpace; end.anisotropy = 8;
  return [mat({ map: top, roughness: 0.75 }), mat({ map: end, roughness: 0.78 })];
}

// A plan polygon with openings, pushed up by h.
function plate(points, h, holes = []) {
  const v = (q) => q.map(([x, z]) => new THREE.Vector2(x, -z)), shape = new THREE.Shape(v(points)); holes.forEach((q) => shape.holes.push(new THREE.Path(v(q))));
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g;
}
// The part of a plan on one side of the section line, with any opening that the line crosses.
function side(points, west, hole) {
  const inside = ([x]) => (west ? x <= CUT : x >= CUT), clip = (poly) => poly.flatMap((a, i) => { const b = poly[(i + 1) % poly.length], q = [CUT, mix(a[1], b[1], (CUT - a[0]) / (b[0] - a[0] || 1))]; return inside(a) ? (inside(b) ? [a] : [a, q]) : inside(b) ? [q] : []; });
  let p = clip(points); if (!hole || !p.length) return p;
  const h = clip(hole), on = (q) => Math.abs(q[0] - CUT) < 1e-6, s = h.findIndex((q, i) => on(q) && !on(h[(i + 1) % h.length])); if (s < 0) return p;
  let chain = [...h.slice(s), ...h.slice(0, s)]; const e = p.findIndex((q, i) => on(q) && on(p[(i + 1) % p.length]) && Math.abs(q[1] - p[(i + 1) % p.length][1]) > 60);
  if (Math.abs(chain[0][1] - p[e][1]) > Math.abs(chain[chain.length - 1][1] - p[e][1])) chain = chain.reverse();
  return [...p.slice(0, e + 1), ...chain, ...p.slice(e + 1)];
}
// A solid of the house: a section pushed sideways, from u0 to u1 (each a number or a function of y).
const sec = (list) => list.map(([y, h]) => new THREE.Vector2(y, h));
function solid(profile, u0, u1, holes = [], place = (y, h, u) => { const [x, z] = across(y, u); return V(X(x), h / 10, Z(z)); }) {
  const shape = new THREE.Shape(sec(profile)); holes.forEach((q) => shape.holes.push(new THREE.Path(sec(q))));
  const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }), p = g.attributes.position, get = (u, y) => (typeof u === "function" ? u(y) : u);
  for (let i = 0; i < p.count; i += 1) { const y = p.getX(i), q = place(y, p.getY(i), get(p.getZ(i) > 0.5 ? u1 : u0, y)); p.setXYZ(i, q.x, q.y, q.z); }
  for (let i = 0; i < p.count; i += 3) { const a = V().fromBufferAttribute(p, i), b = V().fromBufferAttribute(p, i + 1); p.setXYZ(i, b.x, b.y, b.z); p.setXYZ(i + 1, a.x, a.y, a.z); }
  g.computeVertexNormals(); return g;
}
const uCut = (y) => uAt(y, CUT);

export function theatre({ scene, env }) {
  // Site: Forbes Avenue and South Craig Street as a white model. Outlines come off the project's own site
  // plan (2.68 px to a foot), storeys and fronts off its street elevations and aerial, the fall of the land off the survey.
  const P = ([x, y]) => [(972 + (x - 868) * 2.933 - 1040) / 7.86, (1190 + (y - 733) * 2.933 - 760) / 7.86], EDGE = [...P([168, 12]), ...P([1558, 972])], EDGE1 = EDGE.map((v) => v / 10);
  const fall = terrain(CRAIG), flat = plan([[232, 250], [1240, 250], [1240, 1230], [232, 1230]]), [fx0, fz0, fx1, fz1] = [flat[0][0], flat[0][1], flat[2][0], flat[2][1]];
  // Level under the theatre and its corner; the streets climb and fall away from there as they really do.
  const lie = (x, z) => { const d = Math.hypot(Math.max(fx0 - x, 0, x - fx1 - 1.2), Math.max(fz0 - z, 0, z - fz1 - 1.6)); return (fall((x * 78.6 + 1040 - 972) / 2.933 + 868, (z * 78.6 + 760 - 1190) / 2.933 + 733) / 10) * smooth((d - 0.4) / 9); };
  const both = { side: THREE.DoubleSide }, tones = { site: chalk("#d8d6d0", both), walk: chalk("#f1efea", both), wall: chalk(TONES.wall, both), dark: chalk("#b3b3b1", both), line: chalk("#f4f2ed", both) }, leaf = chalk(TONES.leaf);
  const table = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), mat({ color: "#a9abaf", roughness: 1 }))); table.position.y = -1.49; table.castShadow = false;
  const feet = (list) => crop(list.map(P), EDGE), unit = (list) => feet(list).map((q) => q.map((v) => v / 10));
  const pave = tones.walk, base = tones.site, earth = new Kit(), frame = [[EDGE1[0], EDGE1[1]], [EDGE1[2], EDGE1[1]], [EDGE1[2], EDGE1[3]], [EDGE1[0], EDGE1[3]]];
  sheet(earth, frame, lie, -0.07, -1.47, { holes: [flat], key: "site" });
  // The four corners, with their kerbs.
  const NW = [[5, 162], [905, 68], [921, 70], [932, 80], [937, 95], [1001, 720], [999, 738], [990, 750], [975, 757], [55, 1048], [25, 1040], [10, 1015]], NE = [[1038, 92], [1040, 76], [1050, 64], [1068, 57], [1700, -14], [1700, 703], [1125, 726], [1106, 722], [1094, 710], [1090, 695]], SW = [[560, 1062], [815, 992], [833, 935], [975, 890], [998, 890], [1013, 900], [1022, 918], [1062, 1110], [560, 1110]], SE = [[1111, 872], [1114, 852], [1126, 838], [1148, 833], [1700, 806], [1700, 1110], [1162, 1110]];
  sheet(earth, unit(NW), lie, 0, -0.08, { holes: [flat], key: "walk" }); [NE, SW, SE].forEach((q) => sheet(earth, unit(q), lie, 0, -0.08, { key: "walk" }));
  // Lawns behind the pavement, a step up; crossings and lane lines as they are drawn on the plan.
  [[[600, 1072], [838, 1006], [852, 953], [975, 908], [994, 912], [1004, 930], [1040, 1110], [600, 1110]], [[1160, 1110], [1130, 885], [1150, 866], [1204, 855], [1200, 958], [1157, 965], [1172, 1003], [1185, 1110]]].forEach((q) => sheet(earth, unit(q), lie, 0.04, -0.02, { key: "site" }));
  const stripe = (a, b, w, y = -0.058) => { const [p, q] = [a, b].map((v) => P(v).map((u) => u / 10)), l = Math.hypot(q[0] - p[0], q[1] - p[1]), o = [-(q[1] - p[1]) / l * w / 2, (q[0] - p[0]) / l * w / 2]; const c = crop([[p[0] + o[0], p[1] + o[1]], [q[0] + o[0], q[1] + o[1]], [q[0] - o[0], q[1] - o[1]], [p[0] - o[0], p[1] - o[1]]], EDGE1); if (c.length > 2) sheet(earth, c, lie, y, -0.075, { key: "line" }); };
  for (let i = 0; i < 7; i += 1) { const u = i / 6; stripe([1014 + u * 68, 706 - u * 13], [1017 + u * 68, 740 - u * 13], 0.22); stripe([1118, 736 + u * 88], [1150, 734 + u * 88], 0.22); stripe([971 + u * 2, 770 + u * 104], [1003 + u * 4, 759 + u * 104], 0.22); stripe([1022 + u * 78, 884 - u * 24], [1030 + u * 78, 916 - u * 24], 0.22); stripe([942 + u * 80, 72 - u * 9], [946 + u * 80, 102 - u * 9], 0.2); }
  const FORBES = [[150, 1096], [400, 1012], [700, 920], [958, 833]], AFTER = [[1165, 778], [1560, 757]], CRAIG_ST = [[1042, 676], [989, 112]];
  const run = (list, on = 9, off = 7) => list.slice(1).forEach((q, i) => { const p = list[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.68, n = Math.floor(l / (on + off)); for (let k = 0; k < n; k += 1) { const a = (k * (on + off)) / l, b = a + on / l, at2 = (u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)]; stripe(at2(a), at2(b), 0.045); } });
  const beside = (list, d) => list.map((p, i) => { const a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * d * 2.68, p[1] + (b[0] - a[0]) / l * d * 2.68]; });
  [-0.35, 0.35].forEach((d) => { run(beside(FORBES, d), 40, 0.01); run(beside(AFTER, d), 40, 0.01); }); run(beside(FORBES, 12)); run(beside(FORBES, -12)); run(CRAIG_ST, 40, 0.01); [[1050, 662], [1018, 703]].forEach(() => 0); stripe([1008, 690], [1042, 684], 0.12); stripe([962, 772], [966, 832], 0.12); stripe([1156, 782], [1158, 832], 0.12);
  earth.build(scene, tones); const site = add(scene, new THREE.Mesh(plate(flat, 1.4, [plan(CELLAR)]), base)); site.position.y = -1.47; const walk = add(scene, new THREE.Mesh(plate(flat, 0.07, [plan(CELLAR)]), pave)); walk.position.y = -0.07; const plug = add(scene, new THREE.Mesh(plate(plan(CELLAR), 0.068), pave)); plug.position.y = -0.07;

  // The neighbours. [outline, storeys, options, group]
  const shop = (o) => ({ h: 14.5, bay: 17, w: 14, sill: 1.6, head: 10.6, shop: true, awning: true, ...o }), up = (o) => ({ h: 11.5, bay: 9.5, w: 3.6, sill: 2.8, head: 8.6, ...o }), blocks = [], alley = (k) => (i, [ax, az], [bx, bz]) => Math.abs(bx - ax) > Math.abs(bz - az) && k !== 2;
  const FOOT = [], block = (kind, list, o, more) => { const k = new Kit(), q = feet(list), kept = FOOT.push(q.map((v) => v.map((u) => u / 10))), c = q.reduce(([a, b], p) => [a + p[0] / q.length / 10, b + p[1] / q.length / 10], [0, 0]), ys = q.map(([x, z]) => lie(x / 10, z / 10) * 10), top = building(k, q, { base: Math.min(...ys, lie(...c) * 10) + 0.3, seed: blocks.length + 3, blind: (i, a, b) => [0, 2].some((j) => Math.abs(a[0] - EDGE[j]) < 0.1 && Math.abs(b[0] - EDGE[j]) < 0.1) || [1, 3].some((j) => Math.abs(a[1] - EDGE[j]) < 0.1 && Math.abs(b[1] - EDGE[j]) < 0.1) || Boolean(o.party?.(a, b)), ...o }); more?.(k, q, top); const g = k.build(scene, tones, 0.1); if (kind === "west" || kind === "east") { const f = new Kit(); sheet(f, q.map((v) => v.map((u) => u / 10)), lie, 0.09, -0.05, { key: "site" }); f.build(scene, tones); } g.t = 0.1 + blocks.length * 0.05; g.kind = kind; blocks.push(g); return g; };
  const rear = ([ax, az], [bx, bz]) => (bz - az > 0) !== (ax > 80); // back walls, away from Craig Street
  const deepSide = ([ax, az], [bx, bz]) => Math.abs(bx - ax) > Math.abs(bz - az) * 2; // walls shared along the row, running back from Craig Street
  // Forbes-Craig Apartments: six storeys of single windows, two bulkheads, a door on Forbes.
  block("west", [[567, 710], [649, 646], [820, 589], [868, 733], [605, 826]], { floors: [up({ h: 10, bay: 11, sill: 3.4, head: 7.4 }), ...Array.from({ length: 5 }, () => up({ h: 9.8, bay: 11, sill: 3, head: 7.6 }))], parapet: 1.6, units: 2, party: ([ax, az], [bx, bz]) => ax > -32 && bx > -32 && Math.abs(bz - az) > 30 && Math.abs(bz - az) > Math.abs(bx - ax) * 2 }, (k, q, top) => { const [x, z] = P([776, 640]), [u, w] = P([676, 700]); k.box(15, 15, 17, x, top - 2, z, "wall", 0.32); k.box(16, 0.8, 18, x, top + 13, z, "wall", 0.32); k.box(16, 8, 12, u, top - 2, w, "wall", 0.32); k.box(17, 0.7, 13, u, top + 6, w, "wall", 0.32); const [dx, dz] = P([738, 780]); k.box(9, 10.5, 1.6, dx, -1, dz, "wall", 0.33); k.box(6, 8, 2, dx, -1, dz + 0.3, "dark", 0.33); });
  block("north", [[691, 325], [897, 309], [907, 407], [699, 428]], { floors: [shop({ h: 16.5, bay: 11, w: 9.4, head: 11.4 })], cornice: 1.2, units: 4, party: deepSide, rear });
  block("north", [[687, 228], [893, 210], [896, 301], [691, 319]], { floors: [shop({ h: 15, bay: 11.4, w: 9.4 })], cornice: 0.9, units: 3, party: deepSide, rear });
  block("north", [[684, 130], [723, 127], [736, 136], [752, 139], [768, 135], [779, 124], [886, 112], [893, 203], [640, 224], [643, 203], [658, 201], [656, 165], [685, 163]], { floors: [shop({ h: 14, bay: 13, w: 10 }), up({ bay: 8.4, w: 4 })], cornice: 1.4, units: 3 });
  block("far", [[113, 288], [303, 275], [320, 504], [140, 519], [138, 497], [131, 497]], { floors: Array.from({ length: 8 }, () => up({ h: 10, bay: 12, w: 6.4 })), units: 4 });
  block("far", [[36, 545], [147, 534], [149, 553], [323, 541], [333, 622], [60, 656], [54, 613], [40, 614]], { floors: [up({ h: 13, bay: 12, w: 4.4, sill: 3.4, head: 10 }), up()], units: 2 });
  // St Nicholas: a temple front and a long pitched roof.
  block("far", [[83, 672], [83, 661], [334, 630], [361, 840], [61, 855], [59, 843], [45, 843], [30, 677]], { floors: [up({ h: 9, bay: 13, sill: 3, head: 6.6 }), up({ h: 22, bay: 13, w: 5.6, sill: 3, head: 18 })], cornice: 2, parapet: 0.6 }, (k, q, top) => { const [x, z] = P([266, 743]), w = 76, d = 64, h = 15; k.place([x, top, z], 0.1, (r) => r.faces([[V(-w / 2, 0, d / 2), V(w / 2, 0, d / 2), V(w / 2, h, 0), V(-w / 2, h, 0)], [V(w / 2, 0, -d / 2), V(-w / 2, 0, -d / 2), V(-w / 2, h, 0), V(w / 2, h, 0)], [V(w / 2, 0, d / 2), V(w / 2, 0, -d / 2), V(w / 2, h, 0)], [V(-w / 2, 0, -d / 2), V(-w / 2, 0, d / 2), V(-w / 2, h, 0)]], "wall")); });
  block("far", [[425, 793], [447, 783], [445, 773], [479, 750], [516, 749], [521, 758], [543, 751], [566, 818], [541, 826], [544, 832], [513, 854], [471, 855], [469, 850], [447, 858]], { floors: [up({ h: 12, bay: 8, w: 5, sill: 1.4, head: 9.6 }), up({ bay: 8, w: 5 }), up({ bay: 8, w: 5, h: 10 })], units: 2 });
  // Across Craig Street: the three-storey corner block with its cornice, then the shops going north.
  block("east", [[1121, 483], [1250, 470], [1257, 686], [1139, 690]], { floors: [shop({ bay: 14, w: 11.6, awning: false, band: true }), up({ h: 12, bay: 10, w: 4.4 }), up({ h: 12.5, bay: 10, w: 4.4 })], cornice: 2.6, units: 5, party: ([ax], [bx]) => ax > 82 && bx > 82 });
  block("east", [[1258, 464], [1424, 457], [1433, 678], [1264, 683]], { floors: [up({ h: 13.5, bay: 13, w: 10.4, sill: 1, head: 11.4, strip: true }), ...[0, 1].map(() => up({ h: 12.5, bay: 13, w: 10.4, sill: 1.6, head: 10.8, strip: true }))], units: 6, party: ([ax, az], [bx, bz]) => Math.abs(bz - az) > Math.abs(bx - ax) });
  block("east", [[1433, 452], [1474, 450], [1483, 674], [1440, 675]], { floors: [shop({ h: 15 })], units: 2 }); block("east", [[1492, 402], [1700, 390], [1700, 654], [1497, 663]], { floors: [up({ h: 14, bay: 13, w: 9.4, sill: 1.4, head: 11.6, strip: true }), up({ h: 13, bay: 13, w: 9.4, strip: true })], units: 3 });
  block("east", [[1117, 422], [1368, 403], [1371, 447], [1121, 470]], { floors: [shop({ h: 16, bay: 9, w: 7.4 })], cornice: 0.9, units: 3, party: deepSide, rear }); block("east", [[1115, 370], [1398, 345], [1402, 388], [1118, 414]], { floors: [shop({ h: 13.6, bay: 9, w: 7.4 }), up({ bay: 5.4, w: 3 })], cornice: 1.6, units: 3, party: deepSide, rear }, (k, q, top) => { const [x, z] = P([1117, 392]); k.place([x, 0, z], -Math.PI / 2 - 0.08, (r) => r.prism([[-6, -0.5], [6, -0.5], [6, 0.5], [-6, 0.5]], top, top + 2.6, "wall")); });
  block("east", [[1102, 240], [1400, 212], [1412, 336], [1115, 362]], { floors: [up({ h: 13, bay: 15, w: 11.4, sill: 2.4, head: 9.4, strip: true }), up({ h: 12.5, bay: 15, w: 11.4, sill: 3, head: 9, strip: true })], units: 3 }, (k, q, top) => { for (let i = 0; i < 4; i += 1) for (let j = 0; j < 7; j += 1) { const [x, z] = P([1150 + j * 30, 246 + i * 24 - j * 2.7]); k.place([x, top - 2.2, z], 0.09, (r) => r.faces([[V(-5, 0.4, 3.2), V(5, 0.4, 3.2), V(5, 2.2, -3.2), V(-5, 2.2, -3.2)], [V(-5, 0, -3.2), V(5, 0, -3.2), V(5, 2.2, -3.2), V(-5, 2.2, -3.2)]], "dark")); } });
  [[[1135, 186], [1239, 181], [1240, 220], [1136, 230]], [[1085, 157], [1234, 150], [1235, 175], [1087, 182]], [[1082, 94], [1233, 91], [1233, 142], [1085, 150]]].forEach((q, i) => block("east", q, { floors: [shop({ h: 12.6, bay: 8, w: 6.2 }), up({ h: 10.5, bay: 7, w: 3 })], cornice: 1.2, units: 2, party: deepSide, rear }));
  block("east", [[1258, 69], [1295, 65], [1310, 157], [1261, 160]], { floors: [up({ h: 10 }), up({ h: 10 })], cornice: 1 }); block("east", [[1326, 72], [1342, 70], [1343, 77], [1397, 73], [1397, 60], [1421, 59], [1428, 201], [1331, 201]], { floors: [up({ h: 12 }), up(), up()], cornice: 1.4, units: 4 });
  block("far", [[856, 971], [919, 950], [932, 992], [869, 1011]], { floors: [up({ h: 12, bay: 8, w: 4 })], cornice: 1.2, units: 1 });

  // The street itself: signals on their masts, lamps, parked cars, the bus stop on Forbes, trees.
  const put = (kind, f) => { const k = new Kit(); f((x, y, turn, g) => { const [a, b] = P([x, y]); if (a > EDGE[0] + 3 && a < EDGE[2] - 3 && b > EDGE[1] + 3 && b < EDGE[3] - 3) k.place([a, lie(a / 10, b / 10) * 10, b], turn, g); }); const g = k.build(scene, tones, 0.1); g.kind = kind; g.t = 0.9; blocks.push(g); return g; }, ON = Math.atan2(733 - 826, 868 - 605) * -1, UP = Math.PI / 2 + 0.09, parked = (g, list, type) => list.forEach(([x, y, turn], i) => g(x, y, turn, (k) => k.place([0, -0.6, 0], 0, (q) => car(q, (i + type) % 2))));
  put("street", (g) => { g(966, 742, Math.PI + 1.0, (k) => signal(k, 34)); g(1016, 912, ON * 0 + 0.35, (k) => signal(k, 26)); [560, 660, 770].forEach((x) => g(x, 866 - (x - 560) * 0.262 - 2, -Math.PI / 2 + ON, (k) => lamp(k))); [440, 345, 235, 130].forEach((y) => g(960 - (440 - y) * 0.1, y, 0.09, (k) => lamp(k, 20, 4))); g(690, 822, ON + Math.PI, (k) => shelterStop(k)); parked(g, [385, 338, 262, 216, 168].map((y) => [977 - (400 - y) * 0.1, y, UP]), 0); [[640, 1040], [760, 1008], [1000, 968]].forEach(([x, y]) => g(x, y, Math.PI / 2 + ON, (k) => lamp(k, 14, 1.4))); });
  put("east", (g) => { g(1112, 712, Math.PI * 0.75, (k) => signal(k, 30)); g(1124, 846, Math.PI + 0.1, (k) => signal(k, 30)); [650, 520, 390, 260, 130].forEach((y) => g(1095 - (650 - y) * 0.09, y, Math.PI + 0.09, (k) => lamp(k, 20, 4))); [1260, 1400, 1520].forEach((x) => g(x, 716 - (x - 1140) * 0.04, -Math.PI / 2, (k) => lamp(k))); parked(g, [590, 545, 498, 420, 372, 300, 255, 205].map((y) => [1068 - (590 - y) * 0.092, y, UP]), 1); parked(g, [[1230, 733, 0.05], [1290, 731, 0.05], [1420, 726, 0.05]], 0); });
  const leaves = [tree(3), tree(11, { spread: 0.3, stem: 0.33 }), tree(23, { spread: 0.38, stem: 0.27 })], stand = planter(leaf, leaves), trees = [[618, 836, 2.6, 2], [664, 824, 2.9, 2], [712, 811, 2.5, 2], [806, 786, 2.8, 2], [846, 775, 2.3, 2], [925, 410, 2.3], [916, 322, 2.6], [908, 246, 2.4], [899, 176, 2.7], [410, 330, 3.2], [450, 420, 3.7], [400, 560, 3.4], [430, 640, 3.0], [500, 560, 3.8], [520, 330, 3.1], [388, 700, 3.0], [560, 250, 2.9], [430, 905, 2.8], [515, 890, 2.6], [700, 1050, 3.8], [785, 1020, 3.4], [880, 930, 3.0], [955, 950, 3.6], [1000, 1000, 3.3], [620, 1085, 3.5], [1090, 470, 2.4, 1], [1082, 340, 2.6, 1], [1070, 215, 2.4, 1], [1300, 855, 3.3, 1], [1400, 850, 3.6, 1], [1215, 930, 3.4, 1], [1340, 930, 3.2, 1], [1460, 930, 3.7, 1], [1500, 860, 3.0, 1]].map(([x, y, h0, east], i) => { let h = h0; const [a, b] = P([x, y]).map((v) => v / 10); if (b > EDGE1[3] - 0.5 || a < EDGE1[0] + 0.5) return null; const room = Math.min(...FOOT.map((f) => (within(f, a, b) ? -1 : Math.min(...f.map((p, j) => { const q = f[(j + 1) % f.length], dx = q[0] - p[0], dz = q[1] - p[1], u = clamp(((a - p[0]) * dx + (b - p[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(a - p[0] - dx * u, b - p[1] - dz * u); }))))); h = Math.min(h, (room - 0.1) / 0.36); if (h < 1.5) return null; const m = stand(scene, i); m.position.set(a, lie(a, b) - 0.02, b); m.rotation.y = i * 2.4; m.size = h; m.east = east; m.t = 1.1 + (i % 7) * 0.09; return m; }).filter(Boolean);
  // Traffic on Forbes: a bus and two cars, kept to their lanes.
  const drive = [[bus, FORBES, 7, 0.02], [car, FORBES, -7, 0.45], [car, FORBES, -18, 0.8]].map(([make, line, d, u], i) => { const k = new Kit(); make(k, i); const g = k.build(scene, tones, 0.1), way = beside(line, d).map((q) => P(q).map((v) => v / 10)); if (d < 0) way.reverse(); g.way = way; g.u = u; g.len = way.slice(1).reduce((s, q, j) => s + Math.hypot(q[0] - way[j][0], q[1] - way[j][1]), 0); return g; });
  // Two streets, drawn to the corner they share.
  const red = mat({ color: "#e2502e", roughness: 0.6 }), thread = [];
  [[[-560, 1690], [20, 1500], [560, 1352], [1000, 1236], [1200, 1200]], [[1180, -560], [1236, 100], [1270, 620], [1270, 1040], [1200, 1200]]].forEach((q, j) => { for (let k = 0; k < 4; k += 1) { const r = rng(j * 9 + k); const pts = q.map(([x, y], i) => { const e = i === q.length - 1 ? 0.35 : 1, o = (k - 1.5) * 13 * e, p = at(j ? [x + o + (r() - 0.5) * 9, y] : [x, y + o + (r() - 0.5) * 9], 0.5); p.y += lie(p.x, p.z); return p; }); const m = wire(scene, red, pts, 0.026, 90); m.t = 1.4 + k * 0.12; thread.push(m); } });
  // Programme. Each level is one group, so that the levels can be drawn apart later.
  const white = mat({ color: "#f6f4ee", roughness: 0.9 }), cream = mat({ color: "#f0dfb4", roughness: 0.9 }), warm = mat({ color: "#dcb483", roughness: 0.8, side: THREE.DoubleSide }), boards = mat({ color: "#8e4a37", roughness: 0.7 }), ink = mat({ color: "#17171a", roughness: 0.8 });
  const paint = { front: "#e0674a", frontFloor: "#f0b7a2", house: "#7c74c4", back: "#e9bb4c", backFloor: "#f2dc9b", stair: "#f4efe4", wet: "#e59a55", work: "#c5bf5c", dark: "#8d8566", cafe: "#a9563f" }, tone = Object.fromEntries(Object.entries(paint).map(([k, color]) => [k, mat({ color, roughness: 0.75, side: THREE.DoubleSide })]));
  const below = new THREE.Plane(V(0, -1, 0), 0), above = new THREE.Plane(V(0, 1, 0), 0), slice = new THREE.Plane(V(-1, 0, 0), 50), risen = new THREE.Plane(V(0, -1, 0), 0);
  const pushed = new THREE.Plane(V(-1, 0, 0), -50); white.clippingPlanes = [below]; warm.clippingPlanes = boards.clippingPlanes = [pushed]; Object.values(tone).forEach((m) => { m.clippingPlanes = [above]; m.clipShadows = true; });
  // Everything on the street side of the section line can be sliced away.
  const cutaway = new Map(), street = (m) => { if (!cutaway.has(m)) { const k = m.clone(); k.clippingPlanes = [...(m.clippingPlanes || []), slice]; k.clipShadows = true; cutaway.set(m, k); } return cutaway.get(m); };
  const level = [0, 1, 2, 3].map(() => { const g = new THREE.Group(); scene.add(g); return g; }), poche = new THREE.Group(); scene.add(poche);
  const inset = (p, d) => { const area = p.reduce((a, q, i) => { const w = p[(i + 1) % p.length]; return a + q[0] * w[1] - w[0] * q[1]; }, 0), k = Math.sign(area) * d, nrm = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [-y / l, x / l]; }; return p.map((q, i) => { const m = nrm(p[(i + p.length - 1) % p.length], q), n = nrm(q, p[(i + 1) % p.length]), c = 1 + m[0] * n[0] + m[1] * n[1]; return [q[0] + ((m[0] + n[0]) / c) * k, q[1] + ((m[1] + n[1]) / c) * k]; }); };
  const land = (geometry, m, y0, t, parent = scene) => { const x = add(parent, new THREE.Mesh(geometry, m)); return Object.assign(x, { y0, t }); };
  // The lot, then its three parts: front of house to the corner, back of house to the lane, the house between.
  const ground = mat({ color: "#e2502e", roughness: 0.6, clippingPlanes: [above] }), seat = mat({ color: "#c7352b", roughness: 0.6 }), chairRed = seat.clone();
  const lot = add(scene, new THREE.Mesh(plate(plan(LOT), 0.05, [plan(CELLAR)]), ground)), lotLid = add(scene, new THREE.Mesh(plate(plan(CELLAR), 0.05), ground));
  const lots = [[inset(BACK, 3), tone.back], [HOUSE_LOT, tone.house], [FRONT_LOT, tone.front]].map(([p, m], i) => land(plate(plan(p), 0.06), m, 0.055, T.zones + i * 0.18));
  const START = [T.cellar, T.first, T.second, T.roof], BASE = [-1.29, 0.115, 1.41, 2.69], TALL = [1.2, 1.2, 1.16, 0.95];
  const masses = [
    land(plate(plan(CELLAR), 0.05), tone.backFloor, -1.34, T.cellar),
    land(plate(plan(DECK2), 0.06, [plan(VOID)]), tone.frontFloor, 1.35, T.second), land(plate(plan(BACK), 0.06), tone.backFloor, 1.35, T.second), land(plate(plan(DECK3), 0.07, [plan(HATCH)]), tone.frontFloor, 2.61, T.roof),
    ...ROOMS.map(([L, p, k], i) => land(plate(plan(p), TALL[L]), tone[k], BASE[L] + 0.005, START[L] + 0.12 + (i % 7) * 0.06))
  ];
  // The house is one room through every floor: low at the stage, stepping over the passage to the lobby.
  const room = land(solid([[303, 0.6], [303, 34], [653, 34], [653, 27.2], [630, 27.2], [630, 14.6], [512, 14.6], [512, 0.6]], 0, 1), tone.house.clone(), 0, T.house), over = new THREE.Plane(V(0, -1, 0), 50); room.material.clippingPlanes = [over]; room.material.clipShadows = true;

  // The same rooms, built: floors with their openings, and walls that can be lowered to a plan cut.
  const slab = (L, points, y, h, hole) => {
    const crosses = hole && hole.some(([x]) => x < CUT) && hole.some(([x]) => x > CUT);
    [[true, white], [false, street(white)]].forEach(([west, m]) => { const p = side(points, west, crosses ? hole : null); if (p.length < 3) return; const x = add(level[L], new THREE.Mesh(plate(plan(p), h, hole && !crosses && west ? [plan(hole)] : []), m)); x.position.y = y; });
    const cuts = [points, ...(crosses ? [hole] : [])].flatMap((q) => q.flatMap((a, i) => { const b = q[(i + 1) % q.length]; return (a[0] - CUT) * (b[0] - CUT) < 0 ? [mix(a[1], b[1], (CUT - a[0]) / (b[0] - a[0]))] : []; })).sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) box(poche, ink, 0.02, h, Z(cuts[i + 1]) - Z(cuts[i]), X(CUT), y + h / 2, (Z(cuts[i]) + Z(cuts[i + 1])) / 2);
  };
  slab(0, CELLAR, -1.36, 0.05); slab(1, DECK1, 0, 0.03); slab(1, BACK, 0, 0.04); slab(1, HALL(449), 0, 0.03); slab(2, DECK2, 1.34, 0.07, VOID); slab(2, BACK, 1.34, 0.07); slab(2, HALL(612), 1.35, 0.06); slab(2, LINK, 1.34, 0.07); slab(3, DECK3, 2.6, 0.07, HATCH);
  const walls = [], wall = (L, a, b, y, h, m = white, w = 0.035) => {
    const p = at(a), q = at(b), d = V().subVectors(q, p), l = d.length(), dir = d.clone().divideScalar(l), gaps = (DOORS[L] || []).map((c) => { const v = at(c).sub(p), s = v.dot(dir); return Math.abs(v.addScaledVector(dir, -s).length()) < 0.1 && s > 0.1 && s < l - 0.1 ? s : null; }).filter((s) => s !== null).sort((x, z) => x - z);
    let from = 0; [...gaps, null].forEach((s) => { const to = s === null ? l : s - 0.2; if (to - from > 0.03) { const x = add(level[L], new THREE.Mesh(new THREE.BoxGeometry(to - from, 1, w).translate(0, 0.5, 0), m)); x.position.copy(p).addScaledVector(dir, (from + to) / 2); x.position.y = y; x.rotation.y = -Math.atan2(dir.z, dir.x); x.h = h; walls.push(x); } from = s + 0.2; });
  };
  [[0, -1.31, 1.27], [1, 0.04, 1.29], [2, 1.41, 1.15]].forEach(([L, y, h]) => WALLS[L].forEach(([a, b]) => wall(L, a, b, y, h)));
  SHAFT_P.forEach(([a, b]) => wall(3, a, b, 2.67, 0.95)); wall(1, [714, 288], [1078, 256.5], 0.03, 1.31, white, 0.05); wall(2, [714, 288], [1078, 256.5], 1.41, 2.1, white, 0.05);
  // The parapet round the opening, the cafe counter, and the glass that closes the lobby off from the passage.
  VOID.forEach((p, i) => wall(2, p, VOID[(i + 1) % VOID.length], 1.41, 0.34, VOID[i][0] < CUT && VOID[(i + 1) % VOID.length][0] < CUT ? white : street(white), 0.03));
  const counter = [[978, 850], [1010, 858], [1025, 936], [985, 966], [968, 1004], [944, 1034]]; counter.slice(1).forEach((p, i) => wall(1, counter[i], p, 0.03, 0.34, white, 0.12));
  const pane = new THREE.MeshStandardMaterial({ color: "#dfe9ea", transparent: true, opacity: 0.2, roughness: 0.08, envMap: env, envMapIntensity: 0.4, side: THREE.DoubleSide, depthWrite: false, clippingPlanes: [below] });
  [[[808, 662], [918, 651]], [[956, 647], [1008, 642]], [[953, 532], [966, 646]], [[768, 520], [800, 634]]].forEach(([a, b]) => wall(1, a, b, 0.03, 0.88, pane, 0.012)); [[[1050, 638], [1118, 631]]].forEach(([a, b]) => wall(1, a, b, 0.03, 0.88, street(pane), 0.012));
  // Low walls that stand in for the chamber's shell when the shell is lifted off.
  const stumps = []; [[1, 0.24, [[306, 0], [306, 1]]], [1, 0.05, [[330, 0], [500, 0]]], [1, 0.05, [[350, 1], [500, 1]]], [2, 1.41, [[306, 0], [306, 1]]], [2, 1.41, [[306, 0], [624, 0]]], [2, 1.41, [[306, 1], [624, 1]]], [3, 2.09, [[560, 0], [649, 0]]], [3, 2.09, [[560, 1], [649, 1]]], [3, 2.75, [[649, 0], [649, 0.68]]], [3, 2.75, [[649, 0.8], [649, 1]]], [3, 2.69, [[653, 0], [800, 0]]], [3, 2.69, [[653, 1], [800, 1]]]].forEach(([L, y, [a, b]]) => { const n = walls.length; wall(L, across(...a), across(...b), y, y === 2.09 ? 0.95 : 0.4, cream, 0.09); stumps.push(...walls.splice(n)); });

  // The stairs, stretched with the floors they join.
  const flight = (path, a, b, n, w) => { const c = new THREE.CatmullRomCurve3(path.map(([x, y, h]) => at([x, y], h)), false, "chordal"); return Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, q = c.getPointAt(u), d = c.getTangentAt(u), m = box(scene, path === STAIR_1 ? street(seat) : seat, w, 0.07, c.getLength() / n * 1.25, q.x, 0, q.z); m.rotation.y = Math.atan2(d.x, d.z); return Object.assign(m, { h: q.y, u, a, b }); }); };
  const steps = [...flight(STAIR_1, 1, 2, 26, 0.4), ...flight(STAIR_2, 2, 3, 30, 0.34)];

  // The house. First its section among the studies, then that section pushed across the site.
  const magenta = mat({ color: "#d3218a", roughness: 0.6 });
  const SCALE = 0.84, SLOT = [7.5, 3.3, -0.9, -4.9, -9.0], CARD_Y = 5.7, mid = [478, 16];
  const fit = ([x, y]) => [653 - (x - 62) / 1100 * 350, (1144 - y) / 12.2 * 0.5], S_OUT = STUDY_OUT.map(fit), S_LINE = STUDY_LINE.map(fit), blend = (a, b, k) => a.map((p, i) => [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k)]);
  const cards = STUDIES.map((q, i) => { if (!q) return null; const g = new THREE.Group(); scene.add(g); const c = [0, 1].map((k) => (Math.min(...q[0].map((p) => p[k])) + Math.max(...q[0].map((p) => p[k]))) / 2), w = ([x, y]) => new THREE.Vector2(-(x - c[0]) * 0.0109 * SCALE, (c[1] - y) * 0.0109 * SCALE), flip = (p) => { const v = w(p); v.x = -v.x; return v; }, shape = new THREE.Shape(q[0].map(flip)); shape.holes.push(new THREE.Path(q[1].map(flip))); const b = add(g, new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: false }).rotateY(Math.PI / 2), mat({ color: "#f6f4ee", side: THREE.DoubleSide }))); b.position.x = -0.07; q[1].forEach((p, k) => { const r = w(p), s = w(q[1][(k + 1) % q[1].length]), o = new Pole(magenta, 0.022); g.add(o); o.set(V(0.01, r.y, r.x), V(0.01, s.y, s.x)); }); return Object.assign(g, { i }); });
  const shellMat = mat({ color: "#f0dfb4", roughness: 0.9, side: THREE.DoubleSide }), ring = add(scene, new THREE.Mesh(new THREE.BufferGeometry(), shellMat)); ring.frustumCulled = false; const trace = LINE.map(() => { const p = new Pole(magenta, 0.03); scene.add(p); return p; });
  // Its finished parts: the raked floors belong to the levels they rise through, the shell lifts off.
  const lid = new THREE.Group(); scene.add(lid); const pieces = [];
  const piece = (parent, profile, m, spans = [[0, 1]], holes) => spans.forEach(([a, b]) => { const lo = typeof a === "function" ? a : () => a, hi = typeof b === "function" ? b : () => b, y0 = profile[0][0]; [[lo, (y) => Math.min(hi(y), uCut(y)), m, true], [(y) => Math.max(lo(y), uCut(y)), hi, street(m), false]].forEach(([p, q, k, west]) => { if (q(y0) - p(y0) < 0.004) return; const x = add(parent, new THREE.Mesh(solid(profile, p, q, holes), k)); pieces.push(x); if (west && hi(y0) > uCut(y0)) pieces.push(Object.assign(add(poche, new THREE.Mesh(solid(profile, (y) => uCut(y) - 0.002, (y) => uCut(y) + 0.002, holes), ink)), { flat: true })); }); });
  piece(level[1], FLOOR_1, cream); piece(level[2], FLOOR_2, cream); piece(level[3], GALLERY, cream); piece(lid, ROOF, cream); piece(lid, STAGE_WALL, cream);
  piece(lid, REAR, cream, [[0, 0.03], [(y) => uAt(y, 850), (y) => uAt(y, 1046)], [(y) => uAt(y, 1078), 1]]); piece(lid, REAR_UP, cream, [[0, (y) => uAt(y, 982)], [(y) => uAt(y, 1014), 1]]);
  const nWest = pieces.length; piece(lid, OUT, cream, [[-0.028, 0]], [[[318, 2.4], [318, 12], [372, 12], [372, 2.4]]]); const westWall = pieces[nWest], nEast = pieces.length; piece(lid, OUT, cream, [[1, 1.028]], [[[314, 2.4], [314, 11], [346, 11], [346, 2.4]]]); const eastWall = pieces[nEast];
  const stage = [[(y) => 0.01, uCut], [uCut, () => 0.99]].map(([a, b], i) => pieces[pieces.push(add(level[1], new THREE.Mesh(solid([[313, 2.2], [419, 2.2], [419, 2.32], [313, 2.32]], a, b), i ? street(boards) : boards))) - 1]);
  // The acoustic liner: folded walls down both sides of the room, off the second floor plan.
  const lineOf = [[[722, 343], [739, 397], [756, 430], [759, 457], [747, 472], [777, 522], [790, 580], [806, 612]], [[1050, 304], [1044, 359], [1027, 389], [1035, 424], [1052, 442], [1054, 468], [1046, 482], [1040, 529], [1049, 564], [1076, 589]]];
  const liners = []; lineOf.forEach((list, east) => { const p = []; const S0 = ([x, y]) => { let s = y; for (let i = 0; i < 6; i += 1) s = y - mix(SKEW, -SKEW, uAt(s, x)); return s; }; for (let i = 0; i + 1 < list.length; i += 1) for (let k = 0; k < 6; k += 1) { const q = [k / 6, (k + 1) / 6].map((v) => { const c = [mix(list[i][0], list[i + 1][0], v), mix(list[i][1], list[i + 1][1], v)], s = S0(c); return [c, treadAt(s) - 0.4, heightAt(CEILING, s) + 0.3]; }), [a, b] = q; const c = [at(a[0], a[1]), at(b[0], b[1]), at(b[0], b[2]), at(a[0], a[2])]; p.push(c[0], c[1], c[2], c[0], c[2], c[3]); } const g = new THREE.BufferGeometry().setFromPoints(p); g.computeVertexNormals(); const m = add(lid, new THREE.Mesh(g, east ? street(warm) : warm)); pieces.push(m); liners.push(m); });
  // Seats, 1'-7" wide, in the rows the section shows.
  const chair = mergeGeometries([new THREE.BoxGeometry(0.135, 0.05, 0.15).translate(0, 0.15, 0.02), new THREE.BoxGeometry(0.135, 0.2, 0.035).translate(0, 0.24, 0.1), new THREE.BoxGeometry(0.05, 0.14, 0.05).translate(0, 0.07, 0.03)]);
  const rows = [[1, 453, 1.2], [1, 477, 3.4], [1, 501, 5.7], [2, 525, 8], [2, 548, 10.2], [2, 572, 12], [3, 565, 20.9], [3, 583, 22.8], [3, 604, 24.4], [3, 627, 26]].map(([L, y, h], r) => { const n = 13, m = new THREE.InstancedMesh(chair, chairRed, n); level[L].add(m); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const from = uAt(y, L === 3 ? 850 : 838), to = uAt(y, L === 3 ? 985 : 1000), yaw = Math.atan2(across(y, 0)[1] - across(y, 1)[1], across(y, 1)[0] - across(y, 0)[0]); m.at = Array.from({ length: n }, (_, i) => { const u = mix(from, to, i / (n - 1)), [x, z] = across(y, u); return { u, p: V(X(x), h / 10, Z(z)) }; }); m.yaw = yaw; pieces.push(m); return m; });
  // The shell runs on over the roof lobby, closed by glass toward the deck; behind it, the folded roof.
  const lounge = new THREE.Group(); lid.add(lounge); const extra = pieces.length; piece(lounge, LOUNGE, cream); piece(lounge, WEDGE, cream); piece(lounge, [[653, 27.0], [653, 40.6], [701, 41.8], [806, 38], [801, 27.0]], cream, [[-0.028, 0]]); piece(lounge, [[653, 27.0], [653, 40.6], [701, 41.8], [806, 38], [801, 27.0]], cream, [[1, 1.028]]);
  [[0.0, (y) => uAt(y, 1006)], [(y) => uAt(y, 1052), 1]].forEach(([a, b], i) => pieces.push(add(lounge, new THREE.Mesh(solid([[798, 27], [799, 27], [808, 37.2], [807, 37.2]], a, b), i ? street(pane) : pane))));
  const loungeParts = pieces.splice(extra);
  const folded = new THREE.Group(); lid.add(folded);
  FOLDS.slice(1).forEach(([y1, h1], i) => { const [y0, h0] = FOLDS[i], q = (y, h, e) => V(X(e ? 1092 : westX(y + SKEW) + 2), h / 10, Z(y + (e ? -SKEW : SKEW))), c = (y, h) => { const a = q(y, h, 0), b = q(y, h, 1); return a.lerp(b, (X(CUT) - a.x) / (b.x - a.x)); }; [[(y, h) => q(y, h, 0), c, white], [c, (y, h) => q(y, h, 1), street(white)]].forEach(([l, r, m]) => { const s = new Sheet(m, 0.045); s.set(l(y0, h0), r(y0, h0), r(y1, h1), l(y1, h1)); folded.add(s); }); });

  // Who goes where, as in the circulation diagram: theatregoers and students in crimson, staff and actors in
  // yellow, and the shafts that tie the levels together in teal. [plan x, plan y, feet up, level].
  const go = (L, list) => list.map(([x, y, h]) => ({ x: X(x), z: Z(y), h: (h ?? floorTop[L]) / 10, a: L, b: L, u: 0 })), climb = (path, a, b) => { const c = new THREE.CatmullRomCurve3(path.map(([x, y, h]) => at([x, y], h)), false, "chordal"); return Array.from({ length: 24 }, (_, i) => { const u = (i + 0.5) / 24, q = c.getPointAt(u); return { x: q.x, z: q.z, h: q.y + 0.03, a, b, u }; }); };
  const seatway = (x, ys) => ys.map((y) => { const u = uAt(y, x), q = across(y, u); return [q[0], q[1], treadAt(y)]; });
  const enter = go(1, [[1118, 1003], [1066, 985], [1050, 900], [1040, 800], [1016, 770], [1022, 758]]), upstairs = go(2, [[1150, 975], [1112, 975], [1109, 915], [1096, 850], [1076, 760], [1062, 690]]), street0 = go(1, [[1300, 1230, 0.1], [1225, 1120, 0.1], [1165, 1030, 0.1]]);
  const lobby2 = go(2, [[1150, 975], [1085, 1000], [1010, 1025], [972, 1016]]), top = go(3, [[928, 735], [985, 712], [998, 672]]);
  const WAY = {
    seats: [...enter, ...climb(STAIR_1, 1, 2), ...upstairs, ...go(2, [[1062, 640], [1062, 624], [1046, 606], ...seatway(1018, [580, 560, 540, 520]), ...seatway(1016, [500])]), ...go(1, [...seatway(1016, [482, 462, 447]), ...seatway(960, [445])])],
    gallery: [...lobby2, ...climb(STAIR_2, 2, 3), ...top, ...go(3, [[998, 640, 27.4], [1002, 616, 26], [1002, 596, 24.4], [960, 598, 24.4]])],
    deck: go(3, [[985, 712], [1026, 760], [1030, 800], [1000, 870], [930, 900], [950, 990], [1030, 1000], [1040, 1070]]),
    passage: [...go(1, [[1290, 565, 0.1], [1190, 565, 0.1], [1090, 580], [1030, 615], [1030, 672], [950, 676], [936, 640], [880, 606], [800, 592]]), ...go(1, [[770, 590, 0.1], [700, 572, 0.1], [610, 568, 0.1]])],
    actors: go(1, [[150, 462, 0.1], [215, 456, 0.1], [262, 452], [320, 488], [470, 486], [620, 478], [702, 462], [700, 350], [738, 346, 2.5], [820, 372, 2.5], [930, 350, 2.5]]),
    backstage: go(1, [[702, 440], [698, 306], [760, 300], [1070, 272], [1096, 296], [1096, 328], [1050, 334, 2.5], [980, 348, 2.5]]),
    crew: go(2, [[312, 505], [470, 490], [640, 482], [712, 486], [744, 520], [776, 600]]), rehearse: go(2, [[470, 490], [560, 482], [572, 440], [500, 390], [430, 420]])
  };
  const crimson = mat({ color: "#d8405f", roughness: 0.9, side: THREE.DoubleSide }), yellow = mat({ color: "#f2c21a", roughness: 0.9, side: THREE.DoubleSide }), teal = mat({ color: "#35bdb8", roughness: 0.7 });
  const offset = [0, 0, 0, 0], heightOf = (p) => p.h + mix(offset[p.a], offset[p.b], p.u), measure = (way) => { let s = 0; way.forEach((p, i) => { if (i) s += Math.hypot(p.x - way[i - 1].x, p.z - way[i - 1].z, p.h - way[i - 1].h); p.s = s; }); way.total = s; return way; };
  // Corners eased, so that people turn rather than pivot.
  const round = (way) => way.flatMap((p, i) => { const a = way[i - 1], b = way[i + 1]; if (!a || !b || p.u || p.a !== a.a || p.a !== b.a) return [{ ...p }]; const la = Math.hypot(a.x - p.x, a.z - p.z), lb = Math.hypot(b.x - p.x, b.z - p.z), r = Math.min(0.22, la * 0.45, lb * 0.45), k = (q, l) => ({ ...p, x: mix(p.x, q.x, r / (l || 1)), z: mix(p.z, q.z, r / (l || 1)), h: mix(p.h, q.h, r / (l || 1)) }), A = k(a, la), B = k(b, lb); return [0, 0.25, 0.5, 0.75, 1].map((v) => { const m = (c) => (1 - v) ** 2 * A[c] + 2 * v * (1 - v) * p[c] + v * v * B[c]; return { ...p, x: m("x"), z: m("z"), h: m("h") }; }); });
  const WALK = Object.fromEntries(Object.entries({ ...WAY, seats: [...street0, ...WAY.seats], forbes: go(1, [[-420, 1600, 0.05], [500, 1330, 0.05], [900, 1238, 0.05], [1190, 1170, 0.05], [1218, 900, 0.05], [1216, 500, 0.05], [1212, -60, 0.05]]), craig: go(1, [[1218, -120, 0.05], [1222, 420, 0.05], [1230, 960, 0.05], [1190, 1200, 0.05], [760, 1290, 0.05], [80, 1450, 0.05]]), across: go(1, [[1230, 1190, 0.05], [1330, 1150, 0.05], [1650, 1112, 0.05], [1664, 900, 0.05], [1636, 600, 0.05], [1590, 200, 0.05], [1552, -160, 0.05]]) }).map(([k, w]) => [k, measure(round(w))]));
  const ribbon = (way, m0, w) => { const pts = measure(round(way)), n = pts.length, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const index = []; for (let i = 0; i + 1 < n; i += 1) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); g.setIndex(index); const nor = new Float32Array(n * 6); for (let i = 0; i < n * 2; i += 1) nor[i * 3 + 1] = 1; g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); const m = new THREE.Mesh(g, m0); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    m.lay = (k) => { m.visible = k > 0.001; if (!m.visible) return; const a = g.attributes.position; pts.forEach((p, i) => { const q = pts[Math.max(0, i - 1)], r = pts[Math.min(n - 1, i + 1)], dx = r.x - q.x, dz = r.z - q.z, l = Math.hypot(dx, dz) || 1, y = heightOf(p) + 0.05; a.setXYZ(i * 2, p.x - dz / l * w, y, p.z + dx / l * w); a.setXYZ(i * 2 + 1, p.x + dz / l * w, y, p.z - dx / l * w); }); a.needsUpdate = true; let e = pts.findIndex((p) => p.s >= pts.total * k); e = e < 0 ? n - 1 : e; g.setDrawRange(0, Math.max(0, e) * 6); }; return m; };
  const ribbons = [["seats", crimson, 0.07, 0, 2.8], ["passage", crimson, 0.07, 0.3, 2.0], ["gallery", crimson, 0.07, 2.2, 1.6], ["deck", crimson, 0.07, 3.0, 1.1], ["actors", yellow, 0.07, 0.4, 1.9], ["backstage", yellow, 0.07, 1.8, 1.4], ["crew", yellow, 0.07, 1.2, 1.5], ["rehearse", yellow, 0.07, 2.0, 0.8]].map(([k, m, w, t0, d]) => Object.assign(ribbon(WAY[k], m, w), { t0, d }));
  const shafts = [[[870, 718], 0.05, 3, 1.7], [[318, 557], -1.25, 2, 1.7], [[328, 364], -1.25, 2, 1.7]].map(([p, y, L, more]) => { const rod = new Pole(teal, 0.045), tip = add(scene, new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 16), teal)); scene.add(rod); return { rod, tip, p: at(p), y, L, more }; });
  const plumb = [[272, 597], [984, 1160], [834, 717], [248, 333]].map((p) => ({ p: at(p), list: Array.from({ length: 26 }, () => { const q = new Pole(mat({ color: "#cfd3dc" }), 0.009); q.castShadow = false; scene.add(q); return q; }) }));
  const cloth = mat({ color: "#2a2c33", roughness: 0.9 }), guest = mat({ color: "#a92443", roughness: 0.9 }), staff = mat({ color: "#b98500", roughness: 0.9 });
  const people = [["forbes", 11, cloth], ["craig", 9, cloth], ["across", 5, cloth], ["seats", 11, guest], ["gallery", 6, guest], ["deck", 4, guest], ["passage", 6, guest], ["actors", 5, staff], ["backstage", 3, staff], ["crew", 3, staff], ["rehearse", 2, staff]].flatMap(([key, n, m], w) => Array.from({ length: n }, (_, i) => { const g = figure(m); scene.add(g); const r = rng(w * 31 + i); return Object.assign(g, { way: WALK[key], key, start: (i + 0.2 + r() * 0.6) / n, side: (r() - 0.5) * 0.14, pace: 0.42 + r() * 0.1, size: 0.54 * (0.94 + r() * 0.1) }); }));
  // An evening in the section: a full row or two, a dancer, a table by the cafe.
  const settled = [...[[453, 0.42], [453, 0.5], [477, 0.36], [477, 0.63], [501, 0.47], [525, 0.4], [525, 0.58], [548, 0.52], [572, 0.38], [572, 0.66]].map(([y, u]) => { const q = across(y, u); return [q[0], q[1], treadAt(y), Math.PI + 0.1, true]; }), ...[[583, 0.45], [604, 0.6], [565, 0.52]].map(([y, u]) => { const q = across(y, u); return [q[0], q[1], y < 572 ? 20.9 : y < 592 ? 22.8 : 24.4, Math.PI + 0.1, true, 3]; }), [930, 360, 2.4, 0.4], [986, 930, 0.4, 1.4], [1022, 1060, 0.4, -2.2], [1000, 1078, 0.4, 0.7], [1016, 1070, 14.1, -0.6], [985, 1078, 14.1, 1.2], [1000, 950, 26.9, 0.5], [975, 962, 26.9, 1.9]].map(([x, y, h, turn, sits]) => { const g = figure(h === 2.4 || y === 930 ? staff : guest); scene.add(g); g.position.copy(at([x, y], h)); g.rotation.y = turn; if (sits) { g.position.y -= 0.09; g.children[2].rotation.x = g.children[3].rotation.x = -1.45; g.position.y -= 0.02; } return g; });

  // The face.
  const board = white.clone();
  const screen = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.clearRect(0, 0, 128, 128); x.lineWidth = 25; for (const [a, b, d, e] of [[32, 0, 32, 128], [96, 0, 96, 128]]) { const g = x.createLinearGradient(a - 10, 0, a + 10, 0); g.addColorStop(0, "#6d7074"); g.addColorStop(0.5, "#f2f3f4"); g.addColorStop(1, "#7b7e82"); x.strokeStyle = g; x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); } for (const y of [32, 96]) { const g = x.createLinearGradient(0, y - 10, 0, y + 10); g.addColorStop(0, "#85888c"); g.addColorStop(0.5, "#ffffff"); g.addColorStop(1, "#6a6d71"); x.strokeStyle = g; x.beginPath(); x.moveTo(y === 32 ? 0 : 44, y); x.lineTo(y === 32 ? 84 : 128, y); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8.5, 8.5); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; })();
  const mesh = new THREE.MeshStandardMaterial({ map: screen, alphaTest: 0.42, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4, envMap: env, envMapIntensity: 0.4, color: "#f4f5f8" });
  const glass = new THREE.MeshStandardMaterial({ color: "#dfe9ea", transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0, envMap: env, envMapIntensity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  const black = mat({ color: "#17171a", roughness: 0.55 });
  const corners = (q) => q.split(" ");
  const panel = (q, m, thick) => { const x = new Sheet(m, thick); x.q = corners(q); x.frustumCulled = false; scene.add(x); return x; };
  const faces = [
    ...SCREENS.map((q) => { const m = panel(q, mesh, 0); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: screen, alphaTest: 0.42, side: THREE.DoubleSide }); return m; }),
    ...RIBS.map((q) => panel(q, board, 0.05)), ...PANES.map((q) => { const m = panel(q, glass, 0); m.castShadow = false; return m; })
  ];
  const bars = [...BARS.map((q) => [q, black, 0.017]), ...TRIMS.map((q) => [q, board, 0.022])].map(([q, m, w]) => { const p = new Pole(m, w); scene.add(p); p.q = q; return p; });
  // The entrance: raised folds, a prow with a level underside at the second floor, and upright glass set
  // back beneath it in a black frame, joined to the mesh by two angled reveals.
  const shell = cream.clone(); Object.assign(shell, { side: THREE.DoubleSide, emissive: new THREE.Color("#ffe9c8"), emissiveIntensity: 0 });
  const lining = mat({ color: "#e9dfc6", side: THREE.DoubleSide, roughness: 0.8 });
  const plane = (m) => { const x = new Sheet(m, 0); scene.add(x); return x; };
  const prow = [plane(shell), plane(shell)], ceiling = [plane(lining), plane(lining)], reveal = [plane(lining), plane(lining)], doorGlass = [plane(glass), plane(glass), plane(glass)]; doorGlass.forEach((m) => { m.castShadow = false; });
  const door = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(() => { const p = new Pole(black, 0.03, { box: true }); scene.add(p); return p; });
  // The way in from Craig Street, under the ribs that stop short of the ground.
  const soffit = [plane(lining), plane(lining)];

  const state = Object.fromEntries(Object.entries(FACE).map(([name, [s, ft, dx, ds, end, up, raised = ft]]) => [name, { flat: at([FLAT, s], ft), fold: at([FLAT + dx * 0.62, s + ds], ft), lift: at([FLAT + dx * 0.62, s + ds], raised), end: at(end, up), u: (1168 - s) / 918 }]));

  const closed = (ft, end, up) => { const p = at([984, 1172], ft); return { flat: p, fold: p, lift: p, end: at(end, up), u: 0 }; };
  state.R0 = closed(0, [985, 1190], 0); state.S0 = closed(29, [1000, 1178], 52.2);
  // The building appears as a level passing up through the programme: below it built, above it still diagram.
  chairRed.clippingPlanes = [pushed];
  [cloth, guest, staff].forEach((m) => { m.clippingPlanes = [slice]; }); [...faces.map((m) => m.customDepthMaterial).filter(Boolean), mesh, glass, black, board].forEach((m) => { m.clippingPlanes = [risen]; m.clipShadows = true; });
  [white, warm, boards, chairRed, pane, cloth, guest, staff].forEach((m) => { m.clipShadows = true; });
  const inside = (t) => ease(t, T.cut, T.cut + 1) - ease(t, T.shut - 0.1, T.shut + 0.5), matrix = new THREE.Matrix4(), turnQ = new THREE.Quaternion(), HOVER = 4.6, early = new Set([westWall, liners[0], stage[0], ...rows]);

  if (globalThis.__routes) globalThis.__routes({ WAY, STAIR_1, WALLS, DOORS, X, Z, across });
  return {
    bounds: { at: [-1, 1.5, -2], r: 34 }, reach: (t) => Math.min(34, Math.max(21, theatreView(t)[2] * 1.9)),
    camera: (t) => theatreView(t),
    lamps: (t) => { const p = ease(t, SHIFT + 19.0, SHIFT + 21.2), warmth = [1, 0.74, 0.42]; return [
      { at: [X(1090), 0.95, Z(1060)], size: 0.5, color: warmth, power: 2.6 * p }, { at: [X(1040), 1.95, Z(1000)], size: 0.6, color: warmth, power: 2.0 * p }, { at: [X(1110), 0.8, Z(880)], size: 0.5, color: warmth, power: 1.5 * p },
      { at: [X(1110), 0.9, Z(560)], size: 0.3, color: warmth, power: 1.3 * p }, { at: [X(1112), 2.95, Z(385)], size: 0.6, color: warmth, power: 4.2 * p }, { at: [X(1112), 3.3, Z(900)], size: 0.4, color: warmth, power: 1.6 * p }, { at: [X(985), 3.0, Z(470)], size: 0.5, color: [1, 0.86, 0.66], power: 2.2 * inside(t) }, { at: [X(985), 2.35, Z(960)], size: 0.6, color: [1, 0.86, 0.66], power: 0.9 * inside(t) }]; },
    light: (t) => {
      // The sun crosses the site once while it is being read, then settles for the model, then sets.
      // While the walls fold, the sun crosses again from east to south, the light they answer to.
      const f = t - SHIFT, s = ease(t, 0.4, 3.8), a = mix(-1.0, 1.35, s), night = ease(f, 18.6, 21.2), back = ease(t, 3.9, 6), sweep = ease(f, 11.6, 12.4) - ease(f, 14.2, 15.0), b = mix(0.2, 1.3, ease(f, 12.0, 14.0));
      // From the south-west for the drawn-apart view, from the street for the section.
      const west = ease(t, 5.4, 7.2) * (1 - ease(t, 12.8, 15)) + ease(t, 22.8, 24.6) * (1 - ease(t, 30.2, 31.8)), cutIn = ease(t, 30.6, 32) * (1 - ease(t, 34.8, 36));
      const day = [Math.cos(a) * 0.9, mix(0.45, 0.6, Math.sin(Math.PI * s)), Math.sin(a) * 0.95], model = [mix(mix(0.75, -0.1, west), 0.9, cutIn), mix(mix(0.62, 0.8, west), 0.34, cutIn), mix(mix(0.62, 0.7, west), 0.42, cutIn)], cross = [Math.cos(b), 0.5, Math.sin(b)];
      return { back: [mix(0.34, 0.02, night), mix(0.35, 0.017, night), mix(0.37, 0.036, night)], sun: day.map((v, i) => mix(mix(v, model[i], back), cross[i], sweep)), soft: 0.03, sunColor: [1, 0.96, 0.9], sunPower: mix(0.8, 0.05, night), skyColor: [mix(0.86, 0.72, night), mix(0.9, 0.76, night), 1], skyPower: mix(0.3, 0.075, night), bounce: [0.72, 0.7, 0.68], fill: mix(0.06, 0.02, night), exposure: mix(1.1, 1.2, night), vignette: mix(0.22, 0.45, night) };
    },
    update: (t) => {
      // The long section: everything toward Craig Street is sliced away, then put back.
      const cut = ease(t, T.cut, T.cut + 0.9) - ease(t, T.shut, T.shut + 0.6); slice.constant = cut > 0 ? mix(X(1290), X(CUT), cut) : 50;
      // The neighbour on Forbes lies down while the building is seen from its side.
      const down = ease(t, 4.9, 6.2) - ease(t, 30.4, 31.9);
      // Whatever stands between the street and the building is taken down to its footprint while the building is studied.
      const clear = ease(t, 13.2, 14.4) - ease(t, 23.0, 24.2) + ease(t, 30.2, 31.4);
      blocks.forEach((m) => { const g = settle(t, m.t, m.t + 1.1), low = m.kind === "west" ? down : m.kind === "east" ? clear : 0;  m.position.y = mix(5, 0, g); m.visible = g > 0.001 && low < 0.97; m.scale.y = 0.1 * Math.max(m.kind === "west" ? 0.022 : 0.014, 1 - low); });
      trees.forEach((m) => { const g = settle(t, m.t, m.t + 0.9) * (m.east === 2 ? 1 - down : m.east ? 1 - clear : 1); m.visible = g > 0.01; m.scale.setScalar(Math.max(0.001, g * m.size)); });
      drive.forEach((g) => { const s = (((g.u + (t * 1.1) / g.len) % 1) + 1) % 1 * g.len, k = Math.min(1, s / 1.2, (g.len - s) / 1.2) * settle(t, 1.2, 1.8); let i = 1, d = s; while (i < g.way.length - 1) { const l = Math.hypot(g.way[i][0] - g.way[i - 1][0], g.way[i][1] - g.way[i - 1][1]); if (d <= l) break; d -= l; i += 1; } const p = g.way[i - 1], q = g.way[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = mix(p[0], q[0], d / l), z = mix(p[1], q[1], d / l); g.visible = k > 0.02; g.position.set(x, lie(x, z) - 0.07, z); g.rotation.y = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); g.scale.setScalar(Math.max(0.001, k * 0.1)); });
      thread.forEach((m) => { const g = ease(t, m.t, m.t + 1.8), f = 1 - ease(t, 4.2, 5); m.visible = g > 0 && f > 0; m.geometry.setDrawRange(Math.floor(90 * (1 - f)) * 36, Math.floor(90 * Math.max(0, g - (1 - f))) * 36); });
      // The lot lights up; the ground under the back of house is dug out; the programme goes in, floor by floor.
      const sweep = ease(t, T.walls, T.walls + 1.7), line = sweep <= 0 ? -1.5 : sweep < 1 ? mix(-1.5, 3.8, sweep) : 50, still = sweep < 1; below.constant = line; above.constant = -line;
      const found = settle(t, 2.9, 3.9), dig = ease(t, T.dig, T.dig + 0.9); plug.visible = t < T.dig; lot.visible = lotLid.visible = found > 0 && still; lot.scale.y = lotLid.scale.y = Math.max(0.02, found); lotLid.position.y = -1.42 * dig;
      const fall = (m, from) => { const g = settle(t, m.t, m.t + 0.8); m.visible = g > 0 && still; m.position.y = m.y0 + (1 - g) * from; };
      lots.forEach((m) => fall(m, 4)); masses.forEach((m) => fall(m, 5));
      const lower = ease(t, T.lower, T.lower + 1.2), hover = HOVER * (1 - lower), arrive = settle(t, T.house, T.house + 0.9);
      room.visible = arrive > 0 && lower < 1; room.position.y = (1 - arrive) * 6; over.constant = t < T.lower ? 50 : hover + 0.03;
      // Levels, drawn apart and closed again; walls drop to a plan cut while they are.
      const open = apart(t), short = ease(t, T.lift + 0.2, T.lift + 1.2) - ease(t, T.join + 0.4, T.join + 1.5); level.forEach((g, i) => { offset[i] = APART[i] * open; g.position.y = offset[i]; g.visible = sweep > 0; });
      walls.forEach((m) => { m.scale.y = mix(m.h, Math.min(m.h, 0.46), short); }); stumps.forEach((m) => { m.visible = short > 0.5; m.scale.y = m.h; });
      steps.forEach((m) => { m.visible = line > m.h && !(m.a === 1 && m.u < 0.1 && slice.constant < X(CUT) + 0.01); m.position.y = m.h - 0.02 + mix(offset[m.a], offset[m.b], m.u); });

      // The precedent studies, side by side; one is picked, fitted to the site, and pushed sideways.
      cards.forEach((g) => { if (!g) return; const k = settle(t, T.cards + g.i * 0.13, T.cards + g.i * 0.13 + 1.0), out = ease(t, T.pick + g.i * 0.06, T.pick + 0.8 + g.i * 0.06); g.visible = k > 0 && out < 1; g.position.set(1.2, CARD_Y + (1 - k) * 4 - out * 1.2, SLOT[g.i]); g.scale.setScalar(Math.max(0.001, 1 - out)); });
      const seen = settle(t, T.cards + 0.26, T.cards + 1.26), k = ease(t, T.pick + 0.3, T.push - 0.2), g1 = ease(t, T.push, T.hold), g2 = ease(t, T.close, T.close + 0.7), built = t >= T.close + 0.7;
      ring.visible = seen > 0 && !built;
      if (ring.visible) {
        const u1 = (y) => (g2 > 0 ? mix(uCut(y), 1, g2) : mix(0.012, uCut(y), g1)), place = (y, h, u) => { const [x, z] = across(y, u); return lerpV(V(1.13 + u * 5.8, CARD_Y + (1 - seen) * 4 + (h - mid[1]) / 10 * SCALE, SLOT[2] + (y - mid[0]) / 78.6 * SCALE), V(X(x), h / 10 + HOVER, Z(z)), k); }, inner = blend(S_LINE, LINE, k);
        ring.geometry.dispose(); ring.geometry = solid(blend(S_OUT, OUT, k), 0, u1, [inner], place);
        const q = inner.map(([y, h]) => { const p = place(y, h, u1(y)); p.x += 0.012; return p; }); trace.forEach((p, i) => p.set(q[i], q[(i + 1) % q.length], mix(0.015, 0.026, k) * (1 - ease(t, T.close, T.close + 0.6))));
      } else trace.forEach((p) => { p.visible = false; });
      pushed.constant = built ? 50 : X(mix(730, CUT, g1)) + 3 * g2;
      pieces.forEach((m) => { m.visible = m.flat ? false : built || (early.has(m) && t > T.push - 0.1); if (!m.isInstancedMesh) m.position.y = hover; });
      westWall.position.x = built ? 0 : (ease(t, T.push - 0.1, T.push + 0.5) - 1) * 1.6;
      eastWall.position.x = (1 - ease(t, T.close + 0.7, T.close + 1.1)) * 1.5;
      rows.forEach((m) => { m.at.forEach(({ p }, i) => { matrix.compose(V(p.x, p.y + hover, p.z), turnQ.setFromAxisAngle(V(0, 1, 0), m.yaw), V(1, 1, 1)); m.setMatrixAt(i, matrix); }); m.instanceMatrix.needsUpdate = true; });
      const roofed = settle(t, T.lounge, T.lounge + 0.9), last = settle(t, T.lounge + 0.35, T.lounge + 1.2); lounge.visible = roofed > 0; loungeParts.forEach((m) => { m.position.y = (1 - roofed) * 3; m.visible = !m.flat; }); folded.visible = last > 0; folded.position.y = (1 - last) * 3.2;
      const off = ease(t, T.lift, T.lift + 1.2) - ease(t, T.join + 0.2, T.join + 1.5); lid.position.y = 12 * off; lid.visible = off < 0.97;

      // People on their routes.
      const washed = 1 - ease(t, T.join - 0.2, T.join + 0.5); [crimson, yellow, teal].forEach((m) => { m.transparent = washed < 1; m.opacity = washed; });
      ribbons.forEach((m) => m.lay(washed > 0.01 ? ease(t, T.flow + m.t0, T.flow + m.t0 + m.d) : 0));
      shafts.forEach(({ rod, tip, p, y, L, more }) => { const g = ease(t, T.flow + 0.2, T.flow + 1.8), top = mix(y, floorTop[L] / 10 + offset[L] + more, g); rod.set(V(p.x, y, p.z), V(p.x, top, p.z), g > 0.01 && washed > 0.01 ? 0.045 : 0); tip.visible = rod.visible; tip.position.set(p.x, top + 0.12, p.z); });
      plumb.forEach(({ p, list }, i) => { const n = i === 3 || i === 0 ? 2 : 3, top = floorTop[n] / 10 + offset[n]; list.forEach((q, j) => { const a = mix(0.1, top, j / 26), b = mix(0.1, top, (j + 0.55) / 26); q.set(V(p.x, a, p.z), V(p.x, b, p.z), open > 0.05 ? 0.009 * open : 0); }); });
      people.forEach((g) => {
        const town = ["forbes", "craig", "across"].includes(g.key), from = town ? 0.8 + g.start * 1.6 : T.flow + 0.5 + g.start * 2.2, till = g.key === "across" ? 41 : town ? 99 : T.shut + 0.3, k = settle(t, from, from + 0.5) * (1 - ease(t, till, till + 0.5)), way = g.way, s = ((g.start * way.total + g.pace * (t - 12)) % way.total + way.total) % way.total;
        let i = 1; while (i < way.length - 1 && way[i].s < s) i += 1; const p = way[i - 1], q = way[i], u = clamp((s - p.s) / (q.s - p.s || 1)), size = g.size * k * Math.min(1, s / 0.2, (way.total - s) / 0.2); g.visible = size > 0.01 && (town || slice.constant > 5 || mix(p.x, q.x, u) < slice.constant - 0.14); if (!g.visible) return;
        const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1; g.position.set(mix(p.x, q.x, u) - dz / l * g.side, mix(heightOf(p), heightOf(q), u) + 0.01, mix(p.z, q.z, u) + dx / l * g.side); if (town) g.position.y += lie(g.position.x, g.position.z); g.rotation.y = Math.atan2(dx, dz); g.scale.setScalar(size); g.walk(s / 0.23);
      });

      poche.visible = cut > 0.999; [...pieces, ...loungeParts].forEach((m) => { if (m.flat) m.visible = poche.visible; });
      const evening = settle(t, T.cut - 0.4, T.cut + 0.3) * (1 - ease(t, T.shut + 0.2, T.shut + 0.6)); settled.forEach((g) => { g.visible = evening > 0.01; g.scale.setScalar(0.54 * evening); });
      const rise = ease(t, T.shut + 0.6, T.shut + 1.5); risen.constant = rise >= 1 ? 50 : rise * 5.4 - 0.01; face(t - SHIFT, rise > 0);
    }
  };

  // The face, on its own clock.
  function face(t, on) {
      const fold = ease(t, 12.2, 13.8), lift = ease(t, 14.0, 15.2);
    const now = Object.fromEntries(Object.entries(state).map(([name, s]) => {
      const go = smooth((t - 15.4 - s.u * 0.5) / 2.0), p = lerpV(lerpV(s.flat, s.fold, fold), s.lift, lift).lerp(s.end, go); if (/^(P[456]|N[123])$/.test(name)) p.x += 0.5 * Math.sin(Math.PI * go); return [name, p];
    }));
          faces.forEach((m, i) => { m.visible = on && (i > 0 || t < 17.35); if (m.visible) m.set(...m.q.map((k) => now[k])); });
    bars.forEach((p) => p.set(now[p.q[0]], now[p.q[1]], on ? p.r : 0));
    // The doorway under the folds that lift off the ground.
    const show = lift > 0.02, w = show ? 1 : 0, { P2, K1, A, K3, P3 } = now, away = smooth((t - 15.4) / 2.0), sill = mix(0.9, 1.33, away) * lift;
    const cross = (a, b) => lerpV(a, b, (sill - a.y) / Math.max(1e-4, b.y - a.y));
    const L = K1.y > sill ? cross(P2, K1) : cross(K1, A), R = K3.y > sill ? cross(P3, K3) : cross(K3, A);
    const nose = lerpV(lerpV(L, R, 0.45).add(V(0.22 * lift, 0, 0)), at([1229, 1054], 13.3), away);
    const foot = [0.35, 0.66].map((k) => { const p = lerpV(P2, P3, k); p.x = Math.min(p.x, mix(L.x, R.x, k) - 0.16); return p; }), top = foot.map((p) => V(p.x, sill - 0.055, p.z));
    door[0].set(P2, top[0], 0.045 * w); door[1].set(top[0], top[1], 0.045 * w); door[2].set(top[1], P3, 0.045 * w); door[3].set(foot[0], top[0], 0.028 * w); door[4].set(foot[1], top[1], 0.028 * w); door[5].set(P2, foot[0], 0.02 * w); door[9].set(foot[0], foot[1], 0.02 * w); door[10].set(foot[1], P3, 0.02 * w);
    door[6].set(L, nose, 0.02 * w); door[7].set(nose, R, 0.02 * w); door[8].set(A, nose, 0.02 * w);
    [...prow, ...ceiling, ...reveal, ...soffit, ...doorGlass].forEach((m) => { m.visible = show; }); shell.emissiveIntensity = 0.85 * ease(t, 19.2, 21.2);
    if (show) {
      prow[0].set(L, nose, A, A); prow[1].set(nose, R, A, A); ceiling[0].set(L, nose, top[1], top[0]); ceiling[1].set(nose, R, top[1], top[1]);
      reveal[0].set(P2, top[0], L, L); reveal[1].set(top[1], P3, R, R); doorGlass[0].set(P2, foot[0], top[0], top[0]); doorGlass[1].set(foot[0], foot[1], top[1], top[0]); doorGlass[2].set(foot[1], P3, top[1], top[1]);
      const h = now.b1b.y, back = [V(X(1086), h, Z(625)), V(X(1090), h, Z(512))]; soffit[0].set(back[0], back[1], now.e1b, now.b1b); soffit[1].set(back[1], now.f0b, now.e1b, now.e1b);
    }
  }
}

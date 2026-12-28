// Mage faces to pick from (user, 2026-12-28: "make the cleric face and mage face different", then "hmm no on mage face" about the violet eyes).
// Each one = head rows 7-11 (hair fringe .. chin). No mouth, no neck, no highlights, no lashes or blush (those are the Cleric's).
// Once one is picked: put its rows into heroes.json (mage head) and delete this file + its lines in make-skin-review.mjs.
const COLOUR = { M: '54427a', P: '3a2468', u: 'f59a38', o: 'd8661c', s: 'f2c9a0', C: 'c88860', '#': '1a1020' };
export const MAGE_FACES = [
  { id: 'mage_face_1', name: 'Mage 1: simple eyes', idea: 'The same plain dark eyes as the Archer and the Rogue.',
    rows: ['..MouuuuuuuooPP.', '..Mous#sss#sCoP.', '..Mous#sss#sCoP.', '..MousssssssCoP.', '..PouusssssuooP.'] },
  { id: 'mage_face_2', name: 'Mage 2: glowing eyes', idea: 'Her eyes glow orange in the shadow of the hood, like the old Mage.',
    rows: ['..Mou#######oPP.', '..Mou#uu#uu#CoP.', '..MousssssssCoP.', '..MousssssssCoP.', '..PouusssssuooP.'] },
  { id: 'mage_face_3', name: 'Mage 3: hair over one eye', idea: 'One plain eye, the other hidden behind a big sweep of hair.',
    rows: ['..MouuuuuuuooPP.', '..Mous#suuuuooP.', '..Mous#ssuuuooP.', '..MousssssuuooP.', '..PouussssuuooP.'] },
  { id: 'mage_face_4', name: 'Mage 4: calm eyes', idea: 'Her eyes are closed, calm, as if she is listening to the magic.',
    rows: ['..MouuuuuuuooPP.', '..MousssssssCoP.', '..Mou##sss##CoP.', '..MousssssssCoP.', '..PouusssssuooP.'] },
];
export function withFace(parts, face) {
  const head = parts.head, palette = head.art.palette.slice(), rows = head.art.rows.slice();
  face.rows.forEach((r, i) => {
    if (r.length !== rows[7 + i].length) throw new Error(face.id + ' row ' + i + ' is ' + r.length + ' wide');
    rows[7 + i] = [...r].map((c) => { if (c === '.') return c; const v = '0x' + COLOUR[c]; let k = palette.indexOf(v); if (k < 0) k = palette.push(v) - 1; return k.toString(36); }).join('');
  });
  return { ...parts, head: { ...head, art: { ...head.art, palette, rows } } };
}

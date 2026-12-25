export const money = (n) => '₦' + n.toLocaleString('en-NG');
export const COL = { skin: 'Skin', colour: 'Colour', fragrance: 'Fragrance' };
export const longDate = (sql) =>
  new Date(sql.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const sample = "Order,Quantity,Total\nA,2,68\nA,1,\nB,1,24";

export function reconcile(input: string) {
  const fail = (error: string) => ({ error, summary: null });
  if (input.length > 20000) return fail("Use a smaller sample of up to 200 lines.");
  const rows = input.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
  const groups = new Map<string, { first: number; cents?: number; units: number; lines: number }>();
  let lineCount = 0, units = 0, cents = 0;
  for (const [index, row] of rows.entries()) {
    if (row === "") continue;
    const cells = row.split(row.includes("\t") ? "\t" : ",").map(value => value.trim());
    const [key, qty, total] = cells;
    const where = "Line " + (index + 1) + " ";
    if (cells.length !== 3) return fail(where + "needs three columns. Leave the last separator in place for a blank total.");
    if (!lineCount && /^(order|name)$/i.test(key) && /^(lineitem )?quantity$/i.test(qty) && /^total$/i.test(total)) continue;
    if (!/^[A-Z][A-Z0-9]{0,9}$/.test(key)) return fail(where + "needs a masked order label like A or B2. Check the source before grouping a blank key.");
    if (!/^[1-9]\d{0,5}$/.test(qty)) return fail(where + "needs a positive whole quantity up to 999999.");
    if (++lineCount > 200) return fail("Use a sample of up to 200 item rows.");
    const group = groups.get(key) ?? { first: index + 1, units: 0, lines: 0 };
    if (total !== "") {
      if (!/^\d{1,9}(\.\d{1,2})?$/.test(total)) return fail(where + "needs a plain nonnegative total with up to nine digits and two decimal places, or a blank.");
      if (group.cents !== undefined) return fail(where + "has a second total for the order starting on line " + group.first + ". Compare the original rows before counting either amount.");
      const [whole, fraction = ""] = total.split(".");
      group.cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
      cents += group.cents;
    }
    group.units += Number(qty);
    group.lines += 1;
    units += Number(qty);
    groups.set(key, group);
  }
  if (!lineCount) return fail("Enter item rows or load the example to begin.");
  for (const group of groups.values()) {
    if (group.cents === undefined) return fail("The order starting on line " + group.first + " has no total. Check the source. Enter 0 only for a verified zero-dollar order.");
  }
  return { error: null, summary: { lineCount, units, cents, orders: groups.size, details: [...groups.entries()] } };
}

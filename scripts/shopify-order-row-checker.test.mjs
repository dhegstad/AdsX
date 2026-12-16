import {test} from "node:test";
import assert from "node:assert/strict";
import {reconcile, sample} from "../src/app/tools/shopify-order-row-checker/reconcile.ts";

test("item rows, units, orders and total have different meanings", () => {
  const {orders, units, lineCount, cents} = reconcile(sample).summary;
  assert.deepEqual({orders, units, lineCount, cents}, {orders:2, units:4, lineCount:3, cents:9200});
});
test("tab-separated sheet, genuine zero, non-adjacent rows and exact cents", () => {
  const r = reconcile("Name\tLineitem quantity\tTotal\r\nA\t2\t\r\nB\t1\t0\r\nA\t1\t0.10\r\nC\t4\t0.20");
  assert.equal(r.summary.cents,30);
  assert.equal(r.summary.orders,3);
  assert.equal(r.summary.units,8);
});
test("withhold the sum on repeated or missing order totals", () => {
  for (const t of ["A,1,0\nA,1,0","A,1,20\nA,2,25","A,2,40\nB,1,","A,1,68\nA,1,68"]) {
    assert.equal(reconcile(t).summary, null);
  }
});
test("reject missing keys, excessive samples, extra columns and malformed values", () => {
  for(const row of ["",",1,33","A,1","x@example.test,1,1","A,1,0.001","A,0,0","A,-1,12","A,1,$2","A,1,1,000","A,2,1.00,C","A,1,0\n"+"A,1,\n".repeat(200)]) {
    assert.equal(reconcile(row).summary, null);
  }
});
test("200 lines with one total pass, and quantity edits never reprice the order",()=>{
  const r = reconcile("A,4,0.29\n"+"A,1,\n".repeat(199));
  assert.equal(r.summary.units,203);
  assert.equal(r.summary.cents,29);
  assert.equal(reconcile(sample.replace("A,2","A,3")).summary.cents,9200);
});

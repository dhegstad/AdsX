import assert from 'node:assert/strict';
import test from 'node:test';
import {estimate, example} from '../src/app/tools/shopify-app-break-even-calculator/estimate.ts';

const calculate = changes => estimate({...example,...changes}).result;

test('the quote guide counts one-time setup and monthly checks', () => {
  const value = calculate({});
  assert.equal(value.threshold,25);
  assert.equal(value.minutes,90);
  assert.equal(value.saved,36);
  assert.equal(value.cost.toFixed(2),'28.99');
  assert.equal(value.net.toFixed(2),'7.01');
  assert.equal(calculate({tasks:'24'}).net.toFixed(2),'-0.19');
  assert.equal(calculate({tasks:'25'}).net.toFixed(2),'1.01');
});

test('usage fees reduce savings before rounding up the whole task count', () => {
  assert.equal(calculate({usage:'.20'}).threshold,29);
  assert.equal(calculate({fee:'18',usage:'.20',tasks:'30'}).net,0);
  assert.equal(calculate({fee:'18',usage:'.20'}).threshold,30);
  assert.equal(calculate({fee:'0',upkeep:'0',setup:'0'}).threshold,0);
  assert.equal(calculate({tasks:'0'}).net.toFixed(2),'-28.99');
});

test('no positive contribution from time alone', () => {
  for (const changes of [{minutes:'0'},{hourly:'0'},{usage:'1.20'},{usage:'1.21'}]) {
    const value = calculate(changes);
    assert.equal(value.threshold,null);
    assert.ok(value.net < 0);
  }
});

test('no output for an incomplete or invalid estimate', () => {
  for (const [key,input] of [['tasks','1.5'],['months','0'],['fee','-1'],['hourly',''],['setup','1.004'],['minutes','1e3'],['months','121'],['upkeep','NaN'],['usage','1,50']]) {
    const {result,errors} = estimate({...example,[key]:input});
    assert.equal(result,null);
    assert.ok(errors[key]);
  }
});

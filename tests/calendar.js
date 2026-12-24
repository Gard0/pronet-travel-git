// Booking calendar: opens on the first tap, fills in the nearest allowed day, honours the 17:00 Vietnam cutoff
// and the wooden boat days (Mon, Wed, Sat) for the shared bay tour; the private boat goes any day.
const { chromium } = require('playwright');
const B = process.argv[2] || 'http://localhost:8772';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  async function page(time) {
    const p = await b.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
    p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.clock.setFixedTime(new Date(time));
    await p.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
    return p;
  }
  const val = (p, id) => p.inputValue(id);
  const enabled = (p, cal) => p.evaluate(c => [...document.querySelectorAll(c + ' .cal-d:not(:disabled)')].map(x => +x.textContent).slice(0, 8), cal);
  async function quick(p, det) { await p.goto(B + '/ru/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400); await p.locator(`a.btn[data-det="${det}"]`).first().click(); await p.waitForTimeout(250); await p.click('#d-book'); await p.waitForTimeout(500); }

  // Thursday 17 Dec 2026, 16:00 in Vietnam (09:00 UTC): tomorrow is still open
  let p = await page('2026-12-17T09:00:00Z');
  await quick(p, 'sea');
  ok(await val(p, '#q-date') === '2026-12-19', 'sea group before 17:00 -> Sat 19: ' + await val(p, '#q-date'));
  ok(!(await p.isHidden('#q-sched')), 'sea group shows the boat days');
  await p.click('#q-date-b'); await p.waitForTimeout(150);
  ok(await p.isVisible('#q-cal'), 'calendar opens on the first tap');
  ok(JSON.stringify(await enabled(p, '#q-cal')) === JSON.stringify([19, 21, 23, 26, 28, 30]), 'sea group days in December: ' + await enabled(p, '#q-cal'));
  await p.click('#q-cal .cal-h button:last-child'); await p.waitForTimeout(150);
  ok(await p.isVisible('#q-cal'), 'month arrow keeps the calendar open');
  ok(/январ/i.test(await p.textContent('#q-cal .cal-h b')), 'next month shown: ' + await p.textContent('#q-cal .cal-h b'));
  await p.click('#q-date-b'); await p.waitForTimeout(100);
  await p.click('#q-fmt-priv'); await p.waitForTimeout(150);
  await p.click('#q-date-b'); await p.waitForTimeout(150);
  ok(JSON.stringify((await enabled(p, '#q-cal')).slice(0, 3)) === JSON.stringify([18, 19, 20]), 'private boat any day from tomorrow: ' + await enabled(p, '#q-cal'));
  await p.click('#q-cal .cal-d:not(:disabled)'); await p.waitForTimeout(150);
  ok(await val(p, '#q-date') === '2026-12-18', 'picked Fri 18 for the private boat');
  await p.click('#q-form input[name="q-fmt"][value="group"] + span'); await p.waitForTimeout(150);
  ok(await val(p, '#q-date') === '2026-12-19', 'back to the shared boat moves Fri 18 -> Sat 19: ' + await val(p, '#q-date'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await quick(p, 'x5');
  ok(await val(p, '#q-date') === '2026-12-18', 'speedboat tour before 17:00 -> tomorrow: ' + await val(p, '#q-date'));
  ok(await p.isHidden('#q-sched'), 'no boat days for other tours');
  ok(!p.errs.length, 'errors: ' + p.errs.join(' | ')); await p.close();

  // same day, 17:30 in Vietnam: tomorrow is closed
  p = await page('2026-12-17T10:30:00Z');
  await quick(p, 'x5');
  ok(await val(p, '#q-date') === '2026-12-19', 'after 17:00 -> the day after tomorrow: ' + await val(p, '#q-date'));
  await p.goto(B + '/ru/tours/nha-trang-bay-boat-tour/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(300);
  ok(await val(p, '#t-date') === '2026-12-19', 'tour page, sea group after 17:00 -> Sat 19: ' + await val(p, '#t-date'));
  await p.click('#t-date-b'); await p.waitForTimeout(150);
  ok(await p.isVisible('#t-cal'), 'tour page calendar opens on the first tap');
  ok(!p.errs.length, 'errors: ' + p.errs.join(' | ')); await p.close();

  // the quick booking window speaks the page language (it stayed Russian before)
  p = await page('2026-12-17T09:00:00Z');
  for (const [l, month, wd] of [['en', /December/, 'Mon'], ['fr', /décembre/, 'lun.'], ['vi', /tháng 12/, 'Thứ 2']]) {
    await p.goto(B + '/' + l + '/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
    await p.locator('a.btn[data-det="sea"]').first().click(); await p.waitForTimeout(250); await p.click('#d-book'); await p.waitForTimeout(400);
    await p.click('#q-date-b'); await p.waitForTimeout(150);
    ok(month.test(await p.textContent('#q-cal .cal-h b')) && await p.textContent('#q-cal .cal-w') === wd, l + ' calendar language: ' + await p.textContent('#q-cal .cal-h b'));
  }
  ok(!p.errs.length, 'errors: ' + p.errs.join(' | ')); await p.close();

  // Saturday 19 Dec, 10:00 in Vietnam: Sunday is open, but the shared boat next goes on Monday
  p = await page('2026-12-19T03:00:00Z');
  await p.goto(B + '/en/tours/nha-trang-bay-boat-tour/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(300);
  ok(await val(p, '#t-date') === '2026-12-21', 'sea group on Saturday -> Mon 21: ' + await val(p, '#t-date'));
  ok(/Monday, Wednesday, Saturday/.test(await p.textContent('#t-sched')), 'EN boat days: ' + await p.textContent('#t-sched'));
  await p.click('label:has(input[name="t-fmt"][value="private"]) span'); await p.waitForTimeout(150);
  ok(await val(p, '#t-date') === '2026-12-20', 'VIP chosen in the form -> the nearest VIP day, Sun 20: ' + await val(p, '#t-date'));
  ok(!p.errs.length, 'errors: ' + p.errs.join(' | ')); await p.close();

  console.log(fail ? `${fail} calendar checks failed` : 'all calendar checks passed');
  await b.close(); process.exit(fail ? 1 : 0);
})();

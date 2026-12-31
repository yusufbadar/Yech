// node t_calendar.js : weekday and weekend effects. PLAN.md section 4 (C1, C2). Days are UTC days.
const Q = require('./cq.js'), R = require('./rules.js'), F = require('./fam.js');
const P = Q.panel('bitfinex'), NM = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const L = NM.map((nm, wd) => ({ id: 'C1', name: nm + ' against the other days', sig: R.dayBefore(wd), k: 1, market: true }));
const out = { weekday: F.events(P, 'calendar', L, { noTrade: true }) };
out.weekend = F.traded(P, 'calendar_traded', [{ id: 'C2', name: 'hold only Sat + Sun', build: R.holdDays([6, 0]) }, { id: 'C2', name: 'hold only Mon to Fri', build: R.holdDays([1, 2, 3, 4, 5]) }]);
F.save('calendar', out);

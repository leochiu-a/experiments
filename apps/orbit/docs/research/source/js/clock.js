const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Kyiv',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function startClock(el) {
  const tick = () => (el.textContent = `KYIV, UA_${format.format(new Date())}`);
  tick();
  setInterval(tick, 1000);
}

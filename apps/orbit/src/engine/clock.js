const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Taipei',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function startClock(el) {
  const tick = () => (el.textContent = `TAIPEI, TW_${format.format(new Date())}`);
  tick();
  setInterval(tick, 1000);
}

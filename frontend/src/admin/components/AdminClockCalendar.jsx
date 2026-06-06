import { useEffect, useMemo, useState } from 'react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function buildMonthGrid(viewDate) {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  return cells;
}

export default function AdminClockCalendar() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString('en-PK', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const monthLabel = now.toLocaleDateString('en-PK', { month: 'long', year: 'numeric' });
  const cells = useMemo(() => buildMonthGrid(now), [now.getMonth(), now.getFullYear()]);

  const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

  return (
    <div className="admin-clock-calendar">
      <div className="admin-live-clock">
        <span className="admin-live-clock-label">Current time</span>
        <time className="admin-live-clock-time" dateTime={now.toISOString()}>
          {timeStr}
        </time>
      </div>

      <div className="admin-mini-calendar" aria-label={`Calendar ${monthLabel}`}>
        <div className="admin-mini-calendar-head">
          <strong>{monthLabel}</strong>
          <span className="admin-mini-calendar-today">Today</span>
        </div>
        <div className="admin-mini-calendar-weekdays">
          {WEEKDAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="admin-mini-calendar-grid">
          {cells.map((date, i) => {
            if (!date) {
              return <span key={`empty-${i}`} className="admin-cal-day is-empty" />;
            }
            const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
            const isToday = key === todayKey;
            return (
              <span
                key={key}
                className={`admin-cal-day${isToday ? ' is-today' : ''}`}
              >
                {date.getDate()}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

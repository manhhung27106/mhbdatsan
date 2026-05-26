import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useEffect, useRef } from 'react';

function ScheduleCalendar({ events, onEventDrop, onEventClick, onDateClick }) {
  const calendarRef = useRef(null);

  useEffect(() => {
    // ensure rerender when events change
  }, [events]);

  return (
    <div style={{ background: 'white', padding: 12, borderRadius: 12 }}>
      <FullCalendar
        ref={calendarRef}
        plugins={[timeGridPlugin, interactionPlugin]}
        initialView="timeGridDay"
        headerToolbar={{ left: 'prev,next today', center: 'title', right: '' }}
        slotMinTime="06:00:00"
        slotMaxTime="23:00:00"
        allDaySlot={false}
        events={events}
        editable={true}
        selectable={true}
        nowIndicator={true}
        slotDuration="00:60:00"
        slotLabelFormat={{ hour: 'numeric', minute: '2-digit', hour12: false }}
        eventContent={(arg) => {
          const paid = arg.event.extendedProps?.paid;
          const isMaintenance = arg.event.extendedProps?.type === 'maintenance';

          return (
            <div className={`fc-event-custom ${isMaintenance ? 'maintenance' : ''}`}>
              <div className="fc-event-title">{arg.event.title}</div>
              {paid && <div className="fc-event-sub">Đã thanh toán</div>}
            </div>
          );
        }}
        eventClassNames={(arg) => {
          return arg.event.extendedProps?.type === 'maintenance' ? ['maintenance-event'] : [];
        }}
        eventClick={(info) => {
          if (typeof onEventClick === 'function') onEventClick(info);
        }}
        eventDrop={(info) => {
          const updated = {
            id: info.event.id,
            start: info.event.start,
            end: info.event.end,
          };

          onEventDrop?.(updated, info);
        }}
        eventResize={(info) => {
          const updated = {
            id: info.event.id,
            start: info.event.start,
            end: info.event.end,
          };

          onEventDrop?.(updated, info);
        }}
        dateClick={(info) => {
          if (typeof onDateClick === 'function') onDateClick(info);
        }}
        height={600}
      />
    </div>
  );
}

export default ScheduleCalendar;

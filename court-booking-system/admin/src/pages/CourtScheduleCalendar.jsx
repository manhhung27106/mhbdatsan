import { useEffect, useMemo, useState } from "react";

import api from "../services/api";

// 30-minute slots from 06:00 to 22:00
const OPEN_HOUR = 6;
const CLOSE_HOUR = 22;
const SLOT_MINUTES = 30;

const TIME_SLOTS = Array.from({ length: ((CLOSE_HOUR - OPEN_HOUR) * 60) / SLOT_MINUTES }, (_, index) => {
  const startMinutes = OPEN_HOUR * 60 + index * SLOT_MINUTES;
  const endMinutes = startMinutes + SLOT_MINUTES;
  const startHour = Math.floor(startMinutes / 60);
  const startMinute = startMinutes % 60;
  const endHour = Math.floor(endMinutes / 60);
  const endMinute = endMinutes % 60;

  return {
    startMinutes,
    endMinutes,
    start: `${String(startHour).padStart(2, "0")}:${String(startMinute).padStart(2, "0")}`,
    end: `${String(endHour).padStart(2, "0")}:${String(endMinute).padStart(2, "0")}`,
    label: `${String(startHour).padStart(2, "0")}:${String(startMinute).padStart(2, "0")}`,
  };
});

function toMinutes(time) {
  if (!time) return null;
  const [hours, minutes] = String(time).split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

function toTimeString(totalMinutes) {
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

function addMinutesToTime(timeStr, minutesToAdd) {
  const minutes = toMinutes(timeStr);
  if (minutes === null) return "07:00";
  return toTimeString(minutes + minutesToAdd);
}

function safeAddHour(timeStr) {
  return addMinutesToTime(timeStr, 60);
}

function normalizeDateValue(value) {
  if (!value) return "";

  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return getLocalDateString(date);
  }

  return String(value).slice(0, 10);
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDateLabel(dateString) {
  const date = new Date(`${dateString}T12:00:00`);

  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(date);
}

function formatPaymentMethod(method) {
  const map = {
    cash: "Tiền mặt",
    bank_transfer: "Chuyển khoản",
    card: "Thẻ ngân hàng",
    e_wallet: "Ví điện tử",
  };
  return map[method] || "Chưa chọn";
}

function parseBookingRange(bookingTime) {
  if (!bookingTime) return null;

  if (bookingTime.includes("-")) {
    const [start, end] = bookingTime.split("-").map((item) => item.trim());
    return {
      startMinutes: toMinutes(start),
      endMinutes: toMinutes(end),
    };
  }

  const startMinutes = toMinutes(bookingTime.trim());
  if (startMinutes === null) return null;

  return {
    startMinutes,
    endMinutes: startMinutes + 60,
  };
}

function rangesOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

function CourtScheduleCalendar() {
  const [bookings, setBookings] = useState([]);
  const [courts, setCourts] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [newBooking, setNewBooking] = useState({ customer_name: "", court_id: "", booking_date: "", booking_start_time: "", booking_end_time: "", booking_time: "", total_price: 0, payment_method: "cash" });

  useEffect(() => {
    fetchBookings();
    fetchCourts();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings");

      setBookings(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchCourts = async () => {
    try {
      const res = await api.get("/courts");
      setCourts(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const handleEventDrop = async (updated, info) => {
    try {
      await api.put(`/bookings/${updated.id}`, {
        start: updated.start,
        end: updated.end,
      });

      fetchBookings();
    } catch (err) {
      console.log(err);
      info?.revert?.();
    }
  };

  const handleEventClick = (info) => {
    setSelectedEvent(info.event);
  };

  const openBookingModalForSlot = (dateString, court, timeSlot) => {
    const courtPrice = Number(court?.price || 0);

    setNewBooking((current) => ({
      ...current,
      court_id: court ? String(court.id) : current.court_id,
      booking_date: dateString,
      booking_start_time: timeSlot.start,
      booking_end_time: addMinutesToTime(timeSlot.start, 60),
      booking_time: `${timeSlot.start} - ${addMinutesToTime(timeSlot.start, 60)}`,
      total_price: courtPrice,
    }));
    setShowNewModal(true);
  };

  const updateNewBookingTimeRange = (field, value) => {
    setNewBooking((current) => {
      const next = { ...current, [field]: value };
      if (next.booking_start_time && next.booking_end_time) {
        next.booking_time = `${next.booking_start_time} - ${next.booking_end_time}`;

        const selectedCourt = courts.find((item) => String(item.id) === String(next.court_id));
        const startMinutes = toMinutes(next.booking_start_time);
        const endMinutes = toMinutes(next.booking_end_time);
        const durationHours = startMinutes !== null && endMinutes !== null && endMinutes > startMinutes
          ? (endMinutes - startMinutes) / 60
          : 1;
        next.total_price = Number(selectedCourt?.price || 0) * durationHours;
      }
      return next;
    });
  };

  const handleConfirmBooking = async (bookingId) => {
    try {
      await api.put(`/bookings/${bookingId}`, { status: 'confirmed', paid: true });
      setSelectedEvent(null);
      fetchBookings();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    const approved = window.confirm("Bạn có chắc muốn hủy buổi đặt này?");
    if (!approved) return;

    try {
      await api.put(`/bookings/${bookingId}`, { status: "cancelled", paid: false });
      setSelectedEvent(null);
      fetchBookings();
      alert("Đã hủy buổi đặt thành công.");
    } catch (err) {
      console.error(err);
      alert("Không thể hủy buổi đặt.");
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    const approved = window.confirm("Bạn có chắc muốn xóa vĩnh viễn buổi đặt này?");
    if (!approved) return;

    try {
      await api.delete(`/bookings/${bookingId}`);
      setSelectedEvent(null);
      fetchBookings();
      alert("Đã xóa buổi đặt.");
    } catch (err) {
      console.error(err);
      alert("Không thể xóa buổi đặt.");
    }
  };

  const handleCloseModal = () => setSelectedEvent(null);

  const currentDateBookings = useMemo(() => {
    return bookings.filter((booking) => normalizeDateValue(booking.booking_date) === selectedDate);
  }, [bookings, selectedDate]);

  const bookingsByCourt = useMemo(() => {
    const grouped = new Map();

    currentDateBookings.forEach((booking) => {
      const courtId = Number(booking.court_id);
      const list = grouped.get(courtId) || [];
      list.push(booking);
      grouped.set(courtId, list);
    });

    return grouped;
  }, [currentDateBookings]);

  const bookingsLayoutByCourt = useMemo(() => {
    const grouped = new Map();

    courts.forEach((court) => {
      const sourceBookings = (bookingsByCourt.get(Number(court.id)) || [])
        .filter((booking) => booking.status !== "cancelled")
        .map((booking) => {
          const bookingRange = parseBookingRange(booking.booking_time);
          return {
            ...booking,
            startMinutes: bookingRange?.startMinutes ?? null,
            endMinutes: bookingRange?.endMinutes ?? null,
          };
        })
        .filter((booking) => booking.startMinutes !== null && booking.endMinutes !== null)
        .sort((left, right) => left.startMinutes - right.startMinutes || left.endMinutes - right.endMinutes);

      const lanes = [];
      const bookedItems = sourceBookings.map((booking) => {
        let assignedLane = 0;

        while (
          lanes[assignedLane] &&
          lanes[assignedLane].some((laneBooking) => rangesOverlap(booking.startMinutes, booking.endMinutes, laneBooking.startMinutes, laneBooking.endMinutes))
        ) {
          assignedLane += 1;
        }

        if (!lanes[assignedLane]) {
          lanes[assignedLane] = [];
        }

        lanes[assignedLane].push(booking);

        return {
          ...booking,
          laneIndex: assignedLane,
        };
      });

      grouped.set(Number(court.id), {
        bookings: bookedItems,
        laneCount: Math.max(lanes.length, 1),
      });
    });

    return grouped;
  }, [bookingsByCourt, courts]);

  const selectedEventDetails = useMemo(() => {
    if (!selectedEvent) return null;

    return {
      title: selectedEvent.title,
      start: selectedEvent.start,
      end: selectedEvent.end,
      courtName: selectedEvent.extendedProps?.courtName || "",
      customerName: selectedEvent.extendedProps?.customerName || "",
      paymentMethod: selectedEvent.extendedProps?.paymentMethod || "cash",
      paid: !!selectedEvent.extendedProps?.paid,
      status: selectedEvent.extendedProps?.status || "",
    };
  }, [selectedEvent]);

  const moveDay = (delta) => {
    const date = new Date(`${selectedDate}T12:00:00`);
    date.setDate(date.getDate() + delta);
    setSelectedDate(getLocalDateString(date));
  };

  const setToday = () => setSelectedDate(getLocalDateString());

  const updateNewBookingCourt = (courtId) => {
    const court = courts.find((item) => String(item.id) === String(courtId));
    const startMinutes = toMinutes(newBooking.booking_start_time);
    const endMinutes = toMinutes(newBooking.booking_end_time);
    const durationHours = startMinutes !== null && endMinutes !== null && endMinutes > startMinutes
      ? (endMinutes - startMinutes) / 60
      : 1;
    setNewBooking((current) => ({
      ...current,
      court_id: String(courtId),
      total_price: Number(court?.price || 0) * durationHours,
    }));
  };

  const getTimeInMinutes = (time) => {
    return toMinutes(time);
  };

  const getEstimatedBookingTotal = () => {
    const court = courts.find((item) => String(item.id) === String(newBooking.court_id));
    const pricePerHour = Number(court?.price || 0);
    const startMinutes = getTimeInMinutes(newBooking.booking_start_time);
    const endMinutes = getTimeInMinutes(newBooking.booking_end_time);
    const durationHours = startMinutes !== null && endMinutes !== null && endMinutes > startMinutes
      ? (endMinutes - startMinutes) / 60
      : 1;
    return pricePerHour * durationHours;
  };

  const scheduleBoardWidth = `${TIME_SLOTS.length * 112}px`;

  const renderBookingBlock = (booking, laneIndex = 0, laneCount = 1) => {
    const startTime = booking.booking_time?.includes("-") ? booking.booking_time.split("-")[0].trim() : booking.booking_time;
    const endTime = booking.booking_time?.includes("-") ? booking.booking_time.split("-")[1].trim() : safeAddHour(startTime || "08:00");
    const startMinutes = toMinutes(startTime || "08:00");
    const endMinutes = toMinutes(endTime || "09:00");
    const rangeStart = OPEN_HOUR * 60;
    const rangeEnd = CLOSE_HOUR * 60;

    if (startMinutes === null || endMinutes === null) return null;
    if (endMinutes <= startMinutes) return null;
    if (endMinutes <= rangeStart || startMinutes >= rangeEnd) return null;

    const clippedStart = Math.max(startMinutes, rangeStart);
    const clippedEnd = Math.min(endMinutes, rangeEnd);
    const totalRange = rangeEnd - rangeStart;
    const left = ((clippedStart - rangeStart) / totalRange) * 100;
    const width = ((clippedEnd - clippedStart) / totalRange) * 100;
    const laneHeight = 58;
    const top = 8 + laneIndex * laneHeight;
    
    const statusClass = booking.status === "maintenance" ? "maintenance-event" : "booking-event";
    const paymentLabel = formatPaymentMethod(booking.payment_method);
    const hoverInfo = `${booking.customer_name}\nSân: ${booking.court_name}\nThời gian: ${startTime} - ${endTime}\nThanh toán: ${paymentLabel}\nTrạng thái: ${booking.status === "maintenance" ? "Bảo trì" : booking.paid ? "Đã thanh toán" : "Chờ thanh toán"}`;

    return (
      <button
        key={booking.id}
        type="button"
        className={`schedule-event-pill ${statusClass}`}
        style={{ left: `${left}%`, width: `${Math.max(width, 4)}%`, top: `${top}px` }}
        title={hoverInfo}
        onClick={(event) => {
          event.stopPropagation();
          setSelectedEvent({
            id: booking.id,
            title: `${booking.court_name} — ${booking.customer_name}`,
            start: `${selectedDate}T${startTime}`,
            end: `${selectedDate}T${endTime}`,
            extendedProps: {
              paid: !!booking.paid,
              status: booking.status,
              customerName: booking.customer_name,
              courtName: booking.court_name,
              paymentMethod: booking.payment_method,
            },
          });
        }}
      >
        <div className="schedule-event-title">{booking.customer_name}</div>
        <div className="schedule-event-meta">{booking.status === "maintenance" ? "Bảo trì" : booking.paid ? "Đã thanh toán" : "Chờ xác nhận"}</div>
      </button>
    );
  };

  const events = bookings.map((b) => {
    if (b.start_datetime && b.end_datetime) {
      return {
        id: String(b.id),
        title: `${b.court_name} — ${b.customer_name}`,
        start: b.start_datetime,
        end: b.end_datetime,
        extendedProps: { paid: !!b.paid, type: b.type || (b.status === 'maintenance' ? 'maintenance' : 'booking') },
      };
    }

    const date = normalizeDateValue(b.booking_date);
    let startTime = "09:00";
    let endTime = "10:00";

    if (b.booking_time && b.booking_time.includes("-")) {
      const parts = b.booking_time.split("-");
      startTime = parts[0].trim();
      endTime = parts[1].trim();
    } else if (b.booking_time) {
      startTime = b.booking_time.trim();
      endTime = safeAddHour(startTime);
    }

    return {
      id: String(b.id),
      title: `${b.court_name} — ${b.customer_name}`,
      start: `${date}T${startTime}`,
      end: `${date}T${endTime}`,
      extendedProps: { paid: !!b.paid, type: b.type || (b.status === 'maintenance' ? 'maintenance' : 'booking') },
    };
  });

  return (
    <div className="schedule-page">
      <div className="schedule-topbar">
        <div>
          <h1 className="schedule-title">Lịch trình</h1>
          <p className="schedule-subtitle">Quản lý đặt sân theo mốc 30 phút, thời lượng tối thiểu 1 tiếng.</p>
        </div>
        <div className="schedule-actions-row">
          <div className="schedule-switcher">
            <button type="button" className="schedule-switcher-btn active">Dòng thời gian</button>
            <button type="button" className="schedule-switcher-btn">Lịch</button>
          </div>
          <div className="schedule-date-controls">
            <button type="button" className="schedule-icon-btn" onClick={() => moveDay(-1)}>‹</button>
            <button type="button" className="schedule-today-btn" onClick={setToday}>{selectedDate === getLocalDateString() ? `Hôm nay, ${formatDateLabel(selectedDate)}` : formatDateLabel(selectedDate)}</button>
            <button type="button" className="schedule-icon-btn" onClick={() => moveDay(1)}>›</button>
          </div>
          <button className="btn btn-primary schedule-new-btn" onClick={() => setShowNewModal(true)}>+ Đặt sân mới</button>
        </div>
      </div>

      <div className="schedule-time-slot-info">
        <div className="time-slot-label">Mốc thời gian đặt sân:</div>
        <div className="time-slot-list">
          {TIME_SLOTS.map((slot) => (
            <div key={`${slot.start}-${slot.end}`} className="time-slot-badge">
              {slot.start}
            </div>
          ))}
        </div>
      </div>

      <div className="schedule-board">
        <div className="schedule-board-left">
          <div className="schedule-panel-title">Danh sách sân ({courts.length})</div>
          <div className="schedule-court-list">
            {courts.map((court) => {
              const courtBookingsCount = (bookingsByCourt.get(Number(court.id)) || []).filter((booking) => booking.status !== "cancelled").length;
              return (
                <button
                  type="button"
                  key={court.id}
                  className="schedule-court-card"
                  onClick={() => openBookingModalForSlot(selectedDate, court, TIME_SLOTS[0])}
                >
                  <div style={{ flex: 1 }}>
                    <div className="schedule-court-name">{court.name}</div>
                    <div className="schedule-court-subtitle">Mã sân {String(court.id).padStart(2, "0")}</div>
                    <div className="schedule-court-price">{Number(court.price || 0).toLocaleString("vi-VN")} VND/h</div>
                    <div style={{ fontSize: 12, marginTop: 4, color: courtBookingsCount > 0 ? "#ef4444" : "#22c55e" }}>
                      📅 {courtBookingsCount} đặt hôm nay
                    </div>
                  </div>
                  <span className={`schedule-court-badge ${court.status === "available" ? "available" : "busy"}`}>{court.status === "available" ? "✓" : "✕"}</span>
                </button>
              );
            })}
          </div>

          {/* Today's Bookings Section */}
          {currentDateBookings.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <div className="schedule-panel-title" style={{ marginBottom: 12 }}>📋 Đặt sân hôm nay ({currentDateBookings.length})</div>
              <div className="todays-bookings-list">
                {currentDateBookings.map((booking) => (
                  <button
                    key={booking.id}
                    className="todays-booking-card"
                    onClick={() => {
                      const startTime = booking.booking_time?.includes("-") ? booking.booking_time.split("-")[0].trim() : booking.booking_time;
                      const endTime = booking.booking_time?.includes("-") ? booking.booking_time.split("-")[1].trim() : safeAddHour(startTime || "09:00");
                      setSelectedEvent({
                        id: booking.id,
                        title: `${booking.court_name} — ${booking.customer_name}`,
                        start: `${selectedDate}T${startTime}`,
                        end: `${selectedDate}T${endTime}`,
                        extendedProps: {
                          paid: !!booking.paid,
                          status: booking.status,
                          customerName: booking.customer_name,
                          courtName: booking.court_name,
                          paymentMethod: booking.payment_method,
                        },
                      });
                    }}
                  >
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>{booking.customer_name}</div>
                      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>📍 {booking.court_name}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#0b63d8", marginBottom: 4 }}>🕐 {booking.booking_time || "N/A"}</div>
                      <div style={{ fontSize: 12, color: "#475569", marginBottom: 6 }}>
                        💳 {formatPaymentMethod(booking.payment_method)}
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <span style={{
                          fontSize: 11,
                          padding: "3px 8px",
                          borderRadius: 4,
                          background: booking.paid ? "#d1fae5" : "#fef3c7",
                          color: booking.paid ? "#166534" : "#92400e",
                          fontWeight: 700
                        }}>
                          {booking.paid ? "✓ Thanh toán" : "⏳ Chờ"}
                        </span>
                        <span style={{
                          fontSize: 11,
                          padding: "3px 8px",
                          borderRadius: 4,
                          background: booking.status === "confirmed"
                            ? "#d1fae5"
                            : booking.status === "cancelled"
                              ? "#e2e8f0"
                              : "#fecaca",
                          color: booking.status === "confirmed"
                            ? "#166534"
                            : booking.status === "cancelled"
                              ? "#334155"
                              : "#991b1b",
                          fontWeight: 700
                        }}>
                          {booking.status === "confirmed" ? "✓ Xác nhận" : booking.status === "cancelled" ? "⛔ Đã hủy" : "⚠ Chờ xác"}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="schedule-board-right">
          <div style={{ overflowX: "auto" }}>
            <div className="schedule-grid-header" style={{ gridTemplateColumns: `160px repeat(${TIME_SLOTS.length}, minmax(88px, 1fr))` }}>
              <div className="schedule-grid-label">Sân / Thời gian</div>
              {TIME_SLOTS.map((slot) => (
                <div key={`${slot.start}-${slot.end}`} className="schedule-grid-hour" title={`${slot.start} - ${slot.end}`}>
                  {slot.label}
                </div>
              ))}
            </div>

            <div className="schedule-grid-body">
              {courts.map((court) => {
                const courtBookings = bookingsByCourt.get(Number(court.id)) || [];
                const activeCourtBookings = courtBookings.filter((booking) => booking.status !== "cancelled");
                const layout = bookingsLayoutByCourt.get(Number(court.id)) || { bookings: [], laneCount: 1 };
                const rowHeight = Math.max(100, 28 + layout.laneCount * 58);

                return (
                  <div key={court.id} className="schedule-grid-row" style={{ gridTemplateColumns: `160px repeat(${TIME_SLOTS.length}, minmax(88px, 1fr))`, minHeight: `${rowHeight}px` }}>
                    <div className="schedule-grid-row-label">
                      <div className="schedule-grid-row-name">{court.name}</div>
                      <div className="schedule-grid-row-subtitle">₫{Number(court.price || 0).toLocaleString("vi-VN")}/giờ</div>
                    </div>

                    <div className="schedule-grid-cells" style={{ gridTemplateColumns: `repeat(${TIME_SLOTS.length}, minmax(88px, 1fr))`, minHeight: `${rowHeight}px` }}>
                      {TIME_SLOTS.map((slot) => {
                        const hasBooking = activeCourtBookings.some((b) => {
                          const bTime = b.booking_time || "";
                          if (bTime.includes("-")) {
                            const [start, end] = bTime.split("-").map((value) => value.trim());
                            const bookingStart = toMinutes(start);
                            const bookingEnd = toMinutes(end);
                            if (bookingStart === null || bookingEnd === null) return false;
                            return !(slot.endMinutes <= bookingStart || slot.startMinutes >= bookingEnd);
                          }
                          return false;
                        });
                        
                        return (
                          <button
                            type="button"
                            key={`${court.id}-${slot.start}-${slot.end}`}
                            className={`schedule-grid-cell ${hasBooking ? "has-booking" : "available-slot"}`}
                            onClick={() => !hasBooking && openBookingModalForSlot(selectedDate, court, slot)}
                            disabled={hasBooking}
                            title={hasBooking ? `Đã có khách đặt (${slot.start}-${slot.end})` : `Đặt sân ${slot.start}-${slot.end}`}
                          />
                        );
                      })}

                      {layout.bookings.map((booking) => renderBookingBlock(booking, booking.laneIndex, layout.laneCount))}
                    </div>
                  </div>
                );
              })}

              {selectedDate === getLocalDateString() && (
                <div className="schedule-now-line" style={{ left: `calc(160px + ${((new Date().getHours() * 60 + new Date().getMinutes() - OPEN_HOUR * 60) / ((CLOSE_HOUR - OPEN_HOUR) * 60)) * 100}%)` }} />
              )}
            </div>
          </div>
        </div>
      </div>
      {selectedEvent && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="booking-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div>
                <h2 style={{ margin: 0, color: "#0f172a" }}>Chi tiết đặt sân</h2>
                <p style={{ margin: "4px 0 0 0", fontSize: 13, color: "#64748b" }}>Mã đặt #{selectedEvent.id}</p>
              </div>
              <button className="booking-modal-close" onClick={handleCloseModal}>✕</button>
            </div>

            <div className="booking-modal-body">
              <div className="booking-info-group">
                <span className="booking-info-label">Sân</span>
                <div className="booking-info-value" style={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>
                  {selectedEventDetails?.courtName}
                </div>
              </div>

              <div className="booking-info-group">
                <span className="booking-info-label">Khách hàng</span>
                <div className="booking-info-value">{selectedEventDetails?.customerName}</div>
              </div>

              <div className="booking-info-group">
                <span className="booking-info-label">Thời gian</span>
                <div className="booking-info-value">
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ background: "#dbeafe", color: "#0c4a6e", padding: "6px 12px", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>
                      🕐 {selectedEvent.start?.split("T")[1]?.slice(0, 5) || "00:00"}
                    </span>
                    <span style={{ color: "#94a3b8" }}>→</span>
                    <span style={{ background: "#fed7aa", color: "#92400e", padding: "6px 12px", borderRadius: 8, fontSize: 14, fontWeight: 700 }}>
                      🕐 {selectedEvent.end?.split("T")[1]?.slice(0, 5) || "00:00"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="booking-info-group">
                <span className="booking-info-label">Trạng thái thanh toán</span>
                <div className="booking-info-value">
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 14px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 700,
                    background: selectedEventDetails?.paid ? "#d1fae5" : "#fef3c7",
                    color: selectedEventDetails?.paid ? "#166534" : "#92400e"
                  }}>
                    {selectedEventDetails?.paid ? "✓ Đã thanh toán" : "⏳ Chờ thanh toán"}
                  </span>
                </div>
              </div>

              <div className="booking-info-group">
                <span className="booking-info-label">Phương thức thanh toán</span>
                <div className="booking-info-value">
                  <span className="payment-method-chip">💳 {formatPaymentMethod(selectedEventDetails?.paymentMethod)}</span>
                </div>
              </div>

              <div className="booking-info-group">
                <span className="booking-info-label">Trạng thái đặt sân</span>
                <div className="booking-info-value">
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 14px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 700,
                    background: selectedEventDetails?.status === "confirmed"
                      ? "#d1fae5"
                      : selectedEventDetails?.status === "cancelled"
                        ? "#e2e8f0"
                        : "#fecaca",
                    color: selectedEventDetails?.status === "confirmed"
                      ? "#166534"
                      : selectedEventDetails?.status === "cancelled"
                        ? "#334155"
                        : "#991b1b"
                  }}>
                    {selectedEventDetails?.status === "confirmed" ? "✓ Đã xác nhận" : selectedEventDetails?.status === "cancelled" ? "⛔ Đã hủy" : "⚠ Chờ xác nhận"}
                  </span>
                </div>
              </div>
            </div>

            <div className="booking-modal-actions">
              {selectedEventDetails?.status !== "confirmed" && selectedEventDetails?.status !== "cancelled" && (
                <button className="btn btn-success" onClick={() => handleConfirmBooking(selectedEvent.id)}>
                  ✓ Xác nhận đặt sân
                </button>
              )}
              {selectedEventDetails?.status !== "cancelled" && (
                <button className="btn btn-danger" onClick={() => handleCancelBooking(selectedEvent.id)}>
                  Hủy đặt
                </button>
              )}
              <button className="btn btn-danger" onClick={() => handleDeleteBooking(selectedEvent.id)}>
                Xóa buổi đặt
              </button>
              <button className="btn" onClick={handleCloseModal}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      {showNewModal && (
        <div className="modal-overlay" onClick={() => setShowNewModal(false)}>
          <div className="booking-create-modal" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div>
                <h2 style={{ margin: 0, color: "#0f172a" }}>Tạo đặt sân mới</h2>
                <p style={{ margin: "4px 0 0 0", fontSize: 13, color: "#64748b" }}>Nhập thông tin khách hàng và thời gian</p>
              </div>
              <button className="booking-modal-close" onClick={() => setShowNewModal(false)}>✕</button>
            </div>

            <div className="booking-modal-body">
              <div className="form-group">
                <label className="form-label">Tên khách hàng</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="VD: Nguyễn Văn A"
                  value={newBooking.customer_name}
                  onChange={(e) => setNewBooking({ ...newBooking, customer_name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Chọn sân</label>
                <select
                  className="form-select"
                  value={newBooking.court_id}
                  onChange={(e) => updateNewBookingCourt(e.target.value)}
                >
                  <option value="">-- Chọn sân --</option>
                  {courts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — ₫{Number(c.price || 0).toLocaleString("vi-VN")}/h
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Ngày đặt</label>
                <input
                  className="form-input"
                  type="date"
                  value={newBooking.booking_date}
                  onChange={(e) => setNewBooking({ ...newBooking, booking_date: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phương thức thanh toán</label>
                <select
                  className="form-select"
                  value={newBooking.payment_method}
                  onChange={(e) => setNewBooking({ ...newBooking, payment_method: e.target.value })}
                >
                  <option value="cash">Tiền mặt</option>
                  <option value="bank_transfer">Chuyển khoản</option>
                  <option value="card">Thẻ ngân hàng</option>
                  <option value="e_wallet">Ví điện tử</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Giờ bắt đầu</label>
                  <input
                    className="form-input"
                    type="time"
                    step="1800"
                    value={newBooking.booking_start_time}
                    onChange={(e) => updateNewBookingTimeRange("booking_start_time", e.target.value)}
                    placeholder="VD: 08:00"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Giờ kết thúc</label>
                  <input
                    className="form-input"
                    type="time"
                    step="1800"
                    value={newBooking.booking_end_time}
                    onChange={(e) => updateNewBookingTimeRange("booking_end_time", e.target.value)}
                  />
                </div>
              </div>

              <div style={{ padding: "12px", background: "#fef3c7", border: "1px solid #fcd34d", borderRadius: 8, color: "#92400e", fontSize: 13, fontWeight: 600 }}>
                ⚠️ Đặt sân theo <strong>mốc 30 phút</strong> (:00 hoặc :30), thời lượng <strong>tối thiểu 1 tiếng</strong>. Ví dụ: 06:00 - 07:00, 06:30 - 08:00.
              </div>

              <div className="booking-price-summary">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderTop: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: 14, color: "#64748b", fontWeight: 600 }}>Tổng tiền</span>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#0b63d8" }}>
                    ₫{Number(getEstimatedBookingTotal()).toLocaleString("vi-VN")}
                  </span>
                </div>
              </div>
            </div>

            <div className="booking-modal-actions">
              <button
                className="btn btn-primary"
                onClick={async () => {
                  if (!newBooking.customer_name.trim() || !newBooking.court_id || !newBooking.booking_date) {
                    alert("Vui lòng nhập đủ thông tin");
                    return;
                  }

                  const startMinutes = toMinutes(newBooking.booking_start_time);
                  const endMinutes = toMinutes(newBooking.booking_end_time);
                  if (startMinutes === null || endMinutes === null) {
                    alert("Vui lòng chọn giờ hợp lệ");
                    return;
                  }

                  if (startMinutes % 30 !== 0 || endMinutes % 30 !== 0) {
                    alert("Giờ bắt đầu/kết thúc phải theo mốc :00 hoặc :30");
                    return;
                  }

                  if (endMinutes - startMinutes < 60) {
                    alert("Thời lượng đặt sân tối thiểu là 1 tiếng");
                    return;
                  }

                  try {
                    await api.post("/bookings", {
                      ...newBooking,
                      court_id: Number(newBooking.court_id),
                      total_price: Number(getEstimatedBookingTotal()),
                      booking_time: newBooking.booking_time || `${newBooking.booking_start_time} - ${newBooking.booking_end_time}`,
                    });
                    setShowNewModal(false);
                    setNewBooking({ customer_name: "", court_id: "", booking_date: "", booking_start_time: "", booking_end_time: "", booking_time: "", total_price: 0, payment_method: "cash" });
                    fetchBookings();
                  } catch (e) {
                    console.error(e);
                    alert("Lỗi tạo đặt sân");
                  }
                }}
              >
                + Tạo đặt sân
              </button>
              <button className="btn" onClick={() => setShowNewModal(false)}>
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourtScheduleCalendar;

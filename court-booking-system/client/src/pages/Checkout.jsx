import { useEffect, useMemo, useState } from "react";

import api from "../services/api";
import toast from "react-hot-toast";
import "../styles/pages.css";

function Checkout() {
  // Sân được chọn từ trang danh sách sân sẽ được lưu trong localStorage
  const court = JSON.parse(localStorage.getItem("selectedCourt"));
  if (!court) return <div className="page"><p>Sân không tìm thấy. Vui lòng chọn sân lại.</p></div>;

  const [customerName, setCustomerName] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingStartTime, setBookingStartTime] = useState("");
  const [bookingEndTime, setBookingEndTime] = useState("");
  const [bookingDurationMinutes, setBookingDurationMinutes] = useState(60);
  const [currentNow, setCurrentNow] = useState(() => new Date());
  const [bookings, setBookings] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [selectedBank, setSelectedBank] = useState("Vietcombank");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const BANK_ACCOUNTS = {
    Vietcombank: { accountName: "MHB Badminton", accountNumber: "1020209999" },
    Techcombank: { accountName: "MHB Badminton", accountNumber: "1903911888" },
    MB: { accountName: "MHB Badminton", accountNumber: "0909888222" },
  };

  const QUICK_TIME_SLOTS = useMemo(() => {
    const slots = [];
    for (let minutes = 6 * 60; minutes <= 21 * 60; minutes += 30) {
      const hour = Math.floor(minutes / 60);
      const minute = minutes % 60;
      slots.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
    }
    return slots;
  }, []);

  const QUICK_DURATION_OPTIONS = [60, 90, 120, 150, 180];

  const getLocalDateString = (date = new Date()) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const getEarliestStartMinutes = () => {
    const currentMinutes = currentNow.getHours() * 60 + currentNow.getMinutes();
    return Math.ceil((currentMinutes + 1) / 30) * 30;
  };

  const formatMinutesToTime = (minutes) => {
    const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
    const mm = String(minutes % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const addMinutesToTime = (time, minutesToAdd) => {
    const start = getTimeInMinutes(time);
    if (start === null) return "";
    const next = start + minutesToAdd;
    const hh = String(Math.floor(next / 60)).padStart(2, "0");
    const mm = String(next % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  const normalizeDateValue = (value) => {
    if (!value) return "";

    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return getLocalDateString(date);
    }

    return String(value).slice(0, 10);
  };

  const parseBookingRange = (bookingTime) => {
    if (!bookingTime) return null;

    if (bookingTime.includes("-")) {
      const [start, end] = bookingTime.split("-").map((item) => item.trim());
      return { startMinutes: getTimeInMinutes(start), endMinutes: getTimeInMinutes(end) };
    }

    const startMinutes = getTimeInMinutes(bookingTime.trim());
    return startMinutes === null ? null : { startMinutes, endMinutes: startMinutes + 60 };
  };

  const rangesOverlap = (startA, endA, startB, endB) => startA < endB && endA > startB;

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get("/bookings");
        setBookings(res.data || []);
      } catch (error) {
        console.log(error);
      }
    };

    fetchBookings();
  }, []);

  useEffect(() => {
    if (!bookingStartTime) {
      setBookingEndTime("");
      return;
    }

    setBookingEndTime(addMinutesToTime(bookingStartTime, bookingDurationMinutes));
  }, [bookingStartTime, bookingDurationMinutes]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentNow(new Date()), 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!bookingDate || bookingDate !== getLocalDateString(currentNow)) return;

    const availableSlots = QUICK_TIME_SLOTS.filter((slot) => getTimeInMinutes(slot) >= getEarliestStartMinutes());
    const firstAvailable = availableSlots[0] || "";

    if (!firstAvailable) {
      setBookingStartTime("");
      setBookingEndTime("");
      return;
    }

    const selectedStartMinutes = getTimeInMinutes(bookingStartTime);
    if (!bookingStartTime || selectedStartMinutes === null || selectedStartMinutes < getEarliestStartMinutes()) {
      setBookingStartTime(firstAvailable);
    }
  }, [bookingDate, currentNow]);

  const priceBase = court.price;
  const fee = 15000;

  const getTimeInMinutes = (time) => {
    if (!time) return null;
    const [hours, minutes] = time.split(":").map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
    return hours * 60 + minutes;
  };

  const startMinutes = getTimeInMinutes(bookingStartTime);
  const endMinutes = getTimeInMinutes(bookingEndTime);
  const durationHours = startMinutes !== null && endMinutes !== null && endMinutes > startMinutes
    ? (endMinutes - startMinutes) / 60
    : bookingDurationMinutes / 60;

  const selectedCourtBookings = bookings.filter((booking) => {
    const sameCourt = String(booking.court_id) === String(court.id);
    const sameDate = normalizeDateValue(booking.booking_date) === bookingDate;
    return sameCourt && sameDate && booking.status !== "cancelled";
  });

  const availableStartSlots = QUICK_TIME_SLOTS.filter((slot) => {
    const slotStart = getTimeInMinutes(slot);
    const slotEnd = slotStart + bookingDurationMinutes;

    if (slotStart === null) return false;
    if (slotEnd > 22 * 60) return false;

    if (bookingDate === getLocalDateString(currentNow) && slotStart < getEarliestStartMinutes()) {
      return false;
    }

    return !selectedCourtBookings.some((booking) => {
      const range = parseBookingRange(booking.booking_time);
      if (!range || range.startMinutes === null || range.endMinutes === null) return false;
      return rangesOverlap(slotStart, slotEnd, range.startMinutes, range.endMinutes);
    });
  });

  useEffect(() => {
    if (!bookingDate) return;

    if (!availableStartSlots.length) {
      setBookingStartTime("");
      setBookingEndTime("");
      return;
    }

    if (!bookingStartTime || !availableStartSlots.includes(bookingStartTime)) {
      setBookingStartTime(availableStartSlots[0]);
    }
  }, [bookingDate, bookingDurationMinutes, bookings, currentNow]);

  const baseRental = priceBase * durationHours;
  const discount = 0.1 * baseRental;
  const total = baseRental + fee - discount;

  // Tạo booking mới ở backend và chuyển sang lịch sử sau khi đặt thành công
  const handleBooking = async () => {
    if (!customerName || !bookingDate || !bookingStartTime || !bookingEndTime) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (endMinutes === null || startMinutes === null || endMinutes <= startMinutes) {
      toast.error("Giờ kết thúc phải lớn hơn giờ bắt đầu");
      return;
    }
    // Validate slot + duration from preset selectors
    const startHour = parseInt(bookingStartTime.split(":")[0]);
    const startMin = parseInt(bookingStartTime.split(":")[1]);
    const endHour = parseInt(bookingEndTime.split(":")[0]);
    const endMin = parseInt(bookingEndTime.split(":")[1]);
    const durationMinutesValue = endMinutes - startMinutes;

    if (![0, 30].includes(startMin) || ![0, 30].includes(endMin)) {
      toast.error("⏰ Giờ bắt đầu/kết thúc phải theo mốc :00 hoặc :30");
      return;
    }

    if (durationMinutesValue < 60) {
      toast.error("⏰ Mỗi lần đặt sân tối thiểu 1 tiếng");
      return;
    }

    if (!availableStartSlots.includes(bookingStartTime)) {
      toast.error("⏰ Mốc giờ này đã quá giờ hoặc đã có khách đặt. Vui lòng chọn mốc khác.");
      return;
    }

    if (bookingDate === getLocalDateString(currentNow)) {
      const earliestStart = getEarliestStartMinutes();
      if (startMinutes < earliestStart) {
        toast.error(`⏰ Hôm nay chỉ đặt từ ${formatMinutesToTime(earliestStart)} trở đi`);
        return;
      }
    }

    if (startHour < 6 || (endHour > 22 || (endHour === 22 && endMin > 0))) {
      toast.error("⏰ Sân chỉ mở từ 06:00 - 22:00. Vui lòng chọn giờ trong khoảng này.");
      return;
    }

        if (paymentMethod === "card") {
          if (!cardName.trim() || cardNumber.replace(/\s/g, "").length < 12 || cardExp.length < 4 || cardCvc.length < 3) {
            toast.error("Vui lòng nhập đủ thông tin thẻ để thanh toán.");
            return;
          }
        }

    try {
      await api.post("/bookings", {
        customer_name: customerName,
        court_id: court.id,
        booking_date: bookingDate,
        booking_start_time: bookingStartTime,
        booking_end_time: bookingEndTime,
        booking_time: `${bookingStartTime} - ${bookingEndTime}`,
        payment_method: paymentMethod,
        total_price: total,
      });

      toast.success("Đặt sân thành công!");
      window.location.href = "/history";
    } catch (error) {
      console.log(error);
          if (error.response?.status === 400) {
            toast.error("❌ " + error.response.data.error);
          } else if (error.response?.status === 409) {
            toast.error("❌ " + error.response.data.error);
          } else {
            toast.error("Không thể đặt sân. Vui lòng thử lại.");
          }
    }
  };

  return (
    <div className="page">
      <h1 style={{ margin: 0, marginBottom: 6 }}>Thanh toán</h1>
      <p style={{ color: "#64748b", margin: 0 }}>Hoàn tất thông tin của bạn để xác nhận đặt sân.</p>

      <div className="checkout-container">
        <div className="checkout-form">
          <h3>Thông tin khách hàng</h3>

          <div className="form-section">
            <label>Tên khách hàng</label>
            <input type="text" placeholder="Nhập tên của bạn" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          </div>

          <div className="form-row">
            <div className="form-section">
              <label>Ngày đặt</label>
              <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} />
            </div>
          </div>

          <div style={{ padding: 12, background: "#fef3c7", border: "1px solid #fcd34d", borderRadius: 8, color: "#92400e", fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
            ⏰ <span style={{ fontWeight: 800 }}>Quy tắc đặt sân:</span> Chọn sẵn theo mốc 30 phút, thời lượng tối thiểu <span style={{ fontWeight: 800 }}>1 tiếng</span>, giờ hoạt động 06:00 - 22:00.
            {bookingDate === getLocalDateString(currentNow) && (
              <div style={{ marginTop: 6 }}>
                Hôm nay chỉ chọn từ <strong>{formatMinutesToTime(getEarliestStartMinutes())}</strong> trở đi.
              </div>
            )}
            <div style={{ marginTop: 6, color: "#b45309" }}>
              Giờ hiện tại: <strong>{currentNow.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</strong>
            </div>
          </div>

          <div className="form-row">
            <div className="form-section">
              <label>Giờ bắt đầu</label>
              <div className="time-slot-chip-grid">
                {availableStartSlots.length > 0 ? (
                  availableStartSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`time-slot-chip ${bookingStartTime === slot ? "active" : ""}`}
                      onClick={() => setBookingStartTime(slot)}
                    >
                      {slot}
                    </button>
                  ))
                ) : (
                  <div className="time-slot-empty-state">
                    Không còn mốc giờ phù hợp cho ngày và thời lượng này.
                  </div>
                )}
              </div>
            </div>
            <div className="form-section">
              <label>Thời lượng</label>
              <select value={bookingDurationMinutes} onChange={(e) => setBookingDurationMinutes(Number(e.target.value))}>
                {QUICK_DURATION_OPTIONS.map((duration) => (
                  <option key={duration} value={duration}>{duration / 60} giờ</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-section">
            <label>Giờ kết thúc tự động</label>
            <input type="text" value={bookingEndTime || "--:--"} readOnly />
          </div>

          <h3 style={{ marginTop: 28 }}>Phương thức thanh toán</h3>

          <div className="payment-method-grid">
            <button
              type="button"
              className={`payment-method-card ${paymentMethod === "cash" ? "active" : ""}`}
              onClick={() => setPaymentMethod("cash")}
            >
              <span className="payment-icon">💵</span>
              <div>
                <strong>Tiền mặt tại quầy</strong>
                <p>Thanh toán khi đến sân</p>
              </div>
            </button>

            <button
              type="button"
              className={`payment-method-card ${paymentMethod === "bank_transfer" ? "active" : ""}`}
              onClick={() => setPaymentMethod("bank_transfer")}
            >
              <span className="payment-icon">🏦</span>
              <div>
                <strong>Chuyển khoản ngân hàng</strong>
                <p>Xác nhận thủ công từ admin</p>
              </div>
            </button>

            <button
              type="button"
              className={`payment-method-card ${paymentMethod === "card" ? "active" : ""}`}
              onClick={() => setPaymentMethod("card")}
            >
              <span className="payment-icon">💳</span>
              <div>
                <strong>Thẻ ngân hàng</strong>
                <p>Nhập thông tin thẻ demo</p>
              </div>
            </button>

            <button
              type="button"
              className={`payment-method-card ${paymentMethod === "e_wallet" ? "active" : ""}`}
              onClick={() => setPaymentMethod("e_wallet")}
            >
              <span className="payment-icon">📱</span>
              <div>
                <strong>Ví điện tử</strong>
                <p>Momo, ZaloPay, VNPay</p>
              </div>
            </button>
          </div>

          {paymentMethod === "bank_transfer" && (
            <div className="payment-detail-panel">
              <div className="form-section">
                <label>Ngân hàng nhận</label>
                <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)}>
                  {Object.keys(BANK_ACCOUNTS).map((bankName) => (
                    <option key={bankName} value={bankName}>{bankName}</option>
                  ))}
                </select>
              </div>

              <div className="bank-account-box">
                <div><strong>Chủ tài khoản:</strong> {BANK_ACCOUNTS[selectedBank].accountName}</div>
                <div><strong>Số tài khoản:</strong> {BANK_ACCOUNTS[selectedBank].accountNumber}</div>
                <div><strong>Nội dung CK:</strong> BOOKING-{court.id}-{customerName || "TENKHACH"}</div>
              </div>
            </div>
          )}

          {paymentMethod === "card" && (
            <div className="payment-detail-panel">
              <div className="form-section">
                <label>Tên chủ thẻ</label>
                <input type="text" placeholder="JOHN DOE" value={cardName} onChange={(e) => setCardName(e.target.value)} />
              </div>

              <div className="form-section">
                <label>Số thẻ</label>
                <input type="text" placeholder="0000 0000 0000 0000" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} maxLength="19" />
              </div>

              <div className="form-row">
                <div className="form-section">
                  <label>Hạn sử dụng</label>
                  <input type="text" placeholder="MM/YY" value={cardExp} onChange={(e) => setCardExp(e.target.value)} maxLength="5" />
                </div>
                <div className="form-section">
                  <label>CVV</label>
                  <input type="text" placeholder="123" value={cardCvc} onChange={(e) => setCardCvc(e.target.value)} maxLength="3" />
                </div>
              </div>
            </div>
          )}

          {paymentMethod === "cash" && (
            <div className="payment-note cash">
              Bạn đã chọn thanh toán tiền mặt. Đơn sẽ ở trạng thái chờ và admin xác nhận khi bạn đến sân.
            </div>
          )}

          {paymentMethod === "e_wallet" && (
            <div className="payment-note wallet">
              Chọn ví điện tử demo. Admin sẽ nhìn thấy phương thức này và xác nhận thanh toán sau khi kiểm tra giao dịch.
            </div>
          )}
        </div>

        <div className="checkout-summary">
          <h3>Tóm tắt đơn</h3>

          <div className="summary-item">
            <span>Sân</span>
            <span>{court.name}</span>
          </div>

          <div className="summary-item">
            <span>Giá cơ bản</span>
            <span>{priceBase.toLocaleString()} VND/giờ</span>
          </div>

          <div className="summary-item">
            <span>Thời lượng</span>
            <span>{durationHours.toFixed(1)} giờ</span>
          </div>

          <div className="summary-item">
            <span>Khung giờ</span>
            <span>{bookingStartTime && bookingEndTime ? `${bookingStartTime} - ${bookingEndTime}` : "Chưa chọn"}</span>
          </div>

          <div className="summary-item">
            <span>Phương thức</span>
            <span>{paymentMethod === "cash" ? "Tiền mặt" : paymentMethod === "bank_transfer" ? `Chuyển khoản (${selectedBank})` : paymentMethod === "card" ? "Thẻ ngân hàng" : "Ví điện tử"}</span>
          </div>

          <div className="summary-item">
            <span>Tiền thuê sân</span>
            <span>{baseRental.toLocaleString()} VND</span>
          </div>

          <div className="summary-item">
            <span>Phí cao điểm</span>
            <span>+{fee.toLocaleString()} VND</span>
          </div>

          <div className="summary-item">
            <span>Giảm giá (10%)</span>
            <span style={{ color: "#10b981" }}>-{discount.toLocaleString()} VND</span>
          </div>

          <div className="summary-total">
            <span>Tổng cộng</span>
            <span>{total.toLocaleString()} VND</span>
          </div>

          <button className="btn-confirm" onClick={handleBooking}>Xác nhận và Thanh toán</button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
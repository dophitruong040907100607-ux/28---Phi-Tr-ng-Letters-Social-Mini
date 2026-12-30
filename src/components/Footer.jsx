import { useRef, useState } from "react";
import MapView from "./MapView";

function Footer({
  showMap,
  onToggleMap,
  selectedLocation,
  onLocationChange,
  attachLocation,
  onAttachLocation,
}) {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();

    if (!rawValue) {
      setNotice("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }

    setNotice(`Đã ghi nhận góp ý: "${rawValue}"`);
    feedbackRef.current.value = "";
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand-group">
          <span className="footer-brand-mark" aria-hidden="true">L</span>
          <div>
            <p className="footer-brand">Letters Social Mini</p>
            <p className="footer-copy">© 2026 · Không gian học tập React</p>
          </div>
        </div>
        <form onSubmit={handleFeedbackSubmit} className="feedback-form">
          <input
            ref={feedbackRef}
            type="text"
            placeholder="Góp ý nhanh cho lớp học..."
            aria-label="Góp ý nhanh"
          />
          <button type="submit">Gửi góp ý</button>
        </form>
      </div>
      {notice && <p className="feedback-notice">{notice}</p>}

      <section className="footer-map-section">
        <div className="footer-map-header">
          <div>
            <h3>Bản đồ cộng đồng</h3>
            <p className="footer-map-coords">
              {selectedLocation
                ? `Đã chọn: ${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`
                : "Nhấn vào bản đồ để chọn vị trí."}
            </p>
          </div>
          <div className="footer-map-actions">
            {selectedLocation && (
              <button
                type="button"
                className="attach-location-btn"
                onClick={onAttachLocation}
              >
                {attachLocation
                  ? "Đã gắn vào bài đăng"
                  : "Sử dụng vị trí này cho bài đăng"}
              </button>
            )}
            <button
              type="button"
              className="footer-map-toggle"
              onClick={onToggleMap}
            >
              {showMap ? "Ẩn bản đồ" : "Hiện bản đồ"}
            </button>
          </div>
        </div>

        {showMap && (
          <div className="footer-map-box">
            <MapView onLocationChange={onLocationChange} />
          </div>
        )}
      </section>
    </footer>
  );
}

export default Footer;

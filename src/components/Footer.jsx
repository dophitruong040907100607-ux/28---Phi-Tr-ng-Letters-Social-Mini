import { useRef, useState } from "react";
import MapView from "./MapView";

const DEVELOPER = {
  name: "Phi Trường",
  role: "Nhà phát triển · Ứng dụng Web",
  githubHandle: "dophitruong040907100607-ux",
  githubUrl: "https://github.com/dophitruong040907100607-ux",
  facebookUrl: "https://www.facebook.com/share/1FGCSqxTKf/?mibextid=wwXIfr",
  instagramUrl: "https://www.instagram.com/ptruo_ng?evlk=MXkxcmVlcTQydDJtZw==",
  tiktokUrl: "https://www.tiktok.com/@phitruong424",
};

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.98 10.98 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.01 10.13 11.92v-8.43H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.49h-2.79v8.43C19.61 23.08 24 18.09 24 12.07Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M19.6 6.7a5.1 5.1 0 0 1-3.2-4.6h-3.7v13.2a2.9 2.9 0 1 1-2.9-2.9c.4 0 .8.1 1.1.2V8.8a6.7 6.7 0 1 0 5.5 6.5V9a8.8 8.8 0 0 0 5.1 1.6V6.9c-.7 0-1.3-.1-1.9-.2Z" />
    </svg>
  );
}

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
        <div className="footer-bottom-grid">
          <div className="developer-card">
            <p className="developer-eyebrow">Nhà phát triển</p>
            <div className="developer-profile">
              <span className="developer-avatar" aria-hidden="true">
                {DEVELOPER.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <h3>{DEVELOPER.name}</h3>
                <p className="developer-role">{DEVELOPER.role}</p>
                <p className="developer-handle">@{DEVELOPER.githubHandle}</p>
              </div>
            </div>

            <div className="developer-links">
              <a
                href={DEVELOPER.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link is-github"
              >
                <GitHubIcon />
                <span>GitHub</span>
              </a>

              {DEVELOPER.facebookUrl ? (
                <a
                  href={DEVELOPER.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link is-facebook"
                >
                  <FacebookIcon />
                  <span>Facebook</span>
                </a>
              ) : (
                <span
                  className="social-link is-facebook is-pending"
                  title="Chưa gắn link Facebook"
                >
                  <FacebookIcon />
                  <span>Facebook (chưa gắn link)</span>
                </span>
              )}

              <a
                href={DEVELOPER.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link is-instagram"
              >
                <InstagramIcon />
                <span>Instagram</span>
              </a>

              {DEVELOPER.tiktokUrl ? (
                <a
                  href={DEVELOPER.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link is-tiktok"
                >
                  <TikTokIcon />
                  <span>TikTok</span>
                </a>
              ) : (
                <span
                  className="social-link is-tiktok is-pending"
                  title="Chưa gắn link TikTok"
                >
                  <TikTokIcon />
                  <span>TikTok (chưa gắn link)</span>
                </span>
              )}
            </div>
          </div>

          <div className="footer-map-column">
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
          </div>
        </div>
      </section>
    </footer>
  );
}

export default Footer;

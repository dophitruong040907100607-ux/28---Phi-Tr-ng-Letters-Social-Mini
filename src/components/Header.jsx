function Header({ darkMode, onToggleDark }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand-mark" aria-hidden="true">L</div>
        <div className="header-copy">
          <p className="header-eyebrow">Không gian học tập React</p>
          <h1>Letters Social Mini</h1>
          <p className="header-subtitle">Chia sẻ suy nghĩ, kết nối và cùng nhau học tốt hơn.</p>
        </div>
        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleDark}
          aria-label={darkMode ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
        >
          <span aria-hidden="true">{darkMode ? "☀" : "☾"}</span>
          <span>{darkMode ? "Sáng" : "Tối"}</span>
        </button>
      </div>
    </header>
  );
}

export default Header;

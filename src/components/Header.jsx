function Header({ darkMode, onToggleDark, searchQuery, onSearchChange }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 48 48" width="40" height="40" fill="none">
            <path
              d="M12 7.5h24A6.5 6.5 0 0 1 42.5 14v17a6.5 6.5 0 0 1-6.5 6.5H25l-9 6v-6h-4A6.5 6.5 0 0 1 5.5 31V14A6.5 6.5 0 0 1 12 7.5Z"
              fill="rgba(255,255,255,.16)"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M18 16h6v14h11v5H18z" fill="currentColor" />
            <path
              d="m35 8 .9 2.3 2.3.9-2.3.9L35 14.5l-.9-2.4-2.3-.9 2.3-.9L35 8Z"
              fill="#ffd166"
            />
          </svg>
        </div>
        <div className="header-copy">
          <p className="header-eyebrow">ATELIER · WEB</p>
          <h1>Letters</h1>
          <p className="header-subtitle">Không gian học tập React</p>
        </div>
        <label className="header-search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
            <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Tìm bài viết, tác giả, #chủ đề..."
            aria-label="Tìm kiếm bài viết"
          />
        </label>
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

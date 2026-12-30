import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { defaultPostImages, initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

const POSTS_STORAGE_KEY = "letters-social-posts-v1";
const THEME_STORAGE_KEY = "letters-social-theme-v1";

function getFallbackImageForPost(postId, index = 0) {
  const numericMatch = String(postId).match(/\d+/);
  const pick = numericMatch ? Math.max(Number(numericMatch[0]) - 1, 0) : index;
  return defaultPostImages[pick % defaultPostImages.length];
}

function isStaleBundledImage(url) {
  return (
    typeof url === "string" &&
    /\/(?:src\/)?assets\/post-\d+(?:-[^/.]+)?\.jpg(?:[?#].*)?$/i.test(url)
  );
}

function attachDefaultImages(posts) {
  const initialImageMap = new Map(
    initialPosts.map((post) => [post.id, post.image])
  );
  return posts.map((post, index) => {
    const isInitialPost = initialImageMap.has(post.id);
    const isApiPost = String(post.id).startsWith("api-");
    const defaultImg = isInitialPost
      ? initialImageMap.get(post.id)
      : isApiPost
        ? getFallbackImageForPost(post.id, index)
        : "";

    if (!defaultImg) {
      return isStaleBundledImage(post.image) ? { ...post, image: "" } : post;
    }

    if (!post.image || isStaleBundledImage(post.image)) {
      return { ...post, image: defaultImg };
    }
    return post;
  });
}

function mergeUniquePosts(current, apiPosts) {
  const existingIds = new Set(current.map((post) => post.id));
  const newApiPosts = apiPosts
    .filter((post) => !existingIds.has(post.id))
    .map((post, index) =>
      post.image
        ? post
        : { ...post, image: getFallbackImageForPost(post.id, index) }
    );
  return [...current, ...newApiPosts];
}

function loadInitialPosts() {
  try {
    const saved = localStorage.getItem(POSTS_STORAGE_KEY);
    if (!saved) return initialPosts;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? attachDefaultImages(parsed) : initialPosts;
  } catch {
    return initialPosts;
  }
}

function loadInitialDarkMode() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark";
  } catch {
    return false;
  }
}

function App() {
  const [posts, setPosts] = useState(loadInitialPosts);
  const [darkMode, setDarkMode] = useState(loadInitialDarkMode);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachLocation, setAttachLocation] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const reloadControllerRef = useRef(null);
  console.log("Render App");

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => mergeUniquePosts(current, apiPosts));
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadPosts();
    return () => {
      controller.abort();
      reloadControllerRef.current?.abort();
    };
  }, []);

  async function handleReloadFromApi() {
    reloadControllerRef.current?.abort();
    const controller = new AbortController();
    reloadControllerRef.current = controller;

    try {
      setReloading(true);
      setError("");
      const apiPosts = await getPosts(controller.signal);
      setPosts((current) => mergeUniquePosts(current, apiPosts));
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      if (!controller.signal.aborted) setReloading(false);
    }
  }

  async function handleAddPost(newPostData) {
    try {
      setSending(true);
      setSendError("");
      await sendPost(newPostData);

      const now = new Date();
      const formattedTime = now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const localPost = {
        id: `local-${Date.now()}`,
        ...newPostData,
        ...(attachLocation && selectedLocation
          ? { location: selectedLocation }
          : {}),
        time: formattedTime,
        likes: 0,
        liked: false,
        comments: [],
      };

      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setAttachLocation(false);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setSearchQuery("");
      return true;
    } catch (err) {
      setSendError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;

        if (post.liked) {
          return {
            ...post,
            likes: Math.max(post.likes - 1, 0),
            liked: false,
          };
        }

        const reactions = { ...(post.reactions || {}) };
        const previousReaction = post.selectedReaction;

        if (previousReaction) {
          reactions[previousReaction] = Math.max(
            (reactions[previousReaction] || 1) - 1,
            0
          );
        }

        return {
          ...post,
          likes: post.likes + 1,
          reactions,
          liked: true,
          selectedReaction: null,
        };
      })
    );
  }

  function handleDelete(id) {
    setPosts((prev) => prev.filter((post) => post.id !== id));
  }

  function handleEditPost(id, updates) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              content: updates.content,
              topic: updates.topic,
              ...(updates.image !== undefined ? { image: updates.image } : {}),
            }
          : post
      )
    );
  }

  function handleReact(id, reaction) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;

        const reactions = { ...(post.reactions || {}) };
        const previousReaction = post.selectedReaction;

        if (previousReaction === reaction) {
          reactions[reaction] = Math.max(
            (reactions[reaction] || 1) - 1,
            0
          );

          return {
            ...post,
            reactions,
            selectedReaction: null,
          };
        }

        if (previousReaction) {
          reactions[previousReaction] = Math.max(
            (reactions[previousReaction] || 1) - 1,
            0
          );
        }

        reactions[reaction] = (reactions[reaction] || 0) + 1;

        return {
          ...post,
          likes: post.liked ? Math.max(post.likes - 1, 0) : post.likes,
          reactions,
          liked: false,
          selectedReaction: reaction,
        };
      })
    );
  }

  function handleAddComment(id, text) {
    const comment = {
      id: `${Date.now()}-${Math.random()}`,
      text,
      time: "Vừa xong",
    };

    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? { ...post, comments: [...(post.comments || []), comment] }
          : post
      )
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = posts
    .filter((post) => {
      const matchTopic =
        selectedTopic === "Tất cả" || post.topic === selectedTopic;
      const matchLiked = !likedOnly || post.liked;
      const matchSearch =
        !normalizedQuery ||
        post.author.toLowerCase().includes(normalizedQuery) ||
        post.content.toLowerCase().includes(normalizedQuery) ||
        (post.topic || "").toLowerCase().includes(normalizedQuery);
      return matchTopic && matchLiked && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === "mostLiked") return b.likes - a.likes;
      if (sortBy === "mostCommented") {
        return (b.comments || []).length - (a.comments || []).length;
      }
      return 0;
    });

  const apiPostCount = posts.filter((post) =>
    String(post.id).startsWith("api-")
  ).length;
  const localPostCount = posts.length - apiPostCount;
  const availableTopics = [...new Set(posts.map((post) => post.topic).filter(Boolean))];
  const featuredPosts = [...posts]
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 3);
  const totalLikes = posts.reduce((total, post) => total + post.likes, 0);
  const totalComments = posts.reduce(
    (total, post) => total + (post.comments || []).length,
    0
  );

  const hasActiveFilter =
    selectedTopic !== "Tất cả" || likedOnly || normalizedQuery !== "";

  function handleClearFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearchQuery("");
  }

  function handleShowFeaturedPosts() {
    handleClearFilters();
    setSortBy("mostLiked");
    setShowFeed(true);
    document.getElementById("dashboard-main")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleShowFeed() {
    setShowFeed(true);
    document.getElementById("dashboard-main")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleOpenComposer() {
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
    try {
      localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Ignore storage quota errors
    }
  }, [posts]);

  useEffect(() => {
    document.body.dataset.theme = darkMode ? "dark" : "light";
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? "dark" : "light");
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  return (
    <>
      <Header
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((prev) => !prev)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <main className="page">
        <aside className="dashboard-sidebar sidebar-left">
          <section className="sidebar-panel">
            <div className="sidebar-panel-heading">
              <h2>Mục lục</h2>
              <span>03</span>
            </div>
            <nav className="sidebar-nav" aria-label="Điều hướng bảng tin">
              <button
                type="button"
                className="sidebar-nav-link is-active"
                onClick={handleShowFeed}
              >
                <span aria-hidden="true">⌂</span>
                Bảng tin
              </button>
              <button
                type="button"
                className="sidebar-nav-link"
                onClick={handleShowFeaturedPosts}
              >
                <span aria-hidden="true">↗</span>
                Bài nổi bật
              </button>
              <button
                type="button"
                className="sidebar-nav-link"
                onClick={handleOpenComposer}
              >
                <span aria-hidden="true">＋</span>
                Tạo bài viết
              </button>
            </nav>
          </section>

          <section className="sidebar-panel class-stats">
            <h2>Nhịp lớp học</h2>
            <div className="stats-grid">
              <div className="stat-tile">
                <strong>{posts.length}</strong>
                <span>Bài viết</span>
              </div>
              <div className="stat-tile">
                <strong>{totalLikes}</strong>
                <span>Lượt thích</span>
              </div>
              <div className="stat-tile">
                <strong>{totalComments}</strong>
                <span>Bình luận</span>
              </div>
              <div className="stat-tile">
                <strong>{availableTopics.length}</strong>
                <span>Chủ đề</span>
              </div>
            </div>
          </section>
        </aside>

        <section className="dashboard-main" id="dashboard-main">
          <section className="feed-hero">
            <div>
              <p className="hero-eyebrow">Không gian học tập React</p>
              <h2>Letters Social Mini</h2>
              <p className="hero-description">
                Nhật ký học tập và chia sẻ ý tưởng cùng cộng đồng.
              </p>
            </div>
            <button
              type="button"
              className="hero-create-button"
              onClick={() => setShowForm((current) => !current)}
            >
              <span aria-hidden="true">✎</span>
              {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
            </button>
          </section>

          {showForm && (
            <div>
              {sending && (
                <p className="api-status is-loading" role="status">
                  Đang gửi bài viết...
                </p>
              )}
              {sendError && (
                <p className="api-status is-error" role="alert">
                  {sendError}
                </p>
              )}
              {attachLocation && selectedLocation && (
                <p className="api-status is-loading attached-location-banner">
                  <span>
                    📍 Đính kèm vị trí: {selectedLocation.lat.toFixed(5)},{" "}
                    {selectedLocation.lng.toFixed(5)}
                  </span>
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => setAttachLocation(false)}
                  >
                    Bỏ vị trí
                  </button>
                </p>
              )}
              <CreatePostForm onAddPost={handleAddPost} sending={sending} />
            </div>
          )}

          <div className="toolbar">
            <button
              type="button"
              className="feed-toggle"
              onClick={() => setShowFeed((prev) => !prev)}
            >
              <span aria-hidden="true">{showFeed ? "⌃" : "⌄"}</span>
              {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
            </button>
            <button
              type="button"
              className="reload-button"
              onClick={handleReloadFromApi}
              disabled={loading || reloading}
            >
              <span aria-hidden="true">↻</span>
              {reloading ? "Đang tải lại..." : "Tải lại từ API"}
            </button>
          </div>

          <div className="filter-bar">
            <div className="filter-controls">
              <label htmlFor="topic-filter">Chủ đề:</label>
              <select
                id="topic-filter"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
              >
                <option value="Tất cả">Tất cả</option>
                {availableTopics.map((topic) => (
                  <option key={topic} value={topic}>{topic}</option>
                ))}
              </select>

              <label htmlFor="sort-filter">Sắp xếp:</label>
              <select
                id="sort-filter"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Mới nhất</option>
                <option value="mostLiked">Nhiều thích nhất</option>
                <option value="mostCommented">Nhiều bình luận</option>
              </select>

              <label className="liked-filter">
                <input
                  type="checkbox"
                  checked={likedOnly}
                  onChange={(e) => setLikedOnly(e.target.checked)}
                />
                Chỉ xem bài đã thích
              </label>

              {hasActiveFilter && (
                <button
                  type="button"
                  className="clear-filter-button"
                  onClick={handleClearFilters}
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
            <div className="post-stats">
              <p className="filter-count">
                Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
              </p>
              {posts.length > 0 && (
                <p className="source-counts">
                  {localPostCount > 0 && <span>Cục bộ: {localPostCount}</span>}
                  {apiPostCount > 0 && <span>Từ API: {apiPostCount}</span>}
                </p>
              )}
            </div>
          </div>

          {loading && (
            <p className="api-status is-loading" role="status">
              Đang tải bài viết từ API...
            </p>
          )}
          {error && (
            <p className="api-status is-error" role="alert">
              {error}. Đang dùng dữ liệu mẫu.
            </p>
          )}

          {showFeed && (
            <NewsFeed
              posts={filteredPosts}
              onLike={handleLike}
              onDelete={handleDelete}
              onEdit={handleEditPost}
              onReact={handleReact}
              onAddComment={handleAddComment}
            />
          )}
        </section>

        <aside className="dashboard-sidebar sidebar-right">
          <section className="sidebar-panel featured-panel">
            <div className="sidebar-panel-heading">
              <h2><span aria-hidden="true">↗</span> Nổi bật</h2>
              <span>TOP 3</span>
            </div>
            {featuredPosts.length > 0 ? (
              <ol className="featured-list">
                {featuredPosts.map((post, index) => (
                  <li key={post.id} className="featured-item">
                    <span className="featured-rank">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="featured-avatar" aria-hidden="true">
                      {post.author.charAt(0).toUpperCase()}
                    </span>
                    <span className="featured-copy">
                      <strong>{post.author}</strong>
                      <small>{post.likes} lượt thích · {post.topic || "Chia sẻ"}</small>
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="sidebar-empty">Bài viết nổi bật sẽ xuất hiện ở đây.</p>
            )}
            <button
              type="button"
              className="featured-more"
              onClick={handleShowFeaturedPosts}
            >
              Khám phá bài viết →
            </button>
          </section>

          <section className="sidebar-panel topics-panel">
            <div className="sidebar-panel-heading">
              <h2><span aria-hidden="true">◇</span> Chủ đề lớp học</h2>
            </div>
            <div className="topic-chips">
              {["Tất cả", ...availableTopics].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`topic-chip ${selectedTopic === topic ? "is-active" : ""}`}
                  aria-pressed={selectedTopic === topic}
                  onClick={() => {
                    setSelectedTopic(topic);
                    setShowFeed(true);
                  }}
                >
                  {topic === "Tất cả" ? topic : `#${topic}`}
                </button>
              ))}
            </div>
          </section>
        </aside>
      </main>
      <Footer
        showMap={showMap}
        onToggleMap={() => setShowMap((v) => !v)}
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        attachLocation={attachLocation}
        onAttachLocation={() => {
          setAttachLocation(true);
          setShowForm(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </>
  );
}

export default App;

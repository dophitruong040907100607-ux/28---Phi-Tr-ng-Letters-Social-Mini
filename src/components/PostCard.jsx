import { useState } from "react";

const reactions = [
  { key: "like", emoji: "👍", label: "Thích" },
  { key: "love", emoji: "❤️", label: "Yêu thích" },
  { key: "wow", emoji: "😮", label: "Ngạc nhiên" },
  { key: "fire", emoji: "🔥", label: "Cực chất" },
];

function PostCard({
  post,
  onLike,
  onDelete,
  onEdit,
  onReact,
  onAddComment,
}) {
  console.log("Render PostCard:", post.id);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editTopic, setEditTopic] = useState(post.topic || "React");
  const [editImage, setEditImage] = useState(post.image || "");
  const [editError, setEditError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [failedImageUrl, setFailedImageUrl] = useState("");
  const isLongPost = post.content.length > 120;
  const isImageBroken = Boolean(post.image && failedImageUrl === post.image);
  const comments = post.comments || [];
  const reactionCounts = post.reactions || {};
  const totalReactions = Object.values(reactionCounts).reduce(
    (total, count) => total + count,
    0
  );
  const totalInteractions = post.likes + totalReactions;

  function handleCommentSubmit(e) {
    e.preventDefault();
    const cleanComment = commentText.trim();
    if (!cleanComment) return;

    onAddComment(post.id, cleanComment);
    setCommentText("");
    setShowComments(true);
  }

  function handleStartEdit() {
    setEditContent(post.content);
    setEditTopic(post.topic || "React");
    setEditImage(post.image || "");
    setEditError("");
    setConfirmDelete(false);
    setIsEditing(true);
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    const cleanContent = editContent.trim();
    if (cleanContent.length < 5) {
      setEditError("Nội dung bài viết cần tối thiểu 5 ký tự.");
      return;
    }
    if (cleanContent.length > 250) {
      setEditError("Nội dung không được vượt quá 250 ký tự.");
      return;
    }
    onEdit(post.id, {
      content: cleanContent,
      topic: editTopic,
      image: editImage.trim(),
    });
    setFailedImageUrl("");
    setIsEditing(false);
    setEditError("");
  }

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="author-info">
          <span className="avatar" aria-hidden="true">
            {post.author.charAt(0).toUpperCase()}
          </span>
          <div>
            <strong>{post.author}</strong>
            <span className="post-time">{post.time}</span>
          </div>
          {post.topic && <span className="topic-badge">{post.topic}</span>}
        </div>
      </div>
      {isEditing ? (
        <form className="edit-post-form" onSubmit={handleSaveEdit}>
          <select
            value={editTopic}
            onChange={(e) => setEditTopic(e.target.value)}
            aria-label="Chủ đề bài viết"
          >
            <option value="React">React</option>
            <option value="JavaScript">JavaScript</option>
            <option value="UI/UX">UI/UX</option>
            <option value="Chia sẻ học tập">Chia sẻ học tập</option>
          </select>
          <textarea
            rows="3"
            value={editContent}
            onChange={(e) => {
              setEditContent(e.target.value);
              if (editError) setEditError("");
            }}
            aria-label="Chỉnh sửa nội dung bài viết"
          />
          <div className="edit-image-row">
            <input
              type="url"
              value={editImage}
              onChange={(e) => setEditImage(e.target.value)}
              placeholder="URL ảnh (để trống nếu muốn gỡ ảnh)..."
              aria-label="Chỉnh sửa URL ảnh"
            />
            {editImage && (
              <button
                type="button"
                className="cancel-button"
                onClick={() => setEditImage("")}
              >
                Gỡ ảnh
              </button>
            )}
          </div>
          {editError && <small className="error-text">{editError}</small>}
          <div className="edit-post-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => setIsEditing(false)}
            >
              Hủy
            </button>
            <button type="submit">Lưu thay đổi</button>
          </div>
        </form>
      ) : (
        <>
          <p>
            {expanded || !isLongPost
              ? post.content
              : post.content.slice(0, 120) + "..."}
          </p>
          {isLongPost && (
            <button
              type="button"
              className="expand-button"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Thu gọn" : "Xem thêm"}
            </button>
          )}
        </>
      )}
      {post.image && !isEditing && (
        <div className="post-image-wrap">
          {isImageBroken ? (
            <div className="broken-image-fallback">
              <p style={{ margin: "0 0 8px" }}>
                Không tải được hình ảnh (link không phải ảnh trực tiếp hoặc bị chặn tải).
              </p>
              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  onEdit(post.id, {
                    content: post.content,
                    topic: post.topic || "React",
                    image: "",
                  });
                  setFailedImageUrl("");
                }}
              >
                Gỡ ảnh lỗi
              </button>
            </div>
          ) : (
            <img
              src={post.image}
              alt={`Ảnh minh họa bài viết của ${post.author}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onClick={() => setShowImageModal(true)}
              onError={() => setFailedImageUrl(post.image)}
            />
          )}
        </div>
      )}
      {post.location && (
        <p className="post-location">
          <span aria-hidden="true">📍</span>
          Có vị trí đính kèm ({post.location.lat.toFixed(5)},{" "}
          {post.location.lng.toFixed(5)})
        </p>
      )}
      <div className="reaction-bar">
        <div className="reaction-picker" aria-label="Chọn cảm xúc">
          {reactions.map((reaction) => (
            <button
              key={reaction.key}
              className={
                post.selectedReaction === reaction.key ? "is-selected" : ""
              }
              onClick={() => onReact(post.id, reaction.key)}
              title={reaction.label}
              aria-label={reaction.label}
            >
              <span aria-hidden="true">{reaction.emoji}</span>
              {reactionCounts[reaction.key] > 0 && (
                <small>{reactionCounts[reaction.key]}</small>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="post-actions">
        <span className="like-count">{totalInteractions} cảm xúc</span>
        <div className="post-action-buttons">
          <button
            type="button"
            className={`like-button ${post.liked ? "is-liked" : ""}`}
            onClick={() => onLike(post.id)}
          >
            {post.liked ? "♥ Đã thích" : "♡ Thích"} ({post.likes})
          </button>
          <button
            type="button"
            className="edit-button"
            onClick={handleStartEdit}
          >
            <span aria-hidden="true">✎</span> Sửa
          </button>
          {confirmDelete ? (
            <span className="confirm-delete-group">
              <button
                type="button"
                className="delete-button"
                onClick={() => onDelete(post.id)}
              >
                Xác nhận
              </button>
              <button
                type="button"
                className="cancel-button"
                onClick={() => setConfirmDelete(false)}
              >
                Hủy
              </button>
            </span>
          ) : (
            <button
              type="button"
              className="delete-button"
              onClick={() => setConfirmDelete(true)}
            >
              <span aria-hidden="true">×</span> Xóa
            </button>
          )}
        </div>
      </div>
      <div className="comment-section">
        <button
          className="comment-toggle"
          onClick={() => setShowComments((prev) => !prev)}
        >
          <span aria-hidden="true">◌</span>
          {showComments ? "Ẩn bình luận" : "Bình luận"} ({comments.length})
        </button>

        {showComments && (
          <div className="comment-panel">
            {comments.length > 0 ? (
              <div className="comment-list">
                {comments.map((comment) => (
                  <div className="comment-item" key={comment.id}>
                    <span className="comment-avatar" aria-hidden="true">B</span>
                    <div>
                      <strong>Bạn</strong>
                      <span>{comment.time}</span>
                      <p>{comment.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-comments">Hãy là người bình luận đầu tiên!</p>
            )}

            <form className="comment-form" onSubmit={handleCommentSubmit}>
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Viết bình luận..."
                aria-label="Nội dung bình luận"
              />
              <button type="submit">Gửi</button>
            </form>
          </div>
        )}
      </div>

      {showImageModal && post.image && (
        <div
          className="image-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Ảnh bài viết của ${post.author}`}
          onClick={() => setShowImageModal(false)}
        >
          <button
            type="button"
            className="image-lightbox-close"
            onClick={() => setShowImageModal(false)}
            aria-label="Đóng ảnh"
          >
            ×
          </button>
          <img
            src={post.image}
            alt={`Ảnh bài viết của ${post.author}`}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </article>
  );
}

export default PostCard;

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
  onReact,
  onAddComment,
  onToggleBookmark,
}) {
  console.log("Render PostCard:", post.id);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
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
        <button
          className={`bookmark-button ${post.bookmarked ? "is-bookmarked" : ""}`}
          onClick={() => onToggleBookmark(post.id)}
          aria-label={post.bookmarked ? "Bỏ đánh dấu" : "Đánh dấu bài viết"}
          title={post.bookmarked ? "Bỏ đánh dấu" : "Đánh dấu bài viết"}
        >
          {post.bookmarked ? "★" : "☆"}
        </button>
      </div>
      <p>{post.content}</p>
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
            className={`like-button ${post.selectedLike ? "is-liked" : ""}`}
            onClick={() => onLike(post.id)}
          >
            <span aria-hidden="true">{post.selectedLike ? "♥" : "♡"}</span>
            Thích
          </button>
          <button
            className="delete-button"
            onClick={() => onDelete(post.id)}
          >
            <span aria-hidden="true">×</span> Xóa
          </button>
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
    </article>
  );
}

export default PostCard;

import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  onLike,
  onDelete,
  onEdit,
  onReact,
  onAddComment,
}) {
  console.log("Render NewsFeed");

  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  if (posts.length === 0) {
    return (
      <section className="feed">
        <h2>Bảng tin (0 bài viết)</h2>
        <p className="empty-feed">Chưa có bài viết nào. Hãy đăng bài đầu tiên!</p>
      </section>
    );
  }

  return (
    <section className="feed">
      <h2>Bảng tin ({posts.length} bài viết)</h2>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onDelete={onDelete}
          onEdit={onEdit}
          onReact={onReact}
          onAddComment={onAddComment}
        />
      ))}
    </section>
  );
}

export default NewsFeed;

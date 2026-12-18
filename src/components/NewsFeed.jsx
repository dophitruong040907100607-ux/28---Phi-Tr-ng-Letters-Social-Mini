import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  onLike,
  onDelete,
  onReact,
  onAddComment,
  onToggleBookmark,
}) {
  console.log("Render NewsFeed");

  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <section className="feed">
      <h2>Bảng tin ({posts.length} bài viết)</h2>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onDelete={onDelete}
          onReact={onReact}
          onAddComment={onAddComment}
          onToggleBookmark={onToggleBookmark}
        />
      ))}
    </section>
  );
}

export default NewsFeed;

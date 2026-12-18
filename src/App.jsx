import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  console.log("Render App");

  function handleAddPost(newPostData) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newPost = {
      id: Date.now(),
      author: newPostData.author,
      topic: newPostData.topic,
      time: formattedTime,
      content: newPostData.content,
      likes: 0,
    };

    setPosts((prev) => [newPost, ...prev]);
  }

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;

        if (post.selectedLike) {
          return {
            ...post,
            likes: Math.max(post.likes - 1, 0),
            selectedLike: false,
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
          selectedLike: true,
          selectedReaction: null,
        };
      })
    );
  }

  function handleDelete(id) {
    setPosts((prev) => prev.filter((post) => post.id !== id));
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
          likes: post.selectedLike ? post.likes - 1 : post.likes,
          reactions,
          selectedLike: false,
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

  function handleToggleBookmark(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, bookmarked: !post.bookmarked } : post
      )
    );
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />
      <main className="page">
        <CreatePostForm onAddPost={handleAddPost} />

        <button
          className="feed-toggle"
          onClick={() => setShowFeed((prev) => !prev)}
        >
          <span aria-hidden="true">{showFeed ? "⌃" : "⌄"}</span>
          {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>
        {showFeed && (
          <NewsFeed
            posts={posts}
            onLike={handleLike}
            onDelete={handleDelete}
            onReact={handleReact}
            onAddComment={handleAddComment}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;

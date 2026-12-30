import { useRef, useState } from "react";

const MAX_CONTENT_LENGTH = 250;
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function CreatePostForm({ onAddPost, sending = false }) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("React");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageError, setImageError] = useState("");
  const [previewBroken, setPreviewBroken] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  function validateForm(cleanAuthor, cleanContent) {
    const nextErrors = {};

    if (!cleanAuthor) {
      nextErrors.author = "Vui lòng nhập tên tác giả.";
    } else if (cleanAuthor.length < 2) {
      nextErrors.author = "Tên tác giả phải có ít nhất 2 ký tự.";
    }

    if (!cleanContent) {
      nextErrors.content = "Nội dung bài viết không được để trống.";
    } else if (cleanContent.length < 5) {
      nextErrors.content = "Nội dung bài viết cần tối thiểu 5 ký tự.";
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
    }

    return nextErrors;
  }

  function handleImageFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Vui lòng chọn đúng định dạng tệp ảnh.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError("Ảnh quá lớn (tối đa 2MB). Hãy chọn ảnh nhẹ hơn hoặc dán URL.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImage(String(reader.result));
      setPreviewBroken(false);
      setImageUrlInput("");
      setImageError("");
    };
    reader.onerror = () => {
      setImageError("Không thể đọc tệp ảnh này.");
    };
    reader.readAsDataURL(file);
  }

  function handleApplyImageUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setImageError("URL ảnh phải bắt đầu bằng http:// hoặc https://");
      return;
    }
    setImage(trimmed);
    setPreviewBroken(false);
    setImageError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleRemoveImage() {
    setImage("");
    setPreviewBroken(false);
    setImageUrlInput("");
    setImageError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const cleanAuthor = sanitizeText(author);
    const cleanContent = sanitizeText(content);
    const validationErrors = validateForm(cleanAuthor, cleanContent);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (image && previewBroken) {
      setImageError("Ảnh hiện tại không tải được. Hãy gỡ ảnh hoặc chọn ảnh/URL khác.");
      return;
    }

    let finalImage = image;
    if (!finalImage && imageUrlInput.trim()) {
      const trimmed = imageUrlInput.trim();
      if (!/^https?:\/\//i.test(trimmed)) {
        setImageError("URL ảnh phải bắt đầu bằng http:// hoặc https://");
        return;
      }
      finalImage = trimmed;
    }

    const success = await onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
      ...(finalImage ? { image: finalImage } : {}),
    });

    if (success === false) return;

    setAuthor("");
    setTopic("React");
    setContent("");
    handleRemoveImage();
    setErrors({});
  }

  return (
    <section className="post-form-card">
      <div className="form-heading">
        <div>
          <span className="section-eyebrow">Chia sẻ ngay</span>
          <h2>Tạo bài viết mới</h2>
          <p>Bạn đang học được điều gì thú vị?</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-group">
          <label htmlFor="author">Tên tác giả</label>
          <input
            id="author"
            type="text"
            placeholder="Nhập họ tên của bạn..."
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              if (errors.author) {
                setErrors((prev) => ({ ...prev, author: "" }));
              }
            }}
          />
          {errors.author && <small className="error-text">{errors.author}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="topic">Chủ đề</label>
          <select
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            <option value="React">React</option>
            <option value="JavaScript">JavaScript</option>
            <option value="UI/UX">UI/UX</option>
            <option value="Chia sẻ học tập">Chia sẻ học tập</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="content">
            Nội dung bài viết ({content.length}/{MAX_CONTENT_LENGTH})
          </label>
          <textarea
            id="content"
            rows="3"
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content) {
                setErrors((prev) => ({ ...prev, content: "" }));
              }
            }}
          />
          {errors.content && (
            <small className="error-text">{errors.content}</small>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="post-image-url">Hình ảnh đính kèm (tùy chọn)</label>
          <div className="image-picker-row">
            <input
              ref={fileInputRef}
              id="post-image-file"
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageFileChange}
            />
            <button
              type="button"
              className="upload-image-button"
              onClick={() => fileInputRef.current?.click()}
            >
              <span aria-hidden="true">🖼</span>
              Chọn ảnh từ máy
            </button>
            <input
              id="post-image-url"
              type="url"
              placeholder="Hoặc dán URL ảnh (https://...)"
              value={imageUrlInput}
              onChange={(e) => {
                setImageUrlInput(e.target.value);
                if (imageError) setImageError("");
              }}
            />
            <button
              type="button"
              className="cancel-button"
              onClick={handleApplyImageUrl}
              disabled={!imageUrlInput.trim()}
            >
              Chèn
            </button>
          </div>
          {imageError && <small className="error-text">{imageError}</small>}
          {image && (
            <div className="form-image-preview">
              {previewBroken ? (
                <div className="broken-image-fallback">
                  Không tải được ảnh từ URL này. Hãy kiểm tra lại link trực tiếp (.jpg, .png, .webp) hoặc chọn ảnh từ máy.
                </div>
              ) : (
                <img
                  src={image}
                  alt="Xem trước ảnh bài viết"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    setPreviewBroken(true);
                    setImageError(
                      "Link này không phải ảnh trực tiếp hoặc bị chặn tải."
                    );
                  }}
                />
              )}
              <button
                type="button"
                className="remove-image-button"
                onClick={handleRemoveImage}
                aria-label="Gỡ ảnh"
              >
                ×
              </button>
            </div>
          )}
        </div>

        <button type="submit" className="primary-button" disabled={sending}>
          <span aria-hidden="true">{sending ? "…" : "＋"}</span>
          {sending ? "Đang gửi..." : "Đăng bài"}
        </button>
      </form>
    </section>
  );
}

export default CreatePostForm;

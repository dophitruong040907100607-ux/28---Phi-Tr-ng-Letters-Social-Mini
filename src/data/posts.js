import post1Image from "../assets/post-1.jpg";
import post2Image from "../assets/post-2.jpg";
import post3Image from "../assets/post-3.jpg";
import post4Image from "../assets/post-4.jpg";
import post5Image from "../assets/post-5.jpg";

export const defaultPostImages = [
  post1Image,
  post2Image,
  post3Image,
  post4Image,
  post5Image,
];

export const initialPosts = [
  { id: 1, author: "Nguyễn Minh Anh", topic: "React", time: "08:30", content: "Hôm nay bắt đầu học React!", image: post1Image, likes: 4, liked: false },
  { id: 2, author: "Trần Quốc Bảo", topic: "React", time: "09:15", content: "Mình vừa tạo Component đầu tiên.", image: post2Image, likes: 7, liked: false },
  { id: 3, author: "Lê Hoài Nam", topic: "React", time: "10:00", content: "Props giúp tái sử dụng giao diện.", image: post3Image, likes: 2, liked: false },
  { id: 4, author: "Phạm Thu Hà", topic: "JavaScript", time: "11:20", content: "State thay đổi, giao diện cập nhật.", image: post4Image, likes: 9, liked: false },
  { id: 5, author: "Võ Gia Huy", topic: "Chia sẻ học tập", time: "13:45", content: "Cùng xây dựng Letters Social Mini!", image: post5Image, likes: 3, liked: false }
];

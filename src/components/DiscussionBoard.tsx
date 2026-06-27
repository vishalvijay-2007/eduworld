import React, { useState, useEffect } from "react";
import { MessageSquare, Send, User, Trash2, Heart, ShieldAlert, BadgeCheck } from "lucide-react";
import { ForumPost } from "../types";

export default function DiscussionBoard() {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [inputQuestion, setInputQuestion] = useState<string>("");
  const [likes, setLikes] = useState<{ [postId: string]: number }>({});
  const [hasLiked, setHasLiked] = useState<{ [postId: string]: boolean }>({});

  // Populate initially or load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("eduworld_forum_posts");
    if (saved) {
      setPosts(JSON.parse(saved));
    } else {
      const defaultPosts: ForumPost[] = [
        {
          id: "post-1",
          author: "Mentor J. Harrison",
          role: "Academic Instructor",
          content: "Welcome, class! Post any questions regarding modern structures, Flexbox/Grid parameters, JS lexical scope, or Python tuple conversions down below. Happy study!",
          timestamp: "Today at 09:12 AM"
        },
        {
          id: "post-2",
          author: "Sarah Jenkins",
          role: "Student of Web Dev",
          content: "Can someone clarify how 'const' variables handle internal object properties mutation? Is it safe to assign variables inside arrays defined as constants?",
          timestamp: "Today at 10:45 AM"
        }
      ];
      setPosts(defaultPosts);
      localStorage.setItem("eduworld_forum_posts", JSON.stringify(defaultPosts));
    }
  }, []);

  const handlePost = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputQuestion.trim()) return;

    const newPost: ForumPost = {
      id: `post-${Date.now()}`,
      author: "John Doe",
      role: "Student",
      content: inputQuestion,
      timestamp: "Just now"
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    setInputQuestion("");
    localStorage.setItem("eduworld_forum_posts", JSON.stringify(updated));
  };

  const handleToggleLike = (id: string) => {
    const liked = hasLiked[id];
    setHasLiked({ ...hasLiked, [id]: !liked });
    setLikes({
      ...likes,
      [id]: (likes[id] || 0) + (liked ? -1 : 1)
    });
  };

  const handleDeletePost = (id: string) => {
    const updated = posts.filter(p => p.id !== id);
    setPosts(updated);
    localStorage.setItem("eduworld_forum_posts", JSON.stringify(updated));
  };

  return (
    <div className="bg-[#111827] rounded-3xl border border-slate-805 p-6 md:p-8 shadow-md space-y-6">
      
      {/* Intro info bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1 text-left">
          <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <MessageSquare className="text-violet-400" size={20} />
            <span>Student Discussion Board</span>
          </h3>
          <p className="text-xs text-slate-400">Ask questions, share code fragments, or discuss exercises with classmates & mentors.</p>
        </div>
        <div className="text-xs font-semibold bg-violet-955 text-violet-300 px-3.5 py-1.5 rounded-xl border border-violet-500/10 fit-content">
          2 Peers Online
        </div>
      </div>

      {/* Write Question Box */}
      <form onSubmit={handlePost} className="space-y-3.5 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        <label className="text-xs font-bold text-slate-300 block text-left">Post a New Question</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            placeholder="Write your study question..."
            className="flex-1 bg-[#111827] hover:bg-slate-850/50 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-violet-500 shadow-sm"
          />
          <button
            type="submit"
            disabled={!inputQuestion.trim()}
            className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold px-6 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-violet-600/10 cursor-pointer shrink-0 disabled:cursor-not-allowed"
          >
            <Send size={12} />
            <span>Post</span>
          </button>
        </div>
      </form>

      {/* Posts list */}
      <div className="space-y-4">
        {posts.map((post) => {
          const isMentor = post.author.includes("Mentor");
          const liked = hasLiked[post.id];
          return (
            <div key={post.id} className={`p-5 rounded-2xl border transition-all duration-150 shadow-xs ${
              isMentor ? "bg-violet-950/20 border-violet-900/45" : "bg-slate-900 border-slate-800/80"
            }`}>
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-start gap-3">
                  {/* Avatar wrapper */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isMentor ? "bg-violet-900 text-violet-300" : "bg-slate-800 text-slate-300"
                  }`}>
                    <User size={14} />
                  </div>

                  <div className="text-left">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-200 font-display">{post.author}</span>
                      {isMentor && (
                        <span className="bg-violet-950 text-violet-300 text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-0.5 border border-violet-500/20">
                          <BadgeCheck size={10} className="fill-violet-400 text-[#111827]" />
                          <span>Mentor Staff</span>
                        </span>
                      )}
                      {!isMentor && (
                        <span className="bg-slate-800 text-slate-400 text-[9px] px-1.5 py-0.5 rounded-full font-semibold">
                          {post.role}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500">{post.timestamp}</span>
                  </div>
                </div>

                {/* Delete button if matching John Doe */}
                {!isMentor && (
                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="p-1 hover:bg-rose-950/40 rounded-lg text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Remove post"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>

              {/* Thread content body */}
              <p className="text-xs text-slate-300 leading-relaxed mt-3.5 select-text text-left">
                {post.content}
              </p>

              {/* Likes & replies interaction links */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-800/50 mt-4 text-[11px] text-slate-500">
                <button
                  onClick={() => handleToggleLike(post.id)}
                  className={`flex items-center gap-1 transition-colors ${
                    liked ? "text-rose-400 font-medium" : "hover:text-rose-450"
                  }`}
                >
                  <Heart size={12} fill={liked ? "currentColor" : "none"} />
                  <span>{liked ? "Liked!" : "Helpful?"}</span>
                  <span>({(likes[post.id] || 0) + (post.id === "post-1" ? 3 : post.id === "post-2" ? 1 : 0)})</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

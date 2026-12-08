import React, { useState } from "react";

function LikeButton() {
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLike = async () => {
    const previousState = liked;
    const nextState = !previousState;

    // Optimistically update the UI immediately.
    setLiked(nextState);
    setLoading(true);

    try {
      const response = await fetch("/api/like", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ liked: nextState }),
      });

      if (!response.ok) {
        throw new Error("API request failed");
      }
    } catch (error) {
      // Roll back if the API call fails.
      setLiked(previousState);
      alert("Something went wrong. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button type="button" onClick={handleLike} disabled={loading}>
      {liked ? "❤️ Liked" : "🤍 Like"}
    </button>
  );
}

export default LikeButton;

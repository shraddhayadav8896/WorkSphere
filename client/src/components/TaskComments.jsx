
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Send,
  Pencil,
  Trash2,
  AtSign,
  MessageSquare,
  Save,
} from "lucide-react";

import {
  fetchComments,
  createCommentAPI,
  updateCommentAPI,
  deleteCommentAPI,
} from "../features/comments/commentSlice";

import { fetchMembers } from "../features/team/teamSlice";
import "./TaskComments.css";

function TaskComments({ task, workspaceId, onClose }) {
  const dispatch = useDispatch();

  const comments = useSelector((state) => state.comments);
  const members = useSelector((state) => state.team);
  const currentUser = useSelector((state) => state.auth?.user);

  const currentUserId = currentUser?._id || currentUser?.id;

  const [commentText, setCommentText] = useState("");
  const [selectedMentions, setSelectedMentions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (task?.id) {
      dispatch(fetchComments(task.id));
    }

    if (workspaceId) {
      dispatch(fetchMembers(workspaceId));
    }
  }, [dispatch, task?.id, workspaceId]);

  const toggleMention = (userId) => {
    setSelectedMentions((previous) =>
      previous.includes(userId)
        ? previous.filter((id) => id !== userId)
        : [...previous, userId]
    );
  };

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) {
      setError("Please enter a comment.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await dispatch(
        createCommentAPI({
          taskId: task.id,
          text: commentText.trim(),
          mentions: selectedMentions,
        })
      ).unwrap();

      setCommentText("");
      setSelectedMentions([]);

      await dispatch(fetchComments(task.id)).unwrap();
    } catch (err) {
      setError(typeof err === "string" ? err : "Unable to add comment.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editText.trim()) {
      setError("Comment cannot be empty.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await dispatch(
        updateCommentAPI({
          commentId,
          text: editText.trim(),
        })
      ).unwrap();

      setEditingId(null);
      setEditText("");

      await dispatch(fetchComments(task.id)).unwrap();
    } catch (err) {
      setError(typeof err === "string" ? err : "Unable to update comment.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      await dispatch(deleteCommentAPI(commentId)).unwrap();
    } catch (err) {
      setError(typeof err === "string" ? err : "Unable to delete comment.");
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (comment) => {
    setEditingId(comment.id);
    setEditText(comment.text);
    setError("");
  };

  const getMemberId = (member) =>
    member.userId || member.user?._id || member.id;

  const getCommentAuthorId = (comment) =>
    comment.userId || comment.user?._id || comment.user;

  const canEditComment = (comment) => {
    // Backend author-only permission remains the final security check.
    return !currentUserId || getCommentAuthorId(comment) === currentUserId;
  };

  return (
    <div className="task-comments-overlay" onClick={onClose}>
      <div
        className="task-comments-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="task-comments-header">
          <div>
            <div className="task-comments-heading">
              <MessageSquare size={19} />
              <h2>Task Discussion</h2>
            </div>
            <p>{task.title}</p>
          </div>

          <button
            type="button"
            className="task-comments-close"
            onClick={onClose}
            aria-label="Close comments"
          >
            <X size={20} />
          </button>
        </div>

        {error && <div className="task-comments-error">{error}</div>}

        <div className="task-comments-list">
          {comments.length === 0 ? (
            <div className="task-comments-empty">
              <MessageSquare size={32} />
              <h3>No comments yet</h3>
              <p>Start a discussion about this task.</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div className="task-comment-card" key={comment.id}>
                <div className="task-comment-top">
                  <div className="task-comment-avatar">
                    {comment.authorName?.charAt(0)?.toUpperCase() || "U"}
                  </div>

                  <div className="task-comment-author">
                    <strong>{comment.authorName}</strong>
                    <span>
                      {comment.createdAt
                        ? new Date(comment.createdAt).toLocaleString()
                        : ""}
                    </span>
                  </div>

                  <div className="task-comment-actions">
                    {canEditComment(comment) && (
                      <button
                        type="button"
                        title="Edit comment"
                        onClick={() => startEditing(comment)}
                      >
                        <Pencil size={15} />
                      </button>
                    )}

                    <button
                      type="button"
                      title="Delete comment"
                      onClick={() => handleDeleteComment(comment.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {editingId === comment.id ? (
                  <div className="task-comment-edit">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={3}
                    />

                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditText("");
                        }}
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleEditComment(comment.id)}
                      >
                        <Save size={14} />
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="task-comment-text">{comment.text}</p>
                )}

                {comment.mentions?.length > 0 && (
                  <div className="task-comment-mentions">
                    <AtSign size={13} />
                    {comment.mentions
                      .map((person) =>
                        typeof person === "object"
                          ? person.name
                          : null
                      )
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form
          className="task-comment-form"
          onSubmit={handleAddComment}
        >
          <label htmlFor="task-comment-input">Write a comment</label>

          <textarea
            id="task-comment-input"
            rows={3}
            placeholder="Share an update with your team..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />

          <div className="task-comment-mention-section">
            <div className="task-comment-mention-title">
              <AtSign size={15} />
              <strong>Mention team members</strong>
            </div>

            <div className="task-comment-member-list">
              {members
                .filter((member) => getMemberId(member))
                .map((member) => {
                  const memberId = getMemberId(member);

                  return (
                    <label
                      className="task-comment-member"
                      key={memberId}
                    >
                      <input
                        type="checkbox"
                        checked={selectedMentions.includes(memberId)}
                        onChange={() => toggleMention(memberId)}
                      />
                      <span>{member.name || member.email}</span>
                    </label>
                  );
                })}

              {members.length === 0 && (
                <span className="task-comment-no-members">
                  No workspace members found.
                </span>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="task-comment-send"
            disabled={loading || !commentText.trim()}
          >
            <Send size={16} />
            {loading ? "Sending..." : "Post Comment"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default TaskComments;

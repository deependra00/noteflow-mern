import { useState } from "react";

export default function NoteCard({ note, onEdit, onDelete, onTogglePin }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`note-card cat-${note.category.toLowerCase()} ${note.isPinned ? "pinned" : ""}`}>
      <div>
        <div className="note-header">
          <h3>{note.title}</h3>
          <span className={`badge badge-${note.category.toLowerCase()}`}>{note.category}</span>
        </div>
        <p className="note-content">{note.content}</p>
      </div>

      <div className="note-footer">
        <small className="note-date">
          {note.isPinned ? "📌 Pinned • " : ""}
          {new Date(note.updatedAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </small>
        <div className="note-actions">
          <button className="btn btn-pin" onClick={() => onTogglePin(note)}>
            {note.isPinned ? "Unpin" : "Pin"}
          </button>
          <button className="btn btn-secondary" onClick={() => onEdit(note)}>
            Edit
          </button>
          <button className="btn btn-secondary" onClick={handleCopy}>
            {copied ? "Copied!" : "Copy"}
          </button>
          <button className="btn btn-danger" onClick={() => onDelete(note._id)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

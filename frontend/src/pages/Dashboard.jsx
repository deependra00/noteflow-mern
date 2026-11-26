import { useEffect, useState } from "react";
import API from "../api/axios";
import NoteCard from "../components/NoteCard";

const CATEGORIES = ["General", "Study", "Work", "Personal", "Ideas"];

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("General");
  const [isPinned, setIsPinned] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [loading, setLoading] = useState(false);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.q = search.trim();
      if (filterCategory !== "All") params.category = filterCategory;

      const { data } = await API.get("/notes", { params });
      setNotes(data);
    } catch (err) {
      console.error("Error fetching notes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [search, filterCategory]);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setCategory("General");
    setIsPinned(false);
    setEditingId(null);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    try {
      if (editingId) {
        await API.put(`/notes/${editingId}`, { title, content, category, isPinned });
      } else {
        await API.post("/notes", { title, content, category, isPinned });
      }
      resetForm();
      fetchNotes();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save note");
    }
  };

  const handleEdit = (note) => {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setIsPinned(note.isPinned);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this note?")) return;
    try {
      await API.delete(`/notes/${id}`);
      fetchNotes();
    } catch (err) {
      alert("Failed to delete note");
    }
  };

  const handleTogglePin = async (note) => {
    try {
      await API.put(`/notes/${note._id}`, { isPinned: !note.isPinned });
      fetchNotes();
    } catch (err) {
      alert("Failed to update pin status");
    }
  };

  const pinnedCount = notes.filter((n) => n.isPinned).length;

  return (
    <div className="container">
      <div className="hero-banner">
        <div>
          <h1>Your Personal Note Space</h1>
          <p>Capture ideas, exam notes, and daily tasks in one organized place.</p>
        </div>
        <div className="stats-row">
          <div className="stat-chip">
            <strong>{notes.length}</strong>
            <span>Total Notes</span>
          </div>
          <div className="stat-chip">
            <strong>{pinnedCount}</strong>
            <span>Pinned</span>
          </div>
        </div>
      </div>

      <form className="note-form" onSubmit={handleSaveNote}>
        <div className="form-header">
          <h3>{editingId ? "Edit Note" : "Create a New Note"}</h3>
          <span className="char-count">{content.length} chars</span>
        </div>

        <div className="form-row">
          <input
            className="input-title"
            type="text"
            placeholder="Give your note a clear title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <select
            className="input-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <textarea
            rows="3"
            placeholder="Write your thoughts, code snippets, or study points here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>

        <div className="form-actions-bar">
          <label className="pin-toggle">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
            />
            <span>Pin to top</span>
          </label>

          <div style={{ display: "flex", gap: "10px" }}>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              {editingId ? "Update Note" : "+ Save Note"}
            </button>
          </div>
        </div>
      </form>

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search notes by title or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-pills">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill ${filterCategory === cat ? "active" : ""}`}
              onClick={() => setFilterCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading your notes...</div>
      ) : notes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>No notes yet</h3>
          <p>Create your first note using the form above to get started.</p>
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <NoteCard
              key={note._id}
              note={note}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onTogglePin={handleTogglePin}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const Note = require("../models/Note");

const getNotes = async (req, res) => {
  try {
    const { q, category } = req.query;
    const filter = { user: req.user._id };
    if (category && category !== "All") filter.category = category;
    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), "i");
      filter.$or = [{ title: regex }, { content: regex }];
    }
    const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch notes", error: error.message });
  }
};

const createNote = async (req, res) => {
  try {
    const { title, content, category, isPinned } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }
    const note = await Note.create({
      user: req.user._id,
      title,
      content,
      category: category || "General",
      isPinned: Boolean(isPinned),
    });
    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ message: "Failed to create note", error: error.message });
  }
};

const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to edit this note" });
    }
    const { title, content, category, isPinned } = req.body;
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (category !== undefined) note.category = category;
    if (isPinned !== undefined) note.isPinned = isPinned;
    const updated = await note.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update note", error: error.message });
  }
};

const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed to delete this note" });
    }
    await note.deleteOne();
    res.json({ message: "Note deleted", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete note", error: error.message });
  }
};

module.exports = { getNotes, createNote, updateNote, deleteNote };

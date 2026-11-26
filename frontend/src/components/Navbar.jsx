import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="brand">
        <span className="brand-icon">✦</span>
        <div>
          <h2>NoteFlow</h2>
          <small className="brand-tag">Cloud Workspace</small>
        </div>
      </div>

      {user && (
        <div className="nav-right">
          <div className="user-pill">
            <span className="avatar">{user.name?.charAt(0).toUpperCase()}</span>
            <span>{user.name}</span>
          </div>
          <button className="btn btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

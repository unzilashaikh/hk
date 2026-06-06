export default function AdminPageShell({ title, children }) {
  return (
    <>
      <header className="admin-topbar">
        <h1>{title}</h1>
      </header>
      <div className="admin-content">{children}</div>
    </>
  );
}

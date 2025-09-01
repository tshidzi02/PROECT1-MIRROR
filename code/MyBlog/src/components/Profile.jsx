// Profile.jsx
/*
  Component: Sticky profile sidebar
  Purpose: Shows your name, email, degree, and student info
  Tailwind:
    w-64 → fixed width (16rem)
    sticky top-0 → stays visible when you scroll
    bg-gray-100 → light background
    shadow-md → subtle shadow
*/
export default function Profile() {
  return (
    <aside className="w-64 h-screen sticky top-0 p-6 bg-gray-100 shadow-md">
      <h2 className="text-xl font-bold text-indigo-700 mb-4">
        Mutshidzi Madzivhandila
      </h2>
      <ul className="space-y-2 text-sm">
        <li>📧 mutshidzi@email.com</li>
        <li>🎓 BSc Mathematical Sciences</li>
        <li>🧑🏽‍💻 Student #: 24999709</li>
        <li>🌍 South Africa</li>
      </ul>
    </aside>
  );
}

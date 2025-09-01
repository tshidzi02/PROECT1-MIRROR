import Profile from "./components/Profile";
import Education from "./components/Education";
import Experience from "./components/Experience";
import Blog from "./components/Blog";

export default function App() {
  return (
    <div className="grid grid-cols-[auto,1fr] min-h-screen">
      <Profile />
      <main className="p-6 space-y-8 bg-white">
        <Education />
        <Experience />
        <Blog />
      </main>
    </div>
  );
}

import { PeopleBanner } from "./people-banner";
import { people } from "./team";

// Demo page. ?motion=auto follows the visitor's reduce-motion setting (calm mode).
const motion = new URLSearchParams(location.search).get("motion") === "auto" ? "auto" : "full";

export default function App() {
  return (
    <main>
      <PeopleBanner people={people} motion={motion} />
    </main>
  );
}

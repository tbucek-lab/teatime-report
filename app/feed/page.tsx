import { Feed } from "../feed";

// The feed on its own page. The presentation at / shows this page inside a
// phone frame, so it always gets the mobile layout.
export default function FeedPage() {
  return (
    <>
      {/* Hide the page scrollbar so it doesn't show on the side of the phone.
          Scrolling still works. */}
      <style>{`
        html, body { scrollbar-width: none; -ms-overflow-style: none; }
        html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
      `}</style>
      <Feed />
    </>
  );
}

import { Outlet, useLocation } from "react-router-dom";
import MessagesInbox from "./MessagesInbox";

export default function MessagesLayout() {
  const location = useLocation();
  const isRoot =
    location.pathname === "/messages" || location.pathname === "/messages/";

  return (
    <div className="absolute inset-0 bg-[#F8F9FF] flex overflow-hidden">
      {/* Left Sidebar (Inbox) - Hidden on mobile if a chat is open */}
      <div
        className={`w-full lg:w-[400px] xl:w-[450px] shrink-0 h-full border-r border-gray-200 bg-[#F8F9FF] flex flex-col ${!isRoot ? "hidden lg:flex" : "flex"}`}
      >
        <MessagesInbox isSidebar />
      </div>

      {/* Right Pane (Chat Area) - Hidden on mobile if no chat is open */}
      <div
        className={`flex-1 h-full bg-white relative ${isRoot ? "hidden lg:block" : "block"}`}
      >
        <Outlet />
      </div>
    </div>
  );
}

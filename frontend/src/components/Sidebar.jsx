
import {
  Plus,
  MessageCircle,
  Settings,
  Brain,
  Menu,
  Trash2
} from "lucide-react";

function Sidebar({
  chats,
  activeChat,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onSettings,
  onMemory
}) {
  return (
    <aside className="w-72 h-full bg-white border-r border-gray-200 flex flex-col">

      <div className="p-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl">
          ✳
        </div>

        <div>
          <h1 className="text-xl font-bold text-gray-800">
            MyAI
          </h1>
          <p className="text-xs text-gray-500">
            Your personal AI
          </p>
        </div>

        <button className="ml-auto text-gray-500">
          <Menu size={21} />
        </button>
      </div>

      <div className="px-4">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl hover:opacity-90 transition"
        >
          <Plus size={19} />
          New Chat
        </button>
      </div>

      <div className="px-5 mt-7 mb-3">
        <p className="text-xs font-semibold text-gray-400">
          RECENT CHATS
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-3">
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={`flex items-center gap-2 px-3 py-3 rounded-xl mb-1 group ${
              activeChat === chat.id
                ? "bg-blue-50 text-blue-700"
                : "hover:bg-gray-50 text-gray-600"
            }`}
          >
            <button
              onClick={() => onSelectChat(chat.id)}
              className="flex items-center gap-3 flex-1 min-w-0 text-left"
            >
              <MessageCircle size={18} />
              <span className="text-sm truncate">
                {chat.title}
              </span>
            </button>

            <button
              onClick={() => onDeleteChat(chat.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500"
              aria-label="Delete chat"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <div className="border-t p-4 space-y-2">
        <button
          onClick={onMemory}
          className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 p-3 rounded-lg w-full"
        >
          <Brain size={19} />
          <span className="text-sm">My Memory</span>
        </button>

        <button
          onClick={onSettings}
          className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 p-3 rounded-lg w-full"
        >
          <Settings size={19} />
          <span className="text-sm">Settings</span>
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;

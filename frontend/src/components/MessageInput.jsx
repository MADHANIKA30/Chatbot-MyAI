
import { useState } from "react";
import {
  Plus,
  Mic,
  Send
} from "lucide-react";

function MessageInput({ onSend }) {
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (!message.trim()) return;

    onSend(message.trim());
    setMessage("");
  };

  return (
    <div className="w-full max-w-3xl mx-auto">

      <div className="flex items-center gap-3 bg-white border border-gray-200 shadow-sm rounded-full px-5 py-3">

        <button
          type="button"
          className="text-gray-500 hover:text-blue-600"
          aria-label="Attachments (coming soon)"
        >
          <Plus size={22} />
        </button>

        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder="Ask MyAI anything..."
          className="flex-1 outline-none text-gray-700 bg-transparent min-w-0"
        />

        <button
          type="button"
          className="text-gray-500 hover:text-blue-600"
          aria-label="Voice input (coming soon)"
        >
          <Mic size={21} />
        </button>

        <button
          onClick={handleSend}
          disabled={!message.trim()}
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-3 rounded-full disabled:opacity-40"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>

      </div>

      <p className="text-center text-xs text-gray-400 mt-3">
        MyAI can make mistakes. Check important information.
      </p>

    </div>
  );
}

export default MessageInput;

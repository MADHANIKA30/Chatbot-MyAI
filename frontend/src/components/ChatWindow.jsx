
import { useEffect, useRef } from "react";
import { Sparkles, User } from "lucide-react";
import WelcomeScreen from "./WelcomeScreen";
import MessageInput from "./MessageInput";

function ChatWindow({ messages, onSend, onSuggestion }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);

  return (
    <main className="flex-1 flex flex-col min-w-0 h-full">

      <header className="h-16 bg-white border-b flex items-center px-6 justify-between">
        <div>
          <h2 className="font-semibold text-gray-800">
            Personal Assistant
          </h2>
          <p className="text-xs text-green-600">
            Your space to explore
          </p>
        </div>

        <Sparkles className="text-blue-600" />
      </header>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col">

        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <WelcomeScreen onSuggestion={onSuggestion} />
          </div>
        ) : (
          <div className="w-full max-w-3xl mx-auto space-y-6">

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white shrink-0">
                    <Sparkles size={18} />
                  </div>
                )}

                <div
                  className={`max-w-[80%] px-5 py-3 rounded-2xl text-sm leading-7 ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white rounded-br-sm"
                      : "bg-white text-gray-800 shadow-sm rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === "user" && (
                  <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                    <User size={18} />
                  </div>
                )}
              </div>
            ))}

            <div ref={bottomRef} />

          </div>
        )}

      </div>

      <div className="bg-[#f7f7f2] p-4">
        <MessageInput
          onSend={onSend}
        />
      </div>

    </main>
  );
}

export default ChatWindow;


import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";

const API_URL = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("myai_token") || ""
  );

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("myai_user") || "null")
  );

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Common API request function
  const apiRequest = async (endpoint, options = {}, authToken = token) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(authToken
          ? { Authorization: `Bearer ${authToken}` }
          : {}),
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || data.error || "Something went wrong"
      );
    }

    return data;
  };

  // Load conversations from MongoDB
  const loadConversations = async (authToken) => {
    try {
      const data = await apiRequest(
        "/chat/conversations",
        {},
        authToken
      );

      setChats(
        data.map((chat) => ({
          id: chat._id,
          title: chat.title
        }))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Login or register
  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isRegister
        ? "/auth/register"
        : "/auth/login";

      const body = isRegister
        ? { name, email, password }
        : { email, password };

      const data = await apiRequest(
        endpoint,
        {
          method: "POST",
          body: JSON.stringify(body)
        },
        ""
      );

      localStorage.setItem("myai_token", data.token);
      localStorage.setItem(
        "myai_user",
        JSON.stringify(data.user)
      );

      setToken(data.token);
      setUser(data.user);

      setEmail("");
      setPassword("");
      setName("");

      await loadConversations(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Restore previous login
  useEffect(() => {
    if (token) {
      loadConversations(token);
    }
  }, []);

  // Create new chat
  const createNewChat = () => {
    const id = `new-${Date.now()}`;

    setChats((prev) => [
      { id, title: "New conversation" },
      ...prev
    ]);

    setMessages((prev) => ({
      ...prev,
      [id]: []
    }));

    setActiveChat(id);
  };

  // Select existing chat and load messages
  const selectChat = async (id) => {
    setActiveChat(id);

    if (id.startsWith("new-")) return;

    try {
      setLoading(true);

      const data = await apiRequest(
        `/chat/conversations/${id}/messages`
      );

      setMessages((prev) => ({
        ...prev,
        [id]: data.map((msg) => ({
          id: msg._id,
          role: msg.role,
          content: msg.content
        }))
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Send message to Express backend and Gemini
  const sendMessage = async (content) => {
    if (!content.trim() || loading) return;

    let chatId = activeChat;

    if (!chatId) {
      chatId = `new-${Date.now()}`;
      setActiveChat(chatId);
      setChats((prev) => [
        {
          id: chatId,
          title: content.slice(0, 40)
        },
        ...prev
      ]);
    }

    const tempMessage = {
      id: Date.now(),
      role: "user",
      content
    };

    setMessages((prev) => ({
      ...prev,
      [chatId]: [
        ...(prev[chatId] || []),
        tempMessage
      ]
    }));

    setError("");
    setLoading(true);

    try {
      const data = await apiRequest(
        "/chat/message",
        {
          method: "POST",
          body: JSON.stringify({
            message: content,
            ...(!chatId.startsWith("new-")
              ? { conversationId: chatId }
              : {})
          })
        }
      );

      const realChatId = data.conversationId;

      const updatedMessages = [
        {
          id: data.userMessage._id,
          role: "user",
          content: data.userMessage.content
        },
        {
          id: data.assistantMessage._id,
          role: "assistant",
          content: data.assistantMessage.content
        }
      ];

      setMessages((prev) => {
        const updated = { ...prev };
        delete updated[chatId];

        return {
          ...updated,
          [realChatId]: [
            ...(chatId.startsWith("new-")
              ? []
              : prev[chatId]?.slice(0, -1) || []),
            ...updatedMessages
          ]
        };
      });

      setChats((prev) => {
        const filtered = prev.filter(
          (chat) => chat.id !== chatId &&
                    chat.id !== realChatId
        );

        return [
          {
            id: realChatId,
            title: data.userMessage.content.slice(0, 40)
          },
          ...filtered
        ];
      });

      setActiveChat(realChatId);

    } catch (err) {
      setError(err.message);

      setMessages((prev) => ({
        ...prev,
        [chatId]: [
          ...(prev[chatId] || []),
          {
            id: Date.now() + 1,
            role: "assistant",
            content: `Error: ${err.message}`
          }
        ]
      }));
    } finally {
      setLoading(false);
    }
  };

  // Delete conversation
  const deleteChat = async (id) => {
    try {
      if (!id.startsWith("new-")) {
        await apiRequest(`/chat/conversations/${id}`, {
          method: "DELETE"
        });
      }

      setChats((prev) =>
        prev.filter((chat) => chat.id !== id)
      );

      setMessages((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });

      if (activeChat === id) {
        setActiveChat(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("myai_token");
    localStorage.removeItem("myai_user");

    setToken("");
    setUser(null);
    setChats([]);
    setMessages({});
    setActiveChat(null);
  };

  const handleSuggestion = (suggestion) => {
    sendMessage(suggestion);
  };

  // Login / Register screen
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f7f2] p-4">
        <form
          onSubmit={handleAuth}
          className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg"
        >
          <div className="text-center mb-7">
            <div className="text-4xl mb-3">✳</div>
            <h1 className="text-3xl font-bold text-gray-800">
              MyAI
            </h1>
            <p className="text-gray-500 mt-2">
              Your personal AI assistant
            </p>
          </div>

          <h2 className="text-xl font-semibold mb-5 text-gray-800">
            {isRegister ? "Create Account" : "Welcome Back"}
          </h2>

          {isRegister && (
            <input
              className="w-full border rounded-lg p-3 mb-4 outline-blue-500"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            className="w-full border rounded-lg p-3 mb-4 outline-blue-500"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            className="w-full border rounded-lg p-3 mb-4 outline-blue-500"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          {error && (
            <p className="text-red-500 text-sm mb-4">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white p-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Register"
                : "Login"}
          </button>

          <p className="text-center text-sm mt-5 text-gray-600">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
              className="text-blue-600 font-semibold ml-2"
            >
              {isRegister ? "Login" : "Register"}
            </button>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-[#f7f7f2] overflow-hidden">
      <Sidebar
        chats={chats}
        activeChat={activeChat}
        onNewChat={createNewChat}
        onSelectChat={selectChat}
        onDeleteChat={deleteChat}
        onSettings={logout}
        onMemory={() => alert("Memory management coming soon")}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-white px-5 py-2 border-b flex justify-between items-center">
          <span className="text-sm text-gray-600">
            Welcome, {user?.name || "User"}
          </span>

          <button
            onClick={logout}
            className="text-sm text-red-500 hover:text-red-700"
          >
            Logout
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm px-4 py-2">
            {error}
            <button
              className="ml-3 underline"
              onClick={() => setError("")}
            >
              Dismiss
            </button>
          </div>
        )}

        <ChatWindow
          messages={messages[activeChat] || []}
          onSend={sendMessage}
          onSuggestion={handleSuggestion}
        />

        {loading && (
          <div className="text-xs text-blue-600 px-6 pb-2">
            MyAI is processing your message...
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

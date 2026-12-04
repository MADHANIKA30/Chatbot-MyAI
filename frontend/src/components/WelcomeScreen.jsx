
import {
  BookOpen,
  Code,
  Lightbulb,
  Calendar
} from "lucide-react";

const suggestions = [
  {
    icon: BookOpen,
    title: "Learn something",
    description: "Explain a new topic to me."
  },
  {
    icon: Code,
    title: "Write code",
    description: "Help me solve a coding problem."
  },
  {
    icon: Lightbulb,
    title: "Get creative ideas",
    description: "Help me brainstorm."
  },
  {
    icon: Calendar,
    title: "Plan my day",
    description: "Organize my daily activities."
  }
];

function WelcomeScreen({ onSuggestion }) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-5">

      <div className="w-20 h-20 rounded-full bg-white shadow-md flex items-center justify-center mb-5">
        <span className="text-5xl bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
          ✳
        </span>
      </div>

      <h2 className="text-3xl font-bold text-gray-800">
        Hello there!
      </h2>

      <p className="text-gray-500 mt-2 mb-9">
        I'm MyAI. What would you like to explore today?
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl">

        {suggestions.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              onClick={() => onSuggestion(item.title)}
              className="bg-white border border-gray-100 rounded-2xl p-5 text-left hover:shadow-md hover:border-blue-200 transition"
            >
              <Icon className="text-blue-600 mb-3" size={25} />

              <h3 className="font-semibold text-gray-800">
                {item.title}
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                {item.description}
              </p>
            </button>
          );
        })}

      </div>
    </div>
  );
}

export default WelcomeScreen;

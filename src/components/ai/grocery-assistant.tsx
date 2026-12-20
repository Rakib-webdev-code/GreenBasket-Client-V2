"use client";

import { FormEvent, useState } from "react";
import { usePathname } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

interface ChatMessage {
  id: number;
  role: "assistant" | "user";
  content: string;
}

export function GroceryAssistant() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hello! I am your GreenBasket grocery assistant. Ask me about available products, grocery recommendations, meal ideas, or weekly shopping lists."
    }
  ]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const question = message.trim();

    if (!question || isLoading) return;

    setError("");
    setMessage("");
    setIsLoading(true);

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now(),
        role: "user",
        content: question
      }
    ]);

    try {
      const response = await apiRequest<{ answer: string }>(
        "ai/chat",
        {
          method: "POST",
          body: JSON.stringify({ message: question })
        }
      );

      const answer = response.data?.answer;

      if (!answer) {
        throw new Error("The assistant returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: answer
        }
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to connect to the grocery assistant."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className={`fixed bottom-5 z-[100] flex flex-col items-end gap-3 ${
        pathname === "/cart" ? "left-5" : "right-5"
      }`}
    >
      {isOpen && (
        <section
          aria-label="GreenBasket grocery assistant"
          className="flex h-[min(560px,calc(100dvh-110px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-emerald-700 px-4 py-4 text-white">
            <div>
              <h2 className="text-base font-bold">
                GreenBasket Assistant
              </h2>
              <p className="mt-1 text-xs text-emerald-100">
                Your smart grocery companion
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:bg-white/15"
            >
              ×
            </button>
          </header>

          <div
            className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4"
            aria-live="polite"
          >
            {messages.map((item) => (
              <div
                key={item.id}
                className={`flex ${
                  item.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                    item.role === "user"
                      ? "rounded-br-md bg-emerald-700 text-white"
                      : "rounded-bl-md border border-gray-100 bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  {item.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div
                  className="rounded-2xl rounded-bl-md bg-white px-4 py-3 text-sm text-gray-500 shadow-sm"
                  role="status"
                >
                  Assistant is thinking...
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700"
              >
                {error}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-gray-100 bg-white p-3"
          >
            <input
              type="text"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about groceries..."
              maxLength={1000}
              disabled={isLoading}
              aria-label="Your message"
              className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-100"
            />

            <button
              type="submit"
              disabled={!message.trim() || isLoading}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path
                  d="M22 2 11 13"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="m22 2-7 20-4-9-9-4 20-7Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close grocery assistant" : "Open grocery assistant"}
        className="flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white shadow-xl transition hover:-translate-y-1 hover:bg-emerald-800"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="5" />
        </svg>
        {isOpen ? "Close assistant" : "Ask GreenBasket"}
      </button>
    </div>
  );
}
"use client";

import { FormEvent, useState } from "react";
import { usePathname } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

interface ChatMessage {
  id: number;
  role: "assistant" | "user";
  content: string;
}

const quickPrompts = [
  {
    label: "Product recommendations",
    bn: "কোন কোন grocery product GreenBasket-এ পাওয়া যাচ্ছে? কিছু ভালো পণ্য সাজেস্ট করো।",
    en: "Recommend some useful grocery products available in GreenBasket."
  },
  {
    label: "Find alternatives",
    bn: "কোনো পণ্য না পাওয়া গেলে তার পরিবর্তে GreenBasket-এ কী কী বিকল্প পাওয়া যাবে?",
    en: "Suggest available alternatives for common grocery products that may be unavailable."
  },
  {
    label: "7-day meal plan",
    bn: "GreenBasket-এর পণ্য ব্যবহার করে ৭ দিনের একটি সহজ meal plan তৈরি করো।",
    en: "Create a practical 7-day meal plan using products available in GreenBasket."
  },
  {
    label: "Weekly shopping list",
    bn: "পরিমাণ ও আনুমানিক দামসহ এক সপ্তাহের বাজারের তালিকা তৈরি করো।",
    en: "Prepare a weekly grocery shopping list with estimated quantities and available product prices."
  },
  {
    label: "Budget grocery plan",
    bn: "কম বাজেটে GreenBasket-এর পণ্য দিয়ে একটি সাশ্রয়ী বাজারের পরিকল্পনা তৈরি করো।",
    en: "Help me create an affordable grocery shopping plan using available GreenBasket products."
  }
];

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
        "Hello! Welcome to GreenBasket. I can help you discover available groceries, find alternatives, plan meals, estimate quantities, and prepare weekly shopping lists.\n\nআসসালামু আলাইকুম! আমি আপনাকে পণ্য খুঁজতে, বিকল্প পণ্য সাজেস্ট করতে এবং সাপ্তাহিক বাজারের তালিকা তৈরি করতে সাহায্য করতে পারি।"
    }
  ]);

  async function sendMessage(question: string) {
    const cleanQuestion = question.trim();

    if (!cleanQuestion || isLoading) return;

    setError("");
    setMessage("");
    setIsLoading(true);

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now(),
        role: "user",
        content: cleanQuestion
      }
    ]);

    try {
      const response = await apiRequest<{ answer: string }>(
        "ai/chat",
        {
          method: "POST",
          body: JSON.stringify({ message: cleanQuestion })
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendMessage(message);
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
          className="flex h-[min(620px,calc(100dvh-110px))] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-emerald-700 px-4 py-4 text-white">
            <div>
              <h2 className="text-base font-bold">
                GreenBasket Assistant
              </h2>
              <p className="mt-1 text-xs text-emerald-100">
                Smart grocery companion | আপনার বাজারের সহকারী
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="flex h-9 w-9 items-center justify-center rounded-full text-lg font-semibold transition hover:bg-white/15"
            >
              X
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
                  className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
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

            {messages.length === 1 && !isLoading && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500">
                  TRY ASKING | দ্রুত শুরু করুন
                </p>

                <div className="flex flex-wrap gap-2">
                  {quickPrompts.map((prompt) => (
                    <div key={prompt.label} className="flex w-full flex-wrap items-center gap-2">
                      <span className="min-w-0 flex-1 text-xs text-gray-600">
                        {prompt.label}
                      </span>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => void sendMessage(prompt.bn)}
                        className="rounded-full border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-emerald-800 transition hover:border-emerald-500 hover:bg-emerald-50 disabled:opacity-50"
                      >
                        বাংলা
                      </button>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => void sendMessage(prompt.en)}
                        className="rounded-full border border-blue-200 bg-white px-3 py-2 text-xs font-medium text-blue-800 transition hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50"
                      >
                        English
                      </button>
                    </div>
                  ))}
                </div>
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
              placeholder="Ask about groceries... | বাজার সম্পর্কে জিজ্ঞাসা করুন"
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
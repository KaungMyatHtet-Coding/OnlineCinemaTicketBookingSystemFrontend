// src/chatbot/ChatbotApp.tsx
import { useEffect, useRef, useState } from "react";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMessage";
import { generateCompanyInfo } from "./components/companyInfo";
import { ChevronDown, MessageCircle, X } from "lucide-react";
import "./Chatbot.css";

type Role = "user" | "model";

export interface ChatRow {
    hideInChat: boolean;
    role: Role;
    text: string;
}

const ChatbotApp = () => {
    const [companyInfo, setCompanyInfo] = useState<string>("");
    const [chatHistory, setChatHistory] = useState<ChatRow[]>([]);
    const [showChatBot, setShowChatbot] = useState(false);
    const chatBodyRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (import.meta.env.DEV && import.meta.env.VITE_LOCAL_DEMO === "true") return;
        const fonts = document.createElement("link");
        fonts.rel = "stylesheet";
        fonts.href = "https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,100..900&display=swap";
        document.head.appendChild(fonts);
        return () => fonts.remove();
    }, []);

    useEffect(() => {
        const fetchInfo = async () => {
            const info = await generateCompanyInfo();
            setCompanyInfo(info);
            setChatHistory((prev) => [
                { hideInChat: true, role: "model", text: info },
                ...prev,
            ]);
        };
        fetchInfo();
    }, []);

    const generateBotResponse = async (history: ChatRow[]) => {
        const updateHistory = (text: string) => {
            setChatHistory((prev) => [
                ...prev.slice(0, -1), // remove "Thinking..."
                { role: "model", text, hideInChat: false },
            ]);
        };

        if (import.meta.env.DEV && import.meta.env.VITE_LOCAL_DEMO === "true") {
            updateHistory("Chatbot is unavailable in local demo mode.");
            return;
        }

        const apiHistory = history.map(({ role, text }) => ({
            role: role === "model" ? "assistant" : role,
            content: text,
        }));

        try {
            const response = await fetch(
                import.meta.env.VITE_API_URL, // e.g. https://api.openai.com/v1/chat/completions
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_API_KEY}`,
                    },
                    body: JSON.stringify({
                        model: "gpt-4o-mini",
                        messages: [
                            {
                                role: "system",
                                content: `You are CELESTIX Support Bot. Answer ONLY using the company info below—do not add unrelated content. Info:\n${companyInfo}`,
                            },
                            ...apiHistory,
                        ],
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 429) {
                    throw new Error("Too many requests 😵. Please wait and try again.");
                }
                throw new Error(data?.error?.message || "Something went wrong!");
            }

            const apiResponseText: string = (data.choices?.[0]?.message?.content || "").trim();
            updateHistory(apiResponseText || "Sorry, I couldn't generate a reply.");
        } catch (err: unknown) {
            console.error("Bot error:", err);
            const errorMessage =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : "Something went wrong.";
            updateHistory(`⚠️ Oops! ${errorMessage}`);
        }
    };

    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTo({
                top: chatBodyRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [chatHistory]);

    return (
        <div className={`container ${showChatBot ? "show-chatbot" : ""}`}>
            <button onClick={() => setShowChatbot((p) => !p)} id="chatbot-toggler" aria-label={showChatBot ? "Close chatbot" : "Open chatbot"}>
                <span><MessageCircle aria-hidden="true" /></span>
                <span><X aria-hidden="true" /></span>
            </button>

            <div className="chatbot-popup">
                <div className="chat-header">
                    <div className="header-info">
                        <ChatbotIcon />
                        <h2 className="logo-text">Chatbot</h2>
                    </div>
                    <button onClick={() => setShowChatbot((p) => !p)} aria-label="Close chatbot">
                        <ChevronDown aria-hidden="true" />
                    </button>
                </div>

                <div ref={chatBodyRef} className="chat-body">
                    <div className="message bot-message">
                        <ChatbotIcon />
                        <p className="message-text">
                            👋 Hey there! How can I help you today?
                        </p>
                    </div>

                    {chatHistory.map((chat, i) => (
                        <ChatMessage key={i} chat={chat} />
                    ))}
                </div>

                <div className="chat-footer">
                    <ChatForm
                        chatHistory={chatHistory}
                        setChatHistory={setChatHistory}
                        generateBotResponse={generateBotResponse}
                    />
                </div>
            </div>
        </div>
    );
};

export default ChatbotApp;

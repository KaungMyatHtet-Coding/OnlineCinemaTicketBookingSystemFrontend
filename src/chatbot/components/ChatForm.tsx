// src/chatbot/components/ChatForm.tsx
import { useRef, FormEvent } from "react";
import type { ChatRow } from "../ChatbotApp";
import { ArrowUp } from "lucide-react";

interface Props {
    chatHistory: ChatRow[];
    setChatHistory: React.Dispatch<React.SetStateAction<ChatRow[]>>;
    generateBotResponse: (history: ChatRow[]) => Promise<void>;
}

const ChatForm = ({ chatHistory, setChatHistory, generateBotResponse }: Props) => {
    const inputRef = useRef<HTMLInputElement | null>(null);

    const handleFormSubmit = (e: FormEvent) => {
        e.preventDefault();
        const userMessage = (inputRef.current?.value || "").trim();
        if (!userMessage) return;
        if (inputRef.current) inputRef.current.value = "";

        const nextHistory: ChatRow[] = [
            ...chatHistory,
            { role: "user", text: userMessage, hideInChat: false },
        ];

        setChatHistory([...nextHistory, { role: "model", text: "Thinking...", hideInChat: false }]);

        // Call API
        generateBotResponse(nextHistory);
    };

    return (
        <form className="chat-form" onSubmit={handleFormSubmit}>
            <input
                ref={inputRef}
                type="text"
                placeholder="Message..."
                className="message-input"
                required
            />
            <button type="submit" aria-label="Send message">
                <ArrowUp aria-hidden="true" />
            </button>
        </form>
    );
};

export default ChatForm;

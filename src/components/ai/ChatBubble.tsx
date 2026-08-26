import { motion } from "framer-motion";
import { ChatMessage } from "@/types";

export function ChatBubble({ message }: { message: ChatMessage }) {
  const isAssistant = message.role === "assistant";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isAssistant ? "bg-surface-muted text-graphite" : "bg-orange text-white"
        }`}
      >
        {message.text}
      </div>
    </motion.div>
  );
}

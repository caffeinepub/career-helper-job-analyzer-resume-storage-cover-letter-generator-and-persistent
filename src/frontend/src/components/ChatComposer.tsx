import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCreateChatSession } from '../hooks/useChat';
import { useGetProfile } from '../hooks/useProfile';
import { useGetUserJobEntries } from '../hooks/useJobs';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { generateChatResponse } from '../utils/deterministicChatbot';
import { Send, User, Bot } from 'lucide-react';
import type { ChatSession, ChatMessage } from '../backend';

interface ChatComposerProps {
  session: ChatSession;
  onSessionUpdate: (session: ChatSession) => void;
}

export default function ChatComposer({ session, onSessionUpdate }: ChatComposerProps) {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(session.messages);
  const scrollRef = useRef<HTMLDivElement>(null);
  const updateSession = useCreateChatSession();

  const { data: profile } = useGetProfile(principal);
  const { data: jobs = [] } = useGetUserJobEntries(principal);

  useEffect(() => {
    setMessages(session.messages);
  }, [session]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: BigInt(messages.length),
      sessionId: session.id,
      sender: 'User',
      content: input.trim(),
      timestamp: BigInt(Date.now() * 1000000),
      isUser: true,
    };

    const botResponse = generateChatResponse(input.trim(), profile, jobs);
    const botMessage: ChatMessage = {
      id: BigInt(messages.length + 1),
      sessionId: session.id,
      sender: 'Assistant',
      content: botResponse,
      timestamp: BigInt(Date.now() * 1000000),
      isUser: false,
    };

    const updatedMessages = [...messages, userMessage, botMessage];
    setMessages(updatedMessages);
    setInput('');

    // Save updated session
    try {
      const updatedSession = await updateSession.mutateAsync({
        name: session.name,
        messages: updatedMessages,
      });
      onSessionUpdate(updatedSession);
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  };

  return (
    <Card className="h-[680px] flex flex-col">
      <CardHeader>
        <CardTitle>{session.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 p-0">
        <ScrollArea className="flex-1 px-6" ref={scrollRef}>
          <div className="space-y-4 py-4">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Start a conversation! Ask me anything about your career.</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id.toString()}
                  className={`flex gap-3 ${msg.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!msg.isUser && (
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 ${
                      msg.isUser
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  {msg.isUser && (
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                      <User className="h-5 w-5" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="px-6 pb-6 flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask a question about your career..."
            rows={2}
            className="resize-none"
          />
          <Button onClick={handleSend} disabled={!input.trim() || updateSession.isPending} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

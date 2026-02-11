import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGetUserChatSessions, useCreateChatSession } from '../hooks/useChat';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import ChatComposer from '../components/ChatComposer';
import { Plus, MessageSquare } from 'lucide-react';
import type { ChatSession } from '../backend';

export default function ChatbotPage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);

  const { data: sessions = [] } = useGetUserChatSessions(principal);
  const createSession = useCreateChatSession();

  const handleNewSession = () => {
    const sessionName = `Chat ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`;
    createSession.mutate(
      { name: sessionName, messages: [] },
      {
        onSuccess: (newSession) => {
          setSelectedSession(newSession);
        },
      }
    );
  };

  return (
    <div className="container py-8">
      <div className="space-y-2 mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Career Chat</h1>
        <p className="text-muted-foreground">
          Ask questions and get personalized career advice based on your profile and job applications.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Sessions Sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Sessions</CardTitle>
              <Button size="sm" variant="ghost" onClick={handleNewSession} disabled={createSession.isPending}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              <div className="space-y-1 p-4">
                {sessions.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No sessions yet. Create one to start chatting!
                  </p>
                ) : (
                  sessions.map((session) => (
                    <Button
                      key={session.id.toString()}
                      variant={selectedSession?.id === session.id ? 'secondary' : 'ghost'}
                      className="w-full justify-start gap-2 text-left"
                      onClick={() => setSelectedSession(session)}
                    >
                      <MessageSquare className="h-4 w-4 shrink-0" />
                      <span className="truncate">{session.name}</span>
                    </Button>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <div className="lg:col-span-3">
          {selectedSession ? (
            <ChatComposer session={selectedSession} onSessionUpdate={setSelectedSession} />
          ) : (
            <Card className="h-[680px] flex items-center justify-center">
              <CardContent className="text-center space-y-4">
                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground" />
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">No Session Selected</h3>
                  <p className="text-sm text-muted-foreground">
                    Create a new session or select an existing one to start chatting.
                  </p>
                </div>
                <Button onClick={handleNewSession} disabled={createSession.isPending}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Chat Session
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

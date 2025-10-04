import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Message } from "@shared/schema";

interface MessageThreadProps {
  otherUserId: string;
  otherUserName?: string;
  foodListingId?: string;
  foodListingTitle?: string;
}

export default function MessageThread({ 
  otherUserId, 
  otherUserName, 
  foodListingId, 
  foodListingTitle 
}: MessageThreadProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState("");

  const { data: messages, isLoading, error } = useQuery({
    queryKey: ["/api/messages", otherUserId, { foodListingId }],
    enabled: !!user?.id && !!otherUserId,
    refetchInterval: 5000, // Refresh every 5 seconds for real-time feel
    retry: false,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest("POST", "/api/messages", {
        recipientId: otherUserId,
        content,
        foodListingId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", otherUserId] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setNewMessage("");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/messages/${otherUserId}/read`, {});
    },
    onError: (error) => {
      // Silent fail for mark as read
      console.error("Failed to mark messages as read:", error);
    },
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  // Mark messages as read when component mounts or messages change
  useEffect(() => {
    if (messages?.length && user?.id) {
      const unreadMessages = messages.filter(
        (msg: Message) => msg.senderId === otherUserId && msg.status !== 'read'
      );
      if (unreadMessages.length > 0) {
        markAsReadMutation.mutate();
      }
    }
  }, [messages, user?.id, otherUserId]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    sendMessageMutation.mutate(newMessage.trim());
  };

  if (isLoading) {
    return <div className="text-center py-4" data-testid="text-loading-messages">Loading messages...</div>;
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-3">
          <Avatar className="w-8 h-8">
            <AvatarFallback>
              {otherUserName?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="font-semibold" data-testid="text-other-user-name">
              {otherUserName || 'User'}
            </div>
            {foodListingTitle && (
              <div className="text-sm text-muted-foreground" data-testid="text-food-listing-title">
                Re: {foodListingTitle}
              </div>
            )}
          </div>
          <Badge variant="outline" className="text-xs">
            <i className="fas fa-comments mr-1"></i>
            {messages?.length || 0} messages
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 px-6 max-h-96">
          <div className="space-y-4 pb-4">
            {messages?.length ? (
              messages.map((message: Message) => {
                const isOwnMessage = message.senderId === user?.id;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                    data-testid={`message-${message.id}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        isOwnMessage
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      <div className="text-sm" data-testid={`text-message-content-${message.id}`}>
                        {message.content}
                      </div>
                      <div className={`text-xs mt-1 ${
                        isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground/70'
                      }`} data-testid={`text-message-time-${message.id}`}>
                        {new Date(message.createdAt).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                        {isOwnMessage && message.status === 'read' && (
                          <i className="fas fa-check-double ml-1"></i>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center text-muted-foreground py-8" data-testid="text-no-messages">
                <i className="fas fa-comment text-2xl mb-2"></i>
                <div>No messages yet</div>
                <div className="text-sm">Start the conversation!</div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4">
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1"
              disabled={sendMessageMutation.isPending}
              data-testid="input-new-message"
            />
            <Button 
              type="submit" 
              disabled={!newMessage.trim() || sendMessageMutation.isPending}
              className="flex items-center space-x-1"
              data-testid="button-send-message"
            >
              {sendMessageMutation.isPending ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <i className="fas fa-paper-plane"></i>
              )}
              <span className="hidden sm:block">Send</span>
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}

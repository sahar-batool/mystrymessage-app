'use client';

import { MessageCard } from '@/components/MessageCard';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Message } from '@/model/User';
import { ApiResponse } from '@/types/ApiResponse';
import { zodResolver } from '@hookform/resolvers/zod';
import axios, { AxiosError } from 'axios';
import { Loader2, RefreshCcw } from 'lucide-react';
import { User } from 'next-auth';
import { useSession } from 'next-auth/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { AcceptMessageSchema } from '@/schemas/acceptMessageSchema';

function UserDashboard() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);

  const handleDeleteMessage = (messageId: string) => {
    setMessages((prev) =>
      prev.filter((message) => String(message._id) !== messageId)
    );
  };

  const { data: session } = useSession();

  const form = useForm<z.infer<typeof AcceptMessageSchema>>({
    resolver: zodResolver(AcceptMessageSchema),
    defaultValues: {
      accepMessages: false,
    },
  });

  const { register, watch, setValue } = form;
  const acceptMessages = watch('accepMessages');

  const fetchAcceptMessages = useCallback(async () => {
    setIsSwitchLoading(true);
    try {
      const response = await axios.get<ApiResponse>('/api/accept-messages');
      setValue('accepMessages', response.data.isAcceptingMessages ?? false);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error('Error', {
        description:
          axiosError.response?.data.message ??
          'Failed to fetch message settings',
      });
    } finally {
      setIsSwitchLoading(false);
    }
  }, [setValue]);

  const fetchMessages = useCallback(
    async (refresh: boolean = false) => {
      setIsLoading(true);
      setIsSwitchLoading(false);
      try {
        const response = await axios.get<ApiResponse>('/api/get-messages');
        setMessages(response.data.messages || []);
        if (refresh) {
          toast.success('Refreshed Messages', {
            description: 'Showing latest messages',
          });
        }
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse>;
        toast.error('Error', {
          description:
            axiosError.response?.data.message ?? 'Failed to fetch messages',
        });
      } finally {
        setIsLoading(false);
        setIsSwitchLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!session || !session.user) return;

    fetchMessages();
    fetchAcceptMessages();
  }, [session, fetchAcceptMessages, fetchMessages]);

  const handleSwitchChange = async () => {
    try {
      const response = await axios.post<ApiResponse>('/api/accept-messages', {
        acceptMessages: !acceptMessages,
      });
      setValue('accepMessages', !acceptMessages);
      toast.success(response.data.message);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error('Error', {
        description:
          axiosError.response?.data.message ??
          'Failed to update message settings',
      });
    }
  };

  if (!session || !session.user) {
    return <div></div>;
  }

  const { username } = session.user as User;

  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.host}`
      : '';
  const profileUrl = `${baseUrl}/u/${username}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(profileUrl);
    toast.success('URL Copied!', {
      description: 'Profile URL has been copied to clipboard.',
    });
  };
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 px-4 py-10">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Your Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Share your link and see what people have to say 💌
          </p>
        </div>

        {/* Unique link */}
        <div className="rounded-2xl border border-pink-100 bg-white/80 p-5 shadow-sm backdrop-blur">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            Your unique link
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={profileUrl}
              disabled
              className="w-full rounded-xl border border-pink-100 bg-pink-50/60 px-3 py-2 text-sm text-foreground"
            />
            <Button onClick={copyToClipboard} className="rounded-xl px-6">
              Copy
            </Button>
          </div>
        </div>

        {/* Accept messages */}
        <div className="flex items-center justify-between rounded-2xl border border-pink-100 bg-white/80 p-5 shadow-sm backdrop-blur">
          <div>
            <p className="font-medium">Accept messages</p>
            <p className="text-xs text-muted-foreground">
              Currently{' '}
              <span className="font-semibold text-primary">
                {acceptMessages ? 'On' : 'Off'}
              </span>
            </p>
          </div>
                <Switch
  {...register('accepMessages')}
  checked={acceptMessages}
  onCheckedChange={handleSwitchChange}
  disabled={isSwitchLoading}
  className="
    border-2 border-pink-400
    data-[checked]:bg-pink-500! data-[unchecked]:bg-pink-200!
    data-[state=checked]:bg-pink-500! data-[state=unchecked]:bg-pink-200!
    [&>span]:bg-white! [&>span]:shadow-md
  "
/>
        </div>

        {/* Messages header + refresh */}
        <div className="flex items-center justify-between pt-2">
          <h2 className="text-xl font-semibold">
            Messages{' '}
            <span className="ml-1 rounded-full bg-pink-100 px-2.5 py-0.5 text-sm text-primary">
              {messages.length}
            </span>
          </h2>
          <Button
            variant="outline"
            size="icon"
            className="rounded-full border-pink-200 hover:bg-pink-50"
            onClick={(e) => {
              e.preventDefault();
              fetchMessages(true);
            }}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCcw className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Messages grid / empty state */}
        {messages.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {messages.map((message) => (
              <MessageCard
                key={String(message._id)}
                message={message}
                onMessageDelete={handleDeleteMessage}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white/60 py-16 text-center">
            <p className="text-4xl">💌</p>
            <p className="mt-3 font-medium">No messages yet</p>
            <p className="text-sm text-muted-foreground">
              Share your link to start receiving messages.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;
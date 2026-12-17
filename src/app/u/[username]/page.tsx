'use client';

import React, { Suspense, useState } from 'react';
import axios, { AxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import * as z from 'zod';
import { ApiResponse } from '@/types/ApiResponse';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { messageSchema } from '@/schemas/messageSchema';

const specialChar = '||';

const parseStringMessages = (messageString: string): string[] => {
  return messageString
    .split(specialChar)
    .map((msg) => msg.trim())
    .filter(Boolean);
};

const initialMessageString =
  "What's your favorite movie?||Do you have any pets?||What's your dream job?";

function SendMessageContent() {
  const params = useParams<{ username: string }>();
  const username = params.username;

  const [suggestedMessages, setSuggestedMessages] =
    useState<string>(initialMessageString);
  const [isSuggestLoading, setIsSuggestLoading] = useState(false);
  const [suggestError, setSuggestError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      content: '',
    },
  });

  const messageContent = form.watch('content');

  const handleMessageClick = (message: string) => {
    form.setValue('content', message, { shouldValidate: true });
  };

  const onSubmit = async (data: z.infer<typeof messageSchema>) => {
    setIsLoading(true);
    try {
      const response = await axios.post<ApiResponse>('/api/send-message', {
        ...data,
        username,
      });

      toast.success(response.data.message);
      form.reset({ content: '' });
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error('Error', {
        description:
          axiosError.response?.data.message ?? 'Failed to send message',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSuggestedMessages = async () => {
    setIsSuggestLoading(true);
    setSuggestError(null);
    try {
      const response = await axios.post('/api/suggest-messages');
      const text =
        typeof response.data === 'string'
          ? response.data
          : response.data?.completion ||
            response.data?.text ||
            response.data?.message ||
            initialMessageString;

      setSuggestedMessages(text);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      const errorMsg =
        axiosError.response?.data.message ??
        'Failed to fetch suggested messages';
      setSuggestError(errorMsg);
      toast.error('Error', { description: errorMsg });
    } finally {
      setIsSuggestLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 px-4 py-12">
      <div className="mx-auto w-full max-w-2xl space-y-8 rounded-3xl border border-pink-100 bg-white/80 p-6 shadow-xl backdrop-blur md:p-10">
        {/* Heading */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-pink-100 text-2xl">
            💌
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Send an anonymous message
          </h1>
          <p className="mt-2 text-muted-foreground">
            to <span className="font-semibold text-primary">@{username}</span>
          </p>
        </div>

        {/* Form */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup>
            <Controller
              name="content"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="content" className="sr-only">
                    Send Anonymous Message to @{username}
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="content"
                    placeholder="Write something kind, honest, or curious..."
                    className="min-h-36 resize-none rounded-2xl border-pink-200 bg-white p-4 focus-visible:ring-pink-300"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <p className="text-center text-xs text-muted-foreground">
            🔒 Your identity is never revealed
          </p>

          <div className="flex justify-center">
            {isLoading ? (
              <Button disabled className="rounded-full px-10">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isLoading || !messageContent}
                className="rounded-full px-10 shadow-lg shadow-pink-200"
              >
                Send It
              </Button>
            )}
          </div>
        </form>

        {/* Suggestions */}
        <div className="space-y-4 border-t border-pink-100 pt-8">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="font-medium">Need some ideas?</p>
            <Button
              type="button"
              variant="outline"
              onClick={fetchSuggestedMessages}
              disabled={isSuggestLoading}
              className="rounded-full border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
            >
              {isSuggestLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                '✨ Suggest Messages'
              )}
            </Button>
            <p className="text-xs text-muted-foreground">
              Click on any message below to select it.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {suggestError ? (
              <p className="text-center text-sm text-red-500">{suggestError}</p>
            ) : (
              parseStringMessages(suggestedMessages).map((message, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleMessageClick(message)}
                  className="rounded-2xl border border-purple-100 bg-purple-50/60 px-4 py-3 text-left text-sm text-purple-900 transition hover:-translate-y-0.5 hover:bg-purple-100 hover:shadow-sm"
                >
                  {message}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Call to action */}
        <div className="rounded-2xl bg-gradient-to-r from-pink-100 to-purple-100 p-6 text-center">
          <p className="font-semibold">Want your own message board?</p>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">
            Create a free account and get your own link.
          </p>
          <Link href="/sign-up">
            <Button className="rounded-full px-8">Create Your Account</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SendMessage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading profile...
        </div>
      }
    >
      <SendMessageContent />
    </Suspense>
  );
}
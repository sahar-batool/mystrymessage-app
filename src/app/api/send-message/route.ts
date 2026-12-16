import dbConnect from '@/lib/dbConnect';
import UserModel, { Message } from '@/model/User';
import { messageSchema } from '@/schemas/messageSchema';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { username, content } = await request.json();

    const parsed = messageSchema.safeParse({ content });
    if (!parsed.success) {
      return Response.json(
        {
          success: false,
          message:
            parsed.error.flatten().fieldErrors.content?.[0] ??
            'Invalid message content',
        },
        { status: 400 }
      );
    }

    const user = await UserModel.findOne({ username });

    if (!user) {
      return Response.json(
        {
          success: false,
          message: 'User not found',
        },
        { status: 404 }
      );
    }

    // Check your User model field name: use `user.isAcceptingMessages` (or `user.isAcceptingMessage` if that's what your schema uses)
    if (!user.isAcceptingMessage) {
      return Response.json(
        {
          success: false,
          message: 'User is not accepting messages',
        },
        { status: 403 }
      );
    }

    const newMessage = {
      content: parsed.data.content,
      createdAt: new Date(),
    };

    user.messages.push(newMessage as Message);
    await user.save();

    return Response.json(
      {
        success: true,
        message: 'Message sent successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding message:', error);
    return Response.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
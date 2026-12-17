'use client';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { MessageCircleHeart } from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="sticky top-0 z-50 border-b border-pink-200 bg-pink-100/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-primary">
          <MessageCircleHeart className="h-6 w-6" />
          <span className="text-lg">True Feedback</span>
        </Link>

        {session ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:block">
              Hi, <span className="font-medium text-foreground">{session.user?.username || session.user?.email}</span>
            </span>
            <Button variant="outline" className="rounded-full border-pink-200 hover:bg-pink-50"
              onClick={() => signOut({ callbackUrl: '/sign-in' })}>
              Logout
            </Button>
          </div>
        ) : (
          <Link href="/sign-in">
            <Button className="rounded-full px-6">Login</Button>
          </Link>
        )}
      </div>
    </nav>
  );
}
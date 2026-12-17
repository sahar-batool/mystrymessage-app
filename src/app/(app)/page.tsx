import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EyeOff, ShieldCheck, Sparkles } from 'lucide-react';

const features = [
  { icon: EyeOff, title: 'Fully anonymous', text: 'Senders never reveal their identity.' },
  { icon: ShieldCheck, title: 'You stay in control', text: 'Pause messages or delete any time.' },
  { icon: Sparkles, title: 'AI suggestions', text: 'Get ideas so nobody gets stuck on what to write.' },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50">
      <section className="mx-auto max-w-3xl px-4 pb-16 pt-24 text-center">
        <span className="rounded-full bg-pink-100 px-4 py-1 text-sm font-medium text-pink-600">
          ✨ Honest feedback, gently delivered
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">
          Hear what people <span className="text-primary">really</span> think
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
          Share your personal link and receive anonymous messages, questions, and compliments.
        </p>
        <div className="mt-8">
          <Link href="/sign-up">
            <Button size="lg" className="rounded-full px-8 shadow-lg shadow-pink-200">
              Get Started
            </Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-5 px-4 pb-24 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title}
            className="rounded-2xl border border-pink-100 bg-white/80 p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-pink-100 text-primary">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
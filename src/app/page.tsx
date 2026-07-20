import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[100px] pointer-events-none" />

      <main className="flex flex-col items-center justify-center text-center px-4 z-10 w-full max-w-4xl py-20">
        <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8 animate-fade-in">
          🎉 Massive Update: 10,000 Words & 120 Quizzes
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
          Master German with <br />
          <span className="text-gradient">Deutsche Meister</span>
        </h1>
        
        <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mb-12">
          Dive into our newly expanded database featuring 10,000 vocabulary words and 120 meticulously crafted quizzes to accelerate your path to fluency.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link
            href="/vocabulary"
            className="flex items-center justify-center h-14 px-8 rounded-full bg-primary text-white font-semibold text-lg hover:bg-primary-hover transition-all hover:scale-105 shadow-lg shadow-primary/30"
          >
            Explore Vocabulary
          </Link>
          <Link
            href="/quiz"
            className="flex items-center justify-center h-14 px-8 rounded-full glass border-border font-semibold text-lg hover:bg-white/10 transition-all hover:scale-105"
          >
            Take a Quiz
          </Link>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
          <div className="glass p-6 rounded-2xl border border-border">
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-xl font-bold mb-2">10,000 Words</h3>
            <p className="text-foreground/70">A massive dictionary carefully categorized from A1 to B2.</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-border">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-bold mb-2">120 Quizzes</h3>
            <p className="text-foreground/70">Test your knowledge with multiple choice, matching, and more.</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-border">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-bold mb-2">Fast & Dynamic</h3>
            <p className="text-foreground/70">Powered by Next.js App Router for an instant, premium experience.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

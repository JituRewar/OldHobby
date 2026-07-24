export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center bg-background">
      <div className="max-w-2xl space-y-6">
        <div className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
          Milestone 1 Complete
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-foreground">
          OldHobby E-Commerce Platform
        </h1>
        <p className="text-lg text-muted-foreground">
          Next.js App Router, TypeScript, Tailwind CSS, and Shadcn UI core setup initialized successfully.
        </p>
      </div>
    </main>
  );
}

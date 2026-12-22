export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <p>© {new Date().getFullYear()} DevArena. Built on the MERN stack.</p>
        <p>Clean Architecture · Zod · Socket.io · Cloudinary</p>
      </div>
    </footer>
  );
}

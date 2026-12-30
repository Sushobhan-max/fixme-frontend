export default function LoginBackground() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-15 sm:opacity-20">
      <svg
        className="absolute left-1/2 top-1/2 size-[min(800px,100vw,100vh)] -translate-x-1/2 -translate-y-1/2 animate-pulse"
        viewBox="0 0 100 100"
      >
        <polygon
          points="50,5 95,25 95,75 50,95 5,75 5,25"
          fill="none"
          stroke="#C0392B"
          strokeWidth="0.2"
        />
        <circle cx="50" cy="50" r="30" fill="none" stroke="#8E1A12" strokeWidth="0.1" />
      </svg>
    </div>
  );
}

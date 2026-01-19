import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-br from-[#1a1a2e] to-[#16213e] text-zinc-200">
      <div className="text-center p-8 max-w-xl">
        <h1 className="font-bold text-8xl leading-tight">
          RT Code
        </h1>
        <p className="text-xl text-zinc-400 mb-12">
          Real-time collaborative code editor
        </p>

        <Link
          to="/code"
          className="underline"
        >
          Open Editor
        </Link>
      </div>
    </div>
  );
}
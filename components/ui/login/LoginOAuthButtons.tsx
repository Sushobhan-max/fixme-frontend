import GithubIcon from "./GithubIcon";
import GoogleIcon from "./GoogleIcon";

export default function LoginOAuthButtons() {
  return (
    <div className="flex gap-3 md:gap-4 w-full">
      <button onClick={() => {
        window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/github`;
      }}
        className="flex-1 cursor-pointer flex items-center justify-center gap-2 py-2 glass-panel hover:bg-white/10 transition-colors text-sm rounded-lg">
        <GithubIcon className="w-4 h-4 fill-current" />
        Github
      </button>
      <button onClick={() => window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
        className="flex-1 flex items-center cursor-pointer justify-center gap-2 py-2 glass-panel hover:bg-white/10 transition-colors text-sm rounded-lg">
        <GoogleIcon className="w-4 h-4" />
        Google
      </button>
    </div>
  );
}

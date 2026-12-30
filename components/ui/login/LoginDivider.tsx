interface LoginDividerProps {
  label?: string;
}

export default function LoginDivider({ label = "or continue with" }: LoginDividerProps) {
  return (
    <div className="w-full flex items-center my-6 opacity-50">
      <div className="flex-1 border-t border-white/20" />
      <span className="px-3 text-xs text-[#8888AA]">{label}</span>
      <div className="flex-1 border-t border-white/20" />
    </div>
  );
}

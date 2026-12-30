import Image from "next/image";

interface LoginLogoProps {
  isOtpSent: boolean;
}

export default function LoginLogo({ isOtpSent }: LoginLogoProps) {
  return (
    <div className={`flex flex-col items-center ${isOtpSent ? 'mb-6' : 'mb-8'} `}>
      <div className="w-12 h-12 p-2 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(192,57,43,0.4)] mb-4">
        <Image className="size-full" width={1234} height={1071} src={`${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_IMG}/fixme_logo.png`} alt="logo" />
      </div>
      <h2 className="text-2xl font-bold mb-1">FixMe</h2>
      <p className="text-[#8888AA] text-sm text-center">
        Track your growth,
        Own your life.
      </p>
    </div>
  );
}

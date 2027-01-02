interface RateCapitalsHeaderProps {
  title: string;
  description: string;
}

export default function RateCapitalsHeader({ title, description }: RateCapitalsHeaderProps) {
  return (
    <div className="my-6 text-center sm:my-10">
      <h1 className="mb-3 text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="text-sm text-textSecondary sm:text-base">{description}</p>
    </div>
  );
}

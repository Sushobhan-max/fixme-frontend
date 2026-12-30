import RateCapitalsHeader from "./RateCapitalsHeader";
import CapitalRatingGrid from "./CapitalRatingGrid";

export default function OnboardingStep2() {
  return (
    <div className="my-auto w-full max-w-5xl py-6 sm:py-10">
      <RateCapitalsHeader
        title="Where are you?, Be honest with yourself."
        description="Rate each area of your life from 1 to 10 based on your current satisfaction."
      />
      <CapitalRatingGrid />
      
    </div>
  );
}

import RateCapitalsHeader from "./RateCapitalsHeader";
import HabitSectionsGrid from "./HabitSectionsGrid";

export default function OnboardingStep3() {
  return (
    <div className="mx-auto w-full max-w-4xl py-6 sm:py-10">
      <RateCapitalsHeader
        title="What will you commit to daily?"
        description="Pick habits you will actually do. Start small. You can always edit these later."
      />

      <HabitSectionsGrid />
    </div>
  );
}

import { decrement } from "@/app/store/slice/stepFormSlice";
import { useDispatch } from "react-redux";

const PrevButton = () => {
  const dispatch = useDispatch();

  return (
    <button
      onClick={() => dispatch(decrement())}
      className="cursor-pointer px-6 py-3 text-textSecondary hover:text-white font-medium transition-colors"
    >
      Back
    </button>
  );
};

export default PrevButton;

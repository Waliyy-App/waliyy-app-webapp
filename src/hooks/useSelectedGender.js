import { useAuthContext } from "../context/AuthContext";
import { normalizeGender } from "../utils/gender";

const useSelectedGender = () => {
  const { authLoading, user } = useAuthContext();
  return { gender: normalizeGender(user?.gender), loading: authLoading };
};

export default useSelectedGender;
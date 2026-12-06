import { useEffect, useState } from "react";
import { useAuthContext } from "../context/AuthContext";
import { getChild } from "../services";
import { normalizeGender } from "../utils/gender";

const useSelectedGender = () => {
  const { childId, token } = useAuthContext();
  const [gender, setGender] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setGender(null);

    if (!childId || !token) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    getChild(childId, token)
      .then((response) => {
        if (active) setGender(normalizeGender(response?.data?.gender));
      })
      .catch(() => {
        if (active) setGender(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [childId, token]);

  return { gender, loading };
};

export default useSelectedGender;
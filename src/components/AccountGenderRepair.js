import React, { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import { useAuthContext } from "../context/AuthContext";
import { updateAccountGender } from "../services";
import { normalizeGender } from "../utils/gender";

const AccountGenderRepair = () => {
  const { authLoading, isLoggedIn, token, user, setAccountGender } =
    useAuthContext();
  const [gender, setGender] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const missingGender = !normalizeGender(user?.gender);
  const shouldShow = !authLoading && isLoggedIn && token &&
    user?.role !== "ADMIN" && missingGender;

  const handleSubmit = async () => {
    if (!gender || saving) return;
    setSaving(true);
    setError("");
    try {
      await updateAccountGender(gender, token);
      setAccountGender(gender);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Could not save your gender. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={Boolean(shouldShow)}
      onClose={() => {}}
      disableEscapeKeyDown
      aria-labelledby="account-gender-title"
      aria-describedby="account-gender-description"
    >
      <DialogTitle id="account-gender-title">Confirm your gender</DialogTitle>
      <DialogContent>
        <p id="account-gender-description">
          Select your own gender to continue. This is separate from your child’s
          profile.
        </p>
        <RadioGroup
          aria-label="Your gender"
          name="account-gender"
          value={gender}
          onChange={(event) => setGender(event.target.value)}
        >
          <FormControlLabel value="MALE" control={<Radio />} label="Male" />
          <FormControlLabel value="FEMALE" control={<Radio />} label="Female" />
        </RadioGroup>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleSubmit} disabled={!gender || saving}>
          {saving ? "Saving..." : "Continue"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AccountGenderRepair;
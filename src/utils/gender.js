export const normalizeGender = (gender) => {
  if (typeof gender !== "string") return null;
  const normalized = gender.trim().toUpperCase();
  return normalized === "MALE" || normalized === "FEMALE" ? normalized : null;
};

export const canViewGender = (viewerGender, profileGender) => {
  const viewer = normalizeGender(viewerGender);
  const profile = normalizeGender(profileGender);
  return Boolean(viewer && profile && viewer !== profile);
};
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import { Formik, Form } from "formik";
import { toast } from "react-toastify";
import { TextInput, CheckboxInputTwo } from "../common/form";
import {
  countryOptions,
  citizenshipOptions,
  genotypeOption,
  maritalStatusOption,
  educationOptions,
  employmentStatusOptions,
  salatOptions,
} from "../data/formValues";
import { MultiSelect } from "react-multi-select-component";
import { filterSuitors, getChildPreferences, updateFilter } from "../services";
import { useAuthContext } from "../context/AuthContext";
import { getErrorMessage } from "../utils.js";

const asOptions = (options) =>
  (Array.isArray(options) ? options : []).map((option) =>
    typeof option === "string"
      ? { label: option, value: option }
      : {
          label: option?.label ?? String(option?.value ?? ""),
          value: option?.value ?? option?.label ?? "",
        }
  );

const toSelected = (options, values) => {
  const normalized = asOptions(options);
  const rawValues = Array.isArray(values) ? values : values ? [values] : [];
  const seen = new Set();

  return rawValues
    .map((item) => {
      const value = item && typeof item === "object" ? item.value ?? item.label : item;
      return (
        normalized.find(
          (option) =>
            String(option.value) === String(value) || String(option.label) === String(value)
        ) || { label: String(item?.label ?? value ?? ""), value: value ?? "" }
      );
    })
    .filter((option) => option.label && !seen.has(option.value) && seen.add(option.value));
};

const selectedValues = (items) => (items || []).map((item) => item.value);

const asBool = (value) =>
  value === true || value === "true" || value === 1 || value === "1";

const asText = (value) => (value === undefined || value === null ? "" : value);

const toOptionalNumber = (value) => {
  if (value === undefined || value === null || String(value).trim() === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
};

const sectOptions = [
  { label: "Sunni", value: "SUNNI" },
  { label: "Shi'a", value: "SHIA" },
  { label: "Salafi", value: "SALAFI" },
  { label: "Qadiriyyah", value: "QADIRIYYAH" },
  { label: "Tijaniyyah", value: "TIJANIYYAH" },
];

const multiSelectStrings = (placeholder) => ({
  selectSomeItems: placeholder,
  noOptions: "No results found",
  search: "Search",
  selectAll: "Select all",
  allItemsAreSelected: "All selected",
  clearAll: "Clear",
});

export const Filters = () => {
  const [selectedGenotype, setSelectedGenotype] = useState([]);
  const [selectedMaritalStatus, setSelectedMaritalStatus] = useState([]);
  const [childPref, setChildPref] = useState(null);
  const [selectedLevelOfEdu, setSelectedLevelOfEdu] = useState([]);
  const [selectedEmployment, setSelectedEmployment] = useState([]);
  const [selectedCountries, setSelectedCountries] = useState([]);
  const [selectedCitizenship, setSelectedCitizenship] = useState([]);
  const [selectedSalat, setSelectedSalat] = useState([]);
  const [selectedSect, setSelectedSect] = useState([]);
  const { token } = useAuthContext();
  const childId = localStorage.getItem("childId");
  const location = useLocation();
  const navigate = useNavigate();

  const showBackButton = location.state?.from === "/dashboard";

  const goBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    const getCurrentChild = async () => {
      try {
        const currentChild = await getChildPreferences(token, childId);
        setChildPref(currentChild?.data ?? currentChild ?? null);
      } catch (error) {
        toast.error(getErrorMessage(error, "Could not load your preferences"));
      }
    };

    if (token && childId) getCurrentChild();
  }, [childId, token]);

  useEffect(() => {
    if (!childPref) return;
    setSelectedGenotype(toSelected(genotypeOption, childPref.genotypes ?? childPref.genotype));
    setSelectedMaritalStatus(toSelected(maritalStatusOption, childPref.maritalStatus));
    setSelectedLevelOfEdu(toSelected(educationOptions, childPref.levelOfEducation));
    setSelectedEmployment(toSelected(employmentStatusOptions, childPref.employmentStatus));
    setSelectedCountries(toSelected(countryOptions, childPref.countryOfResidence));
    setSelectedCitizenship(toSelected(citizenshipOptions, childPref.citizenship));
    setSelectedSalat(toSelected(salatOptions, childPref.patternOfSalat));
    setSelectedSect(toSelected(sectOptions, childPref.sect));
  }, [childPref]);

  const initialValues = useMemo(() => ({
    minAge: asText(childPref?.minAge ?? "18"),
    maxAge: asText(childPref?.maxAge),
    genotypes: childPref?.genotypes ?? childPref?.genotype ?? [],
    minHeight: asText(childPref?.minHeight),
    maxHeight: asText(childPref?.maxHeight),
    minWeight: asText(childPref?.minWeight),
    maxWeight: asText(childPref?.maxWeight),
    maritalStatus: childPref?.maritalStatus ?? [],
    levelOfEducation: childPref?.levelOfEducation ?? [],
    employmentStatus: childPref?.employmentStatus ?? [],
    countryOfResidence: childPref?.countryOfResidence ?? [],
    citizenship: childPref?.citizenship ?? [],
    willingnessToRelocate: asBool(childPref?.willingnessToRelocate),
    patternOfSalat: childPref?.patternOfSalat ?? [],
    sect: childPref?.sect ?? [],
    hasChildren: asBool(childPref?.hasChildren),
    isPolygamous: asBool(childPref?.isPolygamous),
    isRevert: asBool(childPref?.isRevert),
    isSmoker: asBool(childPref?.isSmoker),
    isDrinker: asBool(childPref?.isDrinker),
    hasAddictions: asBool(childPref?.hasAddictions),
  }), [childPref]);

  async function handleSubmit(values) {
    const newValues = {
      ...values,
      minAge: toOptionalNumber(values.minAge),
      maxAge: toOptionalNumber(values.maxAge),
      minHeight: toOptionalNumber(values.minHeight),
      maxHeight: toOptionalNumber(values.maxHeight),
      minWeight: toOptionalNumber(values.minWeight),
      maxWeight: toOptionalNumber(values.maxWeight),
      genotypes: selectedValues(selectedGenotype),
      countryOfResidence: selectedValues(selectedCountries),
      employmentStatus: selectedValues(selectedEmployment),
      levelOfEducation: selectedValues(selectedLevelOfEdu),
      citizenship: selectedValues(selectedCitizenship),
      patternOfSalat: selectedValues(selectedSalat),
      sect: selectedValues(selectedSect),
      maritalStatus: selectedValues(selectedMaritalStatus),
    };
    try {
      const res = childPref
        ? await updateFilter(newValues, token, childId)
        : await filterSuitors(newValues, token, childId);
      // Reset persisted pagination/ordering for all paginated pages so they
      // start from page 1 with the freshly filtered recommendations.
      ["dashboardPage", "explorePage", "dashboard_recommendations_order", "explore_profiles_order", "scrollPos"].forEach((key) =>
        sessionStorage.removeItem(key)
      );
      toast.success(res?.message || "Preferences saved");
      navigate("/dashboard");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save preferences"));
    }
  }

  const renderMultiSelect = ({
    name,
    label,
    options,
    value,
    onChange,
    placeholder,
    dropUp = false,
  }) => (
    <div className={`relative flex w-full min-w-0 flex-col focus-within:z-50 ${dropUp ? "rmsc-drop-up" : ""}`}>
      <label className="text-sm font-medium text-[#2D133A]" htmlFor={name}>
        {label}
      </label>
      <MultiSelect
        hasSelectAll
        className="mt-3 w-full max-w-full min-w-0 text-input multi-select"
        options={asOptions(options)}
        value={value}
        onChange={onChange}
        labelledBy={label}
        overrideStrings={multiSelectStrings(placeholder)}
      />
    </div>
  );

  return (
    <Box className="mx-auto w-full max-w-6xl rounded-lg box-shadow-style px-4 py-12 sm:px-8">
      <div className="mb-8 flex flex-col px-0 text-center sm:px-8">
        <p className="font-semibold text-lg sm:text-2xl text-[#2D133A]">
          Set your preference
        </p>
        <p className="text-[#665e6b] text-base sm:text-lg">
          Choose what you want
        </p>
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-10 py-8 px-0 sm:px-8">
        <Formik
          enableReinitialize
          initialValues={initialValues}
          onSubmit={handleSubmit}
        >
          <Form className="flex w-full min-w-0 max-w-full flex-col gap-10">
            <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextInput label="Min Age" name="minAge" type="number" placeholder="18" />
                <TextInput label="Max Age" name="maxAge" type="number" placeholder="Any" />
              </div>
              {renderMultiSelect({
                name: "genotypes",
                label: "Genotype",
                options: genotypeOption,
                value: selectedGenotype,
                onChange: setSelectedGenotype,
                placeholder: "Select genotype",
              })}
            </div>

            <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <TextInput label="Min Height (m)" name="minHeight" type="number" placeholder="Any" />
              <TextInput label="Max Height (m)" name="maxHeight" type="number" placeholder="Any" />
              <TextInput label="Min Weight (kg)" name="minWeight" type="number" placeholder="Any" />
              <TextInput label="Max Weight (kg)" name="maxWeight" type="number" placeholder="Any" />
            </div>

            <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {renderMultiSelect({
                name: "maritalStatus",
                label: "Marital Status",
                options: maritalStatusOption,
                value: selectedMaritalStatus,
                onChange: setSelectedMaritalStatus,
                placeholder: "Select marital status",
              })}
              {renderMultiSelect({
                name: "levelOfEducation",
                label: "Level of Education",
                options: educationOptions,
                value: selectedLevelOfEdu,
                onChange: setSelectedLevelOfEdu,
                placeholder: "Select education level",
              })}
              {renderMultiSelect({
                name: "employmentStatus",
                label: "Employment Status",
                options: employmentStatusOptions,
                value: selectedEmployment,
                onChange: setSelectedEmployment,
                placeholder: "Select employment status",
              })}
            </div>

            <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {renderMultiSelect({
                name: "countryOfResidence",
                label: "Country of Residence",
                options: countryOptions,
                value: selectedCountries,
                onChange: setSelectedCountries,
                placeholder: "Select country",
                dropUp: true,
              })}
              {renderMultiSelect({
                name: "citizenship",
                label: "Nationality",
                options: citizenshipOptions,
                value: selectedCitizenship,
                onChange: setSelectedCitizenship,
                placeholder: "Select nationality",
                dropUp: true,
              })}
              {renderMultiSelect({
                name: "patternOfSalat",
                label: "Pattern of Salat",
                options: salatOptions,
                value: selectedSalat,
                onChange: setSelectedSalat,
                placeholder: "Select salat pattern",
                dropUp: true,
              })}
            </div>

            <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {renderMultiSelect({
                name: "sect",
                label: "Islamic Sect",
                options: sectOptions,
                value: selectedSect,
                onChange: setSelectedSect,
                placeholder: "Select sect",
                dropUp: true,
              })}
            </div>

            <div className="flex w-full min-w-0 flex-wrap gap-4 sm:gap-8">
              <CheckboxInputTwo name="hasChildren">Has Children</CheckboxInputTwo>
              <CheckboxInputTwo name="isPolygamous">Open to polygamy</CheckboxInputTwo>
              <CheckboxInputTwo name="willingnessToRelocate">Willing to relocate</CheckboxInputTwo>
              <CheckboxInputTwo name="isRevert">Revert</CheckboxInputTwo>
              <CheckboxInputTwo name="isSmoker">Smokes</CheckboxInputTwo>
              <CheckboxInputTwo name="isDrinker">Drinks</CheckboxInputTwo>
              <CheckboxInputTwo name="hasAddictions">Has an Addiction</CheckboxInputTwo>
            </div>

            <div className="relative z-10 mt-2 flex w-full min-w-0 flex-col gap-4 border-t border-[#ECE7F3] pt-6 sm:flex-row sm:items-center sm:justify-between">
              {showBackButton && (
                <button
                  type="button"
                  className="h-11 w-full max-w-full rounded-lg border border-[#BA9FFE] font-medium text-[#2D133A] transition-all duration-300 hover:bg-[#2D133A] hover:text-white sm:my-6 sm:w-[250px]"
                  onClick={goBack}
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                className="h-11 w-full max-w-full rounded-lg bg-[#BA9FFE] font-medium text-white transition-all duration-300 hover:bg-[#a37eff] sm:my-6 sm:w-[250px]"
              >
                Submit
              </button>
            </div>
          </Form>
        </Formik>
      </div>
    </Box>
  );
};

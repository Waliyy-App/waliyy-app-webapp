import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { TextInput } from "../common/form";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-toastify";
import axios from "axios";

import { register } from "../services";
import Loader from "../components/Loader";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const initialValues = {
    fname: "",
    lname: "",
    emailAddress: "",
    phoneNumber: "",
    gender: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false, // Added for terms acceptance
    waliPhoneNumber: "",
  };

  const phoneRegExp = /^\+[0-9]+$/;

  const validationSchema = Yup.object({
    fname: Yup.string()
      .min(2, "Must be 5 characters or more")
      .required("Enter Full Name"),
    lname: Yup.string()
      .min(2, "Must be 5 characters or more")
      .required("Enter Full Name"),
    emailAddress: Yup.string()
      .email("Invalid Email Address")
      .required("Enter Email Address"),
    phoneNumber: Yup.string()
      .matches(phoneRegExp, "Must start with a valid country code")
      .min(10, "Too short")
      .max(15, "Too long")
      .required("Required"),
    gender: Yup.string()
      .oneOf(["FEMALE", "MALE"], "Invalid Gender")
      .required("Select Gender"),
    waliPhoneNumber: Yup.string().when("gender", {
      is: "FEMALE",
      then: (schema) => schema
        .matches(phoneRegExp, "Must start with a valid country code")
        .min(10, "Too short")
        .max(15, "Too long")
        .required("Required"),
      otherwise: (schema) => schema.optional(),
    }),
    password: Yup.string()
      .min(8, "Must be 8 characters or more")
      .required("Create a password"),
    confirmPassword: Yup.string()
      .required("Confirm your password")
      .oneOf([Yup.ref("password")], "Passwords do not match"),
    acceptTerms: Yup.boolean()
      .oneOf([true], "You must accept the terms and conditions") // Require checkbox to be checked
      .required("You must accept the terms and conditions"),
  });

  async function checkEmail(email) {
    try {
      const response = await axios.get(
        `https://fakefilter.net/api/is/fakeemail/${email}`
      );
      const result = response?.data;

      if (result?.isFakeDomain === false) {
        return false; // allow signup
      }

      return true; // block signup
    } catch (error) {
      console.error("Email validation error:", error.message || error);
      throw new Error("Could not validate email");
    }
  }

  const handleRegistration = async (values) => {
    setLoading(true);
    const email = values.emailAddress.trim().toLowerCase();
    try {
      const invalidEmail = await checkEmail(email);
      if (!invalidEmail) {
        const data = await register({
          firstName: values.fname,
          lastName: values.lname,
          email,
          phoneNumber: values.phoneNumber,
          gender: values.gender,
          password: values.password,
          confirmPassword: values.confirmPassword,
        });
        localStorage.setItem("temp_gender", values.gender);
        localStorage.setItem("temp_phone", values.phoneNumber);
        localStorage.setItem("temp_email", email);
        localStorage.setItem("pendingVerificationEmail", email);
        if (values.gender === "FEMALE") {
          localStorage.setItem("temp_wali_phone", values.waliPhoneNumber);
        }
        toast.success(data?.message);
        navigate("/verify-email", { state: { email } });
      } else {
        toast.error("Invalid email. Please use a standard email.");
      }
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message || "";

      if (status === 429) {
        toast.error(
          "Too many attempts. Please wait about 5 minutes before trying again."
        );
      } else if (message.toLowerCase().includes("already exists")) {
        // The account may exist but still be unverified. Send the user to the
        // OTP page with their email prefilled instead of leaving them stuck.
        localStorage.setItem("temp_email", email);
        localStorage.setItem("pendingVerificationEmail", email);
        toast.info(
          "An account with this email already exists. Enter the code sent to your email, or tap Resend Code."
        );
        navigate("/verify-otp", { state: { email } });
      } else {
        toast.error(
          message || error.message || "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="w-100 bg-white">
      <div className="mx-auto w-full max-w-[480px] px-4 py-16 sm:px-0 sm:py-24">
        <div className="flex flex-col items-center jutify-center mb-20">
          <p className="text-2xl text-center text-[#2D133A] font-medium mb-8">
            Create your account and begin your journey toward a meaningful, faith centred marriage.
          </p>
          <div className="flex flex-col gap-2 bg-[#c9b3ff] text-[#2D133A] p-6 text-xl rounded">
            <p className="font-bold">
              Sisters can provide Wali or Mahram details after verification.
            </p>
            <p className="font-bold">Brothers should register with their own details.</p>
          </div>
        </div>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={(values) => handleRegistration(values)}
        >
          {({ errors, touched, values, handleChange }) => (
            <Form className="flex flex-col gap-5">
              <TextInput label="First Name*" name="fname" type="text" />
              <TextInput label="Last Name*" name="lname" type="text" />
              <TextInput
                label="Email Address*"
                name="emailAddress"
                type="email"
              />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-[#2D133A]">Gender*</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="MALE"
                      checked={values.gender === "MALE"}
                      onChange={handleChange}
                      className="accent-[#BA9FFE]"
                    />
                    Male
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="FEMALE"
                      checked={values.gender === "FEMALE"}
                      onChange={handleChange}
                      className="accent-[#BA9FFE]"
                    />
                    Female
                  </label>
                </div>
                {errors.gender && touched.gender && (
                  <div className="text-red-600 text-xs">{errors.gender}</div>
                )}
              </div>
              <TextInput
                label="Phone Number*"
                name="phoneNumber"
                type="text"
              />
              {values.gender === "FEMALE" && (
                <TextInput
                  label="Wali/Mahram Phone Number*"
                  name="waliPhoneNumber"
                  type="text"
                />
              )}

              <div className="relative">
                <TextInput
                  label="Password*"
                  name="password"
                  type={showPassword ? "text" : "password"}
                />
                <div
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1 cursor-pointer top-10"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </div>
              </div>

              <div className="relative">
                <TextInput
                  label="Confirm Password*"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                />
                <div
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-1 cursor-pointer top-10"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </div>
              </div>

              {/* Terms and Conditions Checkbox */}
              <div className="flex items-start mt-4">
                <div className="flex items-center h-5">
                  <input
                    id="acceptTerms"
                    name="acceptTerms"
                    type="checkbox"
                    checked={values.acceptTerms}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#BA9FFE] bg-gray-100 border-gray-300 rounded focus:ring-[#BA9FFE]"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="acceptTerms" className="text-[#2D133A]">
                    I agree to the{" "}
                    <Link
                      to="/terms"
                      className="font-medium text-[#7e26aa] hover:underline"
                    >
                      Terms and Conditions
                    </Link>
                  </label>
                  {errors.acceptTerms && touched.acceptTerms && (
                    <div className="text-red-600 text-sm mt-1">
                      {errors.acceptTerms}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="my-6 mb-16 hover:bg-[#a37eff] bg-[#BA9FFE] rounded-lg h-11 text-white font-medium box-shadow-style transition-all duration-300"
              >
                Create account
              </button>
            </Form>
          )}
        </Formik>

        <p className="text-center text-sm">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-[#2D133A] hover:text-[#7e26aa] transition-all duration-300"
          >
            Log in
          </Link>{" "}
        </p>

        <p className="text-center text-sm">
          Back to the{" "}
          <Link
            to="/"
            className="font-bold text-[#2D133A] hover:text-[#7e26aa] transition-all duration-300"
          >
            Website
          </Link>{" "}
        </p>
      </div>
    </div>
  );
};

export default Register;
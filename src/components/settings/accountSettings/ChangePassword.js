import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { Formik, Form } from 'formik';
import { TextInput } from '../../../common/form';
import { changePassword } from '../../../services';
import { useAuthContext } from '../../../context/AuthContext.js';
import { useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../../../utils.js';

const ChangePassword = () => {
  const { token, logOut } = useAuthContext();
  const navigate = useNavigate();
  const [visible, setVisible] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const initialValues = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  const toggleVisibility = (field) =>
    setVisible((current) => ({ ...current, [field]: !current[field] }));

  const handleLogout = async () => {
    await logOut();
    navigate('/');
    toast.success('Please sign in with your new password');
  };

  const handlePasswordChange = async (values) => {
    const { oldPassword, newPassword, confirmPassword } = values;
    try {
      const res = await changePassword(
        { oldPassword, newPassword, confirmPassword },
        token
      );

      toast.success(res?.message || 'Password changed successfully');
      handleLogout();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not change password'));
    }
  };

  const passwordFields = [
    { name: 'oldPassword', label: 'Old Password', autoComplete: 'current-password' },
    { name: 'newPassword', label: 'New Password', autoComplete: 'new-password' },
    { name: 'confirmPassword', label: 'Confirm New Password', autoComplete: 'new-password' },
  ];

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={(values) => handlePasswordChange(values)}
    >
      <Form className="flex flex-col gap-10 px-0 sm:px-8">
        <div className="flex flex-col gap-1">
          <p className="font-medium text-lg text-[#2D133A]">Password</p>
          <p className="text-[#667085] text-sm">Change your password here</p>
          <div className="w-full h-[0.5px] bg-[#e4e7ec9c] my-4" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          {passwordFields.map((field) => (
            <div key={field.name} className="relative w-full min-w-0 max-w-full">
              <TextInput
                label={field.label}
                name={field.name}
                type={visible[field.name] ? 'text' : 'password'}
                autoComplete={field.autoComplete}
                className="pr-16"
              />
              <button
                type="button"
                aria-label={visible[field.name] ? `Hide ${field.label}` : `Show ${field.label}`}
                onClick={() => toggleVisibility(field.name)}
                className="absolute right-2 top-9 text-xs font-bold text-[#7E3FF2] focus:outline-none focus:ring-2 focus:ring-[#BA9FFE]/30 rounded px-1"
              >
                {visible[field.name] ? 'Hide' : 'Show'}
              </button>
            </div>
          ))}
        </div>

        <div className="w-full h-[0.5px] bg-[#e4e7ec9c] my-8" />

        <div className="w-full flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-end items-stretch sm:items-center">
          <button
            type="button"
            className="bg-white text-[#2D133A] hover:text-white hover:bg-[#2D133A] border border-[#2D133A] w-full sm:w-auto min-w-[140px] max-w-full py-[10px] rounded-lg font-medium flex items-center justify-center transition-all duration-300"
          >
            Cancel
          </button>
          <button
            className="bg-[#BA9FFE] hover:bg-[#a37eff] text-white w-full sm:w-auto min-w-[140px] max-w-full py-[10px] rounded-lg font-medium flex items-center justify-center transition-all duration-300"
            type="submit"
          >
            Save Changes
          </button>
        </div>
      </Form>
    </Formik>
  );
};

export default ChangePassword;

import { useField } from 'formik';

/**
 * Keep Formik in charge of value/onChange/onBlur. Caller props such as
 * `defaultValue` or `value` used to override Formik and made typed text freeze.
 */
const splitFieldProps = (props) => {
  const {
    label,
    classname,
    minChars,
    id,
    value,
    defaultValue,
    onChange,
    onBlur,
    name,
    readOnly,
    validate,
    className,
    children,
    ...domProps
  } = props;

  return { id, name, readOnly, domProps, validate, minChars, className };
};

const fieldClass =
  'relative text-input w-full max-w-full min-w-0 h-11 border-b border-b-[#CDD1D0] focus:outline-none focus:border-b focus:border-b-[#BA9FFE] focus:ring-2 focus:ring-[#BA9FFE]/20 rounded-none';

export const TextInput = ({ label, classname, ...props }) => {
  const { id, name, readOnly, domProps, validate, className } = splitFieldProps(props);
  const [field, meta] = useField({ name, validate });
  const inputId = id || field.name;

  return (
    <div className={`flex flex-col w-full min-w-0 max-w-full relative ${classname || ''}`}>
      <label
        className="text-sm font-medium mb-2 text-[#2D133A]"
        htmlFor={inputId}
      >
        {label}
      </label>
      <div className="w-full min-w-0">
        <input
          id={inputId}
          className={`${fieldClass} ${className || ''}`}
          {...domProps}
          {...field}
          readOnly={readOnly}
        />
      </div>

      {meta.touched && meta.error ? (
        <div className="error text-red-600 text-xs">{meta.error}</div>
      ) : null}
    </div>
  );
};

export const CheckboxInput = ({ children, ...props }) => {
  const [field, meta] = useField({ ...props, type: 'checkbox' });
  return (
    <div className="flex flex-col mt-3 min-w-0 max-w-full">
      <label className="checkbox-input flex items-center text-sm font-medium">
        <input className="mr-2" type="checkbox" {...field} {...props} />
        {children}
      </label>
      {meta.touched && meta.error ? (
        <div className="error text-red-600 text-xs">{meta.error}</div>
      ) : null}
    </div>
  );
};

export const CheckboxInputTwo = ({ children, ...props }) => {
  const { name, domProps, validate } = splitFieldProps(props);
  const [field] = useField({ name, validate, type: 'checkbox' });
  return (
    <div className="flex flex-col mt-3 min-w-0 max-w-full">
      <label className="checkbox-input flex items-center text-sm font-medium">
        <input className="mr-2" type="checkbox" {...domProps} {...field} />
        {children}
      </label>
    </div>
  );
};

export const SelectInput = ({ label, classname, children, ...props }) => {
  const { id, name, readOnly, domProps, validate, className } = splitFieldProps(props);
  const [field, meta] = useField({ name, validate });
  const selectId = id || field.name;

  return (
    <div className={`flex flex-col w-full min-w-0 max-w-full relative ${classname || ''}`}>
      <label
        className="text-sm font-medium mb-2 text-[#2D133A]"
        htmlFor={selectId}
      >
        {label}
      </label>
      <select
        id={selectId}
        className={`${fieldClass} disabled:opacity-60 disabled:bg-gray-50 ${className || ''}`}
        {...domProps}
        {...field}
        disabled={readOnly}
        aria-readonly={readOnly || undefined}
      >
        {children}
      </select>
      {meta.touched && meta.error ? (
        <div className="error text-red-600 text-xs">{meta.error}</div>
      ) : null}
    </div>
  );
};

export const TextArea = ({ label, classname, ...props }) => {
  const { id, name, readOnly, domProps, minChars: rawMinChars, validate } = splitFieldProps(props);
  const [field, meta] = useField({ name, validate });
  const inputId = id || field.name;

  const charCount = field.value ? String(field.value).length : 0;
  const minChars = rawMinChars || 20;
  const isBelowMin = charCount < minChars;

  return (
    <div className={`flex flex-col w-full min-w-0 max-w-full relative ${classname || ''}`}>
      <label
        className="text-sm font-medium mb-2 text-[#2D133A]"
        htmlFor={inputId}
      >
        {label}
      </label>

      <div className="w-full min-w-0">
        <textarea
          id={inputId}
          className="relative text-input w-full max-w-full min-w-0 border rounded py-[10px] px-[14px] border-[#CDD1D0] focus:outline-none focus:border focus:border-[#BA9FFE] focus:ring-2 focus:ring-[#BA9FFE]/20"
          {...domProps}
          {...field}
          readOnly={readOnly}
        />
      </div>

      <div className={`text-xs mt-1 ${isBelowMin ? 'text-red-500' : 'text-green-600'}`}>
        {isBelowMin
          ? `At least ${minChars} characters required`
          : `✅ Looks good! You have ${charCount} characters`}
      </div>

      {meta.touched && meta.error ? (
        <div className="error text-red-600 text-xs">{meta.error}</div>
      ) : null}
    </div>
  );
};

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const userSchema = z.object({
  email: z.string().email("Invalid email address"),
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal("")),
  is_active: z.boolean().default(true),
  roles: z.array(z.string()).min(1, "At least one role is required"),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserFormProps {
  initialData?: any;
  onSubmit: (data: UserFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const AVAILABLE_ROLES = ["ADMIN", "MANAGER", "CREATOR", "REVIEWER"];

const UserForm: React.FC<UserFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: initialData ? {
      email: initialData.email,
      full_name: initialData.full_name || "",
      is_active: initialData.is_active,
      roles: initialData.roles.map((r: any) => r.name),
      password: "",
    } : {
      email: "",
      full_name: "",
      is_active: true,
      roles: ["CREATOR"],
      password: "",
    },
  });

  const selectedRoles = watch("roles") || [];

  const handleRoleToggle = (role: string) => {
    if (selectedRoles.includes(role)) {
      setValue("roles", selectedRoles.filter(r => r !== role), { shouldValidate: true });
    } else {
      setValue("roles", [...selectedRoles, role], { shouldValidate: true });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700">Full Name</label>
        <input
          {...register("full_name")}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          placeholder="John Doe"
        />
        {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Email Address</label>
        <input
          {...register("email")}
          type="email"
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          placeholder="user@rtcms.com"
        />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Password {initialData && "(leave blank to keep current)"}
        </label>
        <input
          {...register("password")}
          type="password"
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          placeholder="••••••••"
        />
        {!initialData && errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Assign Roles</label>
        <div className="grid grid-cols-2 gap-3">
          {AVAILABLE_ROLES.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => handleRoleToggle(role)}
              className={`flex items-center px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                selectedRoles.includes(role)
                  ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                  : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              <div className={`h-4 w-4 rounded border flex items-center justify-center mr-2 ${
                selectedRoles.includes(role) ? "bg-indigo-600 border-indigo-600" : "bg-white border-gray-300"
              }`}>
                {selectedRoles.includes(role) && (
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              {role}
            </button>
          ))}
        </div>
        {errors.roles && <p className="text-red-500 text-xs mt-1">{errors.roles.message}</p>}
      </div>

      <div className="flex items-center">
        <input
          {...register("is_active")}
          type="checkbox"
          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
        />
        <label className="ml-2 block text-sm text-gray-900">Active Account</label>
      </div>

      <div className="flex justify-end space-x-3 mt-8 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : initialData ? "Update User" : "Create User"}
        </button>
      </div>
    </form>
  );
};

export default UserForm;

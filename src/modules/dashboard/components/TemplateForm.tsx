import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { clientService } from "@/services/clients";
import { userService } from "@/services/users";

const templateSchema = z.object({
  client_id: z.number().min(1, "Please select a client"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  recurrence_type: z.enum(["DAILY", "WEEKLY", "BIWEEKLY", "MONTHLY", "QUARTERLY", "ANNUALLY"]),
  recurrence_config: z.string().optional(),
  default_assignee_id: z.number().min(1, "Please select a default creator"),
  default_reviewer_id: z.number().min(1, "Please select a default reviewer"),
  is_active: z.boolean().default(true),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

interface TemplateFormProps {
  initialData?: any;
  onSubmit: (data: TemplateFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const TemplateForm: React.FC<TemplateFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const [clients, setClients] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: initialData || {
      recurrence_type: "WEEKLY",
      is_active: true,
    },
  });

  useEffect(() => {
    const loadOptions = async () => {
      // Load Clients
      try {
        const clientsData = await clientService.getAll();
        setClients(clientsData);
        if (initialData) setValue("client_id", initialData.client_id);
      } catch (err) {
        console.error("Failed to load clients", err);
      }

      // Load Users
      try {
        const usersData = await userService.getAll();
        setUsers(usersData);
        if (initialData) {
          setValue("default_assignee_id", initialData.default_assignee_id);
          setValue("default_reviewer_id", initialData.default_reviewer_id);
        }
      } catch (err) {
        console.error("Failed to load users", err);
      }

      setLoadingOptions(false);
    };
    loadOptions();
  }, [initialData, setValue]);

  if (loadingOptions) return <div className="p-4 text-center">Loading options...</div>;

  const creators = users.filter(u => u.roles.some((r: any) => r.name === "CREATOR" || r.name === "ADMIN" || r.name === "MANAGER"));
  const reviewers = users.filter(u => u.roles.some((r: any) => r.name === "REVIEWER" || r.name === "ADMIN" || r.name === "MANAGER"));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 font-bold">Client</label>
          <select
            {...register("client_id", { valueAsNumber: true })}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md bg-gray-50 bg-opacity-50"
          >
            <option value="">Select a Client</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
            ))}
          </select>
          {errors.client_id && <p className="text-red-500 text-xs mt-1">{errors.client_id.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 font-bold">Frequency</label>
          <select
            {...register("recurrence_type")}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md bg-gray-50 bg-opacity-50"
          >
            <option value="DAILY">Daily</option>
            <option value="WEEKLY">Weekly</option>
            <option value="BIWEEKLY">Bi-weekly</option>
            <option value="MONTHLY">Monthly</option>
            <option value="QUARTERLY">Quarterly</option>
            <option value="ANNUALLY">Annually</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 font-bold">Template Title</label>
        <input
          {...register("title")}
          className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-gray-50 bg-opacity-50"
          placeholder="e.g., Weekly SEO Performance Report"
        />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 font-bold">Description / Blueprint Details</label>
        <textarea
          {...register("description")}
          rows={3}
          className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-gray-50 bg-opacity-50"
          placeholder="Detailed instructions for the generated task..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 font-bold">Default Creator</label>
          <select
            {...register("default_assignee_id", { valueAsNumber: true })}
            className="mt-1 block w-full pl-3 pr-10 py-2 border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md bg-gray-50 bg-opacity-50"
          >
            <option value="">Assigned To...</option>
            {creators.map(u => (
              <option key={u.id} value={u.id}>{u.full_name || u.email}</option>
            ))}
          </select>
          {errors.default_assignee_id && <p className="text-red-500 text-xs mt-1">{errors.default_assignee_id.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 font-bold">Default Reviewer</label>
          <select
            {...register("default_reviewer_id", { valueAsNumber: true })}
            className="mt-1 block w-full pl-3 pr-10 py-2 border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md bg-gray-50 bg-opacity-50"
          >
            <option value="">Reviewed By...</option>
            {reviewers.map(u => (
              <option key={u.id} value={u.id}>{u.full_name || u.email}</option>
            ))}
          </select>
          {errors.default_reviewer_id && <p className="text-red-500 text-xs mt-1">{errors.default_reviewer_id.message}</p>}
        </div>
      </div>

      <div className="flex items-center space-x-3 mt-4 bg-indigo-50 bg-opacity-50 p-3 rounded-lg border border-indigo-100">
        <input
          {...register("is_active")}
          type="checkbox"
          className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
        />
        <div>
          <label className="block text-sm font-bold text-gray-900">Active Template</label>
          <p className="text-xs text-gray-500">Uncheck to pause automatic task generation for this blueprint.</p>
        </div>
      </div>

      <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-100">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-lg hover:bg-indigo-700 shadow-md transition-all active:scale-95 disabled:opacity-50"
        >
          {isSubmitting ? "Processing..." : initialData ? "Save Changes" : "Create Blueprint"}
        </button>
      </div>
    </form>
  );
};

export default TemplateForm;

import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Zap, LayoutTemplate } from "lucide-react";
import { templateService } from "@/services/templates";
import { taskService } from "@/services/tasks";
import ClientModal from "./components/ClientModal";
import TemplateForm from "./components/TemplateForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const TemplateManagement = () => {
  const { showToast, ToastContainer } = useToast();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const data = await templateService.getAll();
      setTemplates(data);
    } catch {
      showToast("Failed to load templates.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleFormSubmit = async (formData: any) => {
    setIsSubmitting(true);
    try {
      if (editingTemplate) {
        await templateService.update(editingTemplate.id, formData);
        showToast("Template updated!");
      } else {
        await templateService.create(formData);
        showToast("Template created!");
      }
      setIsModalOpen(false);
      fetchTemplates();
    } catch {
      showToast("Failed to save template.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTemplate = async (id: number) => {
    if (!window.confirm("Delete this template? Existing task instances will remain.")) return;
    try {
      await templateService.delete(id);
      showToast("Template deleted.");
      fetchTemplates();
    } catch {
      showToast("Failed to delete template.", "error");
    }
  };

  const handleGenerateInstance = async (templateId: number) => {
    try {
      await taskService.generate(templateId);
      showToast("Task generated! Check My tasks.");
    } catch {
      showToast("Failed to generate task.", "error");
    }
  };

  return (
    <div>
      {ToastContainer}

      <PageHeader
        title="Templates"
        subtitle="Define recurring task blueprints linked to clients"
        actions={
          <button
            onClick={() => { setEditingTemplate(null); setIsModalOpen(true); }}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand hover:bg-brand-hover text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            New template
          </button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => <div key={i} className="h-48 bg-gray-100 rounded-lg" />)}
        </div>
      ) : templates.length === 0 ? (
        <div className="bg-white rounded-lg border border-dashed border-gray-200 py-16 text-center">
          <LayoutTemplate className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No templates yet</p>
          <p className="text-sm text-gray-400 mt-1">Create a blueprint to automate recurring tasks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white rounded-lg border border-gray-200 shadow-card hover:shadow-card-hover transition-all p-5 group"
            >
              <div className="flex items-start justify-between mb-3">
                <span
                  className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide",
                    tpl.is_active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
                  )}
                >
                  {tpl.recurrence_type}
                </span>
                <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditingTemplate(tpl); setIsModalOpen(true); }}
                    className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-brand"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteTemplate(tpl.id)}
                    className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-semibold text-gray-900 mb-1">{tpl.title}</h3>
              <p className="text-xs text-gray-500 line-clamp-2 min-h-[32px] mb-4">
                {tpl.description || "No description"}
              </p>

              <button
                onClick={() => handleGenerateInstance(tpl.id)}
                className="w-full flex items-center justify-center gap-1.5 py-2 bg-brand-light text-brand text-xs font-medium rounded-md hover:bg-blue-100 transition-colors mb-4"
              >
                <Zap className="w-3.5 h-3.5" />
                Generate task now
              </button>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>{tpl.is_active ? "Active" : "Paused"}</span>
                <span className="text-gray-300">#{tpl.id}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <ClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTemplate ? "Edit template" : "New template"}
      >
        <TemplateForm
          initialData={editingTemplate}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
          isSubmitting={isSubmitting}
        />
      </ClientModal>
    </div>
  );
};

export default TemplateManagement;

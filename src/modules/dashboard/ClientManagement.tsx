import React, { useEffect, useState } from "react";
import { Plus, Search, Mail, Phone, Building2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { clientService } from "@/services/clients";
import ClientModal from "./components/ClientModal";
import ClientForm from "./components/ClientForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import { cn, getInitials } from "@/lib/utils";

const ClientManagement = () => {
  const { showToast, ToastContainer } = useToast();
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const data = await clientService.getAll();
      setClients(data);
    } catch {
      showToast("Failed to load clients.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleFormSubmit = async (formData: any) => {
    setIsSubmitting(true);
    try {
      if (editingClient) {
        await clientService.update(editingClient.id, formData);
        showToast("Client updated successfully!");
      } else {
        await clientService.create(formData);
        showToast("Client added successfully!");
      }
      setIsModalOpen(false);
      fetchClients();
    } catch {
      showToast(editingClient ? "Failed to update client." : "Failed to add client.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClient = async (id: number) => {
    if (!window.confirm("Delete this client? This cannot be undone.")) return;
    try {
      await clientService.delete(id);
      showToast("Client deleted.");
      fetchClients();
    } catch {
      showToast("Failed to delete client.", "error");
    }
  };

  return (
    <div>
      {ToastContainer}

      <PageHeader
        title="Clients"
        subtitle="Manage your client database and contact information"
        actions={
          <button
            onClick={() => { setEditingClient(null); setIsModalOpen(true); }}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand hover:bg-brand-hover text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            New client
          </button>
        }
      />

      {/* Search bar */}
      <div className="relative mb-5 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients..."
          className="w-full h-9 pl-9 pr-3 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/40"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => <div key={i} className="h-36 bg-gray-100 rounded-lg" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-lg border border-dashed border-gray-200 py-16 text-center">
          <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">{search ? "No clients match your search" : "No clients yet"}</p>
          {!search && (
            <button
              onClick={() => { setEditingClient(null); setIsModalOpen(true); }}
              className="mt-3 text-sm text-brand hover:underline"
            >
              Add your first client
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((client) => (
            <div
              key={client.id}
              className="bg-white rounded-lg border border-gray-200 shadow-card hover:shadow-card-hover transition-all duration-200 p-5 group relative"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-light flex items-center justify-center text-brand text-sm font-semibold">
                    {getInitials(client.name)}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{client.name}</h3>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3 h-3" />
                      {client.company || "No company"}
                    </p>
                  </div>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setMenuOpenId(menuOpenId === client.id ? null : client.id)}
                    className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-gray-100 text-gray-400 transition-all"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  {menuOpenId === client.id && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMenuOpenId(null)} />
                      <div className="absolute right-0 top-8 z-20 bg-white rounded-lg shadow-modal border border-gray-200 py-1 min-w-[140px] animate-slide-in">
                        <button
                          onClick={() => { setEditingClient(client); setIsModalOpen(true); setMenuOpenId(null); }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => { handleDeleteClient(client.id); setMenuOpenId(null); }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                {client.email && (
                  <p className="flex items-center gap-2 text-xs text-gray-500">
                    <Mail className="w-3.5 h-3.5 text-gray-400" /> {client.email}
                  </p>
                )}
                {client.phone && (
                  <p className="flex items-center gap-2 text-xs text-gray-500">
                    <Phone className="w-3.5 h-3.5 text-gray-400" /> {client.phone}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span
                  className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide",
                    client.is_active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
                  )}
                >
                  {client.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <ClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClient ? "Edit client" : "New client"}
      >
        <ClientForm
          initialData={editingClient}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
          isSubmitting={isSubmitting}
        />
      </ClientModal>
    </div>
  );
};

export default ClientManagement;

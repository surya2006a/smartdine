import { useState, useEffect } from "react";
import { toast } from "sonner";
import { addressApi } from "../../api/addressApi";
import { MAX_ADDRESSES } from "../../utils/constants";

const EMPTY_FORM = { label: "", address: "", city: "", state: "", pincode: "" };

const AddressPage = () => {
  const [addresses, setAddresses]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [editId, setEditId]         = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [saving, setSaving]         = useState(false);

  useEffect(() => {
    addressApi.getAll()
      .then(({ data }) => setAddresses(data))  // backend returns Address[] directly
      .catch(() => toast.error("Failed to load addresses"))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setShowForm(true);
  };

  const openEdit = (addr) => {
    setForm({
      label:   addr.label,
      address: addr.address,
      city:    addr.city,
      state:   addr.state,
      pincode: addr.pincode,
    });
    setEditId(addr._id);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        // PUT /addresses/:addressId → returns full Address[]
        const { data } = await addressApi.update(editId, form);
        setAddresses(data);
        toast.success("Address updated");
      } else {
        // POST /addresses → returns full Address[]
        const { data } = await addressApi.add(form);
        setAddresses(data);
        toast.success("Address added");
      }
      setShowForm(false);
      setEditId(null);
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to save address");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this address?")) return;
    try {
      // DELETE /addresses/:addressId → returns full Address[]
      const { data } = await addressApi.delete(id);
      setAddresses(data);
      toast.success("Address removed");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to delete");
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading…</div>;

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Addresses</h1>
        {addresses.length < MAX_ADDRESSES && !showForm && (
          <button
            onClick={openAdd}
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm px-4 py-2 rounded-lg font-medium"
          >
            + Add address
          </button>
        )}
      </div>

      {addresses.length === MAX_ADDRESSES && !showForm && (
        <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-4">
          You've reached the maximum of {MAX_ADDRESSES} addresses. Delete one to add a new one.
        </p>
      )}

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSave} className="bg-white border border-gray-200 rounded-xl p-4 mb-6 space-y-3">
          <h3 className="font-semibold text-gray-900">{editId ? "Edit address" : "New address"}</h3>

          {[
            { name: "label",   label: "Label",        placeholder: "Home, Work…" },
            { name: "address", label: "Street address", placeholder: "123 Main St" },
            { name: "city",    label: "City",           placeholder: "Bangalore" },
            { name: "state",   label: "State",          placeholder: "Karnataka" },
            { name: "pincode", label: "Pincode",        placeholder: "560001" },
          ].map(({ name, label, placeholder }) => (
            <div key={name}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
              <input
                type="text"
                name={name}
                value={form[name]}
                onChange={handleChange}
                required
                placeholder={placeholder}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
          ))}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-medium py-2 rounded-lg text-sm"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditId(null); }}
              className="flex-1 border border-gray-300 text-gray-600 hover:bg-gray-50 py-2 rounded-lg text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Address list */}
      {addresses.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">📍</p>
          <p>No addresses saved yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((addr) => (
            <div key={addr._id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-900">{addr.label}</p>
                  <p className="text-sm text-gray-600 mt-0.5">{addr.address}</p>
                  <p className="text-sm text-gray-500">{addr.city}, {addr.state} — {addr.pincode}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(addr)}
                    className="text-xs text-blue-500 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(addr._id)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AddressPage;

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { settingsApi } from "../../api/settingsApi";
import { formatDate } from "../../utils/formatDate";

const SettingsPage = () => {
  const [settings, setSettings]   = useState(null);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);

  // Closure form
  const [showClosureForm, setShowClosureForm] = useState(false);
  const [closure, setClosure]                 = useState({ startDate: "", endDate: "", reason: "" });
  const [addingClosure, setAddingClosure]     = useState(false);

  useEffect(() => {
    // GET /settings is public but we need full settings for owner — use PUT settings endpoint response
    // Actually owner sees same GET /settings response + closures come from PUT response
    // We just call GET /settings — it returns the public view (closures not included in public response)
    // For closures, we need to track them separately
    // The settingsController returns closures only in updateSettings (via settings object)
    // ⚠️ GET /settings public response doesn't include closures[] — only update/add/delete closures do
    // So we call getSettings to get general settings, then show closure form separately
    settingsApi.getSettings()
      .then(({ data }) => setSettings(data))
      .catch(() => toast.error("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (field) => {
    const updated = { [field]: !settings[field] };
    try {
      await settingsApi.updateSettings(updated);
      setSettings((p) => ({ ...p, ...updated }));
      toast.success("Settings updated");
    } catch {
      toast.error("Update failed");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.updateSettings({
        restaurantName:      settings.restaurantName,
        defaultPrepTime:     settings.defaultPrepTime,
        defaultDeliveryTime: settings.defaultDeliveryTime,
        deliveryRadius:      settings.deliveryRadius,
      });
      toast.success("Settings saved");
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleAddClosure = async (e) => {
    e.preventDefault();
    setAddingClosure(true);
    try {
      await settingsApi.addClosure(closure);
      toast.success("Closure added");
      setClosure({ startDate: "", endDate: "", reason: "" });
      setShowClosureForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Failed to add closure");
    } finally {
      setAddingClosure(false);
    }
  };

  if (loading || !settings) return <div className="p-8 text-gray-400">Loading…</div>;

  return (
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Restaurant settings</h1>

      {/* Restaurant name */}
      <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4 space-y-4">
        <h3 className="font-semibold text-gray-900">General</h3>
        <div>
          <label className="text-xs font-medium text-gray-500">Restaurant name</label>
          <input
            value={settings.restaurantName}
            onChange={(e) => setSettings((p) => ({ ...p, restaurantName: e.target.value }))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { key: "defaultPrepTime",     label: "Prep time (min)" },
            { key: "defaultDeliveryTime", label: "Delivery time (min)" },
            { key: "deliveryRadius",      label: "Delivery radius (km)" },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="text-xs font-medium text-gray-500">{label}</label>
              <input type="number" value={settings[key]}
                onChange={(e) => setSettings((p) => ({ ...p, [key]: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
          ))}
        </div>
        <button onClick={handleSave} disabled={saving}
          className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-5 py-2 rounded-lg text-sm font-medium">
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>

      {/* Toggles */}
      <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4 space-y-3">
        <h3 className="font-semibold text-gray-900">Availability</h3>
        {[
          { key: "isOpen",          label: "Restaurant open",    sub: "Customers can place orders" },
          { key: "deliveryEnabled", label: "Delivery available", sub: "Show delivery option at checkout" },
          { key: "dineInEnabled",   label: "Dine-in available",  sub: "Show dine-in option at checkout" },
        ].map(({ key, label, sub }) => (
          <div key={key} className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">{label}</p>
              <p className="text-xs text-gray-400">{sub}</p>
            </div>
            <button
              onClick={() => handleToggle(key)}
              className={`relative w-10 h-5 rounded-full transition-colors ${settings[key] ? "bg-orange-500" : "bg-gray-300"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${settings[key] ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>
        ))}
      </div>

      {/* Closures */}
      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Closure dates</h3>
          <button onClick={() => setShowClosureForm((v) => !v)} className="text-xs text-orange-500 hover:underline">
            + Add closure
          </button>
        </div>
        <p className="text-xs text-gray-400 mb-3">Restaurant will be automatically closed on these dates.</p>

        {showClosureForm && (
          <form onSubmit={handleAddClosure} className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium text-gray-600">Start date</label>
                <input type="date" value={closure.startDate} onChange={(e) => setClosure((p) => ({ ...p, startDate: e.target.value }))} required
                  className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm mt-1 focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">End date</label>
                <input type="date" value={closure.endDate} onChange={(e) => setClosure((p) => ({ ...p, endDate: e.target.value }))} required
                  className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm mt-1 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Reason (optional)</label>
              <input value={closure.reason} onChange={(e) => setClosure((p) => ({ ...p, reason: e.target.value }))} placeholder="Holiday, renovation…"
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm mt-1 focus:outline-none" />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={addingClosure} className="flex-1 bg-orange-500 text-white text-sm py-1.5 rounded-lg disabled:opacity-60">
                {addingClosure ? "Adding…" : "Add"}
              </button>
              <button type="button" onClick={() => setShowClosureForm(false)} className="flex-1 border text-sm py-1.5 rounded-lg text-gray-600">
                Cancel
              </button>
            </div>
          </form>
        )}

        <p className="text-xs text-gray-400 text-center py-2">
          Closure dates are managed by the backend. Use the form above to add new ones.
        </p>
      </div>
    </div>
  );
};

export default SettingsPage;

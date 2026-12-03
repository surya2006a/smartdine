import { useState, useEffect } from "react";
import { toast } from "sonner";
import { couponApi } from "../../api/couponApi";
import { formatExpiry, isExpired } from "../../utils/formatDate";

const EMPTY = {
  code: "",
  discountType: "percent",
  discountValue: "",
  minOrderAmount: 0,
  expiresAt: "",
};

const CouponManagementPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // ─────────────────────────────────────────────
  // Load coupons
  // ─────────────────────────────────────────────

  const load = async () => {
    try {
      const { data } = await couponApi.getAll();
      setCoupons(data);
    } catch {
      toast.error("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ─────────────────────────────────────────────
  // Form
  // ─────────────────────────────────────────────

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ─────────────────────────────────────────────
  // Open create drawer
  // ─────────────────────────────────────────────

  const openCreate = () => {
    setForm(EMPTY);
    setEditId(null);
    setDrawerOpen(true);
  };

  // ─────────────────────────────────────────────
  // Open edit drawer
  // ─────────────────────────────────────────────

  const openEdit = (coupon) => {
    setForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minOrderAmount: coupon.minOrderAmount,
      expiresAt: coupon.expiresAt.split("T")[0],
      isActive: coupon.isActive,
    });

    setEditId(coupon._id);
    setDrawerOpen(true);
  };

  // ─────────────────────────────────────────────
  // Close drawer
  // ─────────────────────────────────────────────

  const closeDrawer = () => {
    if (saving) return;

    setDrawerOpen(false);
    setEditId(null);
    setForm(EMPTY);
  };

  // ─────────────────────────────────────────────
  // Create / Update
  // ─────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);

    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount),
      };

      if (editId) {
        await couponApi.update(editId, payload);
        toast.success("Coupon updated");
      } else {
        await couponApi.create(payload);
        toast.success("Coupon created");
      }

      setDrawerOpen(false);
      setEditId(null);
      setForm(EMPTY);

      await load();
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          "Save failed"
      );
    } finally {
      setSaving(false);
    }
  };

  // ─────────────────────────────────────────────
  // Activate / Deactivate
  // ─────────────────────────────────────────────

  const handleToggle = async (coupon) => {
    try {
      await couponApi.update(coupon._id, {
        isActive: !coupon.isActive,
      });

      setCoupons((prev) =>
        prev.map((item) =>
          item._id === coupon._id
            ? {
                ...item,
                isActive: !item.isActive,
              }
            : item
        )
      );

      toast.success(
        coupon.isActive
          ? "Coupon deactivated"
          : "Coupon activated"
      );
    } catch {
      toast.error("Toggle failed");
    }
  };

  // ─────────────────────────────────────────────
  // Delete
  // ─────────────────────────────────────────────

  const handleDelete = async (id) => {
    if (!confirm("Delete this coupon?")) {
      return;
    }

    setDeletingId(id);

    try {
      await couponApi.delete(id);

      setCoupons((prev) =>
        prev.filter(
          (coupon) => coupon._id !== id
        )
      );

      toast.success("Coupon deleted");
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          "Delete failed"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      {/* MAIN PAGE */}

      <div className="p-6">

        {/* Header */}

        <div className="flex items-start justify-between mb-6">

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Coupons
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Create and manage discount coupons.
            </p>
          </div>

          <button
            onClick={openCreate}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + Create coupon
          </button>

        </div>

        {/* Coupons list */}

        {loading ? (

          <div className="text-center py-8 text-gray-400">
            Loading…
          </div>

        ) : (

          <div className="bg-white rounded-xl border border-gray-100 divide-y">

            {coupons.length === 0 ? (

              <div className="text-center py-12">

                <div className="text-4xl mb-3">
                  🎟️
                </div>

                <p className="font-medium text-gray-700">
                  No coupons yet
                </p>

                <p className="text-sm text-gray-400 mt-1">
                  Create your first discount coupon.
                </p>

                <button
                  onClick={openCreate}
                  className="mt-4 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  + Create coupon
                </button>

              </div>

            ) : (

              coupons.map((coupon) => (

                <div
                  key={coupon._id}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition"
                >

                  {/* Coupon icon */}

                  <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-xl shrink-0">
                    🎟️
                  </div>

                  {/* Information */}

                  <div className="flex-1 min-w-0">

                    <div className="flex items-center gap-2">

                      <span className="font-mono font-bold text-orange-500">
                        {coupon.code}
                      </span>

                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          coupon.isActive &&
                          !isExpired(coupon.expiresAt)
                            ? "bg-green-100 text-green-700"
                            : isExpired(coupon.expiresAt)
                              ? "bg-red-100 text-red-600"
                              : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {isExpired(coupon.expiresAt)
                          ? "Expired"
                          : coupon.isActive
                            ? "Active"
                            : "Inactive"}
                      </span>

                    </div>

                    <p className="text-xs text-gray-500 mt-1">

                      {coupon.discountType === "flat"
                        ? `₹${coupon.discountValue} off`
                        : `${coupon.discountValue}% off`}

                      {coupon.minOrderAmount > 0 &&
                        ` · min ₹${coupon.minOrderAmount}`}

                      {` · expires ${formatExpiry(
                        coupon.expiresAt
                      )}`}

                    </p>

                  </div>

                  {/* Actions */}

                  <div className="flex items-center gap-3 shrink-0">

                    <button
                      onClick={() =>
                        handleToggle(coupon)
                      }
                      disabled={isExpired(
                        coupon.expiresAt
                      )}
                      className={`text-xs px-3 py-1 rounded-full border transition disabled:opacity-40 disabled:cursor-not-allowed ${
                        coupon.isActive
                          ? "border-red-200 text-red-500 hover:bg-red-50"
                          : "border-green-200 text-green-600 hover:bg-green-50"
                      }`}
                    >
                      {coupon.isActive
                        ? "Deactivate"
                        : "Activate"}
                    </button>

                    <button
                      onClick={() =>
                        openEdit(coupon)
                      }
                      className="text-xs text-blue-500 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(coupon._id)
                      }
                      disabled={
                        deletingId === coupon._id
                      }
                      className="text-xs text-red-500 hover:underline disabled:opacity-50"
                    >
                      {deletingId === coupon._id
                        ? "…"
                        : "Delete"}
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

        )}

      </div>

      {/* BACKDROP */}

      <div
        onClick={closeDrawer}
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${
          drawerOpen
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* RIGHT DRAWER */}

      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[460px] bg-white z-50 shadow-2xl transform transition-transform duration-300 ease-in-out ${
          drawerOpen
            ? "translate-x-0"
            : "translate-x-full"
        }`}
      >

        <form
          onSubmit={handleSubmit}
          className="h-full flex flex-col"
        >

          {/* Drawer header */}

          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">

            <div>

              <h2 className="text-xl font-bold text-gray-900">
                {editId
                  ? "Edit coupon"
                  : "Create coupon"}
              </h2>

              <p className="text-xs text-gray-400 mt-1">
                {editId
                  ? "Update this discount coupon."
                  : "Create a new discount for your customers."}
              </p>

            </div>

            <button
              type="button"
              onClick={closeDrawer}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-xl"
            >
              ×
            </button>

          </div>

          {/* Drawer body */}

          <div className="flex-1 overflow-y-auto p-6 space-y-5">

            {/* Code */}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Coupon code *
              </label>

              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                required
                placeholder="SAVE20"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 uppercase"
              />

              <p className="text-xs text-gray-400 mt-1.5">
                Customers will enter this code at checkout.
              </p>

            </div>

            {/* Discount type */}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Discount type *
              </label>

              <select
                name="discountType"
                value={form.discountType}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                <option value="percent">
                  Percentage (%)
                </option>

                <option value="flat">
                  Flat amount (₹)
                </option>
              </select>

            </div>

            {/* Discount value */}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Discount value (
                {form.discountType === "percent"
                  ? "%"
                  : "₹"}
                ) *
              </label>

              <input
                type="number"
                name="discountValue"
                value={form.discountValue}
                onChange={handleChange}
                required
                min={1}
                max={
                  form.discountType === "percent"
                    ? 100
                    : undefined
                }
                placeholder={
                  form.discountType === "percent"
                    ? "20"
                    : "100"
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />

            </div>

            {/* Minimum order */}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Minimum order amount (₹)
              </label>

              <input
                type="number"
                name="minOrderAmount"
                value={form.minOrderAmount}
                onChange={handleChange}
                min={0}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />

              <p className="text-xs text-gray-400 mt-1.5">
                Use 0 if there is no minimum order.
              </p>

            </div>

            {/* Expiry */}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Expiry date *
              </label>

              <input
                type="date"
                name="expiresAt"
                value={form.expiresAt}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />

            </div>

          </div>

          {/* Footer */}

          <div className="border-t border-gray-100 p-5 flex gap-3 bg-white">

            <button
              type="button"
              onClick={closeDrawer}
              disabled={saving}
              className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition"
            >
              {saving
                ? "Saving…"
                : editId
                  ? "Save changes"
                  : "Create coupon"}
            </button>

          </div>

        </form>

      </div>
    </>
  );
};

export default CouponManagementPage;
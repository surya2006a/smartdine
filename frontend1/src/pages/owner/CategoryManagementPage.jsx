import { useEffect, useState } from "react";
import { toast } from "sonner";
import { categoryApi } from "../../api/categoryApi";

const EMPTY_FORM = {
  name: "",
  sortOrder: 0,
  image: null,
};

const CategoryManagementPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [preview, setPreview] = useState("");

  // ─────────────────────────────────────────────────────────────
  // Load categories
  // ─────────────────────────────────────────────────────────────

  const loadCategories = async () => {
    setLoading(true);

    try {
      const { data } = await categoryApi.getAllForOwner();
      setCategories(data);
    } catch (err) {
      toast.error(
        err.response?.data?.message ?? "Failed to load categories"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Drawer
  // ─────────────────────────────────────────────────────────────

  const openAddDrawer = () => {
    setEditingCategory(null);

    setForm({
      name: "",
      sortOrder: 0,
      image: null,
    });

    setPreview("");
    setDrawerOpen(true);
  };

  const openEditDrawer = (category) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      sortOrder: category.sortOrder ?? 0,
      image: null,
    });

    setPreview(category.image ?? "");
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    if (saving) return;

    setDrawerOpen(false);
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setPreview("");
  };

  // ─────────────────────────────────────────────────────────────
  // Image
  // ─────────────────────────────────────────────────────────────

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setForm((prev) => ({
      ...prev,
      image: file,
    }));

    setPreview(URL.createObjectURL(file));
  };

  // ─────────────────────────────────────────────────────────────
  // Create / Update
  // ─────────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    const formData = new FormData();

    formData.append("name", form.name.trim());
    formData.append("sortOrder", form.sortOrder);

    if (form.image) {
      formData.append("image", form.image);
    }

    setSaving(true);

    try {
      if (editingCategory) {
        await categoryApi.update(
          editingCategory._id,
          formData
        );

        toast.success("Category updated");
      } else {
        await categoryApi.create(formData);

        toast.success("Category created");
      }

      setDrawerOpen(false);
      setEditingCategory(null);
      setForm(EMPTY_FORM);
      setPreview("");

      await loadCategories();
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          "Failed to save category"
      );
    } finally {
      setSaving(false);
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Activate / Deactivate
  // ─────────────────────────────────────────────────────────────

  const handleToggleActive = async (category) => {
    const formData = new FormData();

    formData.append(
      "isActive",
      String(!category.isActive)
    );

    try {
      await categoryApi.update(
        category._id,
        formData
      );

      toast.success(
        category.isActive
          ? "Category deactivated"
          : "Category activated"
      );

      await loadCategories();
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          "Failed to update category"
      );
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Delete
  // ─────────────────────────────────────────────────────────────

  const handleDelete = async (category) => {
    if (!confirm(`Delete "${category.name}"?`)) {
      return;
    }

    setDeletingId(category._id);

    try {
      await categoryApi.delete(category._id);

      toast.success("Category deleted");

      await loadCategories();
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
      {/* ─────────────────────────────────────────────────────── */}
      {/* MAIN PAGE */}
      {/* ─────────────────────────────────────────────────────── */}

      <div className="p-6">

        {/* Header */}

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Categories
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Manage the categories shown in your food menu.
            </p>
          </div>

          <button
            onClick={openAddDrawer}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            + Add category
          </button>
        </div>

        {/* Category list */}

        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">

          {loading ? (

            <div className="p-8 text-center text-gray-400">
              Loading…
            </div>

          ) : categories.length === 0 ? (

            <div className="p-12 text-center">

              <div className="text-4xl mb-3">
                🍽️
              </div>

              <p className="font-medium text-gray-700">
                No categories yet
              </p>

              <p className="text-sm text-gray-400 mt-1">
                Create your first food category.
              </p>

              <button
                onClick={openAddDrawer}
                className="mt-4 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                + Add category
              </button>

            </div>

          ) : (

            <div className="divide-y divide-gray-100">

              {categories.map((category) => (

                <div
                  key={category._id}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition"
                >

                  {/* Image */}

                  <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden shrink-0">

                    {category.image ? (

                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover"
                      />

                    ) : (

                      <span className="flex items-center justify-center h-full text-2xl">
                        🍽️
                      </span>

                    )}

                  </div>

                  {/* Name */}

                  <div className="flex-1 min-w-0">

                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {category.name}
                    </p>

                    <p className="text-xs text-gray-400 mt-0.5">
                      Sort order: {category.sortOrder ?? 0}
                    </p>

                  </div>

                  {/* Status */}

                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${
                      category.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {category.isActive
                      ? "Active"
                      : "Inactive"}
                  </span>

                  {/* Actions */}

                  <div className="flex items-center gap-3 shrink-0">

                    <button
                      onClick={() =>
                        handleToggleActive(category)
                      }
                      className="text-xs text-orange-500 hover:underline"
                    >
                      {category.isActive
                        ? "Deactivate"
                        : "Activate"}
                    </button>

                    <button
                      onClick={() =>
                        openEditDrawer(category)
                      }
                      className="text-xs text-blue-500 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(category)
                      }
                      disabled={
                        deletingId === category._id
                      }
                      className="text-xs text-red-500 hover:underline disabled:opacity-50"
                    >
                      {deletingId === category._id
                        ? "…"
                        : "Delete"}
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>
      </div>

      {/* ─────────────────────────────────────────────────────── */}
      {/* DRAWER BACKDROP */}
      {/* ─────────────────────────────────────────────────────── */}

      <div
        onClick={closeDrawer}
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${
          drawerOpen
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* ─────────────────────────────────────────────────────── */}
      {/* RIGHT DRAWER */}
      {/* ─────────────────────────────────────────────────────── */}

      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[430px] bg-white z-50 shadow-2xl transform transition-transform duration-300 ease-in-out ${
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
                {editingCategory
                  ? "Edit category"
                  : "Add category"}
              </h2>

              <p className="text-xs text-gray-400 mt-1">
                {editingCategory
                  ? "Update this menu category."
                  : "Create a new menu category."}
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

          <div className="flex-1 overflow-y-auto p-6 space-y-6">

            {/* Image */}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category image
              </label>

              <div className="flex items-center gap-4">

                <div className="w-24 h-24 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">

                  {preview ? (

                    <img
                      src={preview}
                      alt="Category preview"
                      className="w-full h-full object-cover"
                    />

                  ) : (

                    <span className="text-3xl">
                      📷
                    </span>

                  )}

                </div>

                <div>

                  <label className="inline-block cursor-pointer border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-medium text-gray-700">

                    Choose image

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />

                  </label>

                  <p className="text-xs text-gray-400 mt-2">
                    JPG, PNG or WebP
                  </p>

                </div>

              </div>

            </div>

            {/* Category name */}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Category name *
              </label>

              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="e.g. Pizza"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />

            </div>

            {/* Sort order */}

            <div>

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Sort order
              </label>

              <input
                type="number"
                min="0"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    sortOrder: e.target.value,
                  }))
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />

              <p className="text-xs text-gray-400 mt-2">
                Lower numbers appear first in the menu.
              </p>

            </div>

          </div>

          {/* Drawer footer */}

          <div className="border-t border-gray-100 p-5 flex gap-3">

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
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
            >
              {saving
                ? "Saving…"
                : editingCategory
                  ? "Save changes"
                  : "Create category"}
            </button>

          </div>

        </form>

      </div>
    </>
  );
};

export default CategoryManagementPage;
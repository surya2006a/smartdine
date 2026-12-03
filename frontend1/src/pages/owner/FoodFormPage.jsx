import { useState, useEffect } from "react";
import { toast } from "sonner";
import { foodApi } from "../../api/foodApi";
import { categoryApi } from "../../api/categoryApi";
import { FOOD_TYPES } from "../../utils/constants";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  category: "",
  foodType: "Veg",
  isAvailable: "true",
};

const FoodFormPage = ({
  open,
  food = null,
  onClose,
  onSaved,
}) => {
  const isEdit = Boolean(food);

  const [form, setForm] = useState(EMPTY_FORM);
  const [addOns, setAddOns] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] =
    useState(false);

  // ─────────────────────────────────────────────────────────────
  // Load categories whenever drawer opens
  // ─────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!open) return;

    const loadCategories = async () => {
      setCategoriesLoading(true);

      try {
        const { data } =
          await categoryApi.getAllForOwner();

        setCategories(data);
      } catch (err) {
        toast.error(
          err.response?.data?.message ??
            "Failed to load categories"
        );
      } finally {
        setCategoriesLoading(false);
      }
    };

    loadCategories();
  }, [open]);

  // ─────────────────────────────────────────────────────────────
  // Fill form for Add / Edit
  // ─────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!open) return;

    if (food) {
      setForm({
        name: food.name ?? "",
        description: food.description ?? "",
        price: String(food.price ?? ""),

        category:
          typeof food.category === "object"
            ? food.category?._id ?? ""
            : food.category ?? "",

        foodType: food.foodType ?? "Veg",
        isAvailable: String(
          food.isAvailable ?? true
        ),
      });

      setAddOns(food.addOns ?? []);
      setPreview(food.image ?? "");
      setImageFile(null);
    } else {
      setForm(EMPTY_FORM);
      setAddOns([]);
      setPreview("");
      setImageFile(null);
    }
  }, [open, food]);

  // ─────────────────────────────────────────────────────────────
  // Form changes
  // ─────────────────────────────────────────────────────────────

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // ─────────────────────────────────────────────────────────────
  // Image
  // ─────────────────────────────────────────────────────────────

  const handleImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  // ─────────────────────────────────────────────────────────────
  // Add-ons
  // ─────────────────────────────────────────────────────────────

  const addAddOn = () => {
    setAddOns((prev) => [
      ...prev,
      {
        name: "",
        price: 0,
      },
    ]);
  };

  const removeAddOn = (index) => {
    setAddOns((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const updateAddOn = (
    index,
    field,
    value
  ) => {
    setAddOns((prev) =>
      prev.map((addOn, i) =>
        i === index
          ? {
              ...addOn,
              [field]: value,
            }
          : addOn
      )
    );
  };

  // ─────────────────────────────────────────────────────────────
  // Close
  // ─────────────────────────────────────────────────────────────

  const handleClose = () => {
    if (saving) return;

    onClose();
  };

  // ─────────────────────────────────────────────────────────────
  // Submit
  // ─────────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.category) {
      toast.error("Please select a category");
      return;
    }

    setSaving(true);

    try {
      const fd = new FormData();

      fd.append("name", form.name);
      fd.append(
        "description",
        form.description
      );
      fd.append("price", form.price);

      // Category ObjectId
      fd.append("category", form.category);

      fd.append(
        "foodType",
        form.foodType
      );

      fd.append(
        "isAvailable",
        form.isAvailable
      );

      fd.append(
        "addOns",
        JSON.stringify(
          addOns.filter((addOn) =>
            addOn.name.trim()
          )
        )
      );

      if (imageFile) {
        fd.append("image", imageFile);
      }

      if (isEdit) {
        await foodApi.update(
          food._id,
          fd
        );

        toast.success("Food updated");
      } else {
        await foodApi.create(fd);

        toast.success("Food created");
      }

      onClose();

      if (onSaved) {
        await onSaved();
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          "Save failed"
      );
    } finally {
      setSaving(false);
    }
  };

  // Active categories can be selected.
  // During edit, keep current category available even
  // if it has since been deactivated.

  const selectableCategories =
    categories.filter(
      (category) =>
        category.isActive ||
        category._id === form.category
    );

  return (
    <>
      {/* BACKDROP */}

      <div
        onClick={handleClose}
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${
          open
            ? "opacity-100"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* DRAWER */}

      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[560px] bg-white z-50 shadow-2xl transform transition-transform duration-300 ease-in-out ${
          open
            ? "translate-x-0"
            : "translate-x-full"
        }`}
      >
        <form
          onSubmit={handleSubmit}
          className="h-full flex flex-col"
        >
          {/* HEADER */}

          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isEdit
                  ? "Edit food"
                  : "Add food"}
              </h2>

              <p className="text-xs text-gray-400 mt-1">
                {isEdit
                  ? "Update this food item."
                  : "Add a new item to your menu."}
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-xl"
            >
              ×
            </button>
          </div>

          {/* BODY */}

          <div className="flex-1 overflow-y-auto p-6 space-y-5">

            {/* IMAGE */}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Food image
              </label>

              <div className="flex items-center gap-4">

                <div className="w-24 h-24 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">

                  {preview ? (
                    <img
                      src={preview}
                      alt="Food preview"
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
                      accept="image/*"
                      onChange={handleImage}
                      className="hidden"
                    />
                  </label>

                  <p className="text-xs text-gray-400 mt-2">
                    JPG, PNG or WebP
                  </p>
                </div>

              </div>
            </div>

            {/* NAME */}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Name *
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                minLength={2}
                placeholder="e.g. Margherita Pizza"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>

            {/* DESCRIPTION */}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                minLength={5}
                rows={3}
                placeholder="Describe the food..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
              />
            </div>

            {/* PRICE + CATEGORY */}

            <div className="grid grid-cols-2 gap-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Price (₹) *
                </label>

                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  required
                  min={0}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Category *
                </label>

                {categoriesLoading ? (
                  <div className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-400">
                    Loading…
                  </div>
                ) : categories.length === 0 ? (
                  <div className="border border-red-200 bg-red-50 rounded-lg px-3 py-2 text-xs text-red-500">
                    Create a category first.
                  </div>
                ) : (
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    <option value="">
                      Select category
                    </option>

                    {selectableCategories.map(
                      (category) => (
                        <option
                          key={category._id}
                          value={category._id}
                        >
                          {category.name}
                          {!category.isActive
                            ? " (Inactive)"
                            : ""}
                        </option>
                      )
                    )}
                  </select>
                )}
              </div>

            </div>

            {/* TYPE + AVAILABILITY */}

            <div className="grid grid-cols-2 gap-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Food type *
                </label>

                <select
                  name="foodType"
                  value={form.foodType}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                >
                  {FOOD_TYPES.map((type) => (
                    <option
                      key={type}
                      value={type}
                    >
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Availability
                </label>

                <select
                  name="isAvailable"
                  value={form.isAvailable}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                >
                  <option value="true">
                    Available
                  </option>

                  <option value="false">
                    Hidden
                  </option>
                </select>
              </div>

            </div>

            {/* ADD-ONS */}

            <div>

              <div className="flex items-center justify-between mb-2">

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Add-ons
                  </label>

                  <p className="text-xs text-gray-400 mt-0.5">
                    Optional extras for this food.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addAddOn}
                  className="text-xs text-orange-500 hover:underline font-medium"
                >
                  + Add
                </button>

              </div>

              {addOns.length === 0 ? (
                <div className="border border-dashed border-gray-200 rounded-xl py-5 text-center text-xs text-gray-400">
                  No add-ons
                </div>
              ) : (
                <div className="space-y-2">

                  {addOns.map((addOn, index) => (

                    <div
                      key={index}
                      className="flex gap-2"
                    >

                      <input
                        value={addOn.name}
                        onChange={(e) =>
                          updateAddOn(
                            index,
                            "name",
                            e.target.value
                          )
                        }
                        placeholder="Extra Cheese"
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      />

                      <input
                        type="number"
                        min={0}
                        value={addOn.price}
                        onChange={(e) =>
                          updateAddOn(
                            index,
                            "price",
                            Number(
                              e.target.value
                            )
                          )
                        }
                        placeholder="₹"
                        className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeAddOn(index)
                        }
                        className="w-9 text-red-400 hover:text-red-600"
                      >
                        ✕
                      </button>

                    </div>

                  ))}

                </div>
              )}

            </div>

          </div>

          {/* FOOTER */}

          <div className="border-t border-gray-100 p-5 flex gap-3 bg-white">

            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                categoriesLoading ||
                categories.length === 0
              }
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition"
            >
              {saving
                ? "Saving…"
                : isEdit
                  ? "Update food"
                  : "Create food"}
            </button>

          </div>

        </form>
      </div>
    </>
  );
};

export default FoodFormPage;
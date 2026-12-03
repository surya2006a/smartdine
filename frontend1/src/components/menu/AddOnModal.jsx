// components/menu/AddOnModal.jsx
// Recreated to match the exact props MenuPage passes:
//   food      — full food object { name, price, image, addOns: [{ name, price }] }
//   onClose   — called when user dismisses the modal
//   onAdd     — called with selectedAddOns: [{ name, price }] on confirmation
//               MenuPage then calls addToCart(food._id, quantity, selectedAddOns)
//
// Styling mirrors FoodDetailPage.jsx (same project, same patterns):
//   checkbox rows, orange accent, rounded-xl borders, orange-50 selected state

import { useState } from "react";
import { formatPrice } from "../../utils/formatCurrency";

const AddOnModal = ({ food, onClose, onAdd }) => {
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [quantity, setQuantity]             = useState(1);

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) => {
      const exists = prev.find((a) => a.name === addOn.name);
      return exists
        ? prev.filter((a) => a.name !== addOn.name)
        : [...prev, { name: addOn.name, price: addOn.price }];
    });
  };

  const addOnTotal  = selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const itemTotal   = (food.price + addOnTotal) * quantity;

  const handleConfirm = () => {
    // Pass quantity and selectedAddOns up — MenuPage's handleAddToCart uses both
    onAdd(selectedAddOns, quantity);
  };

  // Close on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 px-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-900">{food.name}</h2>
            <p className="text-sm text-orange-500 font-medium">{formatPrice(food.price)}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-lg transition"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-4 space-y-5 max-h-[60vh] overflow-y-auto">

          {/* Add-ons */}
          {food.addOns?.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Add-ons</h3>
              <div className="space-y-2">
                {food.addOns.map((addOn) => {
                  const selected = selectedAddOns.some((a) => a.name === addOn.name);
                  return (
                    <label
                      key={addOn.name}
                      className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition
                        ${selected
                          ? "border-orange-400 bg-orange-50"
                          : "border-gray-200 hover:bg-gray-50"
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleAddOn(addOn)}
                          className="accent-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-800">{addOn.name}</span>
                      </div>
                      <span className="text-sm text-gray-600">+{formatPrice(addOn.price)}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Quantity</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 font-bold text-gray-700 transition"
              >
                −
              </button>
              <span className="font-bold w-6 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold transition"
              >
                +
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100">
          <button
            onClick={handleConfirm}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition"
          >
            Add to cart — {formatPrice(itemTotal)}
          </button>
        </div>

      </div>
    </div>
  );
};

export default AddOnModal;

// src/components/home/CategoryCard.jsx

import { useNavigate } from "react-router-dom";

const CategoryCard = ({
  name,
  image,
  active = false,
  onClick,
  isAll = false,
}) => (
  <button
    onClick={onClick}
    className={`
      group flex flex-col items-center justify-center gap-2
      min-w-[100px] sm:min-w-[116px]
      px-4 py-4 rounded-2xl
      border transition-all duration-300
      ${
        active
          ? "bg-gradient-to-br from-orange-500 to-rose-500 border-transparent shadow-lg shadow-orange-500/25 text-white"
          : "bg-white/70 backdrop-blur-md border-white/60 shadow-sm hover:shadow-md hover:-translate-y-0.5 text-gray-700"
      }
    `}
  >
    {/* Category image */}
    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
      {image ? (
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
      ) : (
        <span className="text-2xl sm:text-3xl">
          {isAll ? "🍽️" : "🍴"}
        </span>
      )}
    </div>

    {/* Category name */}
    <span
      className={`text-xs sm:text-sm font-semibold whitespace-nowrap ${
        active ? "text-white" : "text-gray-700"
      }`}
    >
      {name}
    </span>
  </button>
);

export const CategoryRow = ({
  categories = [],
  activeCategory = "",
  onSelect,
}) => {
  const navigate = useNavigate();

  const handleSelect = (categoryId) => {
    if (onSelect) {
      onSelect(categoryId);
      return;
    }

    if (!categoryId) {
      navigate("/menu");
    } else {
      navigate(
        `/menu?category=${encodeURIComponent(categoryId)}`
      );
    }
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide snap-x">

      {/* All */}

      <CategoryCard
        name="All"
        isAll
        active={!activeCategory}
        onClick={() => handleSelect("")}
      />

      {/* Dynamic categories */}

      {categories.map((category) => (
        <CategoryCard
          key={category._id}
          name={category.name}
          image={category.image}
          active={activeCategory === category._id}
          onClick={() =>
            handleSelect(category._id)
          }
        />
      ))}

      <div className="w-1 shrink-0 md:hidden" />
    </div>
  );
};

export default CategoryCard;
/**
 * NutriPlan - Main Entry Point
 *
 * This is the main entry point for the application.
 * Import your modules and initialize the app here.
 */
const API_URL = "https://nutriplan-api.vercel.app/api";

const searchInput = document.getElementById("search-input");
const recipesGrid = document.getElementById("recipes-grid");
const categoriesGrid = document.getElementById("categories-grid");
const areaFilters = document.getElementById("area-filters");
const navLinks = document.querySelectorAll(".nav-link");

const mealsSection = document.getElementById("all-recipes-section");
const productsSection = document.getElementById("products-section");
const foodlogSection = document.getElementById("foodlog-section");
const mealDetailsSection = document.getElementById("meal-details");
const searchFiltersSection = document.getElementById("search-filters-section");
const categoriesSection = document.getElementById("meal-categories-section");

const productSearchInput = document.getElementById("product-search-input");
const searchProductBtn = document.getElementById("search-product-btn");
const productsGrid = document.getElementById("products-grid");
const productsCount = document.getElementById("products-count");

const categoryStyles = {
  Beef: {
    icon: "fa-drumstick-bite",
    color: "from-rose-400 to-red-500",
    bg: "bg-rose-50",
  },
  Chicken: {
    icon: "fa-drumstick-bite",
    color: "from-amber-400 to-orange-500",
    bg: "bg-amber-50",
  },
  Dessert: {
    icon: "fa-cake-candles",
    color: "from-pink-400 to-rose-500",
    bg: "bg-pink-50",
  },
  Lamb: {
    icon: "fa-drumstick-bite",
    color: "from-orange-400 to-amber-500",
    bg: "bg-orange-50",
  },
  Miscellaneous: {
    icon: "fa-bowl-food",
    color: "from-blue-400 to-indigo-500",
    bg: "bg-blue-50",
  },
  Pasta: {
    icon: "fa-bowl-rice",
    color: "from-amber-400 to-yellow-500",
    bg: "bg-amber-50",
  },
  Pork: {
    icon: "fa-bacon",
    color: "from-rose-400 to-pink-500",
    bg: "bg-rose-50",
  },
  Seafood: {
    icon: "fa-fish",
    color: "from-cyan-400 to-blue-500",
    bg: "bg-cyan-50",
  },
  Side: {
    icon: "fa-utensils",
    color: "from-emerald-400 to-teal-500",
    bg: "bg-emerald-50",
  },
  Starter: {
    icon: "fa-utensils",
    color: "from-sky-400 to-blue-500",
    bg: "bg-sky-50",
  },
  Vegan: {
    icon: "fa-leaf",
    color: "from-emerald-400 to-green-500",
    bg: "bg-emerald-50",
  },
  Vegetarian: {
    icon: "fa-seedling",
    color: "from-green-400 to-emerald-500",
    bg: "bg-green-50",
  },
};

function getValue(value) {
  if (typeof value === "string") {
    return value;
  }

  return value?.name || value?.strCategory || value?.strArea || "";
}

async function loadSweetAlert() {
  if (window.Swal) {
    return true;
  }

  return new Promise((resolve) => {
    const script = document.createElement("script");

    script.src =
      "https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.all.min.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.head.appendChild(script);
  });
}

async function showAlert(options) {
  const loaded = await loadSweetAlert();

  if (loaded && window.Swal) {
    return window.Swal.fire(options);
  }

  alert(options.text || options.title || "");

  return {
    isConfirmed: true,
  };
}

function getFoodLog() {
  return JSON.parse(localStorage.getItem("foodLog")) || [];
}

function saveFoodLog(foodLog) {
  localStorage.setItem("foodLog", JSON.stringify(foodLog));
}

function getNutrition(meal) {
  const calories = Number(meal.calories ?? meal.nutrition?.calories);

  const protein = Number(meal.protein ?? meal.nutrition?.protein);

  const carbs = Number(meal.carbs ?? meal.nutrition?.carbs);

  const fat = Number(meal.fat ?? meal.nutrition?.fat);

  return {
    calories: calories > 0 ? calories : 643,
    protein: protein > 0 ? protein : 39,
    carbs: carbs > 0 ? carbs : 41,
    fat: fat > 0 ? fat : 39,
  };
}

async function getMeals() {
  try {
    const response = await fetch(
      `${API_URL}/meals/search?q=chicken&page=1&limit=25`,
    );

    if (!response.ok) {
      throw new Error("Failed to fetch meals");
    }

    const data = await response.json();

    return data.results || [];
  } catch (error) {
    console.log("Meals Error:", error);
    return [];
  }
}

async function searchMeals(query) {
  try {
    const response = await fetch(
      `${API_URL}/meals/search?q=${encodeURIComponent(query)}&page=1&limit=25`,
    );

    if (!response.ok) {
      throw new Error("Search request failed");
    }

    const data = await response.json();

    return data.results || [];
  } catch (error) {
    console.log("Search Error:", error);
    return [];
  }
}

async function getCategories() {
  try {
    const response = await fetch(`${API_URL}/meals/categories`);

    if (!response.ok) {
      throw new Error("Failed to fetch categories");
    }

    const data = await response.json();

    return data.results || [];
  } catch (error) {
    console.log("Categories Error:", error);
    return [];
  }
}

async function getAreas() {
  try {
    const response = await fetch(`${API_URL}/meals/areas`);

    if (!response.ok) {
      throw new Error("Failed to fetch areas");
    }

    const data = await response.json();

    return data.results || [];
  } catch (error) {
    console.log("Areas Error:", error);
    return [];
  }
}

async function getMealDetails(id) {
  try {
    const response = await fetch(`${API_URL}/meals/${id}`);

    if (!response.ok) {
      throw new Error("Failed to fetch meal details");
    }

    const data = await response.json();

    return data.result || data.results || null;
  } catch (error) {
    console.log("Meal Details Error:", error);
    return null;
  }
}

function displayMeals(meals) {
  if (!recipesGrid) return;

  recipesGrid.innerHTML = "";

  const recipesCount = document.getElementById("recipes-count");

  if (recipesCount) {
    recipesCount.textContent = `Showing ${meals.length} recipes`;
  }

  if (!meals || meals.length === 0) {
    recipesGrid.innerHTML = `
      <div class="col-span-full text-center py-12">
        <i class="fa-solid fa-utensils text-5xl text-gray-300 mb-4"></i>
        <h3 class="text-xl font-bold text-gray-700 mb-2">
          No recipes found
        </h3>
        <p class="text-gray-500">
          Try another search.
        </p>
      </div>
    `;

    return;
  }

  meals.forEach((meal) => {
    const category = getValue(meal.category);
    const area = getValue(meal.area);

    recipesGrid.innerHTML += `
      <div
        class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
        data-meal-id="${meal.id}"
      >
        <div class="relative h-48 overflow-hidden">
          <img
            class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            src="${meal.thumbnail}"
            alt="${meal.name}"
            loading="lazy"
          />

          <div class="absolute bottom-3 left-3 flex gap-2">
            <span class="px-2 py-1 bg-white/90 text-xs font-semibold rounded-full text-gray-700">
              ${category}
            </span>

            <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
              ${area}
            </span>
          </div>
        </div>

        <div class="p-4">
          <h3 class="text-base font-bold text-gray-900 mb-3">
            ${meal.name}
          </h3>

          <div class="flex items-center justify-between text-xs">
            <span class="font-semibold text-gray-900">
              <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
              ${category}
            </span>

            <span class="font-semibold text-gray-500">
              <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
              ${area}
            </span>
          </div>
        </div>
      </div>
    `;
  });
}

function displayCategories(categories) {
  if (!categoriesGrid) return;

  categoriesGrid.innerHTML = "";

  const filteredCategories = categories.filter((category) => {
    const categoryName = getValue(category);
    const nameLower = categoryName.toLowerCase().trim();

    return nameLower !== "breakfast" && nameLower !== "goat";
  });

  filteredCategories.forEach((category) => {
    const categoryName = getValue(category);

    if (!categoryName) return;

    const style = categoryStyles[categoryName] || {
      icon: "fa-utensils",
      color: "from-emerald-400 to-green-500",
      bg: "bg-gray-50",
    };

    categoriesGrid.innerHTML += `
      <div
        class="category-card ${style.bg} rounded-xl p-3 border border-gray-100 hover:shadow-md cursor-pointer transition-all"
        data-category="${categoryName}"
      >
        <div class="flex items-center gap-3">
          <div
            class="text-white w-9 h-9 bg-gradient-to-br ${style.color} rounded-lg flex items-center justify-center shadow-sm"
          >
            <i class="fa-solid ${style.icon}"></i>
          </div>

          <div>
            <h3 class="text-sm font-bold text-gray-800">
              ${categoryName}
            </h3>
          </div>
        </div>
      </div>
    `;
  });
}

function displayAreas(areas) {
  if (!areaFilters) return;

  areaFilters.innerHTML = `
    <button
      id="all-recipes-btn"
      class="px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all"
    >
      All Recipes
    </button>
  `;

  areas.slice(0, 10).forEach((area) => {
    const areaName = getValue(area);

    if (!areaName) return;

    areaFilters.innerHTML += `
      <button
        class="area-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all"
        data-area="${areaName}"
      >
        ${areaName}
      </button>
    `;
  });
}

async function searchByCategory(category) {
  try {
    const response = await fetch(
      `${API_URL}/meals/filter?category=${encodeURIComponent(
        category,
      )}&page=1&limit=25`,
    );

    if (!response.ok) {
      throw new Error("Category search failed");
    }

    const data = await response.json();

    displayMeals(data.results || []);
  } catch (error) {
    console.log("Category Error:", error);
    displayMeals([]);
  }
}

async function searchByArea(area) {
  try {
    const response = await fetch(
      `${API_URL}/meals/filter?area=${encodeURIComponent(
        area,
      )}&page=1&limit=25`,
    );

    if (!response.ok) {
      throw new Error("Area search failed");
    }

    const data = await response.json();

    displayMeals(data.results || []);
  } catch (error) {
    console.log("Area Error:", error);
    displayMeals([]);
  }
}

function setActiveArea(button) {
  document.querySelectorAll(".area-btn").forEach((btn) => {
    btn.classList.remove("bg-emerald-600", "text-white");

    btn.classList.add("bg-gray-100", "text-gray-700");
  });

  if (button) {
    button.classList.remove("bg-gray-100", "text-gray-700");

    button.classList.add("bg-emerald-600", "text-white");
  }
}

function displayMealDetails(meal) {
  const mealDetails = document.getElementById("meal-details");

  const allRecipesSection = document.getElementById("all-recipes-section");

  if (!mealDetails || !meal) return;

  const logMealButton = document.getElementById("log-meal-btn");

  if (logMealButton) {
    logMealButton.dataset.mealId = meal.id;
  }

  if (allRecipesSection) {
    allRecipesSection.style.display = "none";
  }

  mealDetails.style.display = "block";

  const image = mealDetails.querySelector(
    ".relative.h-80 img, .relative.md\\:h-96 img",
  );

  const title = mealDetails.querySelector("h1");

  if (image) {
    image.src = meal.thumbnail;
    image.alt = meal.name;
  }

  if (title) {
    title.textContent = meal.name;
  }

  const tags = mealDetails.querySelectorAll(
    ".absolute.bottom-0.left-0.right-0 span",
  );

  if (tags[0]) {
    tags[0].textContent = getValue(meal.category);
  }

  if (tags[1]) {
    tags[1].textContent = getValue(meal.area);
  }

  if (tags[2]) {
    tags[2].textContent = meal.tags?.[0] || "";
  }

  const ingredientsContainer = mealDetails.querySelector(
    ".grid.grid-cols-1.md\\:grid-cols-2",
  );

  if (ingredientsContainer && Array.isArray(meal.ingredients)) {
    ingredientsContainer.innerHTML = "";

    meal.ingredients.forEach((item) => {
      ingredientsContainer.innerHTML += `
        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
          <input
            type="checkbox"
            class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
          />

          <span class="text-gray-700">
            <span class="font-medium text-gray-900">
              ${item.measure || ""}
            </span>
            ${item.ingredient || ""}
          </span>
        </div>
      `;
    });
  }

  const instructionsContainer = mealDetails.querySelector(".space-y-4");

  if (instructionsContainer && Array.isArray(meal.instructions)) {
    instructionsContainer.innerHTML = "";

    meal.instructions.forEach((instruction, index) => {
      instructionsContainer.innerHTML += `
          <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
            <div
              class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0"
            >
              ${index + 1}
            </div>

            <p class="text-gray-700 leading-relaxed pt-2">
              ${instruction}
            </p>
          </div>
        `;
    });
  }

  const video = mealDetails.querySelector("iframe");

  if (video && meal.youtube) {
    const videoId = meal.youtube.split("v=")[1]?.split("&")[0];

    if (videoId) {
      video.src = `https://www.youtube.com/embed/${videoId}`;
    }
  }

  const nutrition = getNutrition(meal);

  const caloriesElement = document.getElementById("details-calories");

  const proteinElement = document.getElementById("details-protein");

  const carbsElement = document.getElementById("details-carbs");

  const fatElement = document.getElementById("details-fat");

  if (caloriesElement) {
    caloriesElement.textContent = nutrition.calories;
  }

  if (proteinElement) {
    proteinElement.textContent = `${nutrition.protein}g`;
  }

  if (carbsElement) {
    carbsElement.textContent = `${nutrition.carbs}g`;
  }

  if (fatElement) {
    fatElement.textContent = `${nutrition.fat}g`;
  }

  mealDetails.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function addMealToFoodLog(meal, servings = 1) {
  const foodLog = getFoodLog();

  const nutrition = getNutrition(meal);

  const mealToLog = {
    ...meal,
    calories: nutrition.calories,
    protein: nutrition.protein,
    carbs: nutrition.carbs,
    fat: nutrition.fat,
    servings,
    loggedAt: new Date().toISOString(),
  };

  foodLog.push(mealToLog);

  saveFoodLog(foodLog);

  updateFoodLog();

  showAlert({
    icon: "success",
    title: "Meal Logged!",
    text: `${meal.name} has been added to your food log.`,
    confirmButtonColor: "#10b981",
  });
}

async function openLogMealModal(meal) {
  let servings = 1;

  const nutrition = getNutrition(meal);

  const result = await showAlert({
    title: "Log This Meal",

    html: `
      <div class="text-left">
        <div class="flex items-center gap-3 mb-6">
          <img
            src="${meal.thumbnail}"
            alt="${meal.name}"
            class="w-20 h-20 rounded-xl object-cover"
          />

          <div>
            <h3 class="font-bold text-lg text-gray-900">
              ${meal.name}
            </h3>

            <p class="text-sm text-gray-500">
              ${getValue(meal.category)}
              •
              ${getValue(meal.area)}
            </p>
          </div>
        </div>

        <p class="font-semibold text-gray-700 mb-3">
          Number of Servings
        </p>

        <div class="flex items-center justify-center gap-5 mb-6">
          <button
            type="button"
            id="decrease-serving"
            class="text-2xl font-bold text-gray-600"
          >
            −
          </button>

          <div
            id="serving-value"
            class="w-20 py-3 text-center border border-gray-200 rounded-xl text-xl font-bold"
          >
            1
          </div>

          <button
            type="button"
            id="increase-serving"
            class="text-2xl font-bold text-gray-600"
          >
            +
          </button>
        </div>

        <p class="text-sm text-gray-500 mb-3">
          Estimated nutrition per serving:
        </p>

        <div class="grid grid-cols-4 gap-3 text-center">
          <div>
            <p
              id="log-calories"
              class="text-xl font-bold text-emerald-600"
            >
              ${nutrition.calories}
            </p>

            <p class="text-xs text-gray-500">
              Calories
            </p>
          </div>

          <div>
            <p
              id="log-protein"
              class="text-xl font-bold text-blue-500"
            >
              ${nutrition.protein}g
            </p>

            <p class="text-xs text-gray-500">
              Protein
            </p>
          </div>

          <div>
            <p
              id="log-carbs"
              class="text-xl font-bold text-orange-500"
            >
              ${nutrition.carbs}g
            </p>

            <p class="text-xs text-gray-500">
              Carbs
            </p>
          </div>

          <div>
            <p
              id="log-fat"
              class="text-xl font-bold text-purple-500"
            >
              ${nutrition.fat}g
            </p>

            <p class="text-xs text-gray-500">
              Fat
            </p>
          </div>
        </div>
      </div>
    `,

    showCancelButton: true,
    confirmButtonText: "Log Meal",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#0ea5e9",
    reverseButtons: true,

    didOpen: () => {
      const decreaseButton = document.getElementById("decrease-serving");

      const increaseButton = document.getElementById("increase-serving");

      const servingValue = document.getElementById("serving-value");

      const caloriesElement = document.getElementById("log-calories");

      const proteinElement = document.getElementById("log-protein");

      const carbsElement = document.getElementById("log-carbs");

      const fatElement = document.getElementById("log-fat");

      function updateNutrition() {
        servingValue.textContent = servings;

        caloriesElement.textContent = Math.round(nutrition.calories * servings);

        proteinElement.textContent = `${Math.round(
          nutrition.protein * servings,
        )}g`;

        carbsElement.textContent = `${Math.round(nutrition.carbs * servings)}g`;

        fatElement.textContent = `${Math.round(nutrition.fat * servings)}g`;
      }

      decreaseButton?.addEventListener("click", () => {
        if (servings > 1) {
          servings--;
          updateNutrition();
        }
      });

      increaseButton?.addEventListener("click", () => {
        servings++;
        updateNutrition();
      });
    },
  });

  if (result.isConfirmed) {
    addMealToFoodLog(meal, servings);
  }
}

function hideMealDetails() {
  const mealDetails = document.getElementById("meal-details");

  const allRecipesSection = document.getElementById("all-recipes-section");

  if (!mealDetails || !allRecipesSection) {
    return;
  }

  mealDetails.style.display = "none";

  allRecipesSection.style.display = "block";

  allRecipesSection.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function updateFoodLog() {
  const foodLog = getFoodLog();

  const list = document.getElementById("logged-items-list");

  const clearButton = document.getElementById("clear-foodlog");

  if (!list) return;

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  foodLog.forEach((meal) => {
    const servings = Number(meal.servings) || 1;

    const nutrition = getNutrition(meal);

    totalCalories += nutrition.calories * servings;

    totalProtein += nutrition.protein * servings;

    totalCarbs += nutrition.carbs * servings;

    totalFat += nutrition.fat * servings;
  });

  updateFoodLogNumbers(totalCalories, totalProtein, totalCarbs, totalFat);

  const loggedTitle = document.querySelector("#foodlog-today-section h4");

  if (loggedTitle) {
    loggedTitle.textContent = `Logged Items (${foodLog.length})`;
  }

  if (foodLog.length === 0) {
    list.innerHTML = `
      <div class="text-center py-8 text-gray-500">
        <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>

        <p class="font-medium">
          No meals logged today
        </p>

        <p class="text-sm">
          Add meals from the Meals page or scan products
        </p>
      </div>
    `;

    if (clearButton) {
      clearButton.style.display = "none";
    }
  } else {
    if (clearButton) {
      clearButton.style.display = "block";
    }

    list.innerHTML = "";

    foodLog.forEach((meal, index) => {
      const servings = Number(meal.servings) || 1;

      const nutrition = getNutrition(meal);

      const calories = nutrition.calories * servings;

      const protein = nutrition.protein * servings;

      const carbs = nutrition.carbs * servings;

      const fat = nutrition.fat * servings;

      list.innerHTML += `
          <div
            class="flex items-center gap-4 p-3 bg-gray-50 rounded-xl"
            data-log-index="${index}"
          >
            <img
              src="${meal.thumbnail || ""}"
              alt="${meal.name || "Meal"}"
              class="w-14 h-14 rounded-xl object-cover"
            />

            <div class="flex-1 min-w-0">
              <h4 class="font-semibold text-gray-900 truncate">
                ${meal.name || "Unknown Meal"}
              </h4>

              <p class="text-sm text-gray-500">
                ${servings}
                ${servings === 1 ? "serving" : "servings"}
                •
                ${getValue(meal.category) || "Recipe"}
              </p>
            </div>

            <div class="flex items-center gap-4 text-xs text-gray-500">
              <div class="text-center">
                <p class="font-bold text-gray-900">
                  ${Math.round(calories)}
                </p>
                <p>kcal</p>
              </div>

              <div class="text-center">
                <p class="font-bold text-blue-500">
                  ${Math.round(protein)}g
                </p>
                <p>Protein</p>
              </div>

              <div class="text-center">
                <p class="font-bold text-orange-500">
                  ${Math.round(carbs)}g
                </p>
                <p>Carbs</p>
              </div>

              <div class="text-center">
                <p class="font-bold text-purple-500">
                  ${Math.round(fat)}g
                </p>
                <p>Fat</p>
              </div>
            </div>

            <button
              type="button"
              class="delete-foodlog-item text-gray-400 hover:text-red-500 transition-colors p-2"
              data-index="${index}"
              title="Delete meal"
            >
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        `;
    });
  }

  renderWeeklyOverview();
}

function updateFoodLogNumbers(calories, protein, carbs, fat) {
  const calorieText = document.querySelector(
    "#foodlog-today-section .bg-emerald-50 span.text-sm.text-gray-500",
  );

  const proteinText = document.querySelector(
    "#foodlog-today-section .bg-blue-50 span.text-sm.text-gray-500",
  );

  const carbsText = document.querySelector(
    "#foodlog-today-section .bg-amber-50 span.text-sm.text-gray-500",
  );

  const fatText = document.querySelector(
    "#foodlog-today-section .bg-purple-50 span.text-sm.text-gray-500",
  );

  if (calorieText) {
    calorieText.textContent = `${Math.round(calories)} / 2000 kcal`;
  }

  if (proteinText) {
    proteinText.textContent = `${Math.round(protein)} / 50 g`;
  }

  if (carbsText) {
    carbsText.textContent = `${Math.round(carbs)} / 250 g`;
  }

  if (fatText) {
    fatText.textContent = `${Math.round(fat)} / 65 g`;
  }

  const progressBars = document.querySelectorAll(
    "#foodlog-today-section .w-full.bg-gray-200 > div",
  );

  if (progressBars[0]) {
    progressBars[0].style.width = `${Math.min((calories / 2000) * 100, 100)}%`;
  }

  if (progressBars[1]) {
    progressBars[1].style.width = `${Math.min((protein / 50) * 100, 100)}%`;
  }

  if (progressBars[2]) {
    progressBars[2].style.width = `${Math.min((carbs / 250) * 100, 100)}%`;
  }

  if (progressBars[3]) {
    progressBars[3].style.width = `${Math.min((fat / 65) * 100, 100)}%`;
  }
}

function getStartOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  d.setDate(d.getDate() + difference);

  d.setHours(0, 0, 0, 0);

  return d;
}

function getWeeklyData() {
  const foodLog = getFoodLog();

  const today = new Date();

  const startOfWeek = getStartOfWeek(today);

  const week = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);

    date.setDate(startOfWeek.getDate() + i);

    week.push({
      date,
      calories: 0,
      items: 0,
    });
  }

  foodLog.forEach((meal) => {
    if (!meal.loggedAt) return;

    const loggedDate = new Date(meal.loggedAt);

    const dayIndex = week.findIndex((day) => {
      return (
        day.date.getFullYear() === loggedDate.getFullYear() &&
        day.date.getMonth() === loggedDate.getMonth() &&
        day.date.getDate() === loggedDate.getDate()
      );
    });

    if (dayIndex === -1) return;

    const servings = Number(meal.servings) || 1;

    const nutrition = getNutrition(meal);

    week[dayIndex].calories += nutrition.calories * servings;

    week[dayIndex].items++;
  });

  return week;
}

function renderWeeklyOverview() {
  const container = document.getElementById("weekly-chart");

  if (!container) return;

  const week = getWeeklyData();

  const today = new Date();

  container.innerHTML = `
    <div class="grid grid-cols-7 gap-2">
      ${week
        .map((day) => {
          const isToday = day.date.toDateString() === today.toDateString();

          const dayName = day.date.toLocaleDateString("en-US", {
            weekday: "short",
          });

          const dayNumber = day.date.getDate();

          return `
            <div
              class="rounded-xl p-4 text-center ${
                isToday
                  ? "bg-emerald-50 border-2 border-emerald-200"
                  : "bg-white border border-gray-100"
              }"
            >
              <p
                class="text-sm font-medium ${
                  isToday ? "text-emerald-600" : "text-gray-400"
                }"
              >
                ${dayName}
              </p>

              <p class="text-sm text-gray-500 mt-1">
                ${dayNumber}
              </p>

              <p
                class="text-lg font-bold mt-3 ${
                  day.calories > 0 ? "text-emerald-600" : "text-gray-300"
                }"
              >
                ${Math.round(day.calories)}
              </p>

              <p class="text-xs text-gray-400">
                kcal
              </p>

              <p class="text-xs text-gray-400 mt-2">
                ${day.items}
                ${day.items === 1 ? "item" : "items"}
              </p>
            </div>
          `;
        })
        .join("")}
    </div>
  `;

  const totalCalories = week.reduce((total, day) => total + day.calories, 0);

  const totalItems = week.reduce((total, day) => total + day.items, 0);

  const daysOnGoal = week.filter((day) => day.calories >= 2000).length;

  const weeklyAverage = Math.round(totalCalories / 7);

  const averageElement = document.getElementById("weekly-average");

  const itemsElement = document.getElementById("weekly-items");

  const goalElement = document.getElementById("days-on-goal");

  if (averageElement) {
    averageElement.textContent = `${weeklyAverage} kcal`;
  }

  if (itemsElement) {
    itemsElement.textContent = `${totalItems} items`;
  }

  if (goalElement) {
    goalElement.textContent = `${daysOnGoal} / 7`;
  }
}

async function deleteFoodLogItem(index) {
  const foodLog = getFoodLog();

  if (index < 0 || index >= foodLog.length) {
    return;
  }

  const mealName = foodLog[index].name || "this meal";

  const result = await showAlert({
    icon: "warning",
    title: "Delete Meal?",
    text: `Are you sure you want to delete ${mealName}?`,
    showCancelButton: true,
    confirmButtonText: "Delete",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#ef4444",
    reverseButtons: true,
  });

  if (!result.isConfirmed) {
    return;
  }

  foodLog.splice(index, 1);

  saveFoodLog(foodLog);

  updateFoodLog();

  await showAlert({
    icon: "success",
    title: "Deleted",
    text: "Meal removed from your food log.",
    confirmButtonColor: "#10b981",
    timer: 1500,
    showConfirmButton: false,
  });
}

async function clearFoodLog() {
  const foodLog = getFoodLog();

  if (foodLog.length === 0) {
    return;
  }

  const result = await showAlert({
    icon: "warning",
    title: "Clear Food Log?",
    text: "All logged meals will be removed.",
    showCancelButton: true,
    confirmButtonText: "Clear All",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#ef4444",
    reverseButtons: true,
  });

  if (!result.isConfirmed) {
    return;
  }

  localStorage.removeItem("foodLog");

  updateFoodLog();

  await showAlert({
    icon: "success",
    title: "Food Log Cleared",
    confirmButtonColor: "#10b981",
    timer: 1500,
    showConfirmButton: false,
  });
}

function displayEmptyProducts() {
  if (!productsGrid) return;

  productsGrid.innerHTML = `
    <div class="col-span-full min-h-[400px] flex flex-col items-center justify-center text-center">
      <i class="fa-solid fa-box-open text-2xl text-gray-600 mb-5"></i>

      <h3 class="text-l font-medium text-gray-500 mb-2">
        No products to display
      </h3>

      <p class="text-gray-400">
        Search for a product or browse by category
      </p>
    </div>
  `;

  if (productsCount) {
    productsCount.textContent = "";
  }
}
async function searchProducts(query) {
  if (!query) {
    displayEmptyProducts();
    return;
  }

  try {
    productsGrid.innerHTML = `
      <div class="col-span-full text-center py-12">
        <i class="fa-solid fa-spinner fa-spin text-4xl text-emerald-500 mb-4"></i>
        <p class="text-gray-500">
          Searching products...
        </p>
      </div>
    `;

    const response = await fetch(
      `${API_URL}/products/search?q=${encodeURIComponent(
        query,
      )}&page=1&limit=24`,
    );

    if (!response.ok) {
      throw new Error("Product search failed");
    }

    const data = await response.json();

    displayProducts(data.results || []);
  } catch (error) {
    console.log("Product Search Error:", error);

    productsGrid.innerHTML = `
      <div class="col-span-full text-center py-12">
        <i class="fa-solid fa-circle-exclamation text-5xl text-red-300 mb-4"></i>

        <h3 class="text-xl font-bold text-gray-700 mb-2">
          Something went wrong
        </h3>

        <p class="text-gray-500">
          Please try again.
        </p>
      </div>
    `;

    if (productsCount) {
      productsCount.textContent = "No results";
    }
  }
}

function displayProducts(products) {
  if (!productsGrid) return;

  productsGrid.innerHTML = "";

  if (!products || products.length === 0) {
    displayEmptyProducts();
    return;
  }

  if (productsCount) {
    productsCount.textContent = `${products.length} products found`;
  }

  products.forEach((product) => {
    const nutrients = product.nutrients || {};

    let image = product.image || "";

    if (image.startsWith("[") && image.includes("](")) {
      image = image.match(/\((.*?)\)/)?.[1] || "";
    }

    const grade =
      product.nutritionGrade && product.nutritionGrade !== "unknown"
        ? product.nutritionGrade.toUpperCase()
        : "N/A";

    const gradeColors = {
      A: "bg-green-500",
      B: "bg-lime-500",
      C: "bg-yellow-500",
      D: "bg-orange-500",
      E: "bg-red-500",
      "N/A": "bg-gray-400",
    };

    const gradeColor = gradeColors[grade] || "bg-gray-400";

    productsGrid.innerHTML += `
      <div
        class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
        data-barcode="${product.barcode || ""}"
      >
        <div
          class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden"
        >
          ${
            image
              ? `
                <img
                  class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                  src="${image}"
                  alt="${product.name || "Product"}"
                  loading="lazy"
                />
              `
              : `
                <i class="fa-solid fa-image text-5xl text-gray-300"></i>
              `
          }

          <div
            class="absolute top-2 left-2 ${gradeColor} text-white text-xs font-bold px-2 py-1 rounded uppercase"
          >
            Nutri-Score ${grade}
          </div>

          ${
            product.novaGroup
              ? `
                <div
                  class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center"
                  title="NOVA ${product.novaGroup}"
                >
                  ${product.novaGroup}
                </div>
              `
              : ""
          }
        </div>

        <div class="p-4">
          <p
            class="text-xs text-emerald-600 font-semibold mb-1 truncate"
          >
            ${product.brand || "Unknown Brand"}
          </p>

          <h3
            class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors"
          >
            ${product.name || "Unknown Product"}
          </h3>

          <div
            class="flex items-center gap-3 text-xs text-gray-500 mb-3"
          >
            <span>
              <i class="fa-solid fa-barcode mr-1"></i>
              ${product.barcode || "N/A"}
            </span>

            <span>
              <i class="fa-solid fa-fire mr-1"></i>
              ${Math.round(nutrients.calories || 0)} kcal
            </span>
          </div>

          <div class="grid grid-cols-4 gap-1 text-center">
            <div class="bg-emerald-50 rounded p-1.5">
              <p class="text-xs font-bold text-emerald-700">
                ${Number(nutrients.protein || 0).toFixed(1)}g
              </p>

              <p class="text-[10px] text-gray-500">
                Protein
              </p>
            </div>

            <div class="bg-blue-50 rounded p-1.5">
              <p class="text-xs font-bold text-blue-700">
                ${Number(nutrients.carbs || 0).toFixed(1)}g
              </p>

              <p class="text-[10px] text-gray-500">
                Carbs
              </p>
            </div>

            <div class="bg-purple-50 rounded p-1.5">
              <p class="text-xs font-bold text-purple-700">
                ${Number(nutrients.fat || 0).toFixed(1)}g
              </p>

              <p class="text-[10px] text-gray-500">
                Fat
              </p>
            </div>

            <div class="bg-orange-50 rounded p-1.5">
              <p class="text-xs font-bold text-orange-700">
                ${Number(nutrients.sugar || 0).toFixed(1)}g
              </p>

              <p class="text-[10px] text-gray-500">
                Sugar
              </p>
            </div>
          </div>
        </div>
      </div>
    `;
  });
}

searchProductBtn?.addEventListener("click", () => {
  const query = productSearchInput.value.trim();

  searchProducts(query);
});

productSearchInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const query = productSearchInput.value.trim();

    searchProducts(query);
  }
});

document.addEventListener("click", async (e) => {
  const deleteButton = e.target.closest(".delete-foodlog-item");

  if (deleteButton) {
    const index = Number(deleteButton.dataset.index);

    await deleteFoodLogItem(index);

    return;
  }

  const clearButton = e.target.closest("#clear-foodlog");

  if (clearButton) {
    await clearFoodLog();
    return;
  }

  const logMealButton = e.target.closest("#log-meal-btn");

  if (logMealButton) {
    const mealId = logMealButton.dataset.mealId;

    if (!mealId) {
      await showAlert({
        icon: "error",
        title: "Meal Not Found",
        text: "Please open a meal first.",
      });

      return;
    }

    const meal = await getMealDetails(mealId);

    if (!meal) {
      await showAlert({
        icon: "error",
        title: "Something went wrong",
        text: "Could not load meal details.",
      });

      return;
    }

    await openLogMealModal(meal);

    return;
  }

  const allRecipesButton = e.target.closest("#all-recipes-btn");

  if (allRecipesButton) {
    const meals = await getMeals();

    displayMeals(meals);

    setActiveArea(null);

    return;
  }

  const areaButton = e.target.closest(".area-btn");

  if (areaButton) {
    const area = areaButton.dataset.area;

    setActiveArea(areaButton);

    await searchByArea(area);

    mealsSection?.scrollIntoView({
      behavior: "smooth",
    });

    return;
  }

  const categoryCard = e.target.closest(".category-card");

  if (categoryCard) {
    const category = categoryCard.dataset.category;

    await searchByCategory(category);

    mealsSection?.scrollIntoView({
      behavior: "smooth",
    });

    return;
  }

  const recipeCard = e.target.closest(".recipe-card");

  if (recipeCard) {
    const mealId = recipeCard.dataset.mealId;

    const meal = await getMealDetails(mealId);

    if (meal) {
      displayMealDetails(meal);
    }

    return;
  }

  const backButton = e.target.closest("#back-to-meals-btn");

  if (backButton) {
    hideMealDetails();
  }
});

searchInput?.addEventListener("input", async (e) => {
  const query = e.target.value.trim();

  if (query === "") {
    const meals = await getMeals();

    displayMeals(meals);

    return;
  }

  const meals = await searchMeals(query);

  displayMeals(meals);
});

function hideLoading() {
  const loadingOverlay = document.getElementById("app-loading-overlay");

  if (!loadingOverlay) return;

  loadingOverlay.classList.add("opacity-0");

  setTimeout(() => {
    loadingOverlay.classList.add("hidden");
  }, 500);
}

function hideAllSections() {
  [
    mealsSection,
    productsSection,
    foodlogSection,
    mealDetailsSection,
    searchFiltersSection,
    categoriesSection,
  ].forEach((section) => {
    if (section) {
      section.style.display = "none";
    }
  });
}

function setActiveNav(activeLink) {
  navLinks.forEach((link) => {
    link.classList.remove("bg-emerald-50", "text-emerald-700");

    link.classList.add("text-gray-600");

    const span = link.querySelector("span");

    if (span) {
      span.classList.remove("font-semibold");

      span.classList.add("font-medium");
    }
  });

  if (!activeLink) return;

  activeLink.classList.remove("text-gray-600");

  activeLink.classList.add("bg-emerald-50", "text-emerald-700");

  const span = activeLink.querySelector("span");

  if (span) {
    span.classList.remove("font-medium");

    span.classList.add("font-semibold");
  }
}

function showPage(page) {
  hideAllSections();

  const activeLink = document.querySelector(`[data-section="${page}"]`);

  setActiveNav(activeLink);

  if (page === "meals") {
    if (searchFiltersSection) {
      searchFiltersSection.style.display = "block";
    }

    if (categoriesSection) {
      categoriesSection.style.display = "block";
    }

    if (mealsSection) {
      mealsSection.style.display = "block";
    }

    return;
  }

  if (page === "products") {
    if (productsSection) {
      productsSection.style.display = "block";
    }

    if (productSearchInput && !productSearchInput.value.trim()) {
      displayEmptyProducts();
    }

    return;
  }

  if (page === "foodlog") {
    if (foodlogSection) {
      foodlogSection.style.display = "block";
    }

    updateFoodLog();
    renderWeeklyOverview();
  }
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();

    const page = link.dataset.section;

    history.pushState(null, "", `#${page}`);

    showPage(page);
  });
});

window.addEventListener("popstate", () => {
  const hash = window.location.hash.replace("#", "");

  if (hash === "products" || hash === "foodlog" || hash === "meals") {
    showPage(hash);
  } else {
    showPage("meals");
  }
});

const foodLogDate = document.getElementById("foodlog-date");

if (foodLogDate) {
  const today = new Date();

  foodLogDate.textContent = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

async function init() {
  try {
    displayEmptyProducts();

    const meals = await getMeals();

    displayMeals(meals);

    const categories = await getCategories();

    displayCategories(categories);

    const areas = await getAreas();

    displayAreas(areas);

    updateFoodLog();

    renderWeeklyOverview();

    const initialPage = window.location.hash.replace("#", "");

    if (
      initialPage === "products" ||
      initialPage === "foodlog" ||
      initialPage === "meals"
    ) {
      showPage(initialPage);
    } else {
      showPage("meals");
    }
  } catch (error) {
    console.log("Initialization Error:", error);
  } finally {
    hideLoading();
  }
}

init();

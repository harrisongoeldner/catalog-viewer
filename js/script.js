// ===== CLASSES =====

// Class representing an object within the catalog
class CatalogItem {
  constructor(title, type, author, year, genre, rating, description) {
    this.title = title;
    this.type = type;
    this.author = author;
    this.year = Number(year);
    this.genre = genre;
    this.rating = Number(rating);
    this.description = description;
  }

  // Returns true/false if the object matches the current type and genre
  matchesFilter({ type, genre }) {
    if (type !== "All" && type !== this.type) {
      return false;
    }

    if (genre !== "All" && genre !== this.genre) {
      return false;
    }

    return true;
  }

  // Converts object to HTML
  toCard() {
    // Create HTML element
    const div = document.createElement("div");
    div.className = "col-lg-4 col-md-6 col-sm-12 mb-4";
    div.innerHTML = `
            <div class="card h-100">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold mb-1">${this.title}</h5>
                    <p class="card-text text-muted mb-2 small">by ${this.author}</p>

                    <div class="mb-4">
                        <span class="badge bg-light text-dark">${this.genre}</span>
                    </div>

                    <div class="mt-auto">
                        <p class="card-text d-flex text-muted small align-items-center gap-2">
                            <span>${this.type}</span>
                            <span>${this.year}</span>
                            <span>⭐ ${this.rating}</span>
                        </p>
                    </div>
                </div>
            </div>
        `;

    // Add event listener for genre tag
    const badge = div.querySelector(".badge");
    badge.addEventListener("click", (e) => {
      e.stopPropagation(); // Prevent bs modal from popping up
      genreSelect.value = this.genre;
      renderCatalog();
    });

    // Add card event lister for bs modal
    const card = div.querySelector(".card-body");
    card.addEventListener("click", () => {
      console.log("click");
      document.getElementById("modalTitle").textContent = this.title;
      document.getElementById("modalType").textContent = this.type;
      document.getElementById("modalAuthor").textContent = this.author;
      document.getElementById("modalGenre").textContent = this.genre;
      document.getElementById("modalYear").textContent = this.year;
      document.getElementById("modalRating").textContent = this.rating;
      document.getElementById("modalDescription").textContent =
        this.description;

      // Make new bootstrap.Modal if doesn't exist
      if (!bsModal) {
        bsModal = new bootstrap.Modal(itemModal);
      }

      bsModal.show();
    });

    return div; // Return html
  }
}

// ===== VARIABLE DECLARATION =====

let catalog = []; // Catalog of items

// Object of sort strategies
const sortStrategy = {
  yearDesc: (a, b) => b.year - a.year,
  yearAsc: (a, b) => a.year - b.year,
  ratingDesc: (a, b) => b.rating - a.rating,
  ratingAsc: (a, b) => a.rating - b.rating,
};

// HTML elements needed for functions
const fileInput = document.getElementById("fileInput");
const loadExampleBtn = document.getElementById("loadExampleBtn");
const catalogContainer = document.getElementById("catalogContainer");
const itemCount = document.getElementById("itemCount");
const sortSelect = document.getElementById("sortSelect");
const typeSelect = document.getElementById("typeSelect");
const genreSelect = document.getElementById("genreSelect");
const itemModal = document.getElementById("itemModal");
let bsModal;
const themeToggleBtn = document.getElementById("themeToggleBtn");
const fileInputHelperText = document.getElementById("fileInputHelper");
const rootElement = document.documentElement;

// Example data embedded to avoid CORS issues when running via file://
const exampleCSV = `title,type,author,year,genre,rating,description
Clean Code,book,Robert C. Martin,2008,Software Engineering,4.7,A handbook of agile software craftsmanship.
The Pragmatic Programmer,book,Andrew Hunt,1999,Software Engineering,4.8,Classic advice for pragmatic software development.
Design Patterns,book,Erich Gamma,1994,Software Engineering,4.5,Foundational patterns for object oriented design.
Introduction to Algorithms,book,Thomas H. Cormen,2009,Algorithms,4.6,A comprehensive textbook on algorithms and data structures.
Structure and Interpretation of Computer Programs,book,Harold Abelson,1996,Computer Science,4.4,A classic text on programming principles and abstraction.
Attention Is All You Need,paper,Ashish Vaswani,2017,Machine Learning,4.5,Introduced the Transformer architecture for sequence modeling.
The Mythical Man Month,book,Fred Brooks,1975,Software Engineering,4.2,Essays on software project management and productivity.
Inception,movie,Christopher Nolan,2010,Sci-Fi,4.6,A science fiction film about entering and manipulating dreams.
The Social Network,movie,David Fincher,2010,Drama,4.1,A dramatized account of the founding of Facebook.
The Martian,movie,Ridley Scott,2015,Sci-Fi,4.3,An astronaut must survive alone on Mars.
Deep Learning,paper,Ian Goodfellow,2016,Machine Learning,4.4,A comprehensive overview of deep learning techniques.
Refactoring,book,Martin Fowler,1999,Software Engineering,4.6,Improving the design of existing code without changing behavior.
Teaching to Change Lives,book,Howard Hendricks,2003,Education,4.5,A guide to impactful teaching and mentorship.
2084 and the AI Revolution, book,John Lennox, 2024, Theology,4.0,Explores the implications of artificial intelligence on society and faith.
Escher Bach,book,Douglas Hofstadter,1979,Computer Science,4.3,An exploration of consciousness through logic art and music.
Rocket League,game,Epic Games,2015,Sports,4.2,A high-octane blend of soccer and vehicular acrobatics.
The Legend of Zelda: Breath of the Wild,game,Nintendo,2017,Adventure,4.9,An open-world adventure game set in the kingdom of Hyrule.
Mario Kart 8 Deluxe,game,Nintendo,2017,Racing,4.5,A fast-paced racing game featuring Mario universe characters.
Tomb Raider,game,Crystal Dynamics,2013,Action,4.1,A reboot of the classic action-adventure series following Lara Croft's origins.
Half-Life 2,game,Valve,2004,Shooter,4.8,A groundbreaking first-person shooter with a strong narrative focus.
League of Legends,game,Riot Games,2009,MOBA,4.0,A competitive online multiplayer battle arena game.`;

// ===== FUNCTIONS =====

// Parse CSV text and populate catalog
function parseCSV(text) {
  try {
    catalog = text
      .trim()
      .split("\n")
      .slice(1)
      .map((line) => {
        const cleanLine = line.trim();
        const [title, type, author, year, genre, rating, description] =
          cleanLine.split(",");
        return new CatalogItem(
          title,
          type,
          author,
          year,
          genre,
          rating,
          description,
        );
      });
    fileInputHelperText.textContent = `Loaded ${catalog.length} items.`; // Update number of items loaded

    renderControls(); // Render filter menus
    renderCatalog(); // Render catalog
  } catch (error) {
    console.error("Error parsing file", error);
  }
}

// Render available type and genre data into select menus
function renderControls() {
  const typeList = new Set(catalog.map((item) => item.type)); // Create set of available types
  typeSelect.innerHTML = '<option value="All">All</option>'; // Reset menu to single option

  // For each type, add to list
  typeList.forEach((type) => {
    let option = document.createElement("option");
    option.value = type;
    option.text = type;
    typeSelect.appendChild(option);
  });

  // For each genre, add to list
  const genreList = new Set(catalog.map((item) => item.genre)); // Create set of available genres
  genreSelect.innerHTML = '<option value="All">All</option>'; // Reset menu to single option
  genreList.forEach((genre) => {
    let option = document.createElement("option");
    option.value = genre;
    option.text = genre;
    genreSelect.appendChild(option);
  });
}

// Render catalog in bootstrap grid
function renderCatalog() {
  catalogContainer.innerHTML = ""; // Reset catalog to empty

  // Filter catalog using matchesFilter functionality in CatalogItem class
  let filteredCatalog = catalog.filter((item) =>
    item.matchesFilter({ type: typeSelect.value, genre: genreSelect.value }),
  );

  // If no items in filtered catalog, inform user
  if (filteredCatalog.length == 0) {
    catalogContainer.innerHTML = `
                    <div class="col-12 text-center py-5">
                        <p class="h3 text-muted fw-bold">No matching items</p>
                        <p class="text-secondary">Try adjusting your filter, or sort.</p>
                    </div>
        `;
  }

  // Check sort strategy
  if (sortSelect.value != "none") {
    const strategy = sortStrategy[sortSelect.value];

    if (!strategy) {
      // Check if valid sort strategy
      console.warn("Sort strategy not found");
    } else {
      filteredCatalog.sort(strategy);
    }
  }

  // Add each item in filtered catalog to DOM
  filteredCatalog.forEach((item) => {
    catalogContainer.appendChild(item.toCard());
  });

  // Update count of items in visible catalog
  itemCount.innerText = `${filteredCatalog.length} items`;
}

// Open .CSV function
if (fileInput) {
  // If fileinput element exists
  // Open file if change in fileinput
  fileInput.addEventListener("change", function (event) {
    const file = event.target.files[0];

    // Check file type
    if (file) {
      if (!file.type.includes("text") && !file.name.endsWith(".csv")) {
        alert("Invalid file type! Only .csv files allowed.");
        console.error("Invalid file type.");
        return;
      }
    }

    // Parse file and map to catalog array
    const reader = new FileReader();
    reader.onload = function (e) {
      parseCSV(e.target.result);
    };

    reader.readAsText(file); // Read file
  });
} else {
  console.error("No fileInput element in DOM");
}

// Load example data function
if (loadExampleBtn) {
  loadExampleBtn.addEventListener("click", function () {
    parseCSV(exampleCSV);
  });
}

// Add event listener for type filter and re-render catalog
typeSelect.addEventListener("change", renderCatalog);

// Add event listener for genre filter and re-render catalog
genreSelect.addEventListener("change", renderCatalog);

// Add event listener for sort selector and re-render catalog
sortSelect.addEventListener("change", renderCatalog);

// Reset selectors upon reloading window
window.addEventListener("load", () => {
  if (typeSelect) typeSelect.value = "All";
  if (genreSelect) genreSelect.value = "All";
  if (sortSelect) sortSelect.value = "none";

  if (fileInput) fileInput.value = "";

  // Load saved theme in sessionStorage
  const savedTheme = sessionStorage.getItem("theme");
  if (savedTheme) {
    rootElement.setAttribute("data-bs-theme", savedTheme);

    if (savedTheme === "dark") {
      themeToggleBtn.textContent = "🌙 Dark Mode";
    } else {
      themeToggleBtn.textContent = "☀️ Light Mode";
    }
  }
});

// Toggle dark and light mode
themeToggleBtn.addEventListener("click", () => {
  if (rootElement.getAttribute("data-bs-theme") === "dark") {
    rootElement.setAttribute("data-bs-theme", "light");
    themeToggleBtn.innerHTML = "☀️ Light Mode";
    sessionStorage.setItem("theme", "light");
  } else {
    rootElement.setAttribute("data-bs-theme", "dark");
    themeToggleBtn.innerHTML = "🌙 Dark Mode";
    sessionStorage.setItem("theme", "dark");
  }
});

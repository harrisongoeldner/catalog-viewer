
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
    matchesFilter({type,genre}) {
        if(type !== "All" && type !== this.type) {
            return false
        }
        
        if(genre !== "All" && genre !== this.genre) {
            return false
        }
        
        return true;
    }
    
    // Converts object to HTML
    toCard() {
        
        // Create HTML element
        const div = document.createElement('div')
        div.className = 'col-lg-4 col-md-6 col-sm-12 mb-4'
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
        const badge = div.querySelector('.badge');
        badge.addEventListener('click', (e) => {
            e.stopPropagation() // Prevent bs modal from popping up
            genreSelect.value = this.genre;
            renderCatalog();
        })

        // Add card event lister for bs modal
        const card = div.querySelector('.card-body');
        card.addEventListener('click', () => {
            console.log("click");
            document.getElementById('modalTitle').textContent = this.title;
            document.getElementById('modalType').textContent = this.type;
            document.getElementById('modalAuthor').textContent = this.author;
            document.getElementById('modalGenre').textContent = this.genre;
            document.getElementById('modalYear').textContent = this.year;
            document.getElementById('modalRating').textContent = this.rating;
            document.getElementById('modalDescription').textContent = this.description;
            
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

let catalog = [] // Catalog of items

// Object of sort strategies
const sortStrategy = {
    yearDesc: (a, b) => b.year - a.year,
    yearAsc: (a, b) => a.year - b.year,
    ratingDesc: (a, b) => b.rating - a.rating,
    ratingAsc: (a, b) => a.rating - b.rating
}

// HTML elements needed for functions
const fileInput = document.getElementById("fileInput");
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

// ===== FUNCTIONS =====

// Render available type and genre data into select menus
function renderControls() {
    const typeList = new Set(catalog.map(item => item.type)) // Create set of available types
    typeSelect.innerHTML = '<option value="All">All</option>' // Reset menu to single option
    
    // For each type, add to list
    typeList.forEach(type => {
        let option = document.createElement("option");
        option.value = type;
        option.text = type;
        typeSelect.appendChild(option);
    });
    
    // For each genre, add to list
    const genreList = new Set(catalog.map(item => item.genre)) // Create set of available genres
    genreSelect.innerHTML = '<option value="All">All</option>' // Reset menu to single option
    genreList.forEach(genre => {
        let option = document.createElement("option");
        option.value = genre;
        option.text = genre;
        genreSelect.appendChild(option);
    });
}

// Render catalog in bootstrap grid
function renderCatalog() {
    catalogContainer.innerHTML = "" // Reset catalog to empty
    
    // Filter catalog using matchesFilter functionality in CatalogItem class
    let filteredCatalog = catalog.filter(item => item.matchesFilter({type: typeSelect.value, genre: genreSelect.value}))
    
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
    if(sortSelect.value != 'none') {
        const strategy = sortStrategy[sortSelect.value];

        if(!strategy) { // Check if valid sort strategy
            console.warn("Sort strategy not found")
        } else {
            filteredCatalog.sort(strategy)
        }
    }

    // Add each item in filtered catalog to DOM
    filteredCatalog.forEach(item => {
        catalogContainer.appendChild(item.toCard());
    })
    
    // Update count of items in visible catalog
    itemCount.innerText = `${filteredCatalog.length} items`;
}

// Open .CSV function
if (fileInput) { // If fileinput element exists
    // Open file if change in fileinput
    fileInput.addEventListener("change", function (event) {
        const file = event.target.files[0];
        
        // Check file type
        if (file) {
            if (!file.type.includes('text') && !file.name.endsWith('.csv')) {
            alert("Invalid file type! Only .csv files allowed.")
            console.error("Invalid file type.")
            return;
            }
        }       
        
        // Parse file and map to catalog array
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                catalog = e.target.result
                                    .trim()
                                    .split('\n')
                                    .slice(1)
                                    .map(line => {
                                        const cleanLine = line.trim();
                                        
                                        const [title, type, author, year, genre, rating, description] = cleanLine.split(',');
                                        
                                        return new CatalogItem(title, type, author, year, genre, rating, description);
                                    }
                                    );
                fileInputHelperText.textContent = `Loaded ${catalog.length} items.` // Update number of items loaded

                renderControls() // Render filter menus
                renderCatalog() // Render catalog
            } catch (error) {
                console.error("Error parsing file", error);
                //alert("Error parsing file", error);
            }
            
        };
        
        reader.readAsText(file); // Read file
    });
} else {
    console.error("No fileInput element in DOM")
}

// Add event listener for type filter and re-render catalog
typeSelect.addEventListener('change', renderCatalog);

// Add event listener for genre filter and re-render catalog
genreSelect.addEventListener('change', renderCatalog);

// Add event listener for sort selector and re-render catalog
sortSelect.addEventListener('change', renderCatalog);

// Reset selectors upon reloading window
window.addEventListener('load', () => {
    if (typeSelect) typeSelect.value = "All";
    if (genreSelect) genreSelect.value = "All";
    if (sortSelect) sortSelect.value = "none";

    if (fileInput) fileInput.value = "";

    // Load saved theme in sessionStorage
    const savedTheme = sessionStorage.getItem('theme');
    if (savedTheme) {
        rootElement.setAttribute('data-bs-theme', savedTheme);

        if (savedTheme === 'dark') {
            themeToggleBtn.textContent = '🌙 Dark Mode';
        } else {
            themeToggleBtn.textContent = '☀️ Light Mode';
        }
    }
})

// Toggle dark and light mode
themeToggleBtn.addEventListener('click', () => {

    if (rootElement.getAttribute('data-bs-theme') === 'dark') {
        rootElement.setAttribute('data-bs-theme', 'light');
        themeToggleBtn.innerHTML = '☀️ Light Mode';
        sessionStorage.setItem('theme', 'light');
    } else {
        rootElement.setAttribute('data-bs-theme', 'dark');
        themeToggleBtn.innerHTML = '🌙 Dark Mode';
        sessionStorage.setItem('theme', 'dark');
    }
})
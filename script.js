document.addEventListener('DOMContentLoaded', () => {
    // --- 1. State Management (Mimicking React's useState) ---
    let state = {
        query: "",
        category: "All",
        selected: null, // item object for modal
        cart: [], // array of item objects
        isCartOpen: false,
    };

    const categories = ["All", "Textbooks", "Electronics", "Clothing", "Supplies", "Misc"];

    const sampleItems = [
        { id: 1, title: "Calculus Textbook (Hardcover)", price: 45, cat: "Textbooks", badge: "PFW Pick", img: "https://via.placeholder.com/320x180?text=Textbook" },
        { id: 2, title: "Used Laptop - i5, 8GB", price: 220, cat: "Electronics", badge: "Popular", img: "https://via.placeholder.com/320x180?text=Laptop" },
        { id: 3, title: "PFW Hoodie - M", price: 30, cat: "Clothing", badge: "New", img: "https://via.placeholder.com/320x180?text=Hoodie" },
        { id: 4, title: "Graphing Calculator (TI-84)", price: 60, cat: "Supplies", badge: "Sale", img: "https://via.placeholder.com/320x180?text=Calculator" },
        { id: 5, title: "Minecraft Skin Pack (Fanmade)", price: 5, cat: "Misc", badge: "Digital", img: "https://via.placeholder.com/320x180?text=Digital+Item" },
        { id: 6, title: "Intro to Programming Textbook", price: 38, cat: "Textbooks", badge: "PFW Pick", img: "https://via.placeholder.com/320x180?text=Textbook" },
    ];

    // --- 2. State Mutators & Re-render Function ---

    // Central update function that re-renders the necessary parts of the UI
    function updateState(newState) {
        state = { ...state, ...newState };
        renderHeader();
        renderMainContent();
        renderModal();
        renderCartPopover();
    }

    function addToCart(item) {
        // Create a copy of the item to add, allowing the same item to be added multiple times
        // In a real app, you might track quantity, but this mirrors the simple React array push.
        updateState({ cart: [...state.cart, { ...item }] });
    }

    function removeFromCart(index) {
        const newCart = state.cart.filter((_, i) => i !== index);
        updateState({ cart: newCart });
    }

    function filterItems() {
        return sampleItems.filter((it) =>
            (state.category === "All" || it.cat === state.category) &&
            (state.query === "" || it.title.toLowerCase().includes(state.query.toLowerCase()))
        );
    }

    // --- 3. DOM Rendering Functions ---

    const root = document.getElementById('pfw-marketplace');
    const modalOverlay = document.getElementById('item-modal');
    const cartPopover = document.getElementById('cart-popover');

    function renderHeader() {
        const headerHTML = `
            <header class="border-b p-4 flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-md bg-pfw-primary flex items-center justify-center text-white font-bold">PFW</div>
                    <div>
                        <h1 class="text-lg font-semibold">PFW Marketplace — Resell</h1>
                        <p class="text-sm opacity-70">Student-to-student trading made simple</p>
                    </div>
                </div>

                <div class="flex items-center gap-3">
                    <input
                        id="search-input"
                        aria-label="search"
                        value="${state.query}"
                        class="px-3 py-2 rounded-md border w-72"
                        placeholder="Search textbooks, electronics, clothing..."
                    />
                    <button class="px-3 py-2 rounded-md border shadow-sm">List Item</button>
                    <div class="relative">
                        <button id="cart-button" class="px-3 py-2 rounded-md border">Cart (${state.cart.length})</button>
                        ${state.isCartOpen && state.cart.length > 0 ? `<div id="cart-popover-placeholder"></div>` : ''}
                    </div>
                </div>
            </header>
        `;

        // Temporarily create a container for the new header content
        const tempContainer = document.createElement('div');
        tempContainer.innerHTML = headerHTML;

        // Replace the existing header if it exists, otherwise prepend
        const existingHeader = root.querySelector('header');
        if (existingHeader) {
            root.replaceChild(tempContainer.firstChild, existingHeader);
        } else {
            root.prepend(tempContainer.firstChild);
        }

        // Attach event listener to search input
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.value = state.query; // Ensure input value is current
            searchInput.oninput = (e) => updateState({ query: e.target.value });
        }

        // Attach event listener to Cart button
        const cartButton = document.getElementById('cart-button');
        if (cartButton) {
            cartButton.onclick = () => updateState({ isCartOpen: !state.isCartOpen });
        }
    }

    function renderCartPopover() {
        if (state.cart.length === 0 || !state.isCartOpen) {
            cartPopover.classList.add('hidden');
            return;
        }

        const cartItemsContainer = document.getElementById('cart-items-container');
        cartItemsContainer.innerHTML = state.cart.map((c, i) => `
            <div class="flex items-center justify-between py-2">
                <div>
                    <div class="text-sm font-medium">${c.title}</div>
                    <div class="text-xs opacity-70">$${c.price}</div>
                </div>
                <button class="text-sm text-red-600 remove-from-cart" data-index="${i}">
                    Remove
                </button>
            </div>
        `).join('');

        document.getElementById('cart-total').textContent = state.cart.reduce((s, it) => s + it.price, 0);

        // Position the popover correctly
        const placeholder = document.getElementById('cart-popover-placeholder');
        if (placeholder) {
             placeholder.replaceWith(cartPopover);
             cartPopover.classList.remove('hidden');

             // Attach remove buttons listener
            cartPopover.querySelectorAll('.remove-from-cart').forEach(button => {
                button.onclick = (e) => {
                    const index = parseInt(e.target.dataset.index);
                    removeFromCart(index);
                };
            });
        }
    }


    function renderMainContent() {
        const filtered = filterItems();
        const main = root.querySelector('main') || document.createElement('main');
        main.className = "p-6 max-w-7xl mx-auto";

        // --- Categories and Featured Section ---
        const categoriesHTML = categories.map((c) => `
            <button
                class="px-3 py-2 rounded-md border category-button ${state.category === c ? "active" : ""}"
                data-category="${c}"
            >
                ${c}
            </button>
        `).join('');

        const featuredItemsHTML = filtered.slice(0, 3).map((it) => `
            <article data-item-id="${it.id}" class="rounded-lg overflow-hidden border hover:shadow-lg cursor-pointer featured-item-card">
                <img src="${it.img}" alt="item" class="w-full h-40 object-cover" />
                <div class="p-3">
                    <div class="flex items-center justify-between">
                        <h3 class="font-medium">${it.title}</h3>
                        <span class="text-sm opacity-70">$${it.price}</span>
                    </div>
                    <div class="text-xs opacity-60 mt-1">${it.badge}</div>
                </div>
            </article>
        `).join('');

        const heroSection = `
            <section class="grid grid-cols-12 gap-6 mb-8">
                <div class="col-span-8 bg-white rounded-2xl p-6 shadow-lg">
                    <div class="flex items-center justify-between">
                        <div>
                            <h2 class="text-2xl font-bold">Featured for PFW Students</h2>
                            <p class="text-sm opacity-70">Hand-picked items for the new semester</p>
                        </div>
                        <div class="flex gap-2" id="category-buttons-container">
                            ${categoriesHTML}
                        </div>
                    </div>
                    <div class="mt-6 grid grid-cols-3 gap-4" id="featured-items-container">
                        ${featuredItemsHTML}
                    </div>
                </div>

                <aside class="col-span-4 space-y-4">
                    <div class="bg-white rounded-2xl p-4 shadow">
                        <h4 class="font-semibold">How it works</h4>
                        <ol class="text-sm opacity-80 mt-2 list-decimal ml-4">
                            <li>List items with clear photos</li>
                            <li>Meet in public spaces on campus</li>
                            <li>Rate buyers and sellers</li>
                        </ol>
                    </div>

                    <div class="bg-white rounded-2xl p-4 shadow">
                        <h4 class="font-semibold">Safety tips</h4>
                        <p class="text-sm opacity-80 mt-2">Meet in well-lit public places like the library or union. Never share payment details directly.</p>
                    </div>
                </aside>
            </section>
        `;

        // --- All Items Grid Section ---
        const allItemsHTML = filtered.map((it) => `
            <div class="bg-white rounded-xl overflow-hidden border hover:shadow-md">
                <img src="${it.img}" alt="item" class="w-full h-44 object-cover" />
                <div class="p-4">
                    <div class="flex items-center justify-between">
                        <div>
                            <h4 class="font-medium">${it.title}</h4>
                            <div class="text-xs opacity-70">${it.cat}</div>
                        </div>
                        <div class="text-right">
                            <div class="text-lg font-semibold">$${it.price}</div>
                            <button
                                data-item-id="${it.id}"
                                class="mt-2 inline-block px-3 py-1 rounded-md border text-sm add-to-cart-button"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        const tileGridSection = `
            <section>
                <h3 class="text-xl font-semibold mb-4">Browse All Items</h3>
                <div class="grid grid-cols-3 gap-6" id="all-items-grid">
                    ${allItemsHTML}
                </div>
            </section>
        `;

        // --- Footer ---
        const footerHTML = `
            <footer class="mt-12 text-sm text-center opacity-80">
                Built for Purdue Fort Wayne students • Suggest features to improve safety & convenience
            </footer>
        `;

        main.innerHTML = heroSection + tileGridSection + footerHTML;

        if (!root.contains(main)) {
            root.appendChild(main);
        }

        // --- Event Listeners for Main Content ---

        // Category Buttons
        document.getElementById('category-buttons-container').querySelectorAll('.category-button').forEach(button => {
            button.onclick = (e) => updateState({ category: e.target.dataset.category });
        });

        // Add to Cart Buttons
        main.querySelectorAll('.add-to-cart-button').forEach(button => {
            button.onclick = (e) => {
                const itemId = parseInt(e.target.dataset.itemId);
                const item = sampleItems.find(i => i.id === itemId);
                if (item) {
                    addToCart(item);
                }
            };
        });

        // Featured Item Cards (for modal)
        main.querySelectorAll('.featured-item-card').forEach(card => {
            card.onclick = (e) => {
                // Find the closest card element to get the ID, ignoring button clicks
                const cardElement = e.target.closest('.featured-item-card');
                if (cardElement) {
                    const itemId = parseInt(cardElement.dataset.itemId);
                    const item = sampleItems.find(i => i.id === itemId);
                    updateState({ selected: item });
                }
            };
        });
    }

    function renderModal() {
        if (!state.selected) {
            modalOverlay.classList.add('hidden');
            return;
        }

        const selected = state.selected;
        modalOverlay.querySelector('.modal-content').innerHTML = `
            <div class="flex gap-6">
                <img src="${selected.img}" alt="sel" class="modal-image" />
                <div class="flex-1">
                    <h3 class="text-2xl font-bold">${selected.title}</h3>
                    <p class="text-sm opacity-70 mt-1">Category: ${selected.cat}</p>
                    <p class="mt-4">A short description & condition notes go here. Include pick-up location recommendations (Library, Student Union).</p>

                    <div class="mt-6 flex items-center gap-3">
                        <div class="text-2xl font-bold">$${selected.price}</div>
                        <button id="modal-add-to-cart" class="px-4 py-2 rounded-md border">Add to cart</button>
                        <button id="modal-close" class="px-4 py-2 rounded-md">Close</button>
                    </div>
                </div>
            </div>
        `;

        modalOverlay.classList.remove('hidden');

        // Attach event listeners for the modal
        document.getElementById('modal-close').onclick = () => updateState({ selected: null });
        document.getElementById('modal-add-to-cart').onclick = () => {
            addToCart(state.selected);
            updateState({ selected: null });
        };

        // Close on outside click
        modalOverlay.onclick = (e) => {
            if (e.target === modalOverlay) {
                updateState({ selected: null });
            }
        };
    }

    // --- 4. Initialization ---

    // Initial render
    renderHeader();
    renderMainContent();
});
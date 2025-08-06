document.addEventListener('DOMContentLoaded', () => {
    // Hardcoded product data
    const products = [
        { id: 1, name: 'Tie-Dye Lounge Set', price: 150.00, image: 'assets/product-1.jpg' },
        { id: 2, name: 'Sunburst Tracksuit', price: 150.00, image: 'assets/product-2.jpg' },
        { id: 3, name: 'Retro Red Streetwear', price: 150.00, image: 'assets/product-3.jpg' },
        { id: 4, name: 'Urban Sportwear Combo', price: 150.00, image: 'assets/product-4.jpg' },
        { id: 5, name: 'Oversized Knit & Coat', price: 150.00, image: 'assets/product-5.jpg' },
        { id: 6, name: 'Chic Monochrome Blazer', price: 150.00, image: 'assets/product-6.jpg' }
    ];

    // DOM Elements
    const productList = document.getElementById('product-list');
    const selectedItemsList = document.getElementById('selected-items-list');
    const subtotalPrice = document.getElementById('subtotal-price');
    const discountPrice = document.getElementById('discount-price');
    const ctaButton = document.getElementById('cta-button');
    const progressBar = document.getElementById('progress-bar');
    const requiredNote = document.getElementById('required-note');

    // State for tracking selected products with quantity
    let selectedProducts = [];
    const DISCOUNT_PERCENTAGE = 0.30;
    const MIN_UNIQUE_ITEMS = 3;

    // --- Core Functions ---

    // Renders the initial product grid
    function renderProducts() {
        productList.innerHTML = products.map(product => `
            <div class="product-card" data-id="${product.id}">
                <img src="${product.image}" alt="${product.name}">
                <div class="product-info">
                    <div>
                        <h4>${product.name}</h4>
                        <p>$${product.price.toFixed(2)}</p>
                    </div>
                    <button class="toggle-button" data-id="${product.id}">
                        <span>Add to Bundle</span>
                        <span class="icon">+</span>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Handles adding/removing a product to the bundle
    function toggleProduct(productId) {
        const numericalId = parseInt(productId, 10);
        const existingItemIndex = selectedProducts.findIndex(item => item.product.id === numericalId);

        if (existingItemIndex !== -1) {
            selectedProducts.splice(existingItemIndex, 1); // Remove
        } else {
            const product = products.find(p => p.id === numericalId);
            if (product) {
                selectedProducts.push({ product: product, quantity: 1 });
            }
        }
        updateUI();
    }

    // Handles updating a product's quantity
    function updateQuantity(productId, type) {
        const numericalId = parseInt(productId, 10);
        const item = selectedProducts.find(item => item.product.id === numericalId);
        if (!item) return;

        if (type === 'increment') {
            item.quantity++;
        } else if (type === 'decrement') {
            if (item.quantity > 1) {
                item.quantity--;
            } else {
                selectedProducts = selectedProducts.filter(p => p.product.id !== numericalId);
            }
        }
        updateUI();
    }

    // Handles removing a product from the bundle
    function removeItem(productId) {
        const numericalId = parseInt(productId, 10);
        selectedProducts = selectedProducts.filter(item => item.product.id !== numericalId);
        updateUI();
    }

    // Updates all parts of the UI
    function updateUI() {
        updateProductButtons();
        renderSelectedItems();
        updateSummary();
        updateCTAButton();
        updateProgressBar();
    }

    // Updates button state
    function updateProductButtons() {
        const allButtons = document.querySelectorAll('.toggle-button');
        allButtons.forEach(button => {
            const productId = parseInt(button.dataset.id, 10);
            const isSelected = selectedProducts.some(item => item.product.id === productId);
            const buttonText = button.querySelector('span:first-child');
            const buttonIcon = button.querySelector('.icon');

            if (isSelected) {
                button.classList.add('selected');
                buttonText.textContent = 'Added to Bundle';
                buttonIcon.innerHTML = '✓';
            } else {
                button.classList.remove('selected');
                buttonText.textContent = 'Add to Bundle';
                buttonIcon.textContent = '+';
            }
        });
    }

    // Render selected items in sidebar
    function renderSelectedItems() {
        selectedItemsList.innerHTML = '';
        selectedProducts.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.classList.add('selected-item');
            itemElement.dataset.id = item.product.id;
            itemElement.innerHTML = `
                <img src="${item.product.image}" alt="${item.product.name}">
                <div class="item-details">
                    <h5>${item.product.name}</h5>
                    <p>$${item.product.price.toFixed(2)}</p>
                </div>
                <div class="item-actions">
                    <div class="quantity-control">
                        <button class="decrement-btn" data-id="${item.product.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="increment-btn" data-id="${item.product.id}">+</button>
                    </div>
                    <button class="remove-button" data-id="${item.product.id}">🗑️</button>
                </div>
            `;
            selectedItemsList.appendChild(itemElement);
        });

        // Placeholder boxes for remaining slots
        if (selectedProducts.length < MIN_UNIQUE_ITEMS) {
            const remainingSlots = MIN_UNIQUE_ITEMS - selectedProducts.length;
            for (let i = 0; i < remainingSlots; i++) {
                const placeholderElement = document.createElement('div');
                placeholderElement.classList.add('placeholder-box');
                selectedItemsList.appendChild(placeholderElement);
            }
        }
    }

    // Calculates subtotal and discount
    function updateSummary() {
        const totalValue = selectedProducts.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
        let discount = 0;
        let discountText = `-$${discount.toFixed(2)}`;

        if (selectedProducts.length >= MIN_UNIQUE_ITEMS) {
            discount = totalValue * DISCOUNT_PERCENTAGE;
            discountText = `-$${discount.toFixed(2)} (30%)`;
        }
        
        const finalSubtotal = totalValue - discount;

        subtotalPrice.textContent = `$${finalSubtotal.toFixed(2)}`;
        discountPrice.textContent = discountText;
    }

    // Updates CTA button text and state
    function updateCTAButton() {
        const totalUniqueItems = selectedProducts.length;
        const ctaText = ctaButton.querySelector('span:first-child');
        const ctaIcon = ctaButton.querySelector('.icon');

        if (totalUniqueItems >= MIN_UNIQUE_ITEMS) {
            ctaButton.disabled = false;
            ctaButton.classList.remove('added');
            ctaText.textContent = 'Add 3 Items to Cart';
            ctaIcon.innerHTML = '>';
        } else {
            ctaButton.disabled = true;
            ctaButton.classList.remove('added');
            const remainingItems = MIN_UNIQUE_ITEMS - totalUniqueItems;
            ctaText.textContent = `Add ${remainingItems} Item${remainingItems > 1 ? 's' : ''} to Proceed`;
            ctaIcon.innerHTML = '>';
        }
    }

    function updateProgressBar() {
        const totalUniqueItems = selectedProducts.length;
        const percentage = (totalUniqueItems / MIN_UNIQUE_ITEMS) * 100;
        progressBar.style.width = `${Math.min(percentage, 100)}%`;

        if (totalUniqueItems >= MIN_UNIQUE_ITEMS) {
            requiredNote.classList.add('completed');
            requiredNote.textContent = 'Bundle complete! You get 30% off!';
        } else {
            requiredNote.classList.remove('completed');
            const remainingItems = MIN_UNIQUE_ITEMS - totalUniqueItems;
            requiredNote.textContent = `Add ${remainingItems} more item${remainingItems > 1 ? 's' : ''} to get 30% off!`;
        }
    }

    // --- Event Listeners ---
    productList.addEventListener('click', (event) => {
        const button = event.target.closest('.toggle-button');
        if (button) {
            toggleProduct(button.dataset.id);
        }
    });

    selectedItemsList.addEventListener('click', (event) => {
        const target = event.target;
        const productId = target.dataset.id;
        if (!productId) return;

        if (target.classList.contains('increment-btn')) {
            updateQuantity(productId, 'increment');
        } else if (target.classList.contains('decrement-btn')) {
            updateQuantity(productId, 'decrement');
        } else if (target.classList.contains('remove-button')) {
            removeItem(productId);
        }
    });

    ctaButton.addEventListener('click', () => {
        const totalUniqueItems = selectedProducts.length;
        if (totalUniqueItems >= MIN_UNIQUE_ITEMS) {
            const totalValue = selectedProducts.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
            const finalTotal = totalValue * (1 - DISCOUNT_PERCENTAGE);
            const finalBundle = {
                items: selectedProducts,
                finalPrice: finalTotal
            };
            console.log('Bundle added to cart:', finalBundle);
            alert('Bundle added to cart! Check the console for details.');

            // Change button state to "Added to Cart"
            ctaButton.disabled = true;
            ctaButton.classList.add('added');
            ctaButton.querySelector('span:first-child').textContent = 'Added to Cart';
            ctaButton.querySelector('.icon').innerHTML = '✓';
        }
    });

    // Initial render
    renderProducts();
    updateUI();
});
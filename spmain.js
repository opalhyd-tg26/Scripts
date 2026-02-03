import {products} from 'https://github.com/opalhyd-tg26/Scripts/blob/main/spproducts.js'
document.addEventListener('DOMContentLoaded', () => {
    const productsContainer = document.getElementById('products-container');
    const cartItemsElement = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const cartItemCountElement = document.getElementById('cart-item-count');
    const cartModal = document.getElementById('cart-modal');
    const viewCartBtn = document.getElementById('view-cart-btn');
    const closeBtn = document.querySelector('.close-btn');
    let cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
	
	// Function to render products
    function renderProducts() {
        productsContainer.innerHTML = '';
        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.classList.add('product-card');
            productCard.innerHTML = `
                <div class="product-tumb">
                    <img src="${product.thumbnailSrc}" alt="${product.altText}">
                </div>
                <a target="_blank" href=${product.productUrl} class="info-link">Click for Product Details.</a>
                <h2 class="product-name">${product.name}</h2>
                <p>Rs<span class="product-price">${product.price.toFixed(2)}</span></p>
                <select class="product-size">
                    <option value="">Select Size</option>
                    ${product.sizes.map(size => `<option value="${size}">${size}</option>`).join('')}
                </select>
                <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
            `;
            productsContainer.appendChild(productCard);
        });
        attachAddToCartListeners();
    }

    // Function to attach event listeners to "Add to Cart" buttons
    function attachAddToCartListeners() {
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.dataset.id);
                const productCard = e.target.closest('.product-card');
                const selectedSize = productCard.querySelector('.product-size').value;

                if (!selectedSize) {
                    alert('Please select a size before adding to cart.');
                    return;
                }
                addToCart(productId, selectedSize);
            });
        });
    }

    // Function to add item to cart
    function addToCart(productId, size) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        const cartItemIndex = cart.findIndex(item => item.id === productId && item.size === size);
        if (cartItemIndex > -1) {
            cart[cartItemIndex].quantity++;
        } else {
            cart.push({
                id: productId,
                name: product.name,
                price: product.price,
                size: size,
                quantity: 1
            });
        }
        saveCart();
        updateCartDisplay();
    }

    // Function to remove item from cart
    function removeFromCart(productId, size) {
        cart = cart.filter(item => !(item.id === productId && item.size === size));
        saveCart();
        updateCartDisplay();
    }

    // Function to increase item quantity
    function increaseQuantity(productId, size) {
        const cartItemIndex = cart.findIndex(item => item.id === productId && item.size === size);
        if (cartItemIndex > -1) {
            cart[cartItemIndex].quantity++;
            saveCart();
            updateCartDisplay();
        }
    }

    // Function to decrease item quantity
    function decreaseQuantity(productId, size) {
        const cartItemIndex = cart.findIndex(item => item.id === productId && item.size === size);
        if (cartItemIndex > -1) {
            if (cart[cartItemIndex].quantity > 1) {
                cart[cartItemIndex].quantity--;
            } else {
                removeFromCart(productId, size);
            }
            saveCart();
            updateCartDisplay();
        }
    }

    // Function to save cart to localStorage
    function saveCart() {
        localStorage.setItem('shoppingCart', JSON.stringify(cart));
    }

    // Function to update cart UI
    function updateCartDisplay() {
        cartItemsElement.innerHTML = '';
        let total = 0;
        let itemCount = 0;
        cart.forEach(item => {
            const li = document.createElement('li');
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            itemCount += item.quantity;
            li.innerHTML = `
                ${item.name} (${item.size}) - Rs${item.price.toFixed(2)} x ${item.quantity}
                <button class="increase-qty" data-id="${item.id}" data-size="${item.size}">+</button>
                <button class="decrease-qty" data-id="${item.id}" data-size="${item.size}">-</button>
                <button class="remove-from-cart" data-id="${item.id}" data-size="${item.size}">Remove</button>
            `;
            cartItemsElement.appendChild(li);
        });
        cartTotalElement.textContent = total.toFixed(2);
        cartItemCountElement.textContent = itemCount;

       
       // In your updateCartDisplay function, add this line
localStorage.setItem('cartTotal', total.toFixed(2));
localStorage.setItem('cartData', JSON.stringify(cart));
      
      // Attach event listeners to increase and decrease quantity buttons
        document.querySelectorAll('.increase-qty').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.dataset.id);
                const size = e.target.dataset.size;
                increaseQuantity(productId, size);
            });
        });

        document.querySelectorAll('.decrease-qty').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.dataset.id);
                const size = e.target.dataset.size;
                decreaseQuantity(productId, size);
            });
        });

        document.querySelectorAll('.remove-from-cart').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.dataset.id);
                const size = e.target.dataset.size;
                removeFromCart(productId, size);
            });
        });
    }

    // Modal functionality
    viewCartBtn.addEventListener('click', () => {
        cartModal.style.display = 'block';
    });
    closeBtn.addEventListener('click', () => {
        cartModal.style.display = 'none';
    });
    window.onclick = function(event) {
        if (event.target == cartModal) {
            cartModal.style.display = 'none';
        }
    };

    // Initial render
    renderProducts();
    updateCartDisplay();

    // Expose functions to the global scope
    window.removeFromCart = removeFromCart;
    window.increaseQuantity = increaseQuantity;
    window.decreaseQuantity = decreaseQuantity;

});

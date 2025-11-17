import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cartItems');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product) => {
    setCartItems((prevItems) => {
      // Use cartId if available (includes color and size), otherwise use id
      const uniqueId = product.cartId || product.id;
      const existingItem = prevItems.find((item) => {
        const itemUniqueId = item.cartId || item.id;
        return itemUniqueId === uniqueId;
      });
      
      if (existingItem) {
        // Check if adding one more would exceed stock
        const newQuantity = existingItem.quantity + 1;
        const availableStock = product.stock || 0;
        if (newQuantity > availableStock) {
          alert(`Only ${availableStock} items available in stock`);
          return prevItems;
        }
        return prevItems.map((item) => {
          const itemUniqueId = item.cartId || item.id;
          return itemUniqueId === uniqueId
            ? { ...item, quantity: newQuantity }
            : item;
        });
      } else {
        // Check stock before adding new item
        const availableStock = product.stock || 0;
        if (availableStock <= 0) {
          alert('This product is out of stock');
          return prevItems;
        }
        return [...prevItems, { ...product, quantity: 1 }];
      }
    });
  };

  const removeFromCart = (cartItemId) => {
    setCartItems((prevItems) => 
      prevItems.filter((item) => {
        const itemUniqueId = item.cartId || item.id;
        return itemUniqueId !== cartItemId;
      })
    );
  };

  const updateQuantity = (cartItemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        const itemUniqueId = item.cartId || item.id;
        if (itemUniqueId === cartItemId) {
          // Check stock availability
          const availableStock = item.stock || 0;
          if (quantity > availableStock) {
            alert(`Only ${availableStock} items available in stock`);
            return item; // Return unchanged item
          }
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cartItems');
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};


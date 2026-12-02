import { createContext, useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getErrorMessage } from '../services/api';
import {
  addServerCartItem,
  fetchServerCart,
  removeServerCartItem,
  updateServerCartItem,
} from '../services/cartService';

export const CartContext = createContext(null);

const GUEST_CART_KEY = 'smartmart_guest_cart';

function readGuestItems() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestItems(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

function buildGuestCart(items) {
  let subtotal = 0;
  let originalTotal = 0;
  let itemCount = 0;

  const normalizedItems = items.map((item) => {
    const unitPrice = Number(item.discount_price ?? item.price ?? 0);
    const regularPrice = Number(item.price ?? 0);
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    originalTotal += Number((regularPrice * item.quantity).toFixed(2));
    itemCount += item.quantity;

    return {
      ...item,
      unit_price: unitPrice,
      line_total: lineTotal,
    };
  });

  subtotal = Number(subtotal.toFixed(2));
  const discountSavings = Number(Math.max(0, originalTotal - subtotal).toFixed(2));
  const shippingEstimate = subtotal > 0 && subtotal < 999 ? 99 : 0;
  const total = Number((subtotal + shippingEstimate).toFixed(2));

  return {
    id: null,
    user_id: null,
    items: normalizedItems,
    summary: {
      item_count: itemCount,
      unique_items: normalizedItems.length,
      subtotal,
      discount_savings: discountSavings,
      shipping_estimate: shippingEstimate,
      total,
    },
  };
}

export function CartProvider({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const { showSuccess, showError } = useToast();
  const [cart, setCart] = useState(() => buildGuestCart(readGuestItems()));
  const [cartLoading, setCartLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setCart(buildGuestCart(readGuestItems()));
      return;
    }

    setCartLoading(true);
    try {
      // Merge any guest cart items into the authenticated PostgreSQL cart
      const guestItems = readGuestItems();
      if (guestItems.length > 0) {
        for (const item of guestItems) {
          try {
            await addServerCartItem(item.product_id, item.quantity, {
              selected_size: item.selected_size || '',
              selected_color: item.selected_color || '',
            });
          } catch {
            // Skip items that may exceed stock or no longer exist
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }

      const serverCart = await fetchServerCart();
      setCart(serverCart);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to load shopping cart.'));
    } finally {
      setCartLoading(false);
    }
  }, [authLoading, isAuthenticated, showError]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = useCallback(
    async (product, quantity = 1, variant = {}) => {
      if (!product || product.stock_quantity <= 0) {
        showError('This product is currently out of stock.');
        return false;
      }

      const selected_size = String(variant.selected_size || '').trim();
      const selected_color = String(variant.selected_color || '').trim();

      if (isAuthenticated) {
        setCartLoading(true);
        try {
          const updatedCart = await addServerCartItem(product.id, quantity, {
            selected_size,
            selected_color,
          });
          setCart(updatedCart);
          showSuccess(`Added "${product.name}" to your cart.`);
          return true;
        } catch (err) {
          showError(getErrorMessage(err, 'Could not add item to cart.'));
          return false;
        } finally {
          setCartLoading(false);
        }
      }

      const existingItems = readGuestItems();
      const idx = existingItems.findIndex(
        (i) =>
          i.product_id === product.id &&
          (i.selected_size || '') === selected_size &&
          (i.selected_color || '') === selected_color
      );
      const currentQty = idx >= 0 ? existingItems[idx].quantity : 0;
      const nextQty = currentQty + quantity;

      if (nextQty > product.stock_quantity) {
        showError(`Only ${product.stock_quantity} unit(s) available in stock.`);
        return false;
      }

      if (idx >= 0) {
        existingItems[idx] = {
          ...existingItems[idx],
          quantity: nextQty,
          stock_quantity: product.stock_quantity,
          price: product.price,
          discount_price: product.discount_price,
        };
      } else {
        const chosenImage =
          (selected_color && product.color_images?.[selected_color]) || product.image_url;
        existingItems.push({
          id: `guest-${product.id}-${selected_size}-${selected_color}`,
          product_id: product.id,
          name: product.name,
          image_url: chosenImage,
          price: product.price,
          discount_price: product.discount_price,
          stock_quantity: product.stock_quantity,
          category_name: product.category_name || '',
          selected_size,
          selected_color,
          quantity,
        });
      }

      writeGuestItems(existingItems);
      setCart(buildGuestCart(existingItems));
      showSuccess(`Added "${product.name}" to your cart.`);
      return true;
    },
    [isAuthenticated, showError, showSuccess]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      if (quantity < 1) return false;

      if (isAuthenticated) {
        setCartLoading(true);
        try {
          const updatedCart = await updateServerCartItem(itemId, quantity);
          setCart(updatedCart);
          return true;
        } catch (err) {
          showError(getErrorMessage(err, 'Could not update cart quantity.'));
          return false;
        } finally {
          setCartLoading(false);
        }
      }

      const existingItems = readGuestItems();
      const idx = existingItems.findIndex((i) => i.id === itemId);
      if (idx === -1) return false;

      if (quantity > existingItems[idx].stock_quantity) {
        showError(`Only ${existingItems[idx].stock_quantity} unit(s) available in stock.`);
        return false;
      }

      existingItems[idx].quantity = quantity;
      writeGuestItems(existingItems);
      setCart(buildGuestCart(existingItems));
      return true;
    },
    [isAuthenticated, showError]
  );

  const removeItem = useCallback(
    async (itemId) => {
      if (isAuthenticated) {
        setCartLoading(true);
        try {
          const updatedCart = await removeServerCartItem(itemId);
          setCart(updatedCart);
          showSuccess('Item removed from cart.');
          return true;
        } catch (err) {
          showError(getErrorMessage(err, 'Could not remove item from cart.'));
          return false;
        } finally {
          setCartLoading(false);
        }
      }

      const nextItems = readGuestItems().filter((i) => i.id !== itemId);
      writeGuestItems(nextItems);
      setCart(buildGuestCart(nextItems));
      showSuccess('Item removed from cart.');
      return true;
    },
    [isAuthenticated, showError, showSuccess]
  );

  const clearGuestCart = useCallback(() => {
    localStorage.removeItem(GUEST_CART_KEY);
    if (!isAuthenticated) {
      setCart(buildGuestCart([]));
    }
  }, [isAuthenticated]);

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart.items || [],
        summary: cart.summary || {
          item_count: 0,
          unique_items: 0,
          subtotal: 0,
          discount_savings: 0,
          shipping_estimate: 0,
          total: 0,
        },
        cartLoading,
        addToCart,
        updateQuantity,
        removeItem,
        refreshCart: loadCart,
        clearGuestCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

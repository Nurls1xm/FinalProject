// Middleware для синхронизации корзины с базой данных
// Автоматически сохраняет корзину при каждом изменении

export const cartSyncMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  
  // Действия корзины, которые требуют синхронизации
  const cartActions = [
    'cart/addToCart',
    'cart/removeFromCart',
    'cart/incrementQuantity',
    'cart/decrementQuantity',
    'cart/clearCart'
  ];
  
  // Если это действие корзины
  if (cartActions.includes(action.type)) {
    const state = store.getState();
    const cart = state.cart;
    
    // Получить userId из session (если есть)
    const syncCartToDatabase = async () => {
      try {
        // Проверяем есть ли session в localStorage
        const sessionData = localStorage.getItem('next-auth.session-token');
        
        if (sessionData) {
          // Отправляем корзину на сервер для сохранения
          await fetch('/api/cart/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              cart: cart.items,
              total: cart.total
            })
          });
        }
      } catch (error) {
        console.error('Ошибка синхронизации корзины:', error);
      }
    };
    
    // Дебаунс для избежания частых запросов
    if (typeof window !== 'undefined') {
      clearTimeout(window.cartSyncTimeout);
      window.cartSyncTimeout = setTimeout(syncCartToDatabase, 1000);
    }
  }
  
  return result;
};

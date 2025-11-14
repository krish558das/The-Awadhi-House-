import React, { useState } from 'react';
import { UploadScreen } from './components/UploadScreen';
import { MenuScreen } from './components/MenuScreen';
import { SettingsModal } from './components/SettingsModal';
import { Cart } from './components/Cart';
import type { MenuCategory, MenuItem, RestaurantProfile, CartItem } from './types';
import { SettingsIcon } from './components/icons/SettingsIcon';
import { ShoppingCartIcon } from './components/icons/ShoppingCartIcon';

const App: React.FC = () => {
  const [menuData, setMenuData] = useState<MenuCategory[] | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [restaurantProfile, setRestaurantProfile] = useState<RestaurantProfile>({
      name: 'Your Restaurant Name',
      logo: null,
      whatsappNumber: '',
      location: 'Your Address or Location'
  });

  const handleMenuGenerated = (data: MenuCategory[]) => {
    setMenuData(data);
  };

  const handleReset = () => {
    setMenuData(null);
    setCart([]);
    setIsCartOpen(false);
  };

  const handleAddItem = (categoryIndex: number, item: Omit<MenuItem, 'id'>) => {
    if (!menuData) return;
    
    const newItemWithId: MenuItem = { ...item, id: `manual-${categoryIndex}-${item.name.replace(/\s/g, '-')}-${Date.now()}`, image: null };

    setMenuData(prevMenuData => {
        if (!prevMenuData) return null;
        return prevMenuData.map((category, index) => {
            if (index === categoryIndex) {
                return {
                    ...category,
                    items: [...category.items, newItemWithId],
                };
            }
            return category;
        });
    });
  };

  const handleUpdateItemImage = (itemId: string, image: string) => {
    setMenuData(prevMenuData => {
      if (!prevMenuData) return null;
      return prevMenuData.map(category => ({
        ...category,
        items: category.items.map(item =>
          item.id === itemId ? { ...item, image } : item
        ),
      }));
    });
  };

  const handleUpdateProfile = (newProfile: RestaurantProfile) => {
    setRestaurantProfile(newProfile);
    setIsSettingsOpen(false);
  };

  const handleAddToCart = (itemToAdd: MenuItem) => {
    setCart(prevCart => {
        const existingItem = prevCart.find(item => item.id === itemToAdd.id);
        if (existingItem) {
            return prevCart.map(item => 
                item.id === itemToAdd.id ? { ...item, quantity: item.quantity + 1 } : item
            );
        }
        return [...prevCart, { ...itemToAdd, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCart = (updatedCart: CartItem[]) => {
      const filteredCart = updatedCart.filter(item => item.quantity > 0);
      setCart(filteredCart);
      if (filteredCart.length === 0) {
          setIsCartOpen(false);
      }
  };

  const totalCartItems = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <header className="bg-white shadow-md sticky top-0 z-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {restaurantProfile.logo && (
              <img src={restaurantProfile.logo} alt="Restaurant Logo" className="h-10 w-10 rounded-full object-cover"/>
            )}
            <h1 className="text-xl md:text-2xl font-bold font-serif text-gray-900 tracking-tight">
              {restaurantProfile.name}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {menuData && (
              <button
                onClick={handleReset}
                className="hidden sm:block px-4 py-2 bg-gray-200 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-300 transition-colors"
              >
                Start Over
              </button>
            )}
             <button onClick={() => setIsSettingsOpen(true)} className="text-gray-600 hover:text-gray-900" aria-label="Open Settings">
                <SettingsIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {!menuData ? (
          <UploadScreen onMenuGenerated={handleMenuGenerated} />
        ) : (
          <MenuScreen 
            menuData={menuData} 
            onAddItem={handleAddItem} 
            onAddToCart={handleAddToCart}
            profile={restaurantProfile}
            onUpdateItemImage={handleUpdateItemImage}
          />
        )}
      </main>

      {totalCartItems > 0 && !isCartOpen && (
        <button
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 right-6 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-transform hover:scale-110 z-30 flex items-center gap-2"
          aria-label={`Open cart with ${totalCartItems} items`}
        >
          <ShoppingCartIcon className="h-6 w-6" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {totalCartItems}
          </span>
        </button>
      )}

      <Cart 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cart}
        onUpdateCart={handleUpdateCart}
        profile={restaurantProfile}
      />

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        onSave={handleUpdateProfile}
        currentProfile={restaurantProfile}
      />
      
      <footer className="text-center py-4 text-gray-500 text-sm">
        <p className="font-semibold">{restaurantProfile.location}</p>
        <p>Powered by Gemini</p>
      </footer>
    </div>
  );
};

export default App;
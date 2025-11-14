import React, { useState } from 'react';
import type { MenuCategory, MenuItem, RestaurantProfile } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { ImageIcon } from './icons/ImageIcon';
import { CloseIcon } from './icons/CloseIcon';

interface MenuScreenProps {
  menuData: MenuCategory[];
  onAddItem: (categoryIndex: number, item: Omit<MenuItem, 'id'>) => void;
  onAddToCart: (item: MenuItem) => void;
  profile: RestaurantProfile;
  onUpdateItemImage: (itemId: string, image: string) => void;
}

export const MenuScreen: React.FC<MenuScreenProps> = ({ menuData, onAddItem, onAddToCart, profile, onUpdateItemImage }) => {
  const [showAddFormFor, setShowAddFormFor] = useState<number | null>(null);
  const [newItem, setNewItem] = useState<Omit<MenuItem, 'id' | 'image'>>({ name: '', description: '', price: '' });
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewItem(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveItem = (categoryIndex: number) => {
    if (newItem.name.trim() && newItem.price.trim()) {
      onAddItem(categoryIndex, {
        name: newItem.name,
        price: newItem.price,
        description: newItem.description || ''
      });
      setShowAddFormFor(null);
      setNewItem({ name: '', description: '', price: '' });
    }
  };

  const handleCancel = () => {
    setShowAddFormFor(null);
    setNewItem({ name: '', description: '', price: '' });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, itemId: string) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateItemImage(itemId, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadPdf = () => {
    const { jsPDF } = (window as any).jspdf;
    const doc = new jsPDF();
    let startY = 20;

    if (profile.logo) {
      try {
        const logoData = profile.logo;
        const imgProps = doc.getImageProperties(logoData);
        const pdfWidth = doc.internal.pageSize.getWidth();
        const logoHeight = 25;
        const logoWidth = (imgProps.width * logoHeight) / imgProps.height;
        const logoX = (pdfWidth - logoWidth) / 2;
        doc.addImage(logoData, 'PNG', logoX, 15, logoWidth, logoHeight);
        startY = 15 + logoHeight + 10;
      } catch (e) {
        console.error("Could not add logo to PDF:", e);
      }
    }
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.text(profile.name, doc.internal.pageSize.getWidth() / 2, startY, { align: 'center' });
    startY += 10;

    menuData.forEach(category => {
      const body = category.items.map(item => [item.name, item.description, item.price]);
      (doc as any).autoTable({
        head: [[category.categoryName]],
        body: body,
        startY: (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 10 : startY,
        theme: 'striped',
        headStyles: {
          fillColor: [41, 128, 185],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 14,
        },
        columnStyles: {
          0: { fontStyle: 'bold' },
          2: { halign: 'right' }
        },
      });
    });
    
    const pageCount = (doc as any).internal.pages.length;
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(150);
      doc.text(profile.location, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    doc.save(`${profile.name.replace(/\s/g, '_')}_Menu.pdf`);
  };

  return (
    <div className="max-w-4xl mx-auto">
        <div className="flex justify-center items-center gap-4 mb-10">
          <h2 className="text-center text-4xl font-bold font-serif text-gray-900">Our Menu</h2>
          <button
            onClick={handleDownloadPdf}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
            aria-label="Download menu as PDF"
          >
            <DownloadIcon className="h-5 w-5" />
            <span>PDF</span>
          </button>
        </div>
        <div className="space-y-12">
            {menuData.map((category, index) => (
                <div key={index} className="fade-in" style={{ animationDelay: `${index * 150}ms` }}>
                    <h3 className="text-3xl font-serif font-semibold text-gray-800 border-b-2 border-amber-400 pb-2 mb-6 transition-colors hover:border-amber-500">
                        {category.categoryName}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {category.items.map((item) => (
                            <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden transform hover:-translate-y-1 transition-all duration-300 group hover:shadow-xl flex flex-col">
                                <div className="relative h-48 bg-gray-200 cursor-pointer" onClick={() => item.image && setViewingImage(item.image)}>
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                                            <ImageIcon className="w-16 h-16" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity flex items-center justify-center text-white text-lg font-semibold opacity-0 group-hover:opacity-100">
                                      {item.image ? 'View' : 'No Image'}
                                    </div>
                                    <input type="file" accept="image/*" id={`image-upload-${item.id}`} className="hidden" onChange={(e) => handleImageUpload(e, item.id)} />
                                    <label htmlFor={`image-upload-${item.id}`} className="absolute bottom-2 right-2 bg-white text-gray-800 px-3 py-1 text-xs font-bold rounded-lg shadow cursor-pointer hover:bg-gray-100 transition-colors">
                                        {item.image ? 'Change Image' : 'Add Image'}
                                    </label>
                                </div>
                                <div className="p-4 flex flex-col flex-grow">
                                    <div className="flex justify-between items-baseline gap-2">
                                        <h4 className="text-lg font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">{item.name}</h4>
                                        <p className="text-lg font-semibold text-gray-900 flex-shrink-0">{item.price}</p>
                                    </div>
                                    {item.description && (
                                        <p className="text-gray-600 mt-1 text-sm flex-grow">{item.description}</p>
                                    )}
                                    <button 
                                        onClick={() => onAddToCart(item)}
                                        className="mt-4 w-full px-4 py-2 bg-indigo-100 text-indigo-700 text-sm font-semibold rounded-lg hover:bg-indigo-200 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        aria-label={`Add ${item.name} to cart`}
                                    >
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {showAddFormFor === index ? (
                        <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <h5 className="text-md font-bold text-gray-700 mb-3">Add New Item to {category.categoryName}</h5>
                            <div className="space-y-3">
                                <input type="text" name="name" value={newItem.name} onChange={handleInputChange} placeholder="Item Name*" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                                <textarea name="description" value={newItem.description} onChange={handleInputChange} placeholder="Description (optional)" rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <input type="text" name="price" value={newItem.price} onChange={handleInputChange} placeholder="Price*" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                            </div>
                            <div className="flex justify-end space-x-3 mt-4">
                                <button onClick={handleCancel} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400">Cancel</button>
                                <button onClick={() => handleSaveItem(index)} disabled={!newItem.name.trim() || !newItem.price.trim()} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Save Item</button>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-8 text-center">
                            <button onClick={() => setShowAddFormFor(index)} className="px-4 py-2 border-2 border-dashed border-gray-400 text-gray-500 rounded-lg hover:border-indigo-600 hover:text-indigo-600 transition-colors">+ Add Menu Item</button>
                        </div>
                    )}
                </div>
            ))}
        </div>

        {viewingImage && (
            <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4" onClick={() => setViewingImage(null)}>
                <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
                    <img src={viewingImage} alt="Enlarged menu item" className="w-full h-auto max-h-[90vh] object-contain rounded-lg" />
                    <button onClick={() => setViewingImage(null)} className="absolute -top-4 -right-4 text-white bg-gray-800 rounded-full p-2 hover:bg-gray-900 transition-colors" aria-label="Close image viewer">
                        <CloseIcon className="w-6 h-6"/>
                    </button>
                </div>
            </div>
        )}

        <style>{`
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .fade-in {
                animation: fadeIn 0.5s ease-out forwards;
                opacity: 0;
            }
        `}</style>
    </div>
  );
};
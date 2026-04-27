'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Star, Truck, Shield, Clock, ChevronRight, Search } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { medicineAPI, cartAPI } from '@/lib/api';
import type { Medicine, Category } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function HomePage() {
  const [featuredMedicines, setFeaturedMedicines] = useState<Medicine[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    Promise.all([
      medicineAPI.list({ is_featured: 'true', page_size: '8' }),
      medicineAPI.getCategories(),
    ]).then(([medsRes, catsRes]) => {
      setFeaturedMedicines(medsRes.data.results);
      setCategories(catsRes.data.slice(0, 8));
    }).catch(() => {
      // API unavailable – page still renders without data
    }).finally(() => setLoading(false));
  }, []);

  const handleAddToCart = async (medicine: Medicine) => {
    if (!isAuthenticated) { router.push('/login'); return; }
    if (user?.role !== 'customer') { toast.error('Only customers can add to cart'); return; }
    try {
      await cartAPI.addItem(medicine.id, 1);
      toast.success(`${medicine.name} added to cart!`);
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) router.push(`/medicines?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/20 text-white text-sm px-4 py-1.5 rounded-full mb-6">
              <Star size={14} fill="currentColor" />
              <span>Bangladesh`s Trusted Pharmacy</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">Your Health,<br />Our Priority</h1>
            <p className="text-blue-100 text-lg mb-8">Order genuine medicines online with free delivery on orders over ৳1000.</p>
            <form onSubmit={handleSearch} className="flex max-w-lg gap-2">
              <div className="flex-1 flex items-center gap-2 bg-white rounded-full px-4 py-2.5">
                <Search size={18} className="text-gray-400" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search medicines, brands..." className="flex-1 text-gray-900 text-sm outline-none bg-transparent" />
              </div>
              <button type="submit" className="bg-white text-blue-600 font-medium px-6 py-2.5 rounded-full hover:bg-blue-50 transition-colors">Search</button>
            </form>
          </div>
        </div>
      </section>
      <section className="bg-blue-50 border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Truck, label: 'Free Delivery', sub: 'Orders over ৳1000' },
            { icon: Shield, label: 'Genuine Medicines', sub: '100% Authentic' },
            { icon: Clock, label: 'Fast Delivery', sub: 'Same day available' },
            { icon: Star, label: 'Trusted Pharmacy', sub: '10,000+ customers' },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon size={18} className="text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{label}</p>
                <p className="text-xs text-gray-500">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
          <Link href="/medicines" className="text-blue-600 text-sm font-medium flex items-center gap-1">View all <ChevronRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/medicines?category=${cat.slug}`}
              className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-100 rounded-xl hover:border-blue-200 hover:shadow-sm transition-all text-center group">
              <span className="text-3xl">{cat.icon || '💊'}</span>
              <span className="text-xs font-medium text-gray-700 group-hover:text-blue-600 leading-tight">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Medicines</h2>
          <Link href="/medicines" className="text-blue-600 text-sm font-medium flex items-center gap-1">View all <ChevronRight size={16} /></Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <div key={i} className="bg-gray-100 rounded-xl h-64 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredMedicines.map((med) => (
              <div key={med.id} className="bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow group">
                <Link href={`/medicines/${med.id}`}>
                  <div className="aspect-square bg-gray-50 overflow-hidden">
                    <img src={med.image_display} alt={med.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                </Link>
                <div className="p-3">
                  {med.prescription_required && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">Rx</span>}
                  <Link href={`/medicines/${med.id}`}><h3 className="text-sm font-semibold text-gray-900 mt-1 line-clamp-2 hover:text-blue-600">{med.name}</h3></Link>
                  <p className="text-xs text-gray-500 mt-0.5">{med.strength}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-base font-bold text-blue-600">{formatCurrency(med.effective_price)}</span>
                    {med.discount_percentage > 0 && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">-{med.discount_percentage}%</span>}
                  </div>
                  {med.is_out_of_stock ? (
                    <div className="mt-2 w-full py-2 text-center text-xs text-gray-400 bg-gray-100 rounded-lg">Out of Stock</div>
                  ) : (
                    <button onClick={() => handleAddToCart(med)}
                      className="mt-2 w-full py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-1">
                      <ShoppingCart size={13} />Add to Cart
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-white font-bold text-xl mb-2">MediCare Pharmacy</p>
          <p className="text-sm">© {new Date().getFullYear()} MediCare. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

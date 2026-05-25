import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import ProductGrid from '../components/ProductGrid';
import FilterSidebar from '../components/FilterSidebar';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';
import { getBrands } from '../api/brands';
import { getSizes } from '../api/sizes';

const CuratedCatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    categoryId: '',
    brandId: '',
    sizeId: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'name',
    sortOrder: 'asc'
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const newFilters = {
      search: searchParams.get('search') || '',
      categoryId: searchParams.get('category') || '',
      brandId: searchParams.get('brand') || '',
      sizeId: searchParams.get('size') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      sortBy: searchParams.get('sortBy') || 'name',
      sortOrder: searchParams.get('sortOrder') || 'asc'
    };
    setFilters(newFilters);
  }, [searchParams]);

  useEffect(() => {
    getCategories().then(setCategories).catch((err) => console.error(err));
    getBrands().then(setBrands).catch((err) => console.error(err));
    getSizes().then(setSizes).catch((err) => console.error(err));
  }, []);

  const loadProducts = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const params = {
        page,
        limit: 12,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder
      };
      
      // Only add non-empty filter values
      if (filters.search && filters.search.trim()) {
        params.search = filters.search.trim();
      }
      if (filters.categoryId) {
        params.categoryId = filters.categoryId;
      }
      if (filters.brandId) {
        params.brandId = filters.brandId;
      }
      if (filters.sizeId) {
        params.sizeId = filters.sizeId;
      }
      if (filters.minPrice) {
        params.minPrice = filters.minPrice;
      }
      if (filters.maxPrice) {
        params.maxPrice = filters.maxPrice;
      }

      console.log('Loading products with params:', params); // Debug log
      const data = await getProducts(params);
      setProducts(data.products || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Не удалось загрузить товары');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const page = parseInt(searchParams.get('page')) || 1;
    setCurrentPage(page);
    loadProducts(page);
  }, [searchParams, loadProducts]);

  const handleFilterChange = (name, value) => setFilters((prev) => ({ ...prev, [name]: value }));

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.categoryId) params.set('category', filters.categoryId);
    if (filters.brandId) params.set('brand', filters.brandId);
    if (filters.sizeId) params.set('size', filters.sizeId);
    if (filters.minPrice) params.set('minPrice', filters.minPrice);
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    params.set('sortBy', filters.sortBy);
    params.set('sortOrder', filters.sortOrder);
    params.set('page', '1');
    setSearchParams(params);
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      categoryId: '',
      brandId: '',
      sizeId: '',
      minPrice: '',
      maxPrice: '',
      sortBy: 'name',
      sortOrder: 'asc'
    });
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage.toString());
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Layout>
      <section className="app-section">
        <div className="story-split items-end">
          <div>
            <span className="pill-label">Коллекция</span>
            <h1 className="page-heading mt-4">Подберите свой стиль.</h1>
          </div>
          <div className='lg:hidden'>
            <button onClick={() => setIsFilterOpen(true)} className="secondary-btn w-fit">Фильтры</button>          
          </div>
        </div>
      </section>

      <div className="shop-grid items-start">
        <aside>
          <FilterSidebar
            filters={filters}
            categories={categories}
            brands={brands}
            sizes={sizes}
            onFilterChange={handleFilterChange}
            onApplyFilters={applyFilters}
            onResetFilters={resetFilters}
            isOpen={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
          />
        </aside>

        <main className="soft-panel panel-xl p-5 md:p-6">
          <div className="mb-5 flex flex-col gap-3 border-b border-[rgba(23,21,19,0.08)] pb-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="display-font text-4xl font-bold leading-none text-stone-950">Наша коллекция</h2>
              <p className="body-copy mt-2 text-sm">Используйте фильтры слева для поиска идеальной пары обуви</p>
            </div>
          </div>

          <ProductGrid products={products} isLoading={isLoading} error={error} />

          {!isLoading && totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <nav className="flex items-center gap-2">
                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1} className="secondary-btn disabled:opacity-50">Назад</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  const showPage = page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1);
                  if (!showPage) {
                    if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="px-2 text-stone-500">...</span>;
                    }
                    return null;
                  }

                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`min-h-[46px] rounded-full px-4 py-2 font-semibold transition-all ${page === currentPage ? 'border border-stone-950 bg-stone-950 text-white' : 'border border-[rgba(23,21,19,0.12)] bg-white/80 text-stone-800'}`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages} className="secondary-btn disabled:opacity-50">Вперед</button>
              </nav>
            </div>
          )}
        </main>
      </div>
    </Layout>
  );
};

export default CuratedCatalogPage;

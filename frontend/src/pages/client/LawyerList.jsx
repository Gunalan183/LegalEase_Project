import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Star, 
  MapPin, 
  Briefcase,
  Grid,
  List as ListIcon,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { getAllLawyers } from '../../services/lawyerService';
import toast from 'react-hot-toast';

const SPECIALIZATIONS = [
  'Criminal Law',
  'Family Law',
  'Property Law',
  'Consumer Protection',
  'Cybercrime',
  'Employment Law',
  'Constitutional Law',
  'Business Law',
  'Tax Law',
  'Immigration Law',
  'Other'
];

const LawyerList = () => {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [filters, setFilters] = useState({
    specialization: [],
    experience: '',
    city: '',
    search: '',
    sortBy: 'rating',
    page: 1,
    limit: 12
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchLawyers();
  }, [filters]);

  const fetchLawyers = async () => {
    try {
      setLoading(true);
      const response = await getAllLawyers({
        ...filters,
        specialization: filters.specialization.join(',')
      });
      
      setLawyers(response.data.lawyers);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error(error.message || 'Failed to load lawyers');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page on filter change
    }));
  };

  const handleSpecializationToggle = (spec) => {
    setFilters(prev => ({
      ...prev,
      specialization: prev.specialization.includes(spec)
        ? prev.specialization.filter(s => s !== spec)
        : [...prev.specialization, spec],
      page: 1
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setFilters({
      specialization: [],
      experience: '',
      city: '',
      search: '',
      sortBy: 'rating',
      page: 1,
      limit: 12
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find a Lawyer</h1>
          <p className="text-gray-600">Browse verified lawyers and book consultations</p>
        </div>

        {/* Search and Controls */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search by lawyer name..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent"
              />
            </div>

            {/* Sort */}
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-navy-600 focus:border-transparent"
            >
              <option value="rating">Highest Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="name">Name (A-Z)</option>
              <option value="newest">Newest</option>
            </select>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary flex items-center"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {(filters.specialization.length > 0 || filters.city || filters.experience) && (
                <span className="ml-2 bg-navy-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {filters.specialization.length + (filters.city ? 1 : 0) + (filters.experience ? 1 : 0)}
                </span>
              )}
            </button>

            {/* View Mode Toggle */}
            <div className="flex border border-gray-300 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-navy-600 text-white' : 'text-gray-600'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-navy-600 text-white' : 'text-gray-600'}`}
              >
                <ListIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-900">Filters</h3>
              <button onClick={clearFilters} className="text-sm text-navy-600 hover:text-navy-800">
                Clear All
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Specialization */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specialization
                </label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {SPECIALIZATIONS.map(spec => (
                    <label key={spec} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.specialization.includes(spec)}
                        onChange={() => handleSpecializationToggle(spec)}
                        className="rounded"
                      />
                      <span className="text-sm">{spec}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Experience */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Experience (Years)
                </label>
                <select
                  value={filters.experience}
                  onChange={(e) => handleFilterChange('experience', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Any Experience</option>
                  <option value="0-5">0-5 years</option>
                  <option value="5-10">5-10 years</option>
                  <option value="10-20">10-20 years</option>
                  <option value="20-70">20+ years</option>
                </select>
              </div>

              {/* City */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City
                </label>
                <input
                  type="text"
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                  placeholder="Enter city name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-navy-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading lawyers...</p>
            </div>
          </div>
        ) : lawyers.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Lawyers Found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your filters or search criteria
            </p>
            <button onClick={clearFilters} className="btn-primary">
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* Results Count */}
            <div className="mb-4">
              <p className="text-gray-600">
                Showing <span className="font-semibold">{lawyers.length}</span> of{' '}
                <span className="font-semibold">{pagination.total}</span> verified lawyers
              </p>
            </div>

            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {lawyers.map((lawyer) => (
                  <Link
                    key={lawyer._id}
                    to={`/client/lawyers/${lawyer._id}`}
                    className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden"
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900 mb-1">
                            {lawyer.userId?.fullName}
                          </h3>
                          <div className="flex items-center text-sm text-gray-600 mb-2">
                            <Briefcase className="w-4 h-4 mr-1" />
                            {lawyer.experience} years experience
                          </div>
                          {lawyer.officeAddress?.city && (
                            <div className="flex items-center text-sm text-gray-600">
                              <MapPin className="w-4 h-4 mr-1" />
                              {lawyer.officeAddress.city}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center bg-gold-100 px-2 py-1 rounded">
                          <Star className="w-4 h-4 text-gold-500 fill-current mr-1" />
                          <span className="font-semibold text-sm">{lawyer.rating.average.toFixed(1)}</span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1">
                          {lawyer.specialization.slice(0, 3).map((spec, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-navy-100 text-navy-800 text-xs rounded-full"
                            >
                              {spec}
                            </span>
                          ))}
                          {lawyer.specialization.length > 3 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                              +{lawyer.specialization.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Consultation Fee</span>
                          <span className="font-bold text-navy-600">₹{lawyer.consultationFee}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
              <div className="space-y-4 mb-8">
                {lawyers.map((lawyer) => (
                  <Link
                    key={lawyer._id}
                    to={`/client/lawyers/${lawyer._id}`}
                    className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 flex flex-col md:flex-row gap-6"
                  >
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-xl text-gray-900 mb-2">
                            {lawyer.userId?.fullName}
                          </h3>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Briefcase className="w-4 h-4 mr-1" />
                              {lawyer.experience} years
                            </div>
                            {lawyer.officeAddress?.city && (
                              <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-1" />
                                {lawyer.officeAddress.city}
                              </div>
                            )}
                            <div className="flex items-center">
                              <Star className="w-4 h-4 text-gold-500 fill-current mr-1" />
                              {lawyer.rating.average.toFixed(1)} ({lawyer.rating.count} reviews)
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mb-3">
                        <div className="flex flex-wrap gap-2">
                          {lawyer.specialization.map((spec, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-navy-100 text-navy-800 text-sm rounded-full"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>

                      {lawyer.about && (
                        <p className="text-gray-700 text-sm line-clamp-2">{lawyer.about}</p>
                      )}
                    </div>

                    <div className="flex flex-col justify-between items-end">
                      <div className="text-right mb-4">
                        <p className="text-sm text-gray-600 mb-1">Consultation Fee</p>
                        <p className="text-2xl font-bold text-navy-600">₹{lawyer.consultationFee}</p>
                      </div>
                      <button className="btn-primary">
                        View Profile
                      </button>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex space-x-1">
                  {[...Array(pagination.pages)].map((_, index) => {
                    const page = index + 1;
                    // Show first page, last page, current page, and pages around current
                    if (
                      page === 1 ||
                      page === pagination.pages ||
                      (page >= pagination.page - 1 && page <= pagination.page + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-4 py-2 rounded ${
                            page === pagination.page
                              ? 'bg-navy-600 text-white'
                              : 'bg-white text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (
                      page === pagination.page - 2 ||
                      page === pagination.page + 2
                    ) {
                      return <span key={page} className="px-2">...</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LawyerList;

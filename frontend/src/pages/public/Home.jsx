import { Link } from 'react-router-dom';
import { Scale, Users, FileText, Shield, ArrowRight, CheckCircle } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold mb-6 leading-tight">
                Your Trusted Legal Partner
              </h1>
              <p className="text-xl text-gray-300 mb-8">
                Connect with verified lawyers, access legal information, and manage your cases all in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="btn-primary text-center bg-gold-500 hover:bg-gold-600 text-navy-900">
                  Get Started Free
                </Link>
                <Link to="/lawyers" className="btn-secondary text-center border-white text-white hover:bg-white hover:text-navy-900">
                  Find a Lawyer
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                <Scale className="w-24 h-24 text-gold-400 mx-auto mb-6" />
                <div className="space-y-4 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span>Verified Lawyers</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span>Secure Platform</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span>Easy Case Tracking</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-navy-900 mb-2">500+</div>
              <div className="text-gray-600">Verified Lawyers</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-navy-900 mb-2">10k+</div>
              <div className="text-gray-600">Happy Clients</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-navy-900 mb-2">15k+</div>
              <div className="text-gray-600">Cases Handled</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-navy-900 mb-2">98%</div>
              <div className="text-gray-600">Success Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-navy-900 mb-4">
              Why Choose LegalEase?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We make legal services accessible, transparent, and efficient for everyone.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="card hover:shadow-lg transition">
              <div className="bg-navy-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-navy-700" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-3">
                Find Expert Lawyers
              </h3>
              <p className="text-gray-600 mb-4">
                Browse through hundreds of verified lawyers across different specializations and find the perfect match for your legal needs.
              </p>
              <Link to="/lawyers" className="text-navy-600 hover:text-navy-800 font-medium inline-flex items-center">
                Browse Lawyers <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>

            {/* Feature 2 */}
            <div className="card hover:shadow-lg transition">
              <div className="bg-navy-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-navy-700" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-3">
                Track Your Cases
              </h3>
              <p className="text-gray-600 mb-4">
                Stay updated with real-time case tracking, hearing dates, and document management all in one secure platform.
              </p>
              <Link to="/register" className="text-navy-600 hover:text-navy-800 font-medium inline-flex items-center">
                Get Started <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>

            {/* Feature 3 */}
            <div className="card hover:shadow-lg transition">
              <div className="bg-navy-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-navy-700" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-3">
                Secure & Private
              </h3>
              <p className="text-gray-600 mb-4">
                Your data is protected with bank-level security. All communications and documents are encrypted and confidential.
              </p>
              <Link to="/about" className="text-navy-600 hover:text-navy-800 font-medium inline-flex items-center">
                Learn More <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-navy-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Get started in just a few simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-navy-700 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Create Account</h3>
              <p className="text-gray-600">Sign up for free as a client or lawyer</p>
            </div>

            <div className="text-center">
              <div className="bg-navy-700 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Find a Lawyer</h3>
              <p className="text-gray-600">Search by specialization and book consultation</p>
            </div>

            <div className="text-center">
              <div className="bg-navy-700 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Start Your Case</h3>
              <p className="text-gray-600">Collaborate and track your legal matters</p>
            </div>

            <div className="text-center">
              <div className="bg-navy-700 text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                4
              </div>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Get Results</h3>
              <p className="text-gray-600">Achieve your legal objectives efficiently</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-navy-800 to-navy-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Join thousands of satisfied users who trust LegalEase for their legal needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary bg-gold-500 hover:bg-gold-600 text-navy-900">
              Create Free Account
            </Link>
            <Link to="/contact" className="btn-secondary border-white text-white hover:bg-white hover:text-navy-900">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

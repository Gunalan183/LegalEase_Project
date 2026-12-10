import { Scale, Target, Eye, Heart, Award, Users } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Scale className="w-16 h-16 text-gold-400 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-6">About LegalEase</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Bridging the gap between legal professionals and clients through technology and trust.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="card">
              <div className="bg-navy-100 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-navy-700" />
              </div>
              <h2 className="text-3xl font-bold text-navy-900 mb-4">Our Mission</h2>
              <p className="text-gray-600 leading-relaxed">
                To democratize access to legal services by creating a transparent, efficient, and secure platform that connects clients with qualified lawyers. We strive to make legal assistance accessible to everyone, regardless of their background or location.
              </p>
            </div>

            <div className="card">
              <div className="bg-navy-100 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Eye className="w-8 h-8 text-navy-700" />
              </div>
              <h2 className="text-3xl font-bold text-navy-900 mb-4">Our Vision</h2>
              <p className="text-gray-600 leading-relaxed">
                To become the leading legal technology platform that empowers individuals and businesses to navigate the legal landscape with confidence. We envision a future where legal services are transparent, affordable, and accessible to all.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-navy-900 mb-4">Our Core Values</h2>
            <p className="text-xl text-gray-600">The principles that guide everything we do</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                <Heart className="w-10 h-10 text-navy-700" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-3">Integrity</h3>
              <p className="text-gray-600">
                We uphold the highest standards of honesty and ethical conduct in all our interactions.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                <Award className="w-10 h-10 text-navy-700" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-3">Excellence</h3>
              <p className="text-gray-600">
                We are committed to delivering superior quality in every aspect of our platform.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                <Users className="w-10 h-10 text-navy-700" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 mb-3">Accessibility</h3>
              <p className="text-gray-600">
                We believe legal services should be available and affordable for everyone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-navy-900 mb-8 text-center">Our Story</h2>
          <div className="prose prose-lg max-w-none text-gray-600">
            <p className="mb-6">
              LegalEase was founded with a simple yet powerful vision: to make legal services accessible to everyone. We recognized that navigating the legal system can be complex, intimidating, and often expensive for ordinary citizens.
            </p>
            <p className="mb-6">
              Our team of legal and technology professionals came together to create a platform that bridges the gap between lawyers and clients, making it easier for people to find qualified legal help when they need it most.
            </p>
            <p className="mb-6">
              Today, LegalEase serves thousands of clients and lawyers across the country, facilitating consultations, managing cases, and providing legal information through our comprehensive platform.
            </p>
            <p>
              We continue to innovate and improve our services, always keeping our users' needs at the forefront of everything we do.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-navy-800 to-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Our Impact</h2>
            <p className="text-xl text-gray-300">Numbers that speak for themselves</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold text-gold-400 mb-2">500+</div>
              <div className="text-gray-300">Verified Lawyers</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-gold-400 mb-2">10,000+</div>
              <div className="text-gray-300">Happy Clients</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-gold-400 mb-2">15,000+</div>
              <div className="text-gray-300">Cases Managed</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-gold-400 mb-2">98%</div>
              <div className="text-gray-300">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;

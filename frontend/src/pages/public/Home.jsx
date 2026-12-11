import { Link } from 'react-router-dom';
import { Scale, Users, FileText, Shield, ArrowRight, CheckCircle, Clock, Award, BookOpen, Search, Calendar, MessageSquare } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section - More Dynamic & Natural */}
      <section className="relative overflow-hidden bg-white py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-50 via-blue-50 to-gold-50 opacity-70"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-200 rounded-full blur-3xl opacity-20 -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-navy-200 rounded-full blur-3xl opacity-20 -ml-48 -mb-48"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-gold-100 text-gold-800 px-4 py-2 rounded-full text-sm font-medium">
                <Award className="w-4 h-4" />
                <span>India's Most Trusted Legal Platform</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-navy-900 leading-tight">
                Legal Help When You <span className="text-gold-600">Need It Most</span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
                Whether it's property disputes, family matters, or business concerns — connect with experienced lawyers who understand your needs.
              </p>
              
              <div className="flex flex-wrap gap-4 pt-4">
                <Link 
                  to="/lawyers" 
                  className="inline-flex items-center gap-2 bg-navy-900 text-white px-8 py-4 rounded-lg font-semibold hover:bg-navy-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Search className="w-5 h-5" />
                  Find a Lawyer Now
                </Link>
                <Link 
                  to="/register" 
                  className="inline-flex items-center gap-2 bg-white text-navy-900 px-8 py-4 rounded-lg font-semibold border-2 border-navy-900 hover:bg-navy-50 transition-all"
                >
                  Sign Up Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-6 pt-6 border-t border-gray-200">
                <div className="flex items-center gap-2 text-gray-600">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm">All lawyers verified</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <span className="text-sm">100% confidential</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-5 h-5 text-orange-600" />
                  <span className="text-sm">Quick response time</span>
                </div>
              </div>
            </div>

            {/* Right Side - Interactive Card */}
            <div className="hidden md:block relative">
              <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                  <div className="w-14 h-14 bg-gradient-to-br from-gold-400 to-gold-600 rounded-xl flex items-center justify-center">
                    <Scale className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-navy-900 text-lg">Quick Consultation</h3>
                    <p className="text-sm text-gray-600">Get started in minutes</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-navy-900 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                      1
                    </div>
                    <div>
                      <p className="font-semibold text-navy-900">Describe your issue</p>
                      <p className="text-sm text-gray-600">Tell us what you need help with</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-navy-900 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                      2
                    </div>
                    <div>
                      <p className="font-semibold text-navy-900">Match with lawyers</p>
                      <p className="text-sm text-gray-600">We'll connect you with specialists</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-gold-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                      3
                    </div>
                    <div>
                      <p className="font-semibold text-navy-900">Get resolution</p>
                      <p className="text-sm text-gray-600">Work with your lawyer to solve it</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-100">
                  <p className="text-xs text-gray-500 text-center">
                    <Shield className="w-3 h-3 inline mr-1" />
                    All consultations are protected by attorney-client privilege
                  </p>
                </div>
              </div>

              {/* Floating Stats */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-navy-900">500+</p>
                    <p className="text-xs text-gray-600">Expert Lawyers</p>
                  </div>
                </div>
              </div>

              <div className="absolute -top-6 -right-6 bg-white rounded-xl shadow-xl p-4 border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Award className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-navy-900">98%</p>
                    <p className="text-xs text-gray-600">Client Satisfaction</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Practice Areas - More Visual */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-3">
              Legal Help Across All Areas
            </h2>
            <p className="text-gray-600 text-lg">Whatever your legal concern, we have specialists ready to help</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: 'Criminal Law', icon: '⚖️', cases: '2.5k+' },
              { name: 'Family Law', icon: '👨‍👩‍👧', cases: '3.2k+' },
              { name: 'Property Law', icon: '🏠', cases: '4.1k+' },
              { name: 'Business Law', icon: '💼', cases: '2.8k+' },
              { name: 'Employment', icon: '👔', cases: '1.9k+' },
              { name: 'Tax Law', icon: '💰', cases: '1.5k+' }
            ].map((area, index) => (
              <Link
                key={index}
                to="/lawyers"
                className="bg-white p-6 rounded-xl hover:shadow-lg transition-all border border-gray-100 hover:border-gold-400 group text-center"
              >
                <div className="text-4xl mb-3">{area.icon}</div>
                <h3 className="font-semibold text-navy-900 mb-1 group-hover:text-gold-600 transition">
                  {area.name}
                </h3>
                <p className="text-xs text-gray-500">{area.cases} cases handled</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us - More Human Approach */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-6">
                Why People Choose LegalEase
              </h2>
              <p className="text-gray-600 text-lg mb-8">
                We've helped over 10,000 Indians navigate their legal challenges. Here's what makes us different:
              </p>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-navy-900 mb-2">Bar Council Verified Lawyers</h3>
                    <p className="text-gray-600">Every lawyer on our platform is verified with valid Bar Council registration. No fake profiles, ever.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-navy-900 mb-2">Talk to Real Lawyers, Not Bots</h3>
                    <p className="text-gray-600">Get personalized advice from experienced lawyers who understand Indian laws and local courts.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-navy-900 mb-2">Track Everything in One Place</h3>
                    <p className="text-gray-600">From appointments to court dates to documents — manage your entire case without the chaos.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-navy-900 mb-2">Your Privacy Matters</h3>
                    <p className="text-gray-600">Bank-grade encryption keeps your sensitive legal information secure and confidential.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-2xl p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gold-400 rounded-full blur-3xl opacity-10"></div>
              <div className="relative">
                <h3 className="text-2xl font-bold mb-8">By The Numbers</h3>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                    <div className="text-3xl font-bold text-gold-400 mb-2">10,000+</div>
                    <p className="text-gray-300 text-sm">Cases Resolved</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                    <div className="text-3xl font-bold text-gold-400 mb-2">500+</div>
                    <p className="text-gray-300 text-sm">Expert Lawyers</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                    <div className="text-3xl font-bold text-gold-400 mb-2">24 Hrs</div>
                    <p className="text-gray-300 text-sm">Avg. Response Time</p>
                  </div>
                  
                  <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                    <div className="text-3xl font-bold text-gold-400 mb-2">4.8/5</div>
                    <p className="text-gray-300 text-sm">Client Rating</p>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-white/20">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex -space-x-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-white"></div>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 border-2 border-white"></div>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-white"></div>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 border-2 border-white flex items-center justify-center text-xs font-bold">
                        +500
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm">Join thousands of satisfied clients</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Simplified */}
      <section className="py-20 bg-gradient-to-br from-gold-50 via-orange-50 to-yellow-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-4">
              Getting Legal Help Shouldn't Be Complicated
            </h2>
            <p className="text-lg text-gray-700">Here's how simple it is with LegalEase</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-14 left-1/2 w-full h-1 bg-gradient-to-r from-navy-200 via-gold-300 to-navy-200 -translate-x-1/2 -z-0"></div>
            
            <div className="relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition border border-gray-100">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                1
              </div>
              <div className="mt-6 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-3">Find Your Lawyer</h3>
                <p className="text-gray-600">
                  Search by practice area, location, or language. Filter by experience and ratings to find the right fit.
                </p>
              </div>
            </div>

            <div className="relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition border border-gray-100">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-gold-500 to-gold-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                2
              </div>
              <div className="mt-6 text-center">
                <div className="w-16 h-16 bg-gold-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-gold-600" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-3">Book Consultation</h3>
                <p className="text-gray-600">
                  Pick a convenient time slot. Choose video call, phone, or in-person meeting based on your preference.
                </p>
              </div>
            </div>

            <div className="relative bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition border border-gray-100">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                3
              </div>
              <div className="mt-6 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-3">Get Resolution</h3>
                <p className="text-gray-600">
                  Discuss your case, receive expert advice, and work together towards a solution. Track progress easily.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-6">Average time to first consultation: <span className="font-bold text-navy-900">24 hours</span></p>
            <Link 
              to="/register" 
              className="inline-flex items-center gap-2 bg-navy-900 text-white px-8 py-4 rounded-lg font-semibold hover:bg-navy-800 transition-all shadow-lg"
            >
              Start Your Journey Today
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section - Real Feel */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-3">
              Real Stories from Real People
            </h2>
            <p className="text-gray-600 text-lg">Here's what our clients have to say</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gray-50 p-8 rounded-xl border border-gray-200 relative">
              <div className="text-gold-500 text-5xl mb-4">"</div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                I was struggling with a property dispute for months. LegalEase connected me with an expert lawyer who resolved it within weeks. The case tracking feature kept me informed every step of the way.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  R
                </div>
                <div>
                  <p className="font-bold text-navy-900">Rahul K.</p>
                  <p className="text-sm text-gray-500">Mumbai</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-8 rounded-xl border border-gray-200 relative">
              <div className="text-gold-500 text-5xl mb-4">"</div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                Going through a divorce was emotionally draining. Having a compassionate family law expert just a video call away made all the difference. Highly recommend this platform.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  P
                </div>
                <div>
                  <p className="font-bold text-navy-900">Priya S.</p>
                  <p className="text-sm text-gray-500">Bangalore</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-8 rounded-xl border border-gray-200 relative">
              <div className="text-gold-500 text-5xl mb-4">"</div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                As a startup founder, I needed quick legal advice for contracts. LegalEase made it so easy to find a business lawyer who understood my needs. Transparent pricing was a bonus!
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  A
                </div>
                <div>
                  <p className="font-bold text-navy-900">Amit T.</p>
                  <p className="text-sm text-gray-500">Delhi</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Resources Section */}
      <section className="py-16 bg-gradient-to-br from-navy-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-4">
                Free Legal Articles & Resources
              </h2>
              <p className="text-gray-700 text-lg mb-6">
                Not sure if you need a lawyer? Start by learning about your rights and legal options through our comprehensive resource library.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gray-700">Easy-to-understand legal guides</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gray-700">Updated with latest legal changes</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-gray-700">Written by practicing lawyers</span>
                </li>
              </ul>
              <Link 
                to="/articles" 
                className="inline-flex items-center gap-2 text-navy-900 font-semibold hover:text-navy-700 transition"
              >
                <BookOpen className="w-5 h-5" />
                Browse Legal Articles
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <div className="text-3xl mb-3">📄</div>
                <h3 className="font-bold text-navy-900 mb-2">Legal Guides</h3>
                <p className="text-sm text-gray-600">Step-by-step help for common legal situations</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mt-6">
                <div className="text-3xl mb-3">⚖️</div>
                <h3 className="font-bold text-navy-900 mb-2">Know Your Rights</h3>
                <p className="text-sm text-gray-600">Understand what the law says</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 -mt-6">
                <div className="text-3xl mb-3">📋</div>
                <h3 className="font-bold text-navy-900 mb-2">Legal Templates</h3>
                <p className="text-sm text-gray-600">Free templates and formats</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                <div className="text-3xl mb-3">❓</div>
                <h3 className="font-bold text-navy-900 mb-2">FAQs</h3>
                <p className="text-sm text-gray-600">Common legal questions answered</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-navy-900 to-navy-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-gold-500/20 text-gold-300 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Clock className="w-4 h-4" />
            <span>Response in 24 hours or less</span>
          </div>
          
          <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
            Don't Let Legal Problems <br className="hidden md:block" />Keep You Up at Night
          </h2>
          
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            Talk to a verified lawyer today. It's free to sign up, and consultations start at just ₹500.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Link 
              to="/lawyers" 
              className="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-navy-900 px-8 py-4 rounded-lg font-bold transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5"
            >
              <Search className="w-5 h-5" />
              Browse Lawyers
            </Link>
            <Link 
              to="/register" 
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all"
            >
              Create Free Account
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 pt-8 border-t border-white/20">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span>100% confidential</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span>Secure platform</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

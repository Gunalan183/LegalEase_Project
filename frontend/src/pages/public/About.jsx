import { Scale, Target, Eye, Heart, Award, Users, Shield, Lightbulb, TrendingUp, CheckCircle, Quote, Sparkles } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - More Natural */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-72 h-72 bg-gold-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-400 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-gold-500/20 text-gold-300 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>About Our Platform</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Making Legal Help <br className="hidden md:block" />
              <span className="text-gold-400">Simple & Accessible</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 leading-relaxed">
              We're on a mission to bridge the gap between people who need legal help and the lawyers who can provide it — without the complexity and stress.
            </p>

            <div className="mt-10 flex flex-wrap gap-6 justify-center">
              <div className="flex items-center gap-3 text-white">
                <div className="w-12 h-12 bg-white/10 backdrop-blur rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-gold-400" />
                </div>
                <div className="text-left">
                  <div className="text-2xl font-bold">500+</div>
                  <div className="text-sm text-gray-300">Verified Lawyers</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-white">
                <div className="w-12 h-12 bg-white/10 backdrop-blur rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-gold-400" />
                </div>
                <div className="text-left">
                  <div className="text-2xl font-bold">10k+</div>
                  <div className="text-sm text-gray-300">Clients Served</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-white">
                <div className="w-12 h-12 bg-white/10 backdrop-blur rounded-lg flex items-center justify-center">
                  <Award className="w-6 h-6 text-gold-400" />
                </div>
                <div className="text-left">
                  <div className="text-2xl font-bold">98%</div>
                  <div className="text-sm text-gray-300">Satisfaction</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision - Side by Side Modern Cards */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-3">
              What Drives Us Forward
            </h2>
            <p className="text-lg text-gray-600">Our mission and vision for the future of legal services</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Target className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-navy-900">Our Mission</h3>
              </div>
              
              <p className="text-gray-700 leading-relaxed mb-6">
                To democratize access to legal services by creating a transparent, efficient, and secure platform that connects clients with qualified lawyers.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Make legal help accessible to everyone</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Ensure transparent pricing and processes</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Connect clients with the right lawyers</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-gold-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <Eye className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-navy-900">Our Vision</h3>
              </div>
              
              <p className="text-gray-700 leading-relaxed mb-6">
                To become India's most trusted legal technology platform that empowers individuals and businesses to navigate the legal landscape with confidence.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Leading platform for legal services</span>
                </div>
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Future where justice is accessible to all</span>
                </div>
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">Transparent and affordable legal help</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section - More Visual & Engaging */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-navy-100 text-navy-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Heart className="w-4 h-4" />
              <span>What We Stand For</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-4">Our Core Values</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              These aren't just words on a page — they guide every decision we make and every feature we build.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group relative">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 h-full border-2 border-transparent hover:border-blue-200 transition-all">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-navy-900 mb-3">Integrity</h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We uphold the highest standards of honesty and ethical conduct in all our interactions.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    <span>Transparent processes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    <span>Honest communication</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    <span>Ethical practices always</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="group relative">
              <div className="bg-gradient-to-br from-gold-50 to-orange-50 rounded-2xl p-8 h-full border-2 border-transparent hover:border-gold-200 transition-all">
                <div className="w-16 h-16 bg-gradient-to-br from-gold-500 to-orange-500 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-navy-900 mb-3">Excellence</h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We are committed to delivering superior quality in every aspect of our platform.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gold-500 rounded-full"></div>
                    <span>Rigorous lawyer vetting</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gold-500 rounded-full"></div>
                    <span>Continuous improvement</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-gold-500 rounded-full"></div>
                    <span>User-first design</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="group relative">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 h-full border-2 border-transparent hover:border-green-200 transition-all">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-navy-900 mb-3">Accessibility</h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We believe legal services should be available and affordable for everyone.
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    <span>No hidden fees</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    <span>Simple processes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    <span>Help when you need it</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Additional Value - Trust & Security */}
          <div className="mt-8 bg-gradient-to-br from-navy-900 to-navy-800 rounded-2xl p-8 md:p-12 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gold-400 rounded-full blur-3xl opacity-10"></div>
            <div className="relative grid md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="w-16 h-16 bg-white/10 backdrop-blur rounded-xl flex items-center justify-center mb-6">
                  <Shield className="w-8 h-8 text-gold-400" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-4">Trust & Security</h3>
                <p className="text-gray-300 leading-relaxed">
                  Your privacy and security aren't optional — they're fundamental. We use bank-level encryption to protect your sensitive information and never share your data without explicit consent.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                  <div className="text-3xl font-bold text-gold-400 mb-2">256-bit</div>
                  <p className="text-sm text-gray-300">SSL Encryption</p>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                  <div className="text-3xl font-bold text-gold-400 mb-2">100%</div>
                  <p className="text-sm text-gray-300">Data Privacy</p>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                  <div className="text-3xl font-bold text-gold-400 mb-2">24/7</div>
                  <p className="text-sm text-gray-300">Monitoring</p>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-xl p-6">
                  <div className="text-3xl font-bold text-gold-400 mb-2">GDPR</div>
                  <p className="text-sm text-gray-300">Compliant</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story - More Engaging */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-navy-100 text-navy-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Lightbulb className="w-4 h-4" />
                <span>Our Story</span>
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-6">
                Born from a Simple Question
              </h2>
              
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p className="text-lg">
                  "Why does getting legal help have to be so complicated?"
                </p>
                
                <p>
                  That question led to LegalEase. We saw too many people struggling — not because good lawyers weren't available, but because finding the right one felt overwhelming. The legal system seemed designed for insiders, not everyday people.
                </p>
                
                <p>
                  So we built a platform that changes that. One where you can find a qualified lawyer in minutes, not weeks. Where pricing is transparent, not hidden. Where you can track your case without endless phone calls.
                </p>
                
                <p className="font-semibold text-navy-900">
                  Today, we're proud to serve over 10,000 clients across India, and we're just getting started.
                </p>
              </div>

              <div className="mt-8 p-6 bg-gradient-to-br from-gold-50 to-orange-50 rounded-xl border border-gold-200">
                <div className="flex items-start gap-4">
                  <Quote className="w-8 h-8 text-gold-600 flex-shrink-0" />
                  <div>
                    <p className="text-gray-700 italic mb-2">
                      "Everyone deserves access to justice, regardless of their background or bank balance."
                    </p>
                    <p className="text-sm font-semibold text-navy-900">— Founding Team, LegalEase</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-navy-900 to-navy-700 rounded-2xl p-8 text-white">
                <h3 className="text-2xl font-bold mb-6">What Makes Us Different</h3>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Every Lawyer is Verified</h4>
                      <p className="text-gray-300 text-sm">We check Bar Council registration, experience, and credentials before anyone joins our platform.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">No Hidden Costs</h4>
                      <p className="text-gray-300 text-sm">Consultation fees are shown upfront. No surprise charges, no fine print.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Your Privacy is Sacred</h4>
                      <p className="text-gray-300 text-sm">Bank-level encryption protects your documents and conversations. We never share your data.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Track Everything</h4>
                      <p className="text-gray-300 text-sm">From appointments to case updates to documents — all organized in one place.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating accent */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-gold-400 rounded-full blur-3xl opacity-20 -z-10"></div>
            </div>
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

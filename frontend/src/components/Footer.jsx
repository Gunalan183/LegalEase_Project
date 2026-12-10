import { Link } from 'react-router-dom';
import { Scale } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-navy-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-gold-500 p-2 rounded-lg">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold">LegalEase</span>
            </div>
            <p className="text-gray-300 text-sm mb-4">
              Your trusted platform for legal information and connecting with qualified lawyers.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-gold-400 transition text-sm">
                Facebook
              </a>
              <a href="#" className="text-gray-400 hover:text-gold-400 transition text-sm">
                Twitter
              </a>
              <a href="#" className="text-gray-400 hover:text-gold-400 transition text-sm">
                LinkedIn
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/lawyers" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  Find Lawyers
                </Link>
              </li>
              <li>
                <Link to="/articles" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  Legal Articles
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Practice Areas</h3>
            <ul className="space-y-2">
              <li className="text-gray-300 text-sm">Criminal Law</li>
              <li className="text-gray-300 text-sm">Family Law</li>
              <li className="text-gray-300 text-sm">Property Law</li>
              <li className="text-gray-300 text-sm">Business Law</li>
              <li className="text-gray-300 text-sm">Employment Law</li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/articles" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  Legal Articles
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  Get in Touch
                </Link>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  FAQs
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-gold-400 transition text-sm">
                  Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            &copy; {currentYear} LegalEase. All rights reserved.{' '}
            <Link to="/terms" className="hover:text-gold-400">Terms</Link>
            {' · '}
            <Link to="/privacy" className="hover:text-gold-400">Privacy</Link>
          </p>
          <p className="text-gray-500 text-xs mt-2">
            Disclaimer: Information provided is for general educational purposes only and is not a substitute for professional legal advice.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

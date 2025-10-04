import React from 'react';
import { MapPin, Phone, Mail, ArrowRight, ExternalLink, Linkedin, Instagram } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-white rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-20 h-20 bg-white rounded-full blur-2xl"></div>
      </div>
      
      {/* Top border accent */}
      <div className="h-1 bg-gradient-to-r from-red-400 via-red-300 to-red-400"></div>
      
      <div className="container mx-auto px-6 py-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Logo and Description */}
          <div className="flex flex-col items-start space-y-4">
            <div className="group cursor-pointer">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-300">
                <img src="/logo.png" alt="LeSuccess Logo" className="w-32 h-auto" />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-white/90 text-base leading-relaxed font-light">
                The success story of LeSuccess is a testament to the power of young minds coming together with a shared vision.
              </p>
              <div className="flex items-center text-white/80 hover:text-white transition-colors duration-300 cursor-pointer group">
                <span className="text-sm font-medium">Learn more about our journey</span>
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center">
              <span className="w-8 h-0.5 bg-red-300 mr-3"></span>
              Quick Links
            </h3>
            <ul className="space-y-3">
              {[
                { name: "About Us", href: "https://www.lesuccess.in/about.php" },
                { name: "Services", href: "https://www.lesuccess.in/about.php" },
                { name: "Testimonials", href: "https://www.lesuccess.in/testimonials.php" },
                { name: "Team", href: "https://www.lesuccess.in/teams.php" },
                { name: "Gallery", href: "https://www.lesuccess.in/gallery.php" },
                { name: "Contact Us", href: "https://www.lesuccess.in/contact.php" }
              ].map((link, index) => (
                <li key={index} className="group">
                  <a 
                    href={link.href} 
                    className="text-white/80 hover:text-white flex items-center transition-all duration-300 group-hover:translate-x-2 text-base"
                  >
                    <div className="w-2 h-2 bg-red-300 rounded-full mr-3 group-hover:bg-white transition-colors duration-300"></div>
                    {link.name}
                    <ExternalLink className="ml-2 w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center">
              <span className="w-8 h-0.5 bg-red-300 mr-3"></span>
              Contact
            </h3>
            <div className="space-y-4">
                              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300">
                <h4 className="font-semibold text-lg mb-2 text-white">LeSuccess Technical Learning Centre</h4>
                
                <div className="space-y-3">
                  <div className="flex items-start group cursor-pointer">
                    <MapPin className="w-5 h-5 text-red-300 mr-3 mt-0.5 group-hover:text-white transition-colors duration-300" />
                    <div className="text-white/90 text-sm leading-relaxed group-hover:text-white transition-colors duration-300">
                      4th Floor, Tristar Tower, Avinashi Road,<br />
                      Lakshmi Mills - 641 037<br />
                      Coimbatore, Tamil Nadu
                    </div>
                  </div>
                  
                  <a href="tel:+918012060000" className="flex items-center group cursor-pointer hover:bg-white/10 p-2 -m-2 rounded-lg transition-all duration-300">
                    <Phone className="w-5 h-5 text-red-300 mr-3 group-hover:text-white transition-colors duration-300" />
                    <span className="text-white/90 group-hover:text-white font-medium transition-colors duration-300">+91 80120 60000</span>
                  </a>
                  
                  <a href="mailto:info@lesuccess.in" className="flex items-center group cursor-pointer hover:bg-white/10 p-2 -m-2 rounded-lg transition-all duration-300">
                    <Mail className="w-5 h-5 text-red-300 mr-3 group-hover:text-white transition-colors duration-300" />
                    <span className="text-white/90 group-hover:text-white font-medium transition-colors duration-300">info@lesuccess.in</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Section */}
        <div className="mt-8 pt-6 border-t border-white/20">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-6">
              <span className="text-white/80 text-sm font-medium">Follow us on:</span>
              <div className="flex space-x-3">
                <a 
                  href="https://www.linkedin.com/company/lesuccess-in/posts/?feedView=all" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group w-11 h-11 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20 hover:bg-blue-600 cursor-pointer transition-all duration-300 hover:scale-110 hover:border-blue-400"
                >
                  <Linkedin className="w-5 h-5 text-white/80 group-hover:text-white transition-colors duration-300" />
                </a>
                
                <a 
                  href="https://www.instagram.com/lesuccess_official/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group w-11 h-11 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20 hover:bg-gradient-to-br hover:from-purple-500 hover:to-pink-500 cursor-pointer transition-all duration-300 hover:scale-110 hover:border-pink-400"
                >
                  <Instagram className="w-5 h-5 text-white/80 group-hover:text-white transition-colors duration-300" />
                </a>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-white/80 text-sm font-light">
                2024 © Copyright <span className="font-semibold text-white">LeSuccess</span> | All Rights Reserved
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Bottom accent line */}
      <div className="h-1 bg-gradient-to-r from-red-800 via-red-900 to-red-800"></div>
    </footer>
  );
};

export default Footer;
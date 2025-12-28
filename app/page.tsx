'use client'

import Link from 'next/link'
import { BookOpen, Users, Library, ArrowRight, LogIn } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header with Login Button */}
      <header className="w-full px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Library className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold text-gray-800">Library System</h1>
        </div>
        <Link
          href="/login"
          className="flex items-center gap-2 px-6 py-2 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg"
        >
          <LogIn className="w-5 h-5" />
          Login
        </Link>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Welcome to Our Library
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            A place where stories come alive, knowledge flows freely, and every page turned 
            opens a new world of possibilities.
          </p>
        </div>

        {/* Story Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-12">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="w-8 h-8 text-primary" />
            <h3 className="text-3xl font-bold text-gray-800">Our Story</h3>
          </div>
          
          <div className="space-y-6 text-gray-700 text-lg leading-relaxed">
            <p>
              Our library was founded with a simple yet powerful vision: to make knowledge 
              accessible to everyone. We believe that books are not just collections of pages, 
              but gateways to different worlds, perspectives, and ideas that can transform lives.
            </p>
            
            <p>
              Over the years, we&apos;ve grown from a small collection of books to a comprehensive 
              library system that serves thousands of members. Our shelves are filled with 
              timeless classics, contemporary bestsellers, academic resources, and hidden gems 
              waiting to be discovered.
            </p>
            
            <p>
              What makes us special is our commitment to the community. We&apos;re more than just 
              a place to borrow books—we&apos;re a hub for learning, exploration, and connection. 
              Whether you&apos;re a student researching for a project, a book lover seeking your 
              next adventure, or someone looking to expand your horizons, you&apos;ll find a home here.
            </p>
            
            <p className="text-primary font-semibold">
              Join us on this journey of discovery. Every book you borrow, every story you read, 
              and every idea you explore adds to the rich tapestry of our shared knowledge.
            </p>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-2">Vast Collection</h4>
            <p className="text-gray-600">
              Browse through thousands of books across various genres and subjects.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-2">Community Focus</h4>
            <p className="text-gray-600">
              Join a vibrant community of readers and learners sharing the love of books.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Library className="w-6 h-6 text-primary" />
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-2">Easy Access</h4>
            <p className="text-gray-600">
              Simple and intuitive system to browse, borrow, and manage your reading journey.
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gradient-to-r from-primary to-primary-dark rounded-2xl p-12 text-white shadow-xl">
          <h3 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h3>
          <p className="text-xl mb-8 opacity-90">
            Sign in to explore our collection and begin your next reading adventure.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary font-bold rounded-lg hover:bg-gray-100 transition-colors shadow-lg hover:shadow-xl"
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-gray-400">
            © {new Date().getFullYear()} Library System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

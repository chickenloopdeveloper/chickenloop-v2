import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="border-t bg-gray-50 mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
          <Link href="/contact">
            <a className="hover:text-blue-600">Contact Us</a>
          </Link>
          <a href="#" className="hover:text-blue-600">
            Terms of Service
          </a>
          <a href="#" className="hover:text-blue-600">
            Privacy Policy
          </a>
          <a href="#" className="hover:text-blue-600">
            Cookie Settings
          </a>
        </div>
        <div className="text-center text-sm text-gray-500 mt-4">
          © {new Date().getFullYear()} Chickenloop. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { sanityClient } from "../sanityClient";
import OptimizedImage from './OptimizedImage';

type Book = {
  _id: string;
  title: string;
  link: string;
  image: {
    asset: { url: string };
  };
  category: {
    title: string;
    slug: { current: string };
  };
};

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    sanityClient
      .fetch(`
        *[_type == "book"]{
          _id,
          title,
          link,
          image{
            asset->{url}
          },
          category->{
            title,
            slug
          }
        }
      `)
      .then((data) => {
        setBooks(data);
        setStatus("ready");
      })
      .catch((err) => {
        console.error(err);
        setStatus("failed");
      });
  }, []);

  const categories = [
    "all",
    ...new Set(books.map((b) => b.category?.slug?.current)),
  ];

  const filteredBooks =
    activeCategory === "all"
      ? books
      : books.filter(
          (b) => b.category?.slug?.current === activeCategory
        );

  return (
    <div className="min-h-screen bg-black pt-32 pb-24 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <Link to="/" className="text-gray-400 hover:text-white mb-8 inline-flex gap-2">
          <ArrowLeft size={18} /> Back
        </Link>

        <h1 className="text-white text-4xl mb-6">Books</h1>

        <div className="flex gap-3 mb-10 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs uppercase
                ${
                  activeCategory === cat
                    ? "bg-white text-black"
                    : "border border-white/20 text-white"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <p className="text-gray-400 mb-6" role="status">
          {status === "loading" && "Loading…"}
          {status === "failed" && "Could not load books. Please refresh the page."}
          {status === "ready" && books.length === 0 && "No books yet. Check back soon."}
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {filteredBooks.map((b) => (
            <a key={b._id} href={b.link} target="_blank" rel="noopener noreferrer">
              <OptimizedImage
                src={b.image.asset.url}
                alt={b.title}
                width={600}
                height={400}
              />
              <p className="text-white mt-2">{b.title}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
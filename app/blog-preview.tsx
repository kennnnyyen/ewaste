import Image from "next/image";
import Link from "next/link";
import { articles } from "./blog-content";

export default function BlogPreview({ nested = false }: { nested?: boolean }) {
  const Heading = nested ? "h3" : "h2";
  const visibleArticles = nested ? articles.slice(0, 3) : articles;
  return (
    <div className="blog-grid">
      {visibleArticles.map((article, index) => {
        const photo = (nested ? article.homeImage : article.journalImage) ?? article.image;
        return (
          <article className="blog-card" key={article.slug}>
            <Link href={`/blogs/${article.slug}`} className="blog-preview-link">
              <Image
                {...photo}
                alt={photo.alt}
                className="blog-preview-image"
                sizes={nested && index > 0 ? "(max-width: 640px) 100vw, 20vw" : "(max-width: 800px) 100vw, 50vw"}
              />
              <span className="eyebrow">{article.category}</span>
              <Heading>{article.title}</Heading>
            </Link>
            <p>{article.description}</p>
          </article>
        );
      })}
    </div>
  );
}

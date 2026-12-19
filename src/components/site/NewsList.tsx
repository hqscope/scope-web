import Link from "next/link";
import {
  articlePath,
  articleReadingMinutes,
  formatArticleDate,
  type NewsroomArticle,
} from "@/lib/newsroom";

export default function NewsList({
  articles,
  featureFirst = false,
}: {
  articles: NewsroomArticle[];
  featureFirst?: boolean;
}) {
  return (
    <ul className="divide-y divide-line border-b border-line">
      {articles.map((article, index) => {
        const featured = featureFirst && index === 0;
        const minutes = articleReadingMinutes(article);
        return (
          <li key={article.slug}>
            <Link
              href={articlePath(article)}
              className={`group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 text-[14px] text-stone md:grid-cols-[10rem_1fr_6rem] ${featured ? "py-9" : "py-5"}`}
            >
              <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
              <span className="max-md:col-span-full max-md:row-start-2">
                <span
                  className={`block leading-snug font-[530] text-pretty text-ink transition-colors group-hover:text-red ${featured ? "text-[clamp(1.5rem,2.5vw,1.875rem)] tracking-[-0.035em]" : "text-[17px] tracking-[-0.015em]"}`}
                >
                  {article.title}
                </span>
                {featured && (
                  <>
                    <span className="mt-3 block text-base leading-relaxed">
                      {article.description}
                    </span>
                    <span className="mt-4 block">{minutes} minute read</span>
                  </>
                )}
              </span>
              <span className="text-right">{article.category}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

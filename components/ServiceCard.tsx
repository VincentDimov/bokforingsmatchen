import Link from "next/link";

export function ServiceCard({
  title,
  description,
  tags,
  icon,
  href,
}: {
  title: string;
  description: string;
  tags: string[];
  icon: string;
  href: string;
}) {
  return (
    <Link href={href} className="service-card" aria-label={`Få offert för ${title}`}>
      <span className="service-icon" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="tag-list">{tags.map((tag) => <span key={tag}>{tag}</span>)}</span>
      <span className="service-link">Få offert <span aria-hidden="true">→</span></span>
    </Link>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  label: string;
  title: string;
  photo: string;
  action: string;
  actionHref?: string;
  children: ReactNode;
};

export default function ServiceIntro({ label, title, photo, action, actionHref = "/#contact", children }: Props) {
  return (
    <section className="service-intro">
      <div className="container service-intro-inner">
        <div className="service-intro-copy">
          <span className="eyebrow">{label}</span>
          <h1>{title}</h1>
          <p>{children}</p>
          <Link className="button" href={actionHref}>
            {action} <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="service-intro-photo">
          <Image src={photo} alt="" fill fetchPriority="high" loading="eager" sizes="(max-width: 760px) 100vw, 44vw" />
        </div>
      </div>
    </section>
  );
}

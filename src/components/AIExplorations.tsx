"use client";

import Image from "next/image";
import { getAIExplorations } from "@/data/cases";
import { useLocale, UI_TEXT } from "@/context/LocaleContext";
import GitHubContributions from "./GitHubContributions";

export default function AIExplorations() {
  const { locale } = useLocale();
  const t = UI_TEXT[locale].initiativesSection;
  const items = getAIExplorations(locale);

  return (
    <section className="w-full py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 md:px-12">
        <div className="max-w-2xl mb-14 md:mb-16">
          <h2 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-tight">
            <span className="block text-gray-900">{t.titleMain}</span>
            <span className="block text-gray-400">{t.titleMuted}</span>
          </h2>
          <p className="text-sm sm:text-base text-gray-500 mt-3 leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14">
          {items.map((item) => (
            <article key={item.slug} className="flex flex-col gap-4 group">
              {item.link ? (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block relative w-full aspect-[16/10] bg-gray-100 overflow-hidden"
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </a>
              ) : (
                <div className="relative w-full aspect-[16/10] bg-gray-100 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-top"
                  />
                </div>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 text-xs text-gray-500 font-mono">
                  <span className="font-sans font-medium text-gray-900 uppercase tracking-wider text-[11px]">
                    {item.category}
                  </span>
                  {item.link && (
                    <span className="inline-flex items-center gap-1.5 text-gray-700 bg-gray-100/90 px-2 py-0.5 rounded-xs text-[11px] font-mono">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                        aria-hidden="true"
                      />
                      <span>{t.liveBadge}</span>
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-medium tracking-tight text-gray-900 leading-snug group-hover:text-gray-600 transition-colors">
                  {item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus:outline-hidden"
                    >
                      {item.title}
                    </a>
                  ) : (
                    item.title
                  )}
                </h3>

                <p className="text-sm text-gray-500 leading-relaxed">
                  {item.description}
                </p>

                <p className="text-xs text-gray-400 font-mono pt-0.5">
                  {item.tools.join(" · ")}
                </p>

                {item.link && (
                  <div className="pt-2">
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-gray-900 hover:text-gray-500 transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>{t.openApp}</span>
                      <span
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      >
                        ↗
                      </span>
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        <GitHubContributions />
      </div>
    </section>
  );
}

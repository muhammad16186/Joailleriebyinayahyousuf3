import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Instagram,
  Mail,
  MessageCircle,
  PackageCheck,
  Palette,
  Search,
} from 'lucide-react';
import {
  ARTISAN_STORY,
  BRAND_INFO,
  FAQS,
  GEM_GALLERY,
  POLICIES,
} from '../data/catalog';
import { assetUrl } from '../assetUrl';
import { FaqItem } from '../types';
import { ProductImage } from './ProductImage';

interface AtelierViewProps {
  onOpenCustom: () => void;
}

const FAQ_GROUPS: Array<'All' | FaqItem['group']> = [
  'All',
  'Craft & Care',
  'Orders & Payment',
  'Shipping & Custom',
];

export function AtelierView({ onOpenCustom }: AtelierViewProps) {
  const [faqQuery, setFaqQuery] = useState('');
  const [faqGroup, setFaqGroup] = useState<'All' | FaqItem['group']>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQS[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return FAQS.filter((item) => {
      if (faqGroup !== 'All' && item.group !== faqGroup) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [faqQuery, faqGroup]);

  return (
    <div className="space-y-6">
      {/* Meet the Artisan Hero Card */}
      <section className="rounded-3xl bg-white tile-shadow overflow-hidden grid md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 bg-[#1B1F1E] aspect-[4/4] md:aspect-auto">
          <ProductImage
            src={assetUrl(BRAND_INFO.artisanImage)}
            alt="Inayah Yousuf, founder of Joaillerie"
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#8B6A2E]">
            {ARTISAN_STORY.ageLine}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#172422] mt-1">
            {ARTISAN_STORY.title}
          </h2>
          <div className="mt-4 space-y-3 text-sm text-[#425451] leading-relaxed">
            {ARTISAN_STORY.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <p className="mt-4 font-display italic text-base text-[#0E3A34]">
            — {ARTISAN_STORY.name}
          </p>
        </div>
      </section>

      {/* Contact & Quick Action Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <a
          href={BRAND_INFO.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-2xl bg-white tile-shadow p-4 hover:-translate-y-0.5 transition flex flex-col gap-2"
        >
          <MessageCircle className="w-6 h-6 text-[#0E3A34] stroke-[1.7]" />
          <div>
            <p className="text-sm font-semibold text-[#172422]">WhatsApp</p>
            <p className="text-[11px] text-[#5A6D6A]">Chat directly</p>
          </div>
        </a>

        <a
          href={`mailto:${BRAND_INFO.email}`}
          className="rounded-2xl bg-white tile-shadow p-4 hover:-translate-y-0.5 transition flex flex-col gap-2"
        >
          <Mail className="w-6 h-6 text-[#0E3A34] stroke-[1.7]" />
          <div>
            <p className="text-sm font-semibold text-[#172422]">Email</p>
            <p className="text-[11px] text-[#5A6D6A] truncate">{BRAND_INFO.email}</p>
          </div>
        </a>

        <a
          href={BRAND_INFO.trackOrderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-2xl bg-white tile-shadow p-4 hover:-translate-y-0.5 transition flex flex-col gap-2"
        >
          <PackageCheck className="w-6 h-6 text-[#0E3A34] stroke-[1.7]" />
          <div>
            <p className="text-sm font-semibold text-[#172422] flex items-center gap-1">
              Track Order
              <ExternalLink className="w-3 h-3 text-[#788885]" />
            </p>
            <p className="text-[11px] text-[#5A6D6A]">Check parcel status</p>
          </div>
        </a>

        <button
          type="button"
          onClick={onOpenCustom}
          className="rounded-2xl bg-white tile-shadow p-4 hover:-translate-y-0.5 transition flex flex-col gap-2 text-left cursor-pointer"
        >
          <Palette className="w-6 h-6 text-[#0E3A34] stroke-[1.7]" />
          <div>
            <p className="text-sm font-semibold text-[#172422]">Custom Jewel</p>
            <p className="text-[11px] text-[#5A6D6A]">Request bespoke piece</p>
          </div>
        </button>
      </section>

      {/* Social Links Bar */}
      <div className="rounded-2xl bg-[#EEF3F1] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-[#2A3C39]">
          Follow new arrivals and restock notes on social media
        </p>
        <div className="flex items-center gap-3">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E3A34] hover:underline"
          >
            <Instagram className="w-4 h-4" />
            <span>Instagram</span>
          </a>
          <span className="text-[#9AB0A9]" aria-hidden="true">·</span>
          <a
            href={BRAND_INFO.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E3A34] hover:underline"
          >
            <span>Facebook</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Gems Showcase */}
      <section>
        <h3 className="font-display text-xl font-semibold text-[#172422] mb-3">
          Our Gems &amp; Materials
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {GEM_GALLERY.map((gem) => (
            <div key={gem.id} className="rounded-2xl bg-white tile-shadow overflow-hidden">
              <div className="aspect-square bg-[#EDF2F0]">
                <ProductImage
                  src={gem.image}
                  alt={gem.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="px-2.5 py-2 text-[11px] font-medium text-[#2A3937] text-center truncate">
                {gem.name}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Policies */}
      <section className="rounded-3xl bg-white tile-shadow p-5 sm:p-6">
        <h3 className="font-display text-xl font-semibold text-[#172422] mb-4">
          Shop Policies
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {POLICIES.map((pol) => (
            <div key={pol.title} className="space-y-1">
              <h4 className="text-sm font-semibold text-[#0E3A34]">{pol.title}</h4>
              <p className="text-xs text-[#4F615E] leading-relaxed">{pol.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Searchable 18-Question FAQ */}
      <section className="rounded-3xl bg-white tile-shadow p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-[#172422]">
            Frequently Asked Questions
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#667875] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search questions..."
              className="w-full h-10 rounded-xl border border-[#DCE4E1] pl-9 pr-3 text-xs focus:outline-none focus:border-[#0E3A34]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {FAQ_GROUPS.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setFaqGroup(grp)}
              className={`min-h-[34px] px-3.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                faqGroup === grp
                  ? 'bg-[#0E3A34] text-white'
                  : 'bg-[#F2F6F4] text-[#415350] hover:bg-[#E4ECE9]'
              }`}
            >
              {grp}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[#EEF2F0]">
          {filteredFaqs.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-medium text-[#172422]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#5A6D6A] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 text-xs sm:text-sm text-[#4F615E] leading-relaxed pr-6">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
          {filteredFaqs.length === 0 && (
            <p className="py-6 text-center text-sm text-[#5A6D6A]">
              No matching questions found. Message us on WhatsApp or email for quick help.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

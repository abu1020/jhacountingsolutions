import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Search, Clock, ChevronRight, MessageSquare, Linkedin, Twitter, Copy, Check, X, Mail
} from 'lucide-react';
import { JHA_ACCOUNTING_DATA, BlogPost } from '../data/firmData';
import { ScrollProgressBar } from './ScrollProgressBar';
import { COMPANY_CONTENT } from '../data/content';
import { WHATSAPP_CTA, whatsappLink } from '../lib/whatsapp';

const CATEGORIES = ['All', 'Tax Updates', 'Startup Compliance', 'Bookkeeping Guides', 'Case Studies'];

export const BlogInsightsEngine: React.FC = () => {
  const articles = JHA_ACCOUNTING_DATA.blogArticles;

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const filteredArticles = articles.filter(art => {
    const matchesCategory = selectedCategory === 'All' || art.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleShare = (platform: 'linkedin' | 'twitter' | 'whatsapp' | 'copy', article: BlogPost) => {
    const url = `https://jhaaccounting.com/blog/${article.slug}`;
    const text = encodeURIComponent(`${article.title} - Jha Accounting Solutions`);

    if (platform === 'linkedin') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
    } else if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
    } else if (platform === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${text}%20${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
    } else if (platform === 'copy') {
      navigator.clipboard.writeText(url).catch(() => {});
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const modalScrollRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const closeArticle = useCallback(() => setActiveArticle(null), []);

  // Reader accessibility: lock background scroll, focus the close control and
  // let Escape dismiss the reader (previously the modal trapped neither).
  useEffect(() => {
    if (!activeArticle) return;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeArticle();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeArticle, closeArticle]);

  return (
    <section className="jas-blog" aria-labelledby="insights-title">
      <ScrollProgressBar isActive={!activeArticle} />

      <div className="jas-wrap">
        <div className="jas-section-heading">
          <div>
            <p className="jas-kicker"><span>✳</span> Insights</p>
            <h1 id="insights-title" className="jas-blog-title">
              Regulatory notes,
              <br />
              <em>written plainly.</em>
            </h1>
          </div>
          <p>
            Short explainers on GST reconciliations, income tax computation, TDS/TCS returns and
            bookkeeping practice — with the statutory references kept intact.
          </p>
        </div>

        {/* Filters */}
        <div className="jas-blog-toolbar">
          <div className="jas-seg" role="group" aria-label="Filter insights by category">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={selectedCategory === cat ? 'is-active' : ''}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="jas-search">
            <label htmlFor="insights-search" className="sr-only">Search insights</label>
            <Search className="jas-search-icon" size={16} aria-hidden="true" />
            <input
              id="insights-search"
              type="search"
              placeholder="Search articles and tax topics…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Articles */}
        {filteredArticles.length === 0 ? (
          <div className="jas-empty-state" role="status">
            <p><strong>No articles match that search.</strong></p>
            <p>Try a broader term, or reset the filters to see all insights.</p>
            <button
              type="button"
              className="jas-button jas-button-outline"
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="jas-article-grid">
            {filteredArticles.map(article => (
              <article key={article.id} className="jas-article-card">
                <div className="jas-article-meta">
                  <span className="jas-article-category">{article.category}</span>
                  <span className="jas-article-dates">
                    <span>{article.publishDate}</span>
                    <span aria-hidden="true">·</span>
                    <span><Clock size={12} aria-hidden="true" /> {article.readTime}</span>
                  </span>
                </div>

                <h2>{article.title}</h2>
                <p>{article.excerpt}</p>

                <div className="jas-article-foot">
                  <div className="jas-article-author">
                    <span aria-hidden="true">{article.author.name[0]}</span>
                    <div>
                      <p>{article.author.name}</p>
                      <small>{article.author.role}</small>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="jas-link-arrow"
                    onClick={() => setActiveArticle(article)}
                    aria-label={`Read article: ${article.title}`}
                  >
                    Read article <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Updates panel — replaces the previously non-functional signup form
            with a working, honest route to the practice desk. */}
        <div className="jas-updates-panel">
          <div>
            <p className="jas-kicker light"><span aria-hidden="true">✳</span> Regulatory updates</p>
            <h2>Want these notes as they publish?</h2>
            <p>
              Write to either practice address and we’ll share applicable updates for your business.
              Nothing here is tax advice for your specific circumstances.
            </p>
          </div>
          <div className="jas-updates-actions">
            <a
              className="jas-button jas-button-light"
              href={`mailto:${COMPANY_CONTENT.brand.primaryEmail}?subject=Request%20for%20regulatory%20updates`}
            >
              <Mail size={15} aria-hidden="true" /> Email the practice desk
            </a>
            <a
              className="jas-updates-link"
              href={whatsappLink('consultation')}
              target="_blank"
              rel="noopener noreferrer"
            >
              {WHATSAPP_CTA.discuss} <ChevronRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Article reader */}
      {activeArticle && (
        <div className="jas-reader" role="dialog" aria-modal="true" aria-labelledby="reader-title">
          <div className="jas-reader-backdrop" onClick={closeArticle} aria-hidden="true" />
          <div ref={modalScrollRef} className="jas-reader-panel">
            <ScrollProgressBar containerRef={modalScrollRef} isActive={Boolean(activeArticle)} />

            <div className="jas-reader-head">
              <div className="jas-article-meta">
                <span className="jas-article-category">{activeArticle.category}</span>
                <span className="jas-article-dates">
                  <span>{activeArticle.publishDate}</span>
                  <span aria-hidden="true">·</span>
                  <span><Clock size={12} aria-hidden="true" /> {activeArticle.readTime}</span>
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeArticle}
                className="jas-reader-close"
                aria-label="Close article"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <h2 id="reader-title" className="jas-reader-title">{activeArticle.title}</h2>

            <div className="jas-reader-meta-row">
              <div className="jas-article-author">
                <span aria-hidden="true">{activeArticle.author.name[0]}</span>
                <div>
                  <p>{activeArticle.author.name}</p>
                  <small>{activeArticle.author.role}</small>
                </div>
              </div>

              <div className="jas-share" aria-label="Share this article">
                <span>Share</span>
                <button type="button" onClick={() => handleShare('linkedin', activeArticle)} aria-label="Share on LinkedIn">
                  <Linkedin size={15} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => handleShare('twitter', activeArticle)} aria-label="Share on X">
                  <Twitter size={15} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => handleShare('whatsapp', activeArticle)} aria-label="Share on WhatsApp">
                  <MessageSquare size={15} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => handleShare('copy', activeArticle)} aria-label="Copy article link">
                  {copiedLink ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div className="jas-reader-body">
              <nav className="jas-reader-toc" aria-label="Table of contents">
                <span>In this article</span>
                <ul>
                  {activeArticle.toc.map(item => (
                    <li key={item.id}>
                      <a href={`#${item.id}`}>{item.text}</a>
                    </li>
                  ))}
                </ul>
                <a
                  className="jas-button jas-button-dark jas-button-block"
                  href={whatsappLink('consultation')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setActiveArticle(null)}
                >
                  {WHATSAPP_CTA.discuss}
                </a>
              </nav>

              <div className="jas-reader-content">
                {activeArticle.content.map(sec => (
                  <section key={sec.sectionId} id={sec.sectionId}>
                    <h3>{sec.heading}</h3>
                    {sec.paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </section>
                ))}

                <div className="jas-takeaway">
                  <span>Key takeaway</span>
                  <p>{activeArticle.keyTakeaway}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

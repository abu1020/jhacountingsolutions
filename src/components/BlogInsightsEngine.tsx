import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Search, Clock, ChevronRight, MessageSquare, Linkedin, Twitter, Copy, Check, X, Mail,
  ArrowLeft, ArrowRight, Briefcase
} from 'lucide-react';
import { JHA_ACCOUNTING_DATA, BlogPost, BlogCategoryId } from '../data/firmData';
import { INDUSTRY_CASE_STUDIES } from '../data/industryCaseStudies';
import {
  INSIGHT_CATEGORIES,
  InsightCategory,
  categoriesWithArticles,
  categoryCountLabel,
  findCategoryBySlug
} from '../data/insightCategories';
import { ScrollProgressBar } from './ScrollProgressBar';
import { InsightCategoryCards } from './InsightCategoryCards';
import { WhatsAppButton } from './WhatsAppCta';
import { COMPANY_CONTENT } from '../data/content';
import { WHATSAPP_CTA } from '../lib/whatsapp';

interface Props {
  /** Current pathname, used to render a category landing page. */
  pathname: string;
  /** Navigate to /blog, a category page or an article deep link. */
  onNavigate: (path: string) => void;
}

export const BlogInsightsEngine: React.FC<Props> = ({ pathname, onNavigate }) => {
  // The archive and the case-study index are both existing published content.
  const articles = JHA_ACCOUNTING_DATA.blogArticles;
  const caseStudies = INDUSTRY_CASE_STUDIES;

  // /blog/<slug> is a category landing page; /blog is the category index.
  const categorySlug = /^\/blog\/([^/]+)\/?$/i.exec(pathname)?.[1]?.toLowerCase() ?? '';
  const activeCategory = categorySlug ? findCategoryBySlug(categorySlug) : null;

  // The archive's own category names are still offered as a secondary filter.
  const CATEGORIES = ['All', 'Tax Updates', 'Startup Compliance', 'Bookkeeping Guides', 'Case Studies'];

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

  // Category landing pages carry their own title; the index keeps the site one.
  useEffect(() => {
    document.title = activeCategory
      ? `${activeCategory.title} — Regulatory Insights | Jha Accounting Solutions`
      : 'Regulatory Insights & Tax Updates | Jha Accounting Solutions';
  }, [activeCategory]);

  // Opening a category resets the search so the landing page is never empty.
  const openCategory = (category: InsightCategory) => {
    setSelectedCategory('All');
    setSearchQuery('');
    onNavigate(`/blog/${category.slug}`);
  };

  const readArticle = useCallback((article: BlogPost) => setActiveArticle(article), []);

  /** Per-category article counts (case studies also count the sector scenarios). */
  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    for (const category of INSIGHT_CATEGORIES) {
      const articleCount = articles.filter(article =>
        category.articleCategories.includes(article.category)
      ).length;
      result[category.id] = articleCount + (category.includesCaseStudies ? caseStudies.length : 0);
    }
    return result;
  }, [articles, caseStudies]);

  const categoryArticles = activeCategory
    ? articles.filter(article => activeCategory.articleCategories.includes(article.category))
    : [];
  const showCaseStudies = Boolean(activeCategory?.includesCaseStudies);

  /** Shared article grid, used on both the index and the landing pages. */
  const renderArticles = (list: BlogPost[]) => {
    if (list.length === 0) {
      return (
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
      );
    }

    return (
      <div className="jas-article-grid">
        {list.map(article => (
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
                onClick={() => readArticle(article)}
                aria-label={`Read article: ${article.title}`}
              >
                Read article <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    );
  };

  /** Existing approved sector scenarios, shown on the Case Studies page. */
  const renderCaseStudies = () => (
    <ul className="jas-case-list">
      {caseStudies.map(study => (
        <li key={study.id} className="jas-case-item">
          <div className="jas-case-head">
            <span className="jas-case-icon" aria-hidden="true">
              <Briefcase size={17} />
            </span>
            <div>
              <span className="jas-case-sector">{study.categoryLabel}</span>
              <h3>{study.title}</h3>
            </div>
          </div>
          <p className="jas-case-sub">{study.subtitle}</p>
          <dl className="jas-case-rows">
            <div>
              <dt>Client profile</dt>
              <dd>{study.clientProfile}</dd>
            </div>
            <div>
              <dt>What we handled</dt>
              <dd>
                <ul>
                  {study.appliedDeliverables.map(item => <li key={item}>{item}</li>)}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Outcome</dt>
              <dd>{study.keyOutcome}</dd>
            </div>
          </dl>
          <p className="jas-case-services">
            {study.approvedServices.join(' · ')}
          </p>
        </li>
      ))}
    </ul>
  );

  const updatesPanel = (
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
        <WhatsAppButton
          variant="plain"
          intent="consultation"
          label={WHATSAPP_CTA.discuss}
          source="Blog_Updates_Panel"
          className="jas-updates-link"
        />
      </div>
    </div>
  );

  /* ---------------------------------------------------------------------- */
  /* Category landing page (/blog/<slug>)                                    */
  /* ---------------------------------------------------------------------- */
  if (activeCategory) {
    const visibleArticles = categoryArticles.filter(article => {
      if (searchQuery === '') return true;
      const needle = searchQuery.toLowerCase();
      return article.title.toLowerCase().includes(needle) || article.excerpt.toLowerCase().includes(needle);
    });
    const hasContent = categoryArticles.length > 0 || showCaseStudies;

    return (
      <section className="jas-blog" aria-labelledby="insights-title">
        <ScrollProgressBar isActive={!activeArticle} />

        <div className="jas-wrap">
          <button type="button" className="jas-back-link" onClick={() => onNavigate('/blog')}>
            <ArrowLeft size={15} aria-hidden="true" /> All categories
          </button>

          <div className="jas-section-heading jas-cat-hero">
            <div>
              <p className="jas-kicker"><span>✳</span> Insights · Reading category</p>
              <h1 id="insights-title" className="jas-blog-title">
                {activeCategory.title}
                <br />
                <em>reading desk.</em>
              </h1>
            </div>
            <p>{activeCategory.description}</p>
          </div>

          <div className="jas-cat-scope">
            <p className="jas-cat-scope-title">What this category covers</p>
            <ul>
              {activeCategory.topics.map(topic => <li key={topic}>{topic}</li>)}
            </ul>
          </div>

          {hasContent ? (
            <>
              {categoryArticles.length > 0 && (
                <div className="jas-blog-toolbar jas-cat-filterbar jas-cat-filterbar--page">
                  <label htmlFor="category-search" className="sr-only">Search {activeCategory.title}</label>
                  <div className="jas-search">
                    <Search className="jas-search-icon" size={16} aria-hidden="true" />
                    <input
                      id="category-search"
                      type="search"
                      placeholder={`Search ${activeCategory.title.toLowerCase()}…`}
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <span className="jas-cat-filterbar-count">
                    {visibleArticles.length} of {categoryArticles.length} notes
                  </span>
                </div>
              )}

              {showCaseStudies && (
                <>
                  <h2 className="jas-subhead">Published case studies</h2>
                  {renderCaseStudies()}
                </>
              )}

              {categoryArticles.length > 0 && (
                <>
                  {showCaseStudies && <h2 className="jas-subhead">Desk notes</h2>}
                  {renderArticles(visibleArticles)}
                </>
              )}
            </>
          ) : (
            <div className="jas-empty-state jas-empty-state--tall" role="status">
              <p><strong>Nothing is published in {activeCategory.title} yet.</strong></p>
              <p>
                We publish a note only once its statutory position has been checked, so this page is
                never padded with filler. The practice desk can cover any of the topics above for
                your business directly.
              </p>
              <div className="jas-empty-state-actions">
                <WhatsAppButton
                  intent="consultation"
                  label={WHATSAPP_CTA.discuss}
                  source={`Blog_Empty_${activeCategory.id}`}
                />
                <button type="button" className="jas-button jas-button-outline" onClick={() => onNavigate('/blog')}>
                  Browse all categories
                </button>
              </div>
            </div>
          )}

          {/* Other categories */}
          <div className="jas-other-categories">
            <p className="jas-subhead">Other categories</p>
            <ul>
              {INSIGHT_CATEGORIES.filter(category => category.id !== activeCategory.id).map(category => (
                <li key={category.id}>
                  <button type="button" onClick={() => openCategory(category)}>
                    <span>{category.title}</span>
                    <span className="jas-other-count">{categoryCountLabel(category, counts[category.id])}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {updatesPanel}
        </div>

        {activeArticle && renderReader(activeArticle, closeArticle, closeButtonRef, modalScrollRef, handleShare, copiedLink)}
      </section>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Category index (/blog)                                                  */
  /* ---------------------------------------------------------------------- */
  const populated = categoriesWithArticles(articles);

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

        <InsightCategoryCards counts={counts} onSelectCategory={(id) => {
          const category = INSIGHT_CATEGORIES.find(item => item.id === id);
          if (category) openCategory(category);
        }} />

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
          <>
            <p className="jas-archive-note">
              {filteredArticles.length} published {filteredArticles.length === 1 ? 'note' : 'notes'}
              {populated.length < INSIGHT_CATEGORIES.length && ' · categories without a published note yet are marked on their cards'}
            </p>
            {renderArticles(filteredArticles)}
          </>
        )}

        {updatesPanel}
      </div>

      {activeArticle && renderReader(activeArticle, closeArticle, closeButtonRef, modalScrollRef, handleShare, copiedLink)}
    </section>
  );
};

/* ------------------------------------------------------------------------ */
/* Article reader — unchanged behaviour, extracted so both views share it.   */
/* ------------------------------------------------------------------------ */
function renderReader(
  activeArticle: BlogPost,
  closeArticle: () => void,
  closeButtonRef: React.RefObject<HTMLButtonElement | null>,
  modalScrollRef: React.RefObject<HTMLDivElement | null>,
  handleShare: (platform: 'linkedin' | 'twitter' | 'whatsapp' | 'copy', article: BlogPost) => void,
  copiedLink: boolean
) {
  return (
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
            <WhatsAppButton
              variant="dark"
              intent="consultation"
              label={WHATSAPP_CTA.discuss}
              source="Blog_Reader"
              className="jas-button-block"
              onClick={closeArticle}
            />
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
  );
}

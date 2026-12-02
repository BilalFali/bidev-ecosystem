CREATE INDEX IF NOT EXISTS articles_status_published_idx
  ON articles(status, published_at DESC, id);
CREATE INDEX IF NOT EXISTS articles_updated_idx
  ON articles(updated_at DESC, id);
CREATE INDEX IF NOT EXISTS articles_troubleshooting_updated_idx
  ON articles(is_troubleshooting, updated_at DESC, id);
CREATE INDEX IF NOT EXISTS articles_status_updated_idx
  ON articles(status, updated_at DESC, id);

CREATE INDEX IF NOT EXISTS comments_created_idx
  ON comments(created_at DESC, id);
CREATE INDEX IF NOT EXISTS comments_slug_approved_created_idx
  ON comments(article_slug, approved, created_at DESC, id);

CREATE INDEX IF NOT EXISTS media_created_idx
  ON media(created_at DESC, id);
CREATE INDEX IF NOT EXISTS jobs_created_idx
  ON jobs(created_at DESC, id);
CREATE INDEX IF NOT EXISTS products_status_sort_created_idx
  ON products(status, sort_order, created_at DESC, id);
CREATE INDEX IF NOT EXISTS products_sort_created_idx
  ON products(sort_order, created_at DESC, id);
CREATE INDEX IF NOT EXISTS product_images_product_sort_idx
  ON product_images(product_id, sort_order);
CREATE INDEX IF NOT EXISTS product_faqs_product_sort_idx
  ON product_faqs(product_id, sort_order);
CREATE INDEX IF NOT EXISTS orders_created_idx
  ON orders(created_at DESC, id);
CREATE INDEX IF NOT EXISTS github_access_created_idx
  ON github_access_requests(created_at DESC, id);
CREATE INDEX IF NOT EXISTS interview_status_created_idx
  ON interview_questions(status, created_at, id);
CREATE INDEX IF NOT EXISTS interview_created_idx
  ON interview_questions(created_at DESC, id);
CREATE INDEX IF NOT EXISTS page_views_views_idx
  ON page_views(views DESC, id);

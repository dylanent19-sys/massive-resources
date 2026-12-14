-- MASSIVE RESOURCES initial directory seed
-- Includes 12 original resources, 32 proxy-related entries and 8 additional services.
-- Affiliate URLs supplied by the site owner are preserved exactly.
-- Plain domain-only proxy listings remain non-affiliate until a tracked URL is provided.
-- Run this entire script in Supabase SQL Editor. Safe to re-run: rows are upserted by slug.

INSERT INTO public.resources
(title, slug, description, category, official_url, affiliate_url, is_affiliate, is_featured, status)
VALUES
  ('Online Tools Forge', 'online-tools-forge', 'A collection of handy browser-based tools for everyday tasks.', 'Online Tools', 'https://onlinetoolsforge.com/en/', NULL, FALSE, TRUE, 'published'),
  ('Fliki', 'fliki', 'Turn written ideas into videos with AI voices and visuals.', 'AI Tools', 'https://fliki.ai/', 'https://fliki.ai/?via=MASSIVERESOURCES', TRUE, TRUE, 'published'),
  ('ChatGPT', 'chatgpt', 'An AI assistant for writing, learning, brainstorming and more.', 'AI Tools', 'https://chatgpt.com/', NULL, FALSE, FALSE, 'published'),
  ('Canva', 'canva', 'Create social posts, presentations, flyers and visual designs.', 'Design', 'https://www.canva.com/', NULL, FALSE, FALSE, 'published'),
  ('Google Gemini', 'google-gemini', 'Explore Google''s AI assistant for research, ideas and productivity.', 'AI Tools', 'https://gemini.google.com/', NULL, FALSE, FALSE, 'published'),
  ('Perplexity', 'perplexity', 'An AI-powered answer engine for exploring questions and sources.', 'AI Tools', 'https://www.perplexity.ai/', NULL, FALSE, FALSE, 'published'),
  ('Photopea', 'photopea', 'Edit images in your browser with a powerful graphics editor.', 'Design', 'https://www.photopea.com/', NULL, FALSE, FALSE, 'published'),
  ('Remove.bg', 'remove-bg', 'Remove image backgrounds quickly with an online tool.', 'Design', 'https://www.remove.bg/', NULL, FALSE, FALSE, 'published'),
  ('Google Drive', 'google-drive', 'Store, organise and share files in the cloud.', 'Productivity', 'https://drive.google.com/', NULL, FALSE, FALSE, 'published'),
  ('Notion', 'notion', 'Organise notes, projects, tasks and knowledge in one workspace.', 'Productivity', 'https://www.notion.com/', NULL, FALSE, FALSE, 'published'),
  ('Fiverr', 'fiverr', 'Find freelance services across creative and professional categories.', 'Digital Opportunities', 'https://www.fiverr.com/', NULL, FALSE, FALSE, 'published'),
  ('Google Trends', 'google-trends', 'Explore search interest and discover topics people are looking for.', 'Research', 'https://trends.google.com/', NULL, FALSE, FALSE, 'published'),
  ('MyPrivateProxy.net', 'myprivateproxy-net', 'Private proxy services for browsing and online workflows.', 'Proxy & VPN', 'https://myprivateproxy.net/', NULL, FALSE, FALSE, 'published'),
  ('SquidProxies', 'squidproxies', 'Private proxy services for a range of web access needs.', 'Proxy & VPN', 'https://squidproxies.com/', NULL, FALSE, FALSE, 'published'),
  ('Proxy-N-VPN', 'proxy-n-vpn', 'Proxy and VPN services for online privacy and access.', 'Proxy & VPN', 'https://proxy-n-vpn.com/', NULL, FALSE, FALSE, 'published'),
  ('BestProxyAndVPN', 'bestproxyandvpn', 'Proxy and VPN solutions for different browsing requirements.', 'Proxy & VPN', 'https://bestproxyandvpn.com/', NULL, FALSE, FALSE, 'published'),
  ('StormProxies', 'stormproxies', 'Rotating and dedicated proxy services.', 'Proxy & VPN', 'https://stormproxies.com/', NULL, FALSE, FALSE, 'published'),
  ('NewIPNow', 'newipnow', 'Proxy and IP address services for online browsing.', 'Proxy & VPN', 'https://newipnow.com/', NULL, FALSE, FALSE, 'published'),
  ('RSocks', 'rsocks', 'Proxy services with a range of IP and location options.', 'Proxy & VPN', 'https://rsocks.net/', NULL, FALSE, FALSE, 'published'),
  ('BuyProxies.org', 'buyproxies-org', 'Private proxy services for web access and data workflows.', 'Proxy & VPN', 'https://buyproxies.org/', NULL, FALSE, FALSE, 'published'),
  ('Proxy-Cheap', 'proxy-cheap', 'Residential, mobile and datacenter proxy services.', 'Proxy & VPN', 'https://proxy-cheap.com/', NULL, FALSE, FALSE, 'published'),
  ('GeoSurf', 'geosurf', 'Proxy solutions for location-based browsing and web data tasks.', 'Proxy & VPN', 'https://geosurf.com/', NULL, FALSE, FALSE, 'published'),
  ('PvaCodes', 'pvacodes', 'Phone-verified account and verification-related services.', 'SMS & Phone Verification', 'https://pvacodes.com/', NULL, FALSE, FALSE, 'published'),
  ('WonderProxy', 'wonderproxy', 'Proxy services for testing websites from different locations.', 'Proxy & VPN', 'https://wonderproxy.com/', NULL, FALSE, FALSE, 'published'),
  ('RentalProxies', 'rentalproxies', 'Proxy rental services for online browsing and data tasks.', 'Proxy & VPN', 'https://rentalproxies.com/', NULL, FALSE, FALSE, 'published'),
  ('BuyProxies247', 'buyproxies247', 'Proxy services for a range of online use cases.', 'Proxy & VPN', 'https://buyproxies247.com/', NULL, FALSE, FALSE, 'published'),
  ('LimeProxies', 'limeproxies', 'Private proxy services for online access.', 'Proxy & VPN', 'https://limeproxies.com/', NULL, FALSE, FALSE, 'published'),
  ('PrivateProxyReviews', 'privateproxyreviews', 'Reviews and information to help compare private proxy providers.', 'Research', 'https://privateproxyreviews.com/', NULL, FALSE, FALSE, 'published'),
  ('ProxyAll', 'proxyall', 'Proxy services for online browsing and access.', 'Proxy & VPN', 'https://proxyall.com/', NULL, FALSE, FALSE, 'published'),
  ('CheckerProxy', 'checkerproxy', 'A proxy checker and proxy-list resource.', 'Online Tools', 'https://checkerproxy.net/', NULL, FALSE, FALSE, 'published'),
  ('BPPROXY Telegram Bot', 'bpproxy-telegram-bot', 'Telegram bot for accessing BPPROXY services.', 'Proxy & VPN', 'https://t.me/bpproxy_bot', 'https://t.me/bpproxy_bot?start=8336112964', TRUE, FALSE, 'published'),
  ('Private Proxies', 'private-proxies-referral', 'Private proxy service referral link supplied for this directory.', 'Proxy & VPN', 'https://d9s59op.s.gy/private-proxies', 'https://d9s59op.s.gy/private-proxies', TRUE, FALSE, 'published'),
  ('PrivateProxy.me', 'privateproxy-me', 'Private proxy services with a referral link.', 'Proxy & VPN', 'https://app.privateproxy.me/', 'https://app.privateproxy.me/from/189269', TRUE, FALSE, 'published'),
  ('Anonymous Proxies', 'anonymous-proxies', 'Anonymous proxy services for web access.', 'Proxy & VPN', 'https://anonymous-proxies.net/', 'https://anonymous-proxies.net?fpr=ze9qb5', TRUE, FALSE, 'published'),
  ('ProxyRack', 'proxyrack', 'Residential and datacenter proxy network.', 'Proxy & VPN', 'https://proxyrack.com/', 'https://peer.proxyrack.com/ref/d02pji5u4ij3dnlpw2zkkxkqwjhrlyo8gffmybkf', TRUE, FALSE, 'published'),
  ('Proxy-Seller', 'proxy-seller', 'Proxy services with multiple IP types and locations. Coupon code: YTHWFD_880689.', 'Proxy & VPN', 'https://proxy-seller.com/', 'https://proxy-seller.com/?partner=5B6328BD129C4F02', TRUE, FALSE, 'published'),
  ('FineProxy', 'fineproxy', 'Proxy services for web access and online workflows. Coupon code: 51MX5PWS.', 'Proxy & VPN', 'https://fineproxy.org/', 'https://fineproxy.org/account_new/?ref=51MX5PWS', TRUE, FALSE, 'published'),
  ('Webshare', 'webshare', 'Proxy services for developers, businesses and individuals.', 'Proxy & VPN', 'https://www.webshare.io/', 'https://www.webshare.io/?referral_code=qnae38v664rf', TRUE, FALSE, 'published'),
  ('Shifter', 'shifter', 'Rotating proxy services for web data access.', 'Proxy & VPN', 'https://shifter.io/', 'https://shifter.io/r/WDlyD/homepage', TRUE, FALSE, 'published'),
  ('IPBurger', 'ipburger', 'Residential and datacenter proxy services.', 'Proxy & VPN', 'https://ipburger.com/', 'https://secure.ipburger.com/aff.php?aff=3307', TRUE, FALSE, 'published'),
  ('SSLPrivateProxy', 'sslprivateproxy', 'Private and dedicated proxy services.', 'Proxy & VPN', 'https://www.sslprivateproxy.com/', 'https://www.sslprivateproxy.com/billing/aff.php?aff=1419', TRUE, FALSE, 'published'),
  ('ProxyBonanza', 'proxybonanza', 'Proxy services for web access and data tasks.', 'Proxy & VPN', 'https://proxybonanza.com/', 'https://proxybonanza.com/?aff_id=918&sub_id=my_site', TRUE, FALSE, 'published'),
  ('Proxy-Store', 'proxy-store', 'Proxy services with multiple proxy options. Coupon code: CUJDMM1e.', 'Proxy & VPN', 'https://proxy-store.com/', 'https://proxy-store.com/?ref=184052', TRUE, FALSE, 'published'),
  ('YourPrivateProxy', 'yourprivateproxy', 'Private proxy services for browsing and online tasks.', 'Proxy & VPN', 'https://www.yourprivateproxy.com/', 'https://www.yourprivateproxy.com/?ref=67734', TRUE, FALSE, 'published'),
  ('SMS-Online', 'sms-online', 'Online SMS and phone verification services.', 'SMS & Phone Verification', 'https://sms-online.pro/', 'https://sms-online.pro/partners/138225', TRUE, FALSE, 'published'),
  ('iFastNet', 'ifastnet', 'Web hosting services and hosting plans.', 'Web Hosting', 'https://ifastnet.com/', 'https://ifastnet.com/portal/aff.php?aff=31749', TRUE, FALSE, 'published'),
  ('Undetectable', 'undetectable', 'Anti-detect browser tools for managing separate browser profiles.', 'Privacy & Multi-Account', 'https://undetectable.io/', 'https://undetectable.io/?r=EJkoB', TRUE, FALSE, 'published'),
  ('Hostinger', 'hostinger', 'Web hosting, domains and website-building services.', 'Web Hosting', 'https://www.hostinger.com/', 'https://www.hostinger.com?REFERRALCODE=UJ3DYLANE4EC', TRUE, FALSE, 'published'),
  ('Incogniton', 'incogniton', 'Browser profile management and multi-account workflows.', 'Privacy & Multi-Account', 'https://incogniton.com/', 'https://incogniton.com/aff/1949298/', TRUE, FALSE, 'published'),
  ('Multilogin', 'multilogin', 'Browser profile management for multi-account workflows.', 'Privacy & Multi-Account', 'https://multilogin.com/', 'https://multilogin.com?a_aid=1998', TRUE, FALSE, 'published'),
  ('Deepbrid', 'deepbrid', 'A premium link-unlocking and download management service.', 'Download Tools', 'https://www.deepbrid.com/', 'https://www.deepbrid.com/aff/go/dylanent19', TRUE, FALSE, 'published')
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  official_url = EXCLUDED.official_url,
  affiliate_url = EXCLUDED.affiliate_url,
  is_affiliate = EXCLUDED.is_affiliate,
  is_featured = EXCLUDED.is_featured,
  status = EXCLUDED.status,
  updated_at = NOW();

-- Quick verification
SELECT category, COUNT(*) AS published_resources
FROM public.resources
WHERE status = 'published'
GROUP BY category
ORDER BY category;

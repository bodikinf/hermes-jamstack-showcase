const { DateTime } = require("luxon");
const pluginRss = require("@11ty/eleventy-plugin-rss");
const Image = require("@11ty/eleventy-img");

// Функція для очищення від невидимих ШІ-пробілів та зайвих лапок
const cleanStr = (str) => {
  if (!str) return "";
  return String(str).replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/['"«»]/g, '').trim().toLowerCase();
};

module.exports = function(eleventyConfig) {
  eleventyConfig.addPlugin(pluginRss);
  eleventyConfig.addPassthroughCopy("*.txt");

  eleventyConfig.addFilter("date", (dateObj, format = "DDD") => {
    return DateTime.fromJSDate(dateObj, {zone: 'utc'}).toFormat(format);
  });
  
  eleventyConfig.addFilter("postDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, {zone: 'utc'}).setLocale('uk').toFormat('dd MMMM yyyy');
  });

// Фільтр для англійських дат (через Luxon)
eleventyConfig.addFilter("enPostDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, {zone: 'utc'}).setLocale('en').toFormat('dd MMMM yyyy');
});

  // 🛡️ Бронебійний фільтр Схожих статей (з ізоляцією мов)
  eleventyConfig.addFilter("getRelatedPosts", function(collection, currentUrl, currentTags, limit = 3) {
    if (!currentTags) return [];
    
    let tagsArray = Array.isArray(currentTags) ? currentTags : String(currentTags).split(',');
    let cleanTagsArray = tagsArray.map(t => cleanStr(t));
    if (cleanTagsArray.length === 0) return [];

    let safeCurrentUrl = currentUrl || "";
    let isEnglish = safeCurrentUrl.indexOf('/en/') !== -1;
    
    let related = collection.filter(post => {
      if (!post || !post.url || !post.data || !post.data.tags) return false;
      if (post.url === safeCurrentUrl) return false; 
      
      let postIsEnglish = post.url.indexOf('/en/') !== -1;
      return postIsEnglish === isEnglish; // Англійські до англійських, укр до укр
    }).map(post => {
      let matches = 0;
      let postTags = Array.isArray(post.data.tags) ? post.data.tags : String(post.data.tags).split(',');
      
      postTags.forEach(tag => {
        let cleanTag = cleanStr(tag);
        if (cleanTag !== "all" && cleanTag !== "posts" && cleanTagsArray.includes(cleanTag)) {
          matches++;
        }
      });
      return { post, matches };
    });

    return related.filter(r => r.matches > 0)
      .sort((a, b) => b.matches - a.matches || (b.post.date - a.post.date))
      .map(r => r.post)
      .slice(0, limit);
  });

  // 🛡️ Бронебійний фільтр Серій статей (з ізоляцією мов)
  eleventyConfig.addFilter("getSeriesPosts", function(collection, seriesName, currentUrl) {
    if (!seriesName) return [];
    
    let safeCurrentUrl = currentUrl || "";
    let isEnglish = safeCurrentUrl.indexOf('/en/') !== -1;
    let targetSeries = cleanStr(seriesName);

    return collection
      .filter(post => {
          if (!post || !post.url || !post.data || !post.data.series) return false;
          
          let postSeries = cleanStr(post.data.series);
          let postIsEnglish = post.url.indexOf('/en/') !== -1;
          
          return postSeries === targetSeries && postIsEnglish === isEnglish;
      })
      .sort((a, b) => (a.data.order || 0) - (b.data.order || 0));
  });

  // Покращений шорткод для оптимізації зображень
  eleventyConfig.addNunjucksAsyncShortcode("image", async function(src, alt, loopIndex = 3) {
    if(alt === undefined) { throw new Error(`Missing alt on image from: ${src}`); }
    let imgSrc = src.startsWith('/') ? "." + src : "./" + src;
    let metadata = await Image(imgSrc, {
      widths: [400, 800, 1200],
      formats: ["avif", "webp", "jpeg"],
      urlPath: "/images/",
      outputDir: "./_site/images/",
    });
    let isHighPriority = loopIndex <= 2;
    let imageAttributes = {
      alt,
      sizes: "(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 1200px",
      loading: isHighPriority ? "eager" : "lazy",
      fetchpriority: isHighPriority ? "high" : "auto",
      decoding: "async",
      class: "card-img-top",
      style: "height: 200px; object-fit: cover; border-bottom: 1px solid rgba(255,255,255,0.05);"
    };
    return Image.generateHTML(metadata, imageAttributes);
  });

  eleventyConfig.setLibrary("md", require("markdown-it")({
    html: true,
    breaks: true,
    linkify: true
  }));

  eleventyConfig.addPassthroughCopy("images");
  eleventyConfig.addPassthroughCopy("admin");
  eleventyConfig.addPassthroughCopy("robots.txt");
  eleventyConfig.addPassthroughCopy("privacy-policy.html");
  eleventyConfig.addPassthroughCopy("public-offer.html");

  return {
    dir: {
      input: ".",
      output: "_site"
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk"
  };
};
const getText = (element, selector) =>
  element.querySelector(selector)?.textContent?.trim() ?? '';

export default (xmlString) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'application/xml');

  if (doc.querySelector('parsererror')) {
    throw new Error('invalidRss');
  }

  const channel = doc.querySelector('channel');
  if (!channel) {
    throw new Error('invalidRss');
  }

  const feed = {
    title: getText(channel, 'title'),
    description: getText(channel, 'description'),
  };

  const items = Array.from(channel.querySelectorAll('item')).map((item) => ({
    title: getText(item, 'title'),
    link: getText(item, 'link'),
    description: getText(item, 'description'),
  }));

  return { feed, posts: items };
};
